// Shell only. GSI tiles and all third-party requests are deliberately excluded.
// Cache belongs to this URL scope. Cache cleanup never touches IndexedDB.
const CACHE_PREFIX = `my-mountain-shell:${self.registration.scope}:`;
const CACHE = `${CACHE_PREFIX}p03-7f0eef69f5ae`;
// Build replaces this list with every hashed app asset, including the bundled catalog.
const PRECACHE = ["./data/tsukuba-dem.json","./data/kanto-osm.geojson","./official-maps/nasu-traverse.png","./official-maps/nasu-ropeway.png","./","./index.html","./manifest.webmanifest","./privacy.html","./icons/icon-192.png","./icons/icon-512.png","./icons/apple-touch-icon.png","./assets/index-8IXkrYV-.css","./assets/index-DbcUTfK0.js","./assets/TerrainView-CQcMzfR8.js"];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE)));
});
self.addEventListener('message', event => {
  if(event.data?.type === 'MY_MOUNTAIN_STATUS') event.waitUntil(caches.open(CACHE).then(cache => Promise.all(PRECACHE.map(url=>cache.match(url)))).then(files=>event.source?.postMessage({type:files.every(Boolean)?'MY_MOUNTAIN_OFFLINE_READY':'MY_MOUNTAIN_CACHE_MISSING'})).catch(()=>event.source?.postMessage({type:'MY_MOUNTAIN_CACHE_MISSING'})));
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
