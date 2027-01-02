/* Network-first: con conexión, siempre lo último; sin conexión, la copia guardada.
   Subir el número en cada entrega. El prefijo evita tocar las cachés de otras apps vuestras en el mismo github.io. */
const PREFIX = 'lafoulee-app-v';
const OLD = 'doblemeta-app-v'; // nombre anterior de la app
const CACHE = PREFIX + '14';
const FILES = ['./', 'index.html', 'styles.css', 'data.js', 'dibujos.js', 'viajacobi.js', 'menu.js', 'midia.js', 'app.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => (k.startsWith(PREFIX) || k.startsWith(OLD)) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || url.searchParams.has('comprobar')) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' });
      if (res.ok && !res.redirected) cache.put(url.href, res.clone()).catch(() => {});
      return res;
    } catch (err) {
      const hit = await cache.match(url.href, { ignoreSearch: true })
        || (e.request.mode === 'navigate' && await cache.match('index.html'));
      if (hit) return hit;
      throw err;
    }
  })());
});
