import { logFailure } from './errors'
import type { OfflineAudioService, OfflineAudioStatus } from './types'

/** Must match the names in `vite.config.ts`, where the service worker reads the same caches. */
export const audioCacheName = (pairId: string) => `audio-${pairId}`
export const audioPackUrl = (pairId: string) => `/audio-packs/${pairId}.json`
/** Holds the lists of clips, to check them without a connection, and what the user cleared. */
const PACKS_CACHE = 'offline-packs'
const clearedMark = (pairId: string) => `/audio-packs/${pairId}.cleared`

/** Recorded with each saved clip, since clips keep their names when they change. */
const HASH_HEADER = 'x-clip-hash'
const PARALLEL_DOWNLOADS = 4
const PARALLEL_CHECKS = 16

type Clip = readonly [hash: string, bytes: number, tier: number]
type ClipList = Readonly<Record<string, Clip>>

interface Environment {
  caches: Pick<CacheStorage, 'open' | 'delete'> | undefined
  fetch: typeof fetch
  /** The user asked the system to save data. */
  isSavingData(): boolean
  /** Asks the browser not to discard what is stored when space runs low. */
  keepStorage(): Promise<unknown>
  /** Waiting times before a clip is requested again. */
  retryPausesMs: readonly number[]
}

const NOTHING: OfflineAudioStatus = {
  state: 'checking',
  saved: 0,
  total: 0,
  savedBytes: 0,
  totalBytes: 0,
  tiers: [],
  failure: null,
}

const isFull = (error: unknown) => error instanceof Error && error.name === 'QuotaExceededError'

/** Runs `task` on every item, a few at a time. The first failure ends it. */
async function inParallel<T>(items: readonly T[], limit: number, task: (item: T) => Promise<void>) {
  let next = 0
  const worker = async () => {
    while (next < items.length) await task(items[next++]!)
  }
  await Promise.all(Array.from({ length: limit }, worker))
}

/** `look` only checks what is there. `prepare` also saves quietly, and `download` was asked for. */
type Intent = 'look' | 'prepare' | 'download'

interface Job {
  intent: Intent
  controller: AbortController
  done: Promise<void>
}

