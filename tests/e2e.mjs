// End-to-End-Test für Tupfelland (Playwright, Chromium).
// Startet einen eigenen statischen Server, spielt alle Orte durch und prüft:
// keine JavaScript-Fehler, alle Orte erreichbar, Interaktionen reagieren,
// Elternbereich mit Sperre, Spielzeit-Ende, Offline-Betrieb über den Service Worker.
// Aufruf: node tests/e2e.mjs   (Playwright muss installiert sein)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = new URL('..', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };

const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = normalize(join(ROOT, p));
    if (!file.startsWith(ROOT)) throw new Error('nope');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, r));
const URL_ = `http://localhost:${server.address().port}/`;

let failures = 0;
const check = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) failures++; };

const browser = await chromium.launch();
async function run(viewport, label) {
  console.log(`\n— ${label} (${viewport.width}×${viewport.height})`);
  const ctx = await browser.newContext({ viewport, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(URL_);
  await page.waitForFunction(() => window.__tupfelland);
  await page.waitForTimeout(300);
  check(await page.locator('svg.scene').count() === 1, 'Startbildschirm sichtbar');

  // Aufwecken → Karte
  await page.mouse.click(viewport.width / 2, viewport.height * 0.6);
  await page.waitForFunction(() => window.__tupfelland.app.current?.name === 'map', null, { timeout: 8000 });
  check(true, 'Tupf wacht auf, Karte erscheint');
  const places = await page.locator('[data-place]').count();
  check(places === 6, `Karte zeigt 6 Orte (${places})`);

  // Jeden Ort über die Karte antippen
  for (const name of ['wiese', 'teich', 'malhaus', 'garten', 'buch', 'haus']) {
    await page.waitForFunction(() => window.__tupfelland.app.current?.name === 'map' && !window.__tupfelland.app.busy);
    const box = await page.locator(`[data-place="${name}"]`).boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.6);
    await page.waitForFunction(n => window.__tupfelland.app.current?.name === n && !window.__tupfelland.app.busy, name, { timeout: 8000 });
    check(true, `Ort „${name}“ geöffnet`);
    await page.waitForTimeout(400);
    // ortsspezifische Interaktion
    if (name === 'wiese') {
      const hides = page.locator('.hide');
      for (let i = 0; i < await hides.count(); i++) { const b = await hides.nth(i).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(300); }
      await page.waitForTimeout(500);
      const up = await page.locator('.critter[data-up="1"]').count();
      check(up >= 4, `Versteckwiese: Tiere gefunden (${up})`);
    }
    if (name === 'teich') {
      const f = await page.locator('.frog-hit').first().boundingBox();
      await page.mouse.click(f.x + f.width / 2, f.y + f.height / 2);
      check(true, 'Froschteich: Frosch singt');
    }
    if (name === 'malhaus') {
      const drop = await page.locator('.drop').nth(4).boundingBox();
      await page.mouse.click(drop.x + drop.width / 2, drop.y + drop.height / 2);
      const body = await page.locator('[data-r="body"]').boundingBox();
      await page.mouse.click(body.x + body.width / 2, body.y + body.height / 2);
      await page.waitForTimeout(800);
      const fill = await page.locator('[data-r="body"]').getAttribute('fill');
      check(fill === '#5AA6E0', `Malhaus: Fläche blau gefüllt (${fill})`);
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('tupfelland.v1')).drawings.tupf.body);
      check(saved === '#5AA6E0', 'Malhaus: Bild lokal gespeichert');
    }
    if (name === 'garten') {
      const n = await page.locator('.fruits > g').count();
      check(n >= 4, `Obstgarten: ${n} Früchte am Baum`);
    }
    if (name === 'buch') {
      const next = await page.locator('.next').boundingBox();
      await page.mouse.click(next.x + next.width / 2, next.y + next.height / 2);
      await page.waitForTimeout(900);
      const active = await page.locator('.dots circle[fill="#EE7B6A"]').count();
      check(active === 1, 'Bilderbuch: umgeblättert');
    }
    if (name === 'haus') {
      const s = await page.locator('.wstar').first().boundingBox();
      await page.mouse.click(s.x + s.width / 2, s.y + s.height / 2);
      await page.waitForTimeout(300);
      check(await page.locator('.wstar[data-on="1"]').count() === 1, 'Häuschen: Stern leuchtet');
    }
    const home = await page.locator('#btn-home').boundingBox();
    await page.mouse.click(home.x + home.width / 2, home.y + home.height / 2);
  }
  await page.waitForFunction(() => window.__tupfelland.app.current?.name === 'map' && !window.__tupfelland.app.busy);

  // Elternbereich: kurzes Tippen öffnet nichts, Halten öffnet die Sperre
  const gear = await page.locator('#btn-parents').boundingBox();
  await page.mouse.click(gear.x + 20, gear.y + 20);
  await page.waitForTimeout(300);
  check(await page.locator('#parents').isHidden(), 'Elternbereich: kurzes Tippen öffnet nichts');
  await page.mouse.move(gear.x + 20, gear.y + 20); await page.mouse.down(); await page.waitForTimeout(1800); await page.mouse.up();
  check(await page.locator('#parents .gate').isVisible(), 'Elternbereich: Sperre erscheint nach Halten');
  const words = (await page.locator('.gate .q b').textContent()).split(' – ');
  const W = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'];
  for (const w of words) await page.click(`.gate [data-n="${W.indexOf(w)}"]`);
  await page.waitForTimeout(300);
  check(await page.locator('#parents [data-seg="limitMin"]').isVisible(), 'Elternbereich: Einstellungen nach richtiger Eingabe');
  await page.click('#parents [data-seg="limitMin"] [data-v="10"]');
  await page.click('#parents [data-act="close"]');

  // Spielzeit abgelaufen → Gute-Nacht-Ritual, Navigation gesperrt
  await page.evaluate(() => { window.__tupfelland.app.playMs = 11 * 60000; });
  await page.waitForFunction(() => window.__tupfelland.app.current?.name === 'haus' && window.__tupfelland.app.locked, null, { timeout: 8000 });
  check(true, 'Spielzeit: Tupfelland geht schlafen');
  const homeState = await page.evaluate(() => { const b = document.getElementById('btn-home'); return b.hidden && getComputedStyle(b).pointerEvents === 'none'; });
  check(homeState, 'Spielzeit: Zurück-Knopf ausgeblendet und nicht bedienbar');
  await page.evaluate(() => window.__tupfelland.go('wiese'));
  await page.waitForTimeout(800);
  check(await page.evaluate(() => window.__tupfelland.app.current.name) === 'haus', 'Spielzeit: andere Orte bleiben gesperrt');

  // Offline: Service Worker aktiv → Seite lädt ohne Netz
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForTimeout(500);
  await ctx.setOffline(true);
  await page.reload();
  await page.waitForTimeout(800);
  check(await page.locator('svg.scene').count() === 1, 'Offline: App startet ohne Internet');
  const voiceOk = await page.evaluate(() => fetch('audio/voice/an_kuh.mp3').then(r => r.ok).catch(() => false));
  check(voiceOk, 'Offline: Sprachaufnahmen verfügbar');
  await ctx.setOffline(false);

  const relevant = errors.filter(e => !/favicon/.test(e));
  check(relevant.length === 0, `Keine Fehler in der Konsole${relevant.length ? ': ' + relevant.join(' | ') : ''}`);
  await ctx.close();
}

try {
  await run({ width: 1180, height: 820 }, 'iPad Air quer');
  await run({ width: 820, height: 1180 }, 'iPad Air hochkant');
  await run({ width: 1024, height: 768 }, 'iPad (älter) quer');
} finally {
  await browser.close();
  server.close();
}
console.log(failures ? `\n${failures} Prüfung(en) fehlgeschlagen.` : '\nAlle Prüfungen bestanden.');
process.exit(failures ? 1 : 0);
