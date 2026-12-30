import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createAppUpdate } from './appUpdate'
import { audioCacheName } from './offlineAudio'

class FakeWorker extends EventTarget {
  postMessage = vi.fn()
  state: string
  constructor(state: string) {
    super()
    this.state = state
  }
  become(state: string) {
    this.state = state
    this.dispatchEvent(new Event('statechange'))
  }
}

class FakeRegistration extends EventTarget {
  installing: FakeWorker | null = null
  waiting: FakeWorker | null = null
  active: FakeWorker | null = new FakeWorker('activated')
  update = vi.fn(async () => {})
  find() {
    const worker = new FakeWorker('installing')
    this.installing = worker
    this.dispatchEvent(new Event('updatefound'))
    return worker
  }
  finish(worker: FakeWorker) {
    this.installing = null
    this.waiting = worker
    worker.become('installed')
  }
}

const settle = () => vi.advanceTimersByTimeAsync(0)

function setUp({ controlled = true } = {}) {
  const registration = new FakeRegistration()
  const container = Object.assign(new EventTarget(), {
    controller: controlled ? registration.active : null,
    register: vi.fn(async () => registration),
  })
  const network = { isOnline: true, isReachable: true }
  const reload = vi.fn()
  let comeBack = () => {}
  const service = createAppUpdate({
    container: container as unknown as ServiceWorkerContainer,
    isOnline: () => network.isOnline,
    canReachServer: async () => network.isReachable,
    reload,
    onReturn: (listener) => (comeBack = listener),
  })
  const changeController = () => container.dispatchEvent(new Event('controllerchange'))
  return { service, registration, container, network, reload, comeBack: () => comeBack(), changeController }
}

