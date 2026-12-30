import { logFailure } from './errors'
import type { AppUpdateService, AppUpdateStatus, UpdateCheckResult } from './types'

/** After this long without an answer from the new version, the app goes on with the old one. */
const TAKE_OVER_TIMEOUT_MS = 15_000

interface Environment {
  /** `undefined` where the app runs without a service worker. */
  container: ServiceWorkerContainer | undefined
  isOnline(): boolean
  /** Whether the server answers at all. Only asked after a check has failed. */
  canReachServer(): Promise<boolean>
  reload(): void
  /** Calls back when the app returns to the screen or to the network. */
  onReturn(listener: () => void): void
}

/** Waits until a version that is being downloaded is complete, or has failed. */
const whenInstalled = (worker: ServiceWorker) =>
  new Promise<boolean>((resolve) => {
    const look = () => {
      if (worker.state === 'installing') return
      worker.removeEventListener('statechange', look)
      resolve(worker.state !== 'redundant')
    }
    worker.addEventListener('statechange', look)
    look()
  })

/**
 * Finds new versions of the app and changes to them, only when asked. The page is reloaded in one
 * case: after `apply`, once the new version has taken over.
 */
export function createAppUpdate(environment: Environment): AppUpdateService {
  const { container } = environment
  let status: AppUpdateStatus = 'current'
  let registration: ServiceWorkerRegistration | null = null
  let started: Promise<void> | null = null
  /** The worker has changed under this page, for example from another tab. */
  let isReplaced = false
  let hasReloaded = false
  const listeners = new Set<() => void>()

  const report = (next: AppUpdateStatus) => {
    if (status === next) return
    status = next
    listeners.forEach((listener) => listener())
  }
  const offer = () => {
    if (status === 'current') report('available')
  }
  const reloadOnce = () => {
    if (hasReloaded) return
    hasReloaded = true
    environment.reload()
  }

  const follow = (worker: ServiceWorker | null) => {
    // Without an active version this is the first visit, and there is nothing to change from.
    if (!worker || !registration?.active) return
    void whenInstalled(worker).then((isInstalled) => {
      if (isInstalled) offer()
    })
  }

  const update = async () => {
    // Fails without a connection, which is nothing unusual.
    if (environment.isOnline()) await registration?.update().catch(() => {})
  }

  async function register(): Promise<void> {
    if (!container) return
    const hadVersion = container.controller !== null
    container.addEventListener('controllerchange', () => {
      if (!hadVersion) return
      isReplaced = true
      if (status === 'applying') reloadOnce()
      else offer()
    })
    try {
      // The browser's own cache must not answer for the files of the worker.
      registration = await container.register('/sw.js', { scope: '/', updateViaCache: 'none' })
    } catch (error) {
      logFailure('app update', 'register', error)
      return
    }
    registration.addEventListener('updatefound', () => follow(registration!.installing))
    follow(registration.waiting ?? registration.installing)
    environment.onReturn(() => void update())
    await update()
  }

  const start = () => (started ??= register())

  return {
    start: () => void start(),
    async check(): Promise<UpdateCheckResult> {
      await start()
      if (!registration) return container ? 'failed' : 'unavailable'
      if (isReplaced || registration.waiting) {
        offer()
        return 'found'
      }
      if (!environment.isOnline()) return 'offline'
      try {
        await registration.update()
      } catch (error) {
        if (!(await environment.canReachServer())) return 'offline'
        logFailure('app update', 'check', error)
        return 'failed'
      }
      const { installing } = registration
      if (installing && !(await whenInstalled(installing))) {
        return environment.isOnline() ? 'failed' : 'offline'
      }
      if (!installing && !registration.waiting && !isReplaced) return 'current'
      offer()
      return 'found'
    },
    apply() {
      if (status !== 'available') return
      report('applying')
      const waiting = registration?.waiting
      if (!waiting) return reloadOnce()
      // A page that no version controls yet hears of the change only here.
      waiting.addEventListener('statechange', () => {
        if (waiting.state === 'activated' && status === 'applying') reloadOnce()
      })
      waiting.postMessage({ type: 'SKIP_WAITING' })
      setTimeout(() => {
        if (hasReloaded) return
        logFailure('app update', 'take over', new Error('timeout'))
        report('available')
      }, TAKE_OVER_TIMEOUT_MS)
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

export const createWebAppUpdate = (isEnabled: boolean): AppUpdateService =>
  createAppUpdate({
    container: isEnabled ? globalThis.navigator?.serviceWorker : undefined,
    isOnline: () => navigator.onLine,
    canReachServer: () =>
      fetch('/sw.js', { method: 'HEAD', cache: 'no-store' }).then(
        () => true,
        () => false,
      ),
    reload: () => window.location.reload(),
    onReturn(listener) {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') listener()
      })
      window.addEventListener('online', listener)
    },
  })
