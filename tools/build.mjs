// Erzeugt sw.js mit der vollständigen Liste aller Dateien für den Offline-Betrieb.
// Die Cache-Version ergibt sich aus einem Hash über alle Inhalte – jede Änderung
// führt automatisch zu einem sauberen Update auf dem iPad.
// Aufruf: node tools/build.mjs   (Prüfen ohne Schreiben: node tools/build.mjs --check)
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative, sep } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const INCLUDE = ['index.html', 'manifest.webmanifest', 'styles', 'src', 'audio/voice', 'audio/inst', 'icons'];
const files = [];
const walk = p => {
  const full = join(ROOT, p);
  if (statSync(full).isDirectory()) readdirSync(full).sort().forEach(f => walk(join(p, f)));
  else if (!p.endsWith('index.json') && !p.endsWith('.DS_Store')) files.push(p.split(sep).join('/'));
};
INCLUDE.forEach(walk);

const hash = createHash('sha256');
for (const f of files) { hash.update(f); hash.update(readFileSync(join(ROOT, f))); }
const version = hash.digest('hex').slice(0, 10);

const sw = `// AUTOMATISCH ERZEUGT von tools/build.mjs – nicht von Hand bearbeiten.
// Offline-Strategie: Beim Installieren wird alles Nötige in den Cache gelegt
// (ca. ${Math.round(files.reduce((a, f) => a + statSync(join(ROOT, f)).size, 0) / 1024)} KB). Danach kommt alles aus dem Cache – schnell und ohne Internet.
const CACHE = 'tupfelland-${version}';
const ASSETS = ${JSON.stringify(['./', ...files], null, 1)};

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('tupfelland-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => (req.mode === 'navigate' ? caches.match('./') : Response.error())))
  );
});
`;

const target = join(ROOT, 'sw.js');
if (process.argv.includes('--check')) {
  let cur = '';
  try { cur = readFileSync(target, 'utf8'); } catch {}
  if (cur !== sw) { console.error('sw.js ist veraltet – bitte "node tools/build.mjs" ausführen.'); process.exit(1); }
  console.log(`sw.js aktuell (${files.length} Dateien, Version ${version}).`);
} else {
  writeFileSync(target, sw);
  console.log(`sw.js geschrieben: ${files.length} Dateien, Version ${version}.`);
}
