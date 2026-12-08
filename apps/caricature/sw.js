// Généré par tools/build-sw.mjs : ne pas modifier à la main.
const VERSION = 'fd3207bf7d7e';
const SHELL = 'gt-shell-' + VERSION;
const MODELS = 'gt-models-1';
const SHELL_FILES = ["./","app.js","canonical.js","fonts.css","fonts/Anton-400-latin-ext.woff2","fonts/Anton-400-latin.woff2","fonts/Caveat-600-latin-ext.woff2","fonts/Caveat-600-latin.woff2","fonts/Cinzel-700-latin-ext.woff2","fonts/Cinzel-700-latin.woff2","fonts/DMSans-400-latin-ext.woff2","fonts/DMSans-400-latin.woff2","fonts/DMSans-500-latin-ext.woff2","fonts/DMSans-500-latin.woff2","fonts/DMSans-700-latin-ext.woff2","fonts/DMSans-700-latin.woff2","fonts/Fraunces-600-latin-ext.woff2","fonts/Fraunces-600-latin.woff2","fonts/Fraunces-800-latin-ext.woff2","fonts/Fraunces-800-latin.woff2","fonts/PlayfairDisplay-400i-latin-ext.woff2","fonts/PlayfairDisplay-400i-latin.woff2","fonts/PlayfairDisplay-700-latin-ext.woff2","fonts/PlayfairDisplay-700-latin.woff2","fonts/Rye-400-latin-ext.woff2","fonts/Rye-400-latin.woff2","fonts/SpecialElite-400-latin-ext.woff2","fonts/SpecialElite-400-latin.woff2","frames.js","geometry.js","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon.svg","icons/maskable-512.png","index.html","manifest.webmanifest","render-worker.js","stickers-themes.js","stickers.js","style.css","vendor/vision_bundle.mjs"];
const MODEL_FILES = ["models/face_landmarker.task","models/selfie_segmenter.tflite","vendor/wasm/vision_wasm_internal.js","vendor/wasm/vision_wasm_internal.wasm"];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    await c.addAll(SHELL_FILES.map((u) => new Request(u, { cache: 'reload' })));
    await self.skipWaiting();
    // Les modèles (13 Mo) sont mis en cache au premier usage, par le gestionnaire fetch.
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== SHELL && k !== MODELS) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const path = url.pathname.slice(new URL(self.registration.scope).pathname.length);
  const isModel = MODEL_FILES.includes(path);
  e.respondWith((async () => {
    const c = await caches.open(isModel ? MODELS : SHELL);
    const hit = await c.match(req.mode === 'navigate' ? './' : req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const r = await fetch(req);
      if (r.ok && r.type === 'basic') c.put(req, r.clone());
      return r;
    } catch (err) {
      const fb = req.mode === 'navigate' && (await c.match('./'));
      if (fb) return fb;
      throw err;
    }
  })());
});
