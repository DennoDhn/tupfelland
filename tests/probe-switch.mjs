// Messung (kein Bestehen/Durchfallen): Trifft ein Tipp auf die Mitte bzw. den Knopf eines
// Elternbereich-Schalters wirklich das Eingabefeld? Gibt das Ergebnis je Engine aus.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const BROWSER = process.env.BROWSER || 'chromium';
const engine = require('playwright')[BROWSER];
const ROOT = new URL('..', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  try { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
    const f = normalize(join(ROOT, p)); const body = await readFile(f);
    res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, r));
const b = await engine.launch();
const ctx = await b.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true });
const p = await ctx.newPage();
await p.goto(`http://localhost:${server.address().port}/`);
await p.waitForFunction(() => window.__tupfelland);
await p.evaluate(async () => (await import('./src/parents/parents.js')).openParents({}));
await p.evaluate(() => { const k = document.querySelector('.gate .q b').textContent.split(' – '); const W = ['null','eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun']; k.forEach(w => document.querySelector(`.gate [data-n="${W.indexOf(w)}"]`).click()); });
await p.waitForTimeout(500);
const info = await p.evaluate(() => { const i = document.querySelector('[data-toggle="mute-music"]'); const a = i.getBoundingClientRect(), t = i.parentNode.getBoundingClientRect();
  const at = (fx) => { const e = document.elementFromPoint(t.x + t.width * fx, t.y + t.height / 2); return e === i ? 'INPUT' : e.tagName + '.' + e.className; };
  return { input: [Math.round(a.width), Math.round(a.height)], toggle: [t.width, t.height], hitLeft: at(0.2), hitCenter: at(0.5), hitKnobOn: at(0.75) }; });
const r = await p.evaluate(() => { const r = document.querySelector('[data-toggle="mute-music"]').parentNode.getBoundingClientRect(); return [r.x + r.width * 0.75, r.y + r.height / 2]; });
const before = await p.locator('[data-toggle="mute-music"]').isChecked();
await p.touchscreen.tap(r[0], r[1]); await p.waitForTimeout(200);
const after = await p.locator('[data-toggle="mute-music"]').isChecked();
console.log(`PROBE ${BROWSER}: Schalter ${JSON.stringify(info)} · Tipp auf den Knopf: ${before} → ${after}`);
await b.close(); server.close();
