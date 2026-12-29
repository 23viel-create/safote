import { beforeEach, describe, expect, it } from 'vitest'
import { audioCacheName, createOfflineAudio } from './offlineAudio'

const ORIGIN = 'https://app.test'
const absolute = (input: RequestInfo | URL) =>
  new URL(input instanceof Request ? input.url : String(input), ORIGIN).href

/** As much of the Cache API as the service uses. */
class FakeCache {
  entries = new Map<string, Response>()
  keys = async () => [...this.entries.keys()].map((url) => new Request(url))
  match = async (key: RequestInfo | URL) => this.entries.get(absolute(key))?.clone()
  put = async (key: RequestInfo | URL, response: Response) => {
    this.entries.set(absolute(key), response)
  }
  delete = async (key: RequestInfo | URL) => this.entries.delete(absolute(key))
}

let stores: Map<string, FakeCache>
let packs: Record<string, Record<string, [hash: string, bytes: number, tier: number]>>
let isOffline: boolean
let body: (path: string) => string
let requested: string[]
let failing: (path: string) => boolean
let isSavingData: boolean

beforeEach(() => {
  stores = new Map()
  requested = []
  failing = () => false
  isSavingData = false
  isOffline = false
  body = () => 'sound'
  packs = {
    'xx-aa': { '/audio/xx-aa/1.mp3': ['h1', 5, 1], '/audio/xx-aa/2.mp3': ['h2', 5, 1] },
    'xx-bb': { '/audio/xx-bb/1.mp3': ['h1', 5, 1] },
  }
})

const create = () =>
  createOfflineAudio({
    caches: {
      open: async (name) => {
        if (!stores.has(name)) stores.set(name, new FakeCache())
        return stores.get(name) as unknown as Cache
      },
      delete: async (name) => stores.delete(name),
    },
    fetch: async (input, init) => {
      init?.signal?.throwIfAborted()
      if (isOffline) throw new TypeError('Failed to fetch')
      const { pathname, search } = new URL(absolute(input as string))
      const pairId = pathname.match(/^\/audio-packs\/(.+)\.json$/)?.[1]
      if (pairId) {
        return packs[pairId] ? Response.json(packs[pairId]) : new Response(null, { status: 404 })
      }
      requested.push(pathname + search)
      return failing(pathname) ? new Response(null, { status: 503 }) : new Response(body(pathname))
    },
    isSavingData: () => isSavingData,
    keepStorage: async () => true,
    retryPausesMs: [1],
  })

const settle = () => new Promise((resolve) => setTimeout(resolve, 30))
const saved = (pairId: string) =>
  [...(stores.get(audioCacheName(pairId))?.entries.keys() ?? [])].map((url) => new URL(url).pathname)

it('saves the clips of the active language only, in a cache of its own', async () => {
  const audio = create()
  audio.prepare('xx-aa')
  await settle()
  expect(audio.getStatus('xx-aa')).toMatchObject({ state: 'ready', saved: 2, total: 2, savedBytes: 10 })
  expect([...stores.keys()].sort()).toEqual(['audio-xx-aa', 'offline-packs'])
  expect(saved('xx-aa').sort()).toEqual(Object.keys(packs['xx-aa']!))

  audio.prepare('xx-bb')
  await settle()
  expect(saved('xx-bb')).toEqual(['/audio/xx-bb/1.mp3'])
  expect(saved('xx-aa')).toHaveLength(2)
})

it('downloads again only what changed, and drops what is gone', async () => {
  create().prepare('xx-aa')
  await settle()
  requested = []
  packs['xx-aa'] = { '/audio/xx-aa/1.mp3': ['new', 5, 1], '/audio/xx-aa/3.mp3': ['h3', 5, 1] }
  create().prepare('xx-aa')
  await settle()
  expect(requested.sort()).toEqual(['/audio/xx-aa/1.mp3?v=new', '/audio/xx-aa/3.mp3?v=h3'])
  expect(saved('xx-aa').sort()).toEqual(['/audio/xx-aa/1.mp3', '/audio/xx-aa/3.mp3'])
})

