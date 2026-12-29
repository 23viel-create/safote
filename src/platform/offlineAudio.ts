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

export function createOfflineAudio(environment: Environment): OfflineAudioService {
  let status = NOTHING
  let current: { pairId: string; controller: AbortController; done: Promise<void> } | null = null
  const listeners = new Set<() => void>()
  const report = (next: OfflineAudioStatus) => {
    status = next
    listeners.forEach((listener) => listener())
  }

  /** From the network, or as it was when it was last seen. `null` where a build has none. */
  async function loadClipList(packs: Cache, pairId: string, signal: AbortSignal) {
    const url = audioPackUrl(pairId)
    let response: Response | undefined
    try {
      response = await environment.fetch(url, { signal })
      // A development server answers with the app itself.
      const isList = response.headers.get('content-type')?.includes('json')
      if (response.ok && isList) await packs.put(url, response.clone())
      else response = undefined
    } catch {
      signal.throwIfAborted()
    }
    response ??= await packs.match(url)
    return response ? ((await response.json()) as ClipList) : null
  }

  async function run(pairId: string, isAsked: boolean, signal: AbortSignal) {
    const { caches, fetch, isSavingData, keepStorage, retryPausesMs } = environment
    const packs = await caches?.open(PACKS_CACHE)
    const clips = packs && (await loadClipList(packs, pairId, signal))
    if (!caches || !packs || !clips) {
      if (!signal.aborted) report({ ...NOTHING, state: 'unavailable' })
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
      report({ ...next, tiers: [...tiers.values()].sort((a, b) => a.tier - b.tier) })
    }
    if (absent.size === 0) return reportProgress('ready')
    const wasCleared = (await packs.match(clearedMark(pairId))) !== undefined
    signal.throwIfAborted()
    if (!isAsked && (wasCleared || isSavingData())) return reportProgress('partial')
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
    report({ ...status, state: 'paused', failure: isFull(failure) ? 'storage_full' : 'network' })
  }

  /** Ends whatever is under way, and waits until it no longer writes. */
  const stop = async () => {
    const previous = current
    previous?.controller.abort()
    await previous?.done
  }

  const start = (pairId: string, isAsked: boolean): Promise<void> => {
    const stopped = stop()
    const controller = new AbortController()
    // An answer to the button at once, before the clips are checked.
    report(isAsked && status.total > 0 ? { ...status, state: 'saving', failure: null } : NOTHING)
    const done = stopped
      .then(() => (controller.signal.aborted ? undefined : run(pairId, isAsked, controller.signal)))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        logFailure('offline audio', 'check', error)
        report({ ...NOTHING, state: 'unavailable' })
      })
    current = { pairId, controller, done }
    return done
  }

  return {
    prepare(pairId) {
      void start(pairId, false)
      return () => {
        if (current?.pairId === pairId) current.controller.abort()
      }
    },
    download: (pairId) => start(pairId, true),
    async clear(pairId) {
      await stop()
      const packs = await environment.caches?.open(PACKS_CACHE)
      await packs?.put(clearedMark(pairId), new Response(''))
      await environment.caches?.delete(audioCacheName(pairId))
      await start(pairId, false)
    },
    getStatus: () => status,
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
