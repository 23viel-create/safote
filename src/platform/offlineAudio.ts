import type { OfflineAudioService, OfflineAudioStatus } from './types'

/** Must match the names in `vite.config.ts`, where the service worker reads the same caches. */
export const audioCacheName = (pairId: string) => `audio-${pairId}`
export const audioIndexUrl = (pairId: string) => `/audio-index/${pairId}.json`

/** Recorded with each saved clip, since clips keep their names when they change. */
const HASH_HEADER = 'x-clip-hash'
const PARALLEL_DOWNLOADS = 4

interface Environment {
  caches: Pick<CacheStorage, 'open'> | undefined
  fetch: typeof fetch
  /** The user asked the system to save data. */
  isSavingData(): boolean
}

const idle: OfflineAudioStatus = { state: 'idle', saved: 0, total: 0 }

export function createOfflineAudio(environment: Environment): OfflineAudioService {
  let status = idle
  let current: AbortController | null = null
  const listeners = new Set<() => void>()
  const report = (next: OfflineAudioStatus) => {
    status = next
    listeners.forEach((listener) => listener())
  }

  async function save(pairId: string, signal: AbortSignal) {
    const { caches, fetch, isSavingData } = environment
    if (!caches || isSavingData()) return
    const response = await fetch(audioIndexUrl(pairId), { signal })
    // A development server answers with the app itself.
    if (!response.ok || !response.headers.get('content-type')?.includes('json')) return
    const index = (await response.json()) as Record<string, string>
    const cache = await caches.open(audioCacheName(pairId))

    for (const request of await cache.keys()) {
      if (!(new URL(request.url).pathname in index)) await cache.delete(request)
    }
    const total = Object.keys(index).length
    const missing: [path: string, hash: string][] = []
    for (const [path, hash] of Object.entries(index)) {
      if ((await cache.match(path))?.headers.get(HASH_HEADER) !== hash) missing.push([path, hash])
    }
    if (signal.aborted) return
    let saved = total - missing.length
    report({ state: missing.length > 0 ? 'saving' : 'ready', saved, total })

    const worker = async () => {
      for (let next = missing.shift(); next && !signal.aborted; next = missing.shift()) {
        const [path, hash] = next
        // The version in the address takes the request past the clip that is already saved.
        const clip = await fetch(`${path}?v=${hash}`, { signal })
        if (!clip.ok) throw new Error(`HTTP ${clip.status}`)
        const headers = {
          'content-type': clip.headers.get('content-type') ?? 'audio/mpeg',
          [HASH_HEADER]: hash,
        }
        await cache.put(path, new Response(await clip.blob(), { headers }))
        if (signal.aborted) return
        saved++
        report({ state: saved === total ? 'ready' : 'saving', saved, total })
      }
    }
    await Promise.all(Array.from({ length: PARALLEL_DOWNLOADS }, worker))
  }

  return {
    prepare(pairId) {
      current?.abort()
      const controller = new AbortController()
      current = controller
      report(idle)
      save(pairId, controller.signal).catch(() => {
        // Most likely offline. What is missing is saved next time, or when it is played.
        if (controller.signal.aborted) return
        controller.abort()
        report({ ...status, state: status.state === 'saving' ? 'paused' : status.state })
      })
      return () => controller.abort()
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
})