it('pauses when the network goes, and continues next time', async () => {
  failing = (path) => path.endsWith('2.mp3')
  const audio = create()
  audio.prepare('xx-aa')
  await settle()
  expect(audio.getStatus('xx-aa').state).toBe('paused')
  failing = () => false
  audio.prepare('xx-aa')
  await settle()
  expect(audio.getStatus('xx-aa')).toMatchObject({ state: 'ready', saved: 2, total: 2, savedBytes: 10 })
})

it('stops when the language is left', async () => {
  const audio = create()
  audio.prepare('xx-aa')()
  await settle()
  expect(saved('xx-aa')).toEqual([])
  expect(audio.getStatus('xx-aa').state).toBe('checking')
})

it('downloads nothing ahead when the user saves data', async () => {
  isSavingData = true
  create().prepare('xx-aa')
  await settle()
  expect(requested).toEqual([])
})

describe('on request', () => {
  it('downloads even when the user saves data', async () => {
    isSavingData = true
    const audio = create()
    audio.prepare('xx-aa')
    await settle()
    expect(audio.getStatus('xx-aa')).toMatchObject({ state: 'partial', saved: 0, total: 2, totalBytes: 10 })
    await audio.download('xx-aa')
    expect(audio.getStatus('xx-aa').state).toBe('ready')
  })

  it('takes the early tiers first and reports each of them', async () => {
    packs['xx-aa'] = {
      '/audio/xx-aa/1.mp3': ['h', 5, 3],
      '/audio/xx-aa/2.mp3': ['h', 5, 2],
      '/audio/xx-aa/3.mp3': ['h', 5, 1],
    }
    const audio = create()
    await audio.download('xx-aa')
    expect(requested.map((path) => path.match(/(\d)\.mp3/)?.[1])).toEqual(['3', '2', '1'])
    expect(audio.getStatus('xx-aa').tiers).toEqual([1, 2, 3].map((tier) => ({ tier, saved: 1, total: 1 })))
  })

  it('clears one language, and saves nothing ahead until it is asked again', async () => {
    const audio = create()
    await audio.download('xx-bb')
    await audio.download('xx-aa')
    await audio.clear('xx-aa')
    expect(audio.getStatus('xx-aa')).toMatchObject({ state: 'partial', saved: 0, total: 2 })
    expect(saved('xx-bb')).toHaveLength(1)
    const later = create()
    later.prepare('xx-aa')
    await settle()
    expect(later.getStatus('xx-aa')).toMatchObject({ state: 'partial', saved: 0 })
    await later.download('xx-aa')
    expect(later.getStatus('xx-aa').state).toBe('ready')
  })

  it('says why it stopped when there is no more room', async () => {
    const audio = create()
    const cache = new FakeCache()
    cache.put = async () => {
      throw Object.assign(new Error('full'), { name: 'QuotaExceededError' })
    }
    stores.set('audio-xx-aa', cache)
    await audio.download('xx-aa')
    expect(audio.getStatus('xx-aa')).toMatchObject({ state: 'paused', failure: 'storage_full', saved: 0 })
  })
})

