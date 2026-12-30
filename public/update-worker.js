// Imported by the generated service worker (`workbox.importScripts` in `vite.config.ts`), and
// runs before its own code. It decides when a new version of the app may take over. It touches
// only the app's own files: recordings (`audio-*`, `offline-packs`) and IndexedDB stay as they are.

const PREVIOUS_SHELL = 'shell-previous'
const UPDATE_STATE = 'shell-updates'
const ASKS_FIRST = '/asks-before-update'

/**
 * Activation deletes the files of the old version, but a page that still runs it may need one more,
 * such as a language that loads on demand. So they are kept until the version after this one.
 */
async function keepOldFiles() {
  await caches.delete(PREVIOUS_SHELL)
  const previous = await caches.open(PREVIOUS_SHELL)
  for (const name of await caches.keys()) {
    if (!name.includes('-precache-')) continue
    const shell = await caches.open(name)
    for (const request of await shell.keys()) {
      if (!/^\/assets\/.+\.(js|css)$/.test(new URL(request.url).pathname)) continue
      const file = await shell.match(request, { ignoreVary: true })
      if (file) await previous.put(request, file)
    }
  }
}

async function takeOver() {
  // A full device must not stop the update.
  await keepOldFiles().catch(() => {})
  await self.skipWaiting()
}

// Versions before this file waited for a permission that no page ever gave. Their pages cannot ask
// the learner, so the first version after them takes over by itself. The page is not reloaded.
async function replaceSilentVersion() {
  if (!self.registration.active) return
  const state = await caches.open(UPDATE_STATE)
  if (!(await state.match(ASKS_FIRST))) await takeOver()
}

self.addEventListener('install', (event) => {
  event.waitUntil(replaceSilentVersion())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.open(UPDATE_STATE).then((state) => state.put(ASKS_FIRST, new Response(''))),
  )
})

self.addEventListener('message', (event) => {
  if (event.data?.type !== 'SKIP_WAITING') return
  // The generated worker would skip at once, before the old files are kept.
  event.stopImmediatePropagation()
  event.waitUntil(takeOver())
})

self.addEventListener('fetch', (event) => {
  const { origin, pathname } = new URL(event.request.url)
  if (origin !== self.location.origin || !pathname.startsWith('/assets/')) return
  event.stopImmediatePropagation()
  event.respondWith(
    caches
      .match(event.request, { ignoreVary: true })
      .then((file) => file ?? fetch(event.request)),
  )
})