describe('app updates', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('looks for a new version on start and on every return, but not offline', async () => {
    const { service, registration, network, comeBack } = setUp()
    service.start()
    await settle()
    expect(registration.update).toHaveBeenCalledTimes(1)
    comeBack()
    expect(registration.update).toHaveBeenCalledTimes(2)
    network.isOnline = false
    comeBack()
    expect(registration.update).toHaveBeenCalledTimes(2)
  })

  it('offers a version once it is complete, and reloads once after it was asked for', async () => {
    const { service, registration, reload, changeController } = setUp()
    service.start()
    await settle()
    const worker = registration.find()
    await settle()
    expect(service.getStatus()).toBe('current')
    registration.finish(worker)
    await settle()
    expect(service.getStatus()).toBe('available')
    expect(worker.postMessage).not.toHaveBeenCalled()

    service.apply()
    service.apply()
    expect(worker.postMessage.mock.calls).toEqual([[{ type: 'SKIP_WAITING' }]])
    expect(reload).not.toHaveBeenCalled()
    changeController()
    worker.become('activated')
    changeController()
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('offers a version that was already waiting when the app opened', async () => {
    const { service, registration } = setUp()
    registration.waiting = new FakeWorker('installed')
    service.start()
    await settle()
    expect(service.getStatus()).toBe('available')
  })

  it('never reloads by itself when another tab changed the version', async () => {
    const { service, reload, changeController } = setUp()
    service.start()
    await settle()
    changeController()
    expect(reload).not.toHaveBeenCalled()
    expect(service.getStatus()).toBe('available')
    service.apply()
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('says nothing about the first version on a device', async () => {
    const { service, registration, reload, changeController } = setUp({ controlled: false })
    registration.active = null
    service.start()
    await settle()
    registration.finish(registration.find())
    changeController()
    await settle()
    expect(service.getStatus()).toBe('current')
    expect(reload).not.toHaveBeenCalled()
  })

  it('offers the version again when it does not take over', async () => {
    const { service, registration, reload } = setUp()
    registration.waiting = new FakeWorker('installed')
    service.start()
    await settle()
    service.apply()
    await vi.advanceTimersByTimeAsync(15_000)
    expect(service.getStatus()).toBe('available')
    // It took over late, perhaps in the middle of practice.
    registration.waiting.become('activated')
    expect(reload).not.toHaveBeenCalled()
  })

  it('answers a check by hand', async () => {
    const { service, registration, network } = setUp()
    expect(await service.check()).toBe('current')
    network.isOnline = false
    expect(await service.check()).toBe('offline')
    network.isOnline = true
    registration.update.mockRejectedValueOnce(new TypeError('failed'))
    expect(await service.check()).toBe('failed')
    network.isReachable = false
    registration.update.mockRejectedValueOnce(new TypeError('failed'))
    expect(await service.check()).toBe('offline')

    registration.update.mockImplementationOnce(async () => void registration.find())
    const broken = service.check()
    await settle()
    registration.installing!.become('redundant')
    registration.installing = null
    expect(await broken).toBe('failed')

    registration.update.mockImplementationOnce(async () => void registration.find())
    const found = service.check()
    await settle()
    registration.finish(registration.installing!)
    expect(await found).toBe('found')
    expect(service.getStatus()).toBe('available')
  })

  it('does nothing without a service worker', async () => {
    const service = createAppUpdate({
      container: undefined,
      isOnline: () => true,
      canReachServer: async () => true,
      reload: () => {},
      onReturn: () => {},
    })
    expect(await service.check()).toBe('unavailable')
  })
})

describe('the worker', () => {
  const PRECACHE = 'workbox-precache-v2-https://app.test/'
  const url = (path: string) => `https://app.test${path}`

  /** Runs `public/update-worker.js` with caches in memory. */
  function runWorker(names: Record<string, string[]>) {
    const stores = new Map(
      Object.entries(names).map(([name, paths]) => [
        name,
        new Map(paths.map((path) => [url(path), path])),
      ]),
    )
    const keyOf = (request: string | { url: string }) =>
      new URL(typeof request === 'string' ? request : request.url, url('/')).href
    const caches = {
      keys: async () => [...stores.keys()],
      delete: async (name: string) => stores.delete(name),
      open: async (name: string) => {
        const store = stores.get(name) ?? new Map<string, string>()
        stores.set(name, store)
        return {
          keys: async () => [...store.keys()].map((key) => ({ url: key })),
          match: async (request: string | { url: string }) => store.get(keyOf(request)),
          put: async (request: string | { url: string }, file: string) =>
            void store.set(keyOf(request), file),
        }
      },
    }
    const handlers = new Map<string, (event: unknown) => void>()
    const skipWaiting = vi.fn(async () => {})
    const self = {
      registration: { active: {} as object | null },
      location: { origin: url('') },
      skipWaiting,
      addEventListener: (type: string, handler: (event: unknown) => void) =>
        handlers.set(type, handler),
    }
    runInNewContext(readFileSync('public/update-worker.js', 'utf8'), {
      self, caches, URL, Response: class {}, fetch: () => {},
    })
    const fire = async (type: string, event: object = {}) => {
      const work: Promise<unknown>[] = []
      handlers.get(type)!({
        ...event,
        stopImmediatePropagation: () => {},
        waitUntil: (promise: Promise<unknown>) => work.push(promise),
      })
      await Promise.all(work)
    }
    return { stores, skipWaiting, self, fire }
  }

  const device = {
    [PRECACHE]: ['/index.html', '/assets/index-a.js', '/assets/he-fr-a.js', '/assets/font.woff2'],
    [audioCacheName('he-fr')]: ['/audio/he-fr/words/a.mp3'],
    'offline-packs': ['/audio-packs/he-fr.json'],
  }

  it('replaces a version that could not ask, once, and then waits to be asked', async () => {
    const worker = runWorker(device)
    await worker.fire('install')
    expect(worker.skipWaiting).toHaveBeenCalledTimes(1)
    await worker.fire('activate')
    await worker.fire('install')
    expect(worker.skipWaiting).toHaveBeenCalledTimes(1)
    await worker.fire('message', { data: { type: 'other' } })
    expect(worker.skipWaiting).toHaveBeenCalledTimes(1)
    await worker.fire('message', { data: { type: 'SKIP_WAITING' } })
    expect(worker.skipWaiting).toHaveBeenCalledTimes(2)
  })

  it('keeps the old code for pages that still run it, and leaves recordings alone', async () => {
    const worker = runWorker(device)
    await worker.fire('message', { data: { type: 'SKIP_WAITING' } })
    expect([...worker.stores.get('shell-previous')!.values()]).toEqual([
      '/assets/index-a.js', '/assets/he-fr-a.js',
    ])
    for (const [name, paths] of Object.entries(device)) {
      expect([...worker.stores.get(name)!.values()]).toEqual(paths)
    }
  })

  it('does not hurry on a first visit', async () => {
    const worker = runWorker({})
    worker.self.registration.active = null
    await worker.fire('install')
    expect(worker.skipWaiting).not.toHaveBeenCalled()
  })
})