describe('ready', () => {
  it('is confirmed without a connection', async () => {
    await create().download('xx-aa')
    isOffline = true
    const audio = create()
    audio.prepare('xx-aa')
    await settle()
    expect(audio.getStatus('xx-aa')).toMatchObject({ state: 'ready', saved: 2, failure: null })
  })

  it('is not said when a clip was discarded or cut short', async () => {
    await create().download('xx-aa')
    isOffline = true
    const entries = stores.get('audio-xx-aa')!.entries
    const [first, second] = [...entries.keys()]
    entries.set(first!, new Response('so', { headers: { 'x-clip-hash': 'h1' } }))
    let audio = create()
    audio.prepare('xx-aa')
    await settle()
    expect(audio.getStatus('xx-aa')).toMatchObject({ state: 'paused', failure: 'network', saved: 1 })
    entries.delete(second!)
    audio = create()
    audio.prepare('xx-aa')
    await settle()
    expect(audio.getStatus('xx-aa')).toMatchObject({ saved: 0, total: 2 })
  })

  it('never keeps a download that arrived incomplete', async () => {
    body = (path) => (path.endsWith('1.mp3') ? 'sou' : 'sound')
    const audio = create()
    await audio.download('xx-aa')
    expect(audio.getStatus('xx-aa')).toMatchObject({ state: 'paused', saved: 1 })
    expect(saved('xx-aa')).toEqual(['/audio/xx-aa/2.mp3'])
  })

  it('is unavailable where the build has no list of clips', async () => {
    const audio = create()
    audio.prepare('xx-none')
    await settle()
    expect(audio.getStatus('xx-none').state).toBe('unavailable')
  })
})

describe('all languages', () => {
  const PAIRS = ['xx-aa', 'xx-bb']
  const states = (audio: ReturnType<typeof create>) => PAIRS.map((id) => audio.getStatus(id).state)

  it('looks at a language without downloading it', async () => {
    const audio = create()
    await audio.look(PAIRS)
    expect(states(audio)).toEqual(['partial', 'partial'])
    expect(audio.getStatus('xx-bb')).toMatchObject({ saved: 0, total: 1, totalBytes: 5 })
    expect(requested).toEqual([])
  })

  it('saves them one after the other, each in its own cache and verified on its own', async () => {
    const audio = create()
    await audio.look(PAIRS)
    const seen: string[] = []
    audio.subscribe(() => seen.push(states(audio).join()))
    const done = audio.downloadAll(PAIRS)
    expect(audio.isSavingAll()).toBe(true)
    await done
    expect(audio.isSavingAll()).toBe(false)
    expect(states(audio)).toEqual(['ready', 'ready'])
    expect(saved('xx-aa')).toHaveLength(2)
    expect(saved('xx-bb')).toEqual(['/audio/xx-bb/1.mp3'])
    expect(seen).toContain('saving,waiting')
    expect(seen).toContain('ready,saving')
    isOffline = true
    const later = create()
    await later.look(PAIRS)
    expect(states(later)).toEqual(['ready', 'ready'])
  })

  it('goes on when another language is opened, and when the active one is left', async () => {
    const audio = create()
    const leave = audio.prepare('xx-aa')
    const done = audio.downloadAll(PAIRS)
    leave()
    audio.prepare('xx-bb')
    await done
    await settle()
    expect(states(audio)).toEqual(['ready', 'ready'])
  })

  it('ends at the first language that finds no network, and says so once', async () => {
    failing = (path) => path.includes('xx-aa')
    const audio = create()
    await audio.look(PAIRS)
    await audio.downloadAll(PAIRS)
    expect(audio.getStatus('xx-aa')).toMatchObject({ state: 'paused', failure: 'network' })
    expect(audio.getStatus('xx-bb')).toMatchObject({ state: 'partial', saved: 0, total: 1 })
  })

  it('stops on request and keeps what was saved', async () => {
    const audio = create()
    await audio.look(PAIRS)
    let stopped: Promise<void> | undefined
    body = () => {
      stopped ??= audio.stopAll()
      return 'sound'
    }
    await audio.downloadAll(PAIRS)
    await stopped
    expect(audio.isSavingAll()).toBe(false)
    expect(audio.getStatus('xx-bb').state).toBe('partial')
    expect(saved('xx-bb')).toEqual([])
    expect(['partial', 'ready']).toContain(audio.getStatus('xx-aa').state)
  })

  it('cannot say how much is missing without ever having had a connection', async () => {
    isOffline = true
    const audio = create()
    await audio.look(['xx-bb'])
    expect(audio.getStatus('xx-bb')).toMatchObject({ state: 'paused', failure: 'network', total: 0 })
  })
})
