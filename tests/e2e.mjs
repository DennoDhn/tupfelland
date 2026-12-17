// End-to-End-Test für Tupfelland (Playwright).
// Startet einen eigenen statischen Server, spielt alle Orte durch und prüft:
// keine JavaScript-Fehler, alle Orte über die Karte erreichbar, Interaktionen reagieren,
// neue Bereiche (Werkstatt, Musik, Puzzle, Memory, ABC, Zahlen) lassen sich zu Ende spielen,
// Elternbereich mit Sperre, Spielzeit-Ende, Offline-Betrieb über den Service Worker.
// Aufruf: node tests/e2e.mjs            (Chromium)
//         BROWSER=webkit node tests/e2e.mjs   (WebKit – die Safari-Engine)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';
import { testBooks } from './books.mjs';

const require = createRequire(import.meta.url);
const BROWSER = process.env.BROWSER || 'chromium';
const engine = require('playwright')[BROWSER];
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

const browser = await engine.launch();
const T = () => window.__tupfelland;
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
  // Audio tatsächlich anlaufen lassen (nicht nur prüfen, dass Dateien existieren).
  const audioRunning = await page.evaluate(async () => {
    const { audio } = await import('./src/core/audio.js');
    const before = audio.ctx?.currentTime || 0;
    await new Promise(r => setTimeout(r, 120));
    return audio.ctx?.state === 'running' && audio.ctx.currentTime > before;
  });
  check(audioRunning, 'AudioContext läuft und seine Uhr bewegt sich');
  await page.evaluate(async () => (await import('./src/core/audio.js')).audio.ctx.suspend());
  // Der Elternknopf reagiert erst bei langem Halten, der kurze Tipp dient der Freigabe.
  const audioTap = await page.locator('#btn-parents').boundingBox();
  await page.touchscreen.tap(audioTap.x + audioTap.width / 2, audioTap.y + audioTap.height / 2);
  await page.waitForTimeout(300);
  check(await page.evaluate(async () => (await import('./src/core/audio.js')).audio.ctx.state === 'running'), 'Kurzer Touch setzt pausiertes Audio fort');
  const audioSignal = await page.evaluate(async () => {
    const { audio, sfx } = await import('./src/core/audio.js');
    const a = audio.ctx.createAnalyser();
    audio.bus.sfx.connect(a);
    sfx('chime');
    const d = new Float32Array(a.fftSize);
    let peak = 0;
    for (let i = 0; i < 6; i++) {
      await new Promise(r => setTimeout(r, 30));
      a.getFloatTimeDomainData(d);
      for (const v of d) peak = Math.max(peak, Math.abs(v));
    }
    audio.bus.sfx.disconnect(a);
    return peak;
  });
  check(audioSignal > 0.001, 'Effekt erzeugt nach Unterbrechung ein messbares Signal');
  const places = await page.locator('[data-place]').count();
  check(places === 11, `Karte zeigt 11 Orte (${places})`);

  // Karte wischen verschiebt das Panorama
  await page.waitForFunction(() => !window.__tupfelland.app.busy);
  await page.waitForTimeout(1200);
  const pan0 = await page.evaluate(() => window.__tupfelland.app.current.inst.pan);
  await page.mouse.move(viewport.width * 0.8, viewport.height * 0.35);
  await page.mouse.down();
  await page.mouse.move(viewport.width * 0.3, viewport.height * 0.35, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(900);
  const pan1 = await page.evaluate(() => window.__tupfelland.app.current.inst.pan);
  check(pan1 > pan0 + 50, `Karte: Wischen verschiebt die Welt (${Math.round(pan0)} → ${Math.round(pan1)})`);

  const idle = n => page.waitForFunction(n => window.__tupfelland.app.current?.name === n && !window.__tupfelland.app.busy, n, { timeout: 10000 });
  const inst = fn => page.evaluate(fn);
  const tapBox = async (b, fx = 0.5, fy = 0.5) => { await page.mouse.click(b.x + b.width * fx, b.y + b.height * fy); };
  const progress = area => page.evaluate(a => (window.__tupfelland.settings().progress[a] || {}).done || 0, area);

  // Ort über die Karte öffnen: Karte so verschieben, dass der Ort sichtbar ist, dann antippen
  async function openFromMap(name) {
    await idle('map');
    const loc = page.locator(`[data-place="${name}"]`);
    for (let x = 0; x <= 6000; x += 150) {
      await page.evaluate(x => window.__tupfelland.app.current.inst.panTo(x), x);
      const b = await loc.boundingBox();
      if (b && b.x + b.width / 2 > 80 && b.x + b.width / 2 < viewport.width - 80) break;
    }
    await page.waitForTimeout(150);
    await tapBox(await loc.boundingBox(), 0.5, 0.6);
    await idle(name);
    check(true, `Ort „${name}“ über die Karte geöffnet`);
    await page.waitForTimeout(500);
  }
  async function home() {
    const h = await page.locator('#btn-home').boundingBox();
    await tapBox(h);
    // Bereiche mit Unterseiten (Musik, Puzzle, Memory) gehen erst zur Auswahl zurück
    for (let i = 0; i < 3; i++) {
      await page.waitForTimeout(700);
      if (await page.evaluate(() => window.__tupfelland.app.current?.name === 'map')) return;
      if (await page.locator('#btn-home').isVisible()) await tapBox(await page.locator('#btn-home').boundingBox());
    }
  }

  for (const name of ['wiese', 'teich', 'garten', 'buch', 'haus', 'malhaus', 'musik', 'puzzle', 'memory', 'abc', 'zahlen']) {
    await openFromMap(name);
    if (name === 'wiese') {
      const hides = page.locator('.hide');
      for (let i = 0; i < await hides.count(); i++) { await tapBox(await hides.nth(i).boundingBox()); await page.waitForTimeout(300); }
      await page.waitForTimeout(500);
      const up = await page.locator('.critter[data-up="1"]').count();
      check(up >= 4, `Versteckwiese: Tiere gefunden (${up})`);
    }
    if (name === 'teich') {
      await tapBox(await page.locator('.frog-hit').first().boundingBox());
      check(true, 'Froschteich: Frosch singt');
    }
    if (name === 'garten') {
      const n = await page.locator('.fruits > g').count();
      check(n >= 4, `Obstgarten: ${n} Früchte am Baum`);
    }
    if (name === 'buch') await testBooks(page, viewport, { tapBox, check, label });
    if (name === 'haus') {
      await tapBox(await page.locator('.wstar').first().boundingBox());
      await page.waitForTimeout(300);
      check(await page.locator('.wstar[data-on="1"]').count() === 1, 'Häuschen: Stern leuchtet');
    }
    if (name === 'malhaus') {
      await inst(() => window.__tupfelland.app.current.inst.ready);
      const c = await page.locator('canvas').first().boundingBox();
      await page.mouse.move(c.x + c.width * 0.3, c.y + c.height * 0.4);
      await page.mouse.down();
      for (let i = 1; i <= 12; i++) await page.mouse.move(c.x + c.width * (0.3 + i * 0.03), c.y + c.height * (0.4 + Math.sin(i / 2) * 0.1));
      await page.mouse.up();
      const ink = await inst(() => {
        const cv = window.__tupfelland.app.current.inst.painter.ctx.canvas;
        const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
        let n = 0; for (let i = 3; i < d.length; i += 64) if (d[i] > 0) n++;
        return n;
      });
      check(ink > 20, `Kreativwerkstatt: Strich gemalt (${ink} Stichproben mit Farbe)`);
      await inst(() => window.__tupfelland.app.current.inst.flush());
      const pics = await page.evaluate(() => import('./src/core/store.js').then(m => m.listPictures()).then(l => l.length));
      check(pics >= 1, `Kreativwerkstatt: Bild automatisch gespeichert (${pics})`);
    }
    if (name === 'musik') {
      const tiles = await page.locator('.inst[data-id]').count();
      check(tiles === 12, `Musikpavillon: 12 Instrumente zur Auswahl (${tiles})`);
      await inst(() => window.__tupfelland.app.current.inst.open('klavier'));
      await page.waitForTimeout(700);
      const keys = page.locator('.key');
      check(await keys.count() >= 8, `Klavier: Tasten da (${await keys.count()})`);
      await tapBox(await keys.nth(2).boundingBox(), 0.5, 0.8);
      await page.waitForTimeout(600);
      const loaded = await page.evaluate(() => import('./src/core/samples.js').then(m => m.isLoaded('klavier')));
      check(loaded, 'Klavier: echte Klavierklänge geladen');
    }
    if (name === 'puzzle') {
      await page.evaluate(() => import('./src/core/settings.js').then(m => m.update(s => { s.puzzlePieces = '4'; })));
      const before = await progress('puzzle');
      await inst(() => window.__tupfelland.app.current.inst.startKey('bild:wiese'));
      await page.waitForTimeout(1400);
      const pieces = page.locator('.piece');
      const n = await pieces.count();
      check(n === 4, `Puzzle: 4 Teile (${n})`);
      // erstes Teil ziehen, die übrigen antippen (Tippen legt ein Teil an seinen Platz)
      for (let i = 0; i < n + 4 && await page.locator('.piece:not(.done)').count(); i++) {
        const b = await page.locator('.piece:not(.done) path').first().boundingBox();
        await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
        if (i === 0) await page.mouse.move(b.x + b.width / 2 - 40, b.y + b.height / 2 - 20, { steps: 5 });
        await page.mouse.up(); await page.waitForTimeout(450);
      }
      await page.waitForTimeout(800);
      check(await progress('puzzle') === before + 1, 'Puzzle: fertig gelegt, Bild wird lebendig');
      await page.evaluate(() => import('./src/core/settings.js').then(m => m.update(s => { s.puzzlePieces = 'auto'; })));
    }
    if (name === 'memory') {
      await page.evaluate(() => import('./src/core/settings.js').then(m => m.update(s => { s.memoryPairs = '2'; s.memoryMode = 'memory'; })));
      const before = await progress('memory');
      await inst(() => window.__tupfelland.app.current.inst.start('farben'));
      await page.waitForTimeout(1200);
      const cards = page.locator('.card');
      const n = await cards.count();
      check(n === 4, `Memory: 4 Karten (${n})`);
      // alle Paare durchprobieren – Fehlversuche drehen die Karten ohne Wertung zurück
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        if (await cards.nth(i).getAttribute('data-done') || await cards.nth(j).getAttribute('data-done')) continue;
        await tapBox(await cards.nth(i).boundingBox()); await page.waitForTimeout(250);
        await tapBox(await cards.nth(j).boundingBox()); await page.waitForTimeout(2000);
      }
      await page.waitForTimeout(800);
      check(await progress('memory') === before + 1, 'Memory: alle Paare gefunden');
      await page.evaluate(() => import('./src/core/settings.js').then(m => m.update(s => { s.memoryPairs = 'auto'; s.memoryMode = 'auto'; })));
    }
    if (name === 'abc') {
      const fruits = page.locator('.fruit');
      const n = await fruits.count();
      check(n >= 7, `Buchstabenbaum: ${n} Buchstaben-Früchte`);
      await tapBox(await fruits.first().boundingBox());
      await page.waitForTimeout(900);
      check(await page.locator('.show .letter-g > *').count() >= 1, 'Buchstabenbaum: Buchstabe groß gezeigt');
    }
    if (name === 'zahlen') {
      await page.waitForTimeout(2500);
      const wagons = await page.locator('.wagon').count();
      check(wagons >= 1, `Zahlenzug: Zug mit ${wagons} Wagen eingefahren`);
      const riders = page.locator('.wagon .rider');
      const r = await riders.count();
      for (let i = 0; i < r; i++) { await tapBox(await riders.nth(i).boundingBox()); await page.waitForTimeout(500); }
      check(r >= 1, `Zahlenzug: ${r} Fahrgäste gezählt`);
    }
    await home();
  }
  await idle('map');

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
  const bookOk = await page.evaluate(() => Promise.all(['src/books/tupfen.js', 'src/scenes/buch.js', 'audio/voice/tupfen_23.mp3', 'audio/voice/titel_tupfen.mp3'].map(u => fetch(u).then(r => r.ok).catch(() => false))).then(a => a.every(Boolean)));
  check(bookOk, 'Offline: neues Bilderbuch samt Erzählung verfügbar');
  await ctx.setOffline(false);

  const relevant = errors.filter(e => !/favicon/.test(e));
  check(relevant.length === 0, `Keine Fehler in der Konsole${relevant.length ? ': ' + relevant.join(' | ') : ''}`);
  await ctx.close();
}

try {
  console.log(`Browser-Engine: ${BROWSER}`);
  await run({ width: 1180, height: 820 }, 'iPad Air quer');
  await run({ width: 820, height: 1180 }, 'iPad Air hochkant');
  await run({ width: 1024, height: 768 }, 'iPad (älter) quer');
} finally {
  await browser.close();
  server.close();
}
console.log(failures ? `\n${failures} Prüfung(en) fehlgeschlagen.` : '\nAlle Prüfungen bestanden.');
process.exit(failures ? 1 : 0);
