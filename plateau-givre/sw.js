// Service worker : l'appli marche hors ligne au supermarché (réseau d'abord, cache en secours).
const CACHE = 'plateau-givre-v6';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'data.js', 'illus.js', 'icon.svg', 'icon-192.png', 'apple-touch-icon.png', 'manifest.webmanifest',
  'img/comte.jpg', 'img/truffe.jpg', 'img/montdor.jpg', 'img/roquefort.jpg', 'img/mimolette.jpg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const fonts = url.host === 'fonts.googleapis.com' || url.host === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !fonts) return;
  if (url.pathname.endsWith('.mp4')) return; // vidéos : lecture directe par le navigateur (requêtes partielles)
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
