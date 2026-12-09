// Shell only. GSI tiles and all third-party requests are deliberately excluded.
// Cache belongs to this URL scope. Cache cleanup never touches IndexedDB.
const CACHE_PREFIX = `my-mountain-shell:${self.registration.scope}:`;
const CACHE = `${CACHE_PREFIX}p02-1`;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(['./', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'])));
});
self.addEventListener('activate', event => {
  // No skipWaiting: keep an open app on its current worker until it is closed.
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).then(response => {
    if (response.ok) { const clone = response.clone(); event.waitUntil(caches.open(CACHE).then(c => c.put(event.request, clone))); }
    return response;
  }).catch(() => caches.match(event.request).then(cached => cached || (event.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
