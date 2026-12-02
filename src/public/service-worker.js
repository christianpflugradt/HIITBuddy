globalThis.addEventListener('install', () => {
  globalThis.skipWaiting()
})

globalThis.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      if ('navigationPreload' in globalThis.registration) {
        await globalThis.registration.navigationPreload.enable()
      }

      const cacheKeys = await caches.keys()
      await Promise.all(cacheKeys.map((key) => caches.delete(key)))
      await globalThis.clients.claim()
    })(),
  )
})

globalThis.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    globalThis.skipWaiting()
  }
})

globalThis.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {
    return
  }

  event.respondWith(
    (async () => {
      const preloadResponse = await event.preloadResponse

      if (preloadResponse) {
        return preloadResponse
      }

      return fetch(event.request)
    })(),
  )
})
