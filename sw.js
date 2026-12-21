// Stale-while-revalidate: open instantly from cache (works offline), refresh the cache in the
// background. When a refreshed file differs from the cached one, fetch every app file fresh and
// tell open pages, which offer a reload. No version number to remember to bump.
const CACHE = 'reading-tracker';
const FILES = ['./', 'style.css', 'js/app.js', 'js/store.js', 'js/ui.js', 'js/home.js', 'js/shelf.js', 'js/settings.js', 'js/detail.js', 'js/add.js', 'js/lists.js', 'js/sheet.js', 'js/calendar.js', 'js/log.js', 'js/goals.js', 'js/goalpages.js', 'js/recap.js', 'js/logic.js', 'js/sync.js', 'js/refresh.js', 'js/covers.js', 'js/badge.js', 'js/changes.js', 'js/news.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
const TEXT = /(\/|\.js|\.css|\.webmanifest)$/; // compared by content; icons are not
const keyOf = (url) => (url.pathname.endsWith('/index.html') ? url.pathname.slice(0, -10) : url.pathname);

self.addEventListener('install', (e) => {
  // 'reload' skips the HTTP cache, so a new worker never caches an old deploy
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

let refreshing = null;
let refreshedAt = 0; // when the last refresh finished; a page that started before it runs older files
const refreshAll = () => (refreshing ??= (async () => {
  const cache = await caches.open(CACHE);
  await Promise.all(FILES.map(async (f) => {
    const r = await fetch(f, { cache: 'no-cache' });
    if (r.ok) await cache.put(keyOf(new URL(f, self.registration.scope)), r);
  }));
  refreshedAt = Date.now();
  for (const c of await self.clients.matchAll({ type: 'window' })) c.postMessage('update-ready');
})().finally(() => { refreshing = null; }));

// a page asks on start: the 'update-ready' above misses a page that was still loading when the refresh ended
self.addEventListener('message', (e) => {
  if (e.data?.type !== 'hello') return;
  e.waitUntil(Promise.resolve(refreshing).catch(() => {}).then(() => { if (refreshedAt > e.data.since) e.source.postMessage('update-ready'); }));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = keyOf(url);
  // both promises are created synchronously: WebKit refuses waitUntil once the handler has returned
  const fresh = (async () => {
    // 'no-cache' revalidates with the server, so the HTTP cache cannot hand back an old deploy
    const r = await fetch(e.request.url, { cache: 'no-cache' });
    if (!r.ok) return r;
    const cache = await caches.open(CACHE);
    const old = await cache.match(key); // its own copy: the one sent to the page may be read already
    const changed = old && TEXT.test(key) && (await old.text()) !== (await r.clone().text());
    await cache.put(key, r.clone());
    if (changed) await refreshAll();
    return r;
  })();
  e.respondWith(caches.match(key, { cacheName: CACHE }).then((hit) => hit || fresh));
  e.waitUntil(fresh.catch(() => {}));
});
