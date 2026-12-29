import { beforeEach, expect, it } from 'vitest'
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
let indexes: Record<string, Record<string, string>>
let requested: string[]
let failing: (path: string) => boolean
let isSavingData: boolean

beforeEach(() => {
  stores = new Map()
  requested = []
  failing = () => false
  isSavingData = false
  indexes = {
    'xx-aa': { '/audio/xx-aa/1.mp3': 'h1', '/audio/xx-aa/2.mp3': 'h2' },
    'xx-bb': { '/audio/xx-bb/1.mp3': 'h1' },
  }
})

const create = () =>
  createOfflineAudio({
    caches: {
      open: async (name) => {
        if (!stores.has(name)) stores.set(name, new FakeCache())
        return stores.get(name) as unknown as Cache
      },
    },
    fetch: async (input, init) => {
      init?.signal?.throwIfAborted()
      const { pathname, search } = new URL(absolute(input as string))
      const pairId = pathname.match(/^\/audio-index\/(.+)\.json$/)?.[1]
      if (pairId) return Response.json(indexes[pairId])
      requested.push(pathname + search)
      return failing(pathname) ? new Response(null, { status: 503 }) : new Response('sound')
    },
    isSavingData: () => isSavingData,
  })

const settle = () => new Promise((resolve) => setTimeout(resolve, 30))
const saved = (pairId: string) =>
  [...(stores.get(audioCacheName(pairId))?.entries.keys() ?? [])].map((url) => new URL(url).pathname)

it('saves the clips of the active language only, in a cache of its own', async () => {
  const audio = create()
  audio.prepare('xx-aa')
  await settle()
  expect(audio.getStatus()).toEqual({ state: 'ready', saved: 2, total: 2 })
  expect([...stores.keys()]).toEqual(['audio-xx-aa'])
  expect(saved('xx-aa').sort()).toEqual(Object.keys(indexes['xx-aa']!))

  audio.prepare('xx-bb')
  await settle()
  expect(saved('xx-bb')).toEqual(['/audio/xx-bb/1.mp3'])
  expect(saved('xx-aa')).toHaveLength(2)
})

it('downloads again only what changed, and drops what is gone', async () => {
  create().prepare('xx-aa')
  await settle()
  requested = []
  indexes['xx-aa'] = { '/audio/xx-aa/1.mp3': 'new', '/audio/xx-aa/3.mp3': 'h3' }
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
  expect(audio.getStatus().state).toBe('paused')
  failing = () => false
  audio.prepare('xx-aa')
  await settle()
  expect(audio.getStatus()).toEqual({ state: 'ready', saved: 2, total: 2 })
})

it('stops when the language is left', async () => {
  const audio = create()
  audio.prepare('xx-aa')()
  await settle()
  expect(saved('xx-aa')).toEqual([])
  expect(audio.getStatus().state).toBe('idle')
})

it('downloads nothing ahead when the user saves data', async () => {
  isSavingData = true
  create().prepare('xx-aa')
  await settle()
  expect(requested).toEqual([])
})