export function createOfflineAudio(environment: Environment): OfflineAudioService {
  let statuses: ReadonlyMap<string, OfflineAudioStatus> = new Map()
  /** At most one for each language. */
  const jobs = new Map<string, Job>()
  /** Set while all languages are being saved, one after the other. */
  let batch: { isStopped: boolean } | null = null
  const listeners = new Set<() => void>()
  const statusOf = (pairId: string) => statuses.get(pairId) ?? NOTHING
  const report = (pairId: string, next: OfflineAudioStatus) => {
    statuses = new Map(statuses).set(pairId, next)
    listeners.forEach((listener) => listener())
  }

  /**
   * From the network, or as it was when it was last seen. `none` where a build has no such list,
   * and `offline` when there is no way to know.
   */
  async function loadClipList(packs: Cache, pairId: string, signal: AbortSignal) {
    const url = audioPackUrl(pairId)
    let response: Response | undefined
    let isOffline = false
    try {
      response = await environment.fetch(url, { signal })
      // A development server answers with the app itself.
      const isList = response.headers.get('content-type')?.includes('json')
      if (response.ok && isList) await packs.put(url, response.clone())
      else response = undefined
    } catch {
      signal.throwIfAborted()
      isOffline = true
    }
    response ??= await packs.match(url)
    if (response) return (await response.json()) as ClipList
    return isOffline ? 'offline' : 'none'
  }

  async function run(pairId: string, intent: Intent, signal: AbortSignal) {
    const { caches, fetch, isSavingData, keepStorage, retryPausesMs } = environment
    const isAsked = intent === 'download'
    const packs = await caches?.open(PACKS_CACHE)
    const clips = packs ? await loadClipList(packs, pairId, signal) : 'none'
    if (!caches || !packs || clips === 'none') {
      if (!signal.aborted) report(pairId, { ...NOTHING, state: 'unavailable' })
      return
    }
    if (clips === 'offline') {
      report(pairId, { ...NOTHING, state: 'paused', failure: 'network' })
      return
    }
    if (isAsked) {
      await packs.delete(clearedMark(pairId))
      await keepStorage().catch(() => {})
    }
    const cache = await caches.open(audioCacheName(pairId))
    for (const request of await cache.keys()) {
      if (!(new URL(request.url).pathname in clips)) await cache.delete(request)
    }

    // A clip counts only if it is really there, in its current version and to the last byte.
    const missing: string[] = []
    await inParallel(Object.entries(clips), PARALLEL_CHECKS, async ([path, [hash, bytes]]) => {
      const saved = signal.aborted ? undefined : await cache.match(path)
      const isWhole =
        saved?.headers.get(HASH_HEADER) === hash && (await saved.blob()).size === bytes
      if (!isWhole) missing.push(path)
    })
    signal.throwIfAborted()

    const absent = new Set(missing)
    const reportProgress = (state: OfflineAudioStatus['state']) => {
      const next = { ...NOTHING, state }
      const tiers = new Map<number, { tier: number; saved: number; total: number }>()
      for (const [path, [, bytes, tier]] of Object.entries(clips)) {
        const isSaved = !absent.has(path)
        const group = tiers.get(tier) ?? { tier, saved: 0, total: 0 }
        group.total++
        next.total++
        next.totalBytes += bytes
        if (isSaved) {
          group.saved++
          next.saved++
          next.savedBytes += bytes
        }
        tiers.set(tier, group)
      }
      report(pairId, { ...next, tiers: [...tiers.values()].sort((a, b) => a.tier - b.tier) })
    }
    if (absent.size === 0) return reportProgress('ready')
    const wasCleared = (await packs.match(clearedMark(pairId))) !== undefined
    signal.throwIfAborted()
    const isQuiet = intent === 'look' || wasCleared || isSavingData()
    if (!isAsked && isQuiet) return reportProgress('partial')
    reportProgress('saving')

    const save = async (path: string) => {
      const [hash, bytes] = clips[path]!
      // The version in the address takes the request past the clip that is already saved.
      const response = await fetch(`${path}?v=${hash}`, { signal })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const data = await response.blob()
      if (data.size !== bytes) throw new Error(`${data.size} of ${bytes} bytes`)
      const headers = {
        'content-type': response.headers.get('content-type') ?? 'audio/mpeg',
        [HASH_HEADER]: hash,
      }
      signal.throwIfAborted()
      await cache.put(path, new Response(data, { headers }))
    }
    // What the learner needs first comes first.
    missing.sort((a, b) => clips[a]![2] - clips[b]![2])
    let failure: unknown = null
    await inParallel(missing, PARALLEL_DOWNLOADS, async (path) => {
      for (const pause of [...retryPausesMs, null]) {
        if (failure !== null || signal.aborted) return
        try {
          await save(path)
          absent.delete(path)
          if (!signal.aborted) reportProgress(absent.size === 0 ? 'ready' : 'saving')
          return
        } catch (error) {
          if (signal.aborted) return
          if (pause === null || isFull(error)) failure ??= error
          else await new Promise((resolve) => setTimeout(resolve, pause))
        }
      }
    })
    if (signal.aborted || failure === null) return
    // Most likely offline. What is missing is saved next time, or when it is played.
    logFailure('offline audio', 'download', failure)
    report(pairId, {
      ...statusOf(pairId),
      state: 'paused',
      failure: isFull(failure) ? 'storage_full' : 'network',
    })
  }

  /** Ends what is under way for a language, and waits until it no longer writes. */
  const stop = async (pairId: string) => {
    const previous = jobs.get(pairId)
    previous?.controller.abort()
    await previous?.done
  }

  const start = (pairId: string, intent: Intent): Promise<void> => {
    const stopped = stop(pairId)
    const controller = new AbortController()
    // An answer to the button at once, before the clips are checked.
    const known = statusOf(pairId)
    report(
      pairId,
      intent === 'download' && known.total > 0
        ? { ...known, state: 'saving', failure: null }
        : NOTHING,
    )
    const done = stopped
      .then(() => (controller.signal.aborted ? undefined : run(pairId, intent, controller.signal)))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        logFailure('offline audio', 'check', error)
        report(pairId, { ...NOTHING, state: 'unavailable' })
      })
      .finally(() => {
        if (jobs.get(pairId)?.controller === controller) jobs.delete(pairId)
      })
    jobs.set(pairId, { intent, controller, done })
    return done
  }

  return {
    prepare(pairId) {
      // A download that the user asked for goes on, also when they leave the language.
      if (jobs.get(pairId)?.intent === 'download') return () => {}
      void start(pairId, 'prepare')
      const own = jobs.get(pairId)
      return () => {
        if (jobs.get(pairId) === own) own?.controller.abort()
      }
    },
    async look(pairIds) {
      const unknown = pairIds.filter((pairId) => !jobs.has(pairId) && !statuses.has(pairId))
      for (const pairId of unknown) if (!jobs.has(pairId)) await start(pairId, 'look')
    },
    download: (pairId) => start(pairId, 'download'),
    async downloadAll(pairIds) {
      if (batch) return
      const own = { isStopped: false }
      batch = own
      const queue = pairIds.filter((pairId) => statusOf(pairId).state !== 'ready')
      const before = new Map(queue.map((pairId) => [pairId, statusOf(pairId)]))
      const [, ...later] = queue
      for (const pairId of later) {
        await stop(pairId)
        if (!own.isStopped) report(pairId, { ...statusOf(pairId), state: 'waiting', failure: null })
      }
      for (const pairId of queue) {
        if (!own.isStopped) {
          await start(pairId, 'download')
          // Without a connection or room, the next language would only fail as well.
          if (statusOf(pairId).state === 'paused') own.isStopped = true
        } else if (statusOf(pairId).state === 'waiting') {
          const { state, ...known } = before.get(pairId)!
          if (known.total > 0) report(pairId, { ...known, state: state === 'saving' ? 'partial' : state })
          else await start(pairId, 'look')
        }
      }
      batch = null
      listeners.forEach((listener) => listener())
    },
    async stopAll() {
      if (batch) batch.isStopped = true
      const running = [...jobs].filter(([, { intent }]) => intent === 'download')
      for (const [pairId] of running) {
        await stop(pairId)
        await start(pairId, 'look')
      }
    },
    isSavingAll: () => batch !== null && !batch.isStopped,
    async clear(pairId) {
      await stop(pairId)
      const packs = await environment.caches?.open(PACKS_CACHE)
      await packs?.put(clearedMark(pairId), new Response(''))
      await environment.caches?.delete(audioCacheName(pairId))
      await start(pairId, 'prepare')
    },
    getStatus: statusOf,
    getStatuses: () => statuses,
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

export const webOfflineAudio = createOfflineAudio({
  caches: globalThis.caches,
  fetch: (...args) => globalThis.fetch(...args),
  isSavingData: () =>
    (globalThis.navigator as { connection?: { saveData?: boolean } } | undefined)?.connection
      ?.saveData === true,
  keepStorage: async () => globalThis.navigator?.storage?.persist?.(),
  retryPausesMs: [1000, 3000],
})
