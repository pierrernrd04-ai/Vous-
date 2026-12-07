// Génère sw.js : liste des fichiers de l'app et version calculée sur leur contenu.
// Usage : node tools/build-sw.mjs (depuis apps/caricature), avant chaque déploiement.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const skip = new Set(['sw.js', 'netlify.toml', 'README.md']);
const walk = (d) => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  if (n.startsWith('.') || n === 'tools') return [];
  return statSync(p).isDirectory() ? walk(p) : [relative(root, p).split(sep).join('/')];
});
const files = walk(root).filter((f) => !skip.has(f)).sort();
const heavy = files.filter((f) => f.startsWith('models/') || f.startsWith('vendor/wasm/'));
const shell = files.filter((f) => !heavy.includes(f));
const h = createHash('sha256');
for (const f of files) h.update(f).update(readFileSync(join(root, f)));
const version = h.digest('hex').slice(0, 12);

const sw = `// Généré par tools/build-sw.mjs : ne pas modifier à la main.
const VERSION = '${version}';
const SHELL = 'gt-shell-' + VERSION;
const MODELS = 'gt-models-1';
const SHELL_FILES = ${JSON.stringify(['./', ...shell], null, 0)};
const MODEL_FILES = ${JSON.stringify(heavy)};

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
`;
writeFileSync(join(root, 'sw.js'), sw);
console.log(`sw.js : version ${version}, ${shell.length} fichiers + ${heavy.length} modèles`);
