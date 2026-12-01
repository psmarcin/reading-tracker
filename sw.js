// Stale-while-revalidate: open instantly from cache (works offline), refresh the cache in the
// background, so a new deploy shows up on the next open. No version number to remember to bump.
const CACHE = 'reading-tracker';
const FILES = ['./', 'style.css', 'app.js', 'logic.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = url.pathname.endsWith('/index.html') ? url.pathname.slice(0, -10) : url.pathname;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(key);
    // 'no-cache' revalidates with the server, so the HTTP cache cannot hand back an old deploy
    const fresh = fetch(e.request.url, { cache: 'no-cache' }).then((r) => {
      if (r.ok) cache.put(key, r.clone());
      return r;
    });
    e.waitUntil(fresh.catch(() => {}));
    return hit || fresh;
  })());
});
