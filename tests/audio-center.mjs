// Browser-Test für Ton-Einstellungen und Audio-Hilfe (Playwright, Chromium und WebKit).
// Prüft u. a.: Schalter reagieren auf Tippen in ihrer sichtbaren Mitte (der WebKit-Fehler bis 2.1.0),
// Stummschalten wirkt auf die Engine, kaputte Speicherstände werden repariert, ohne Spielstände
// anzutasten, Ton-Tests messen ein Signal, Dateiprüfung erkennt fehlende/beschädigte Dateien und
// repariert sie im Offline-Speicher, Bericht, Hintergrund/Vordergrund.
// Hinweis: gemessen wird das Signal in der Klang-Engine, nicht der Lautsprecher.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const BROWSER = process.env.BROWSER || 'chromium';
const engine = require('playwright')[BROWSER];
const ROOT = new URL('..', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
let breakFile = null; // Server liefert diese Datei mit 404 (simuliert fehlende Datei)
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (breakFile && p === '/' + breakFile) throw new Error('weg');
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

async function openParents(page) {
  const gear = await page.locator('#btn-parents').boundingBox();
  await page.mouse.move(gear.x + 20, gear.y + 20); await page.mouse.down(); await page.waitForTimeout(1800); await page.mouse.up();
  const words = (await page.locator('.gate .q b').textContent()).split(' – ');
  const W = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'];
  for (const w of words) await page.click(`.gate [data-n="${W.indexOf(w)}"]`);
  await page.waitForSelector('#parents [data-act=audio-center]');
}
const engineState = page => page.evaluate(async () => {
  const { audio } = await import('./src/core/audio.js');
  return { state: audio.ctx?.state, muted: { ...audio.muted }, music: audio.bus.music?.gain.value, voice: audio.bus.voice?.gain.value, sfx: audio.bus.sfx?.gain.value };
});

async function run(label, { sw }) {
  console.log(`\n— ${label} —`);
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, serviceWorkers: sw ? 'allow' : 'block' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('dialog', d => d.accept());

  // Kaputter Speicherstand einer älteren Version – Spielstände müssen überleben.
  await page.addInitScript(() => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('tupfelland.v1', JSON.stringify({
      vol: { music: null, sfx: 'kaputt', voice: 0.9 }, muted: { music: 'nein', sfx: false, voice: true },
      books: { tupfen: 4 }, progress: { wiese: { pos: 3, ok: 2 } }, stage: 'staunen', orchardRounds: 7,
    }));
  });
  await page.goto(URL_);
  await page.waitForFunction(() => window.__tupfelland?.app.current?.name === 'start');
  const s0 = await page.evaluate(() => window.__tupfelland.settings());
  check(s0.vol.music === 0.5 && s0.vol.sfx === 0.8 && s0.vol.voice === 0.9, `Speicherstand: ungültige Lautstärken repariert (${JSON.stringify(s0.vol)})`);
  check(s0.muted.music === false && s0.muted.voice === true, 'Speicherstand: Stumm-Werte bereinigt, gültige Wahl (Sprache aus) bleibt');
  check(s0.books.tupfen === 4 && s0.progress.wiese.pos === 3 && s0.stage === 'staunen' && s0.orchardRounds === 7, 'Speicherstand: Lesezeichen, Fortschritt, Stufe bleiben erhalten');

  // Erste Berührung startet die Engine
  await page.touchscreen.tap(590, 600);
  // Ein frisch gestarteter Browser braucht für den allerersten Audio-Start mitunter länger.
  const firstOk = await page.waitForFunction(async () => (await import('./src/core/audio.js')).audio.ctx?.state === 'running', null, { timeout: 4000, polling: 100 }).then(() => true, () => false);
  if (!firstOk) console.log('  Diagnose:', JSON.stringify(await page.evaluate(async () => { const m = await import('./src/core/audio.js'); return { status: m.audioStatus(), log: m.audioLog() }; })));
  check(firstOk, 'Engine läuft nach erster Berührung');
  await page.waitForFunction(() => !window.__tupfelland.app.busy && window.__tupfelland.app.current?.name === 'map', null, { timeout: 8000 }).catch(() => {});

  await openParents(page);
  // Schalter in ihrer sichtbaren Mitte antippen (Finger) – der eigentliche 2.1.0-Fehler in Safari.
  for (const k of ['voice', 'music', 'sfx']) {
    const sel = `#parents [data-toggle="mute-${k}"]`;
    await page.locator(sel).locator('xpath=..').scrollIntoViewIfNeeded();
    const box = await page.locator(sel).locator('xpath=..').boundingBox();
    const before = await page.locator(sel).isChecked();
    await page.touchscreen.tap(box.x + box.width * 0.75, box.y + box.height / 2);
    await page.waitForTimeout(250);
    const after = await page.locator(sel).isChecked();
    const st = await engineState(page);
    const stored = await page.evaluate(k => JSON.parse(localStorage.getItem('tupfelland.v1')).muted[k], k);
    check(after === !before && st.muted[k] === !after && stored === !after, `Schalter ${k}: Tippen schaltet um (${before} → ${after}), Engine und Speicher folgen`);
    if (!after) { // wieder einschalten (mit der Maus, Mitte)
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForTimeout(250);
      check(await page.locator(sel).isChecked(), `Schalter ${k}: Klick in die Mitte schaltet wieder ein`);
    }
  }
  const g = await engineState(page);
  check(g.voice > 0 && g.music > 0 && g.sfx > 0, `Alle Kanäle an: Pegel der Engine > 0 (${[g.music, g.sfx, g.voice].map(v => v.toFixed(2)).join(', ')})`);
  // Ein anderer Schalter (Ruhiger Modus) – gilt für alle Schalter des Elternbereichs
  const calm = page.locator('#parents [data-toggle="calm"]');
  await calm.locator('xpath=..').scrollIntoViewIfNeeded();
  const cb = await calm.locator('xpath=..').boundingBox();
  await page.touchscreen.tap(cb.x + cb.width / 2, cb.y + cb.height / 2);
  await page.waitForTimeout(200);
  check(await page.evaluate(() => window.__tupfelland.settings().calm) === true, 'Schalter „Ruhiger Modus“: Tippen in die Mitte wirkt');
  await page.touchscreen.tap(cb.x + cb.width / 2, cb.y + cb.height / 2);

  // „Ton testen“ baut die Engine nicht mehr neu auf
  const gen0 = await page.evaluate(async () => (await import('./src/core/audio.js')).audio.generation);
  await page.click('#parents [data-act=audio-test]');
  await page.waitForTimeout(700);
  const gen1 = await page.evaluate(async () => (await import('./src/core/audio.js')).audio.generation);
  check(gen0 === gen1, '„Ton testen“ lässt die laufende Engine in Ruhe');

  // Audio-Hilfe
  await page.click('#parents [data-act=audio-center]');
  await page.waitForSelector('.ac-status b');
  await page.waitForFunction(() => document.querySelector('.ac-status b').textContent !== 'Wird geprüft …');
  const head = await page.locator('.ac-status b').textContent();
  check(/bereit|Fast alles/.test(head), `Audio-Hilfe: Status „${head}“`);
  for (const k of ['voice', 'music', 'inst', 'sfx']) {
    await page.click(`[data-test="${k}"]`);
    await page.waitForFunction(k => !document.querySelector(`[data-test="${k}"]`).disabled && document.querySelector(`[data-test-res="${k}"]`).textContent !== 'läuft …', k, { timeout: 15000 });
    const res = await page.locator(`[data-test-res="${k}"]`).textContent();
    check(/Ton erzeugt/.test(res), `Ton-Test ${k}: ${res}`);
  }
  // Stummgeschaltet → Test meldet es verständlich
  await page.evaluate(async () => { const S = await import('./src/core/settings.js'); S.update(s => { s.muted.voice = true; }); });
  await page.click('[data-test="voice"]');
  await page.waitForFunction(() => /ausgeschaltet/.test(document.querySelector('[data-test-res="voice"]').textContent));
  check(true, 'Ton-Test Sprache: meldet „ausgeschaltet“, wenn Sprache stumm ist');

  // Alles stumm → automatische Reparatur schaltet wieder ein, Spielstände bleiben
  await page.evaluate(async () => { const S = await import('./src/core/settings.js'); S.update(s => { s.muted = { music: true, sfx: true, voice: true }; }); });
  await page.click('[data-ac=auto]');
  await page.waitForFunction(() => !document.querySelector('[data-ac=auto]').disabled && document.querySelector('[data-ac-msg]').textContent.length > 20, null, { timeout: 60000 });
  const msg = await page.locator('[data-ac-msg]').textContent();
  const s1 = await page.evaluate(() => window.__tupfelland.settings());
  check(!s1.muted.music && !s1.muted.sfx && !s1.muted.voice, `Automatisch reparieren: Ton wieder an („${msg.slice(0, 120)}…“)`);
  check(s1.books.tupfen === 4 && s1.progress.wiese.pos === 3 && s1.orchardRounds === 7, 'Automatisch reparieren: Spielstände unverändert');
  check((await engineState(page)).state === 'running', 'Automatisch reparieren: Engine läuft');

  // Neu starten / freigeben
  await page.click('[data-ac=rebuild]');
  await page.waitForFunction(() => /neu gestartet/i.test(document.querySelector('[data-ac-msg]').textContent));
  check((await engineState(page)).state === 'running', 'Klang-Engine neu starten: läuft wieder');
  await page.evaluate(async () => (await import('./src/core/audio.js')).audio.ctx.suspend());
  await page.click('[data-ac=resume]');
  await page.waitForFunction(() => /freigegeben|noch/.test(document.querySelector('[data-ac-msg]').textContent));
  check((await engineState(page)).state === 'running', 'Ton freigeben: pausierte Engine läuft wieder');

  // Zurücksetzen auf Standard
  await page.evaluate(async () => { const S = await import('./src/core/settings.js'); S.update(s => { s.vol.music = 0.1; s.muted.sfx = true; }); });
  await page.click('[data-ac=defaults]');
  await page.waitForFunction(() => /Standard/.test(document.querySelector('[data-ac-msg]').textContent));
  const s2 = await page.evaluate(() => window.__tupfelland.settings());
  check(s2.vol.music === 0.5 && !s2.muted.sfx && s2.books.tupfen === 4 && s2.stage === 'staunen', 'Ton-Einstellungen zurücksetzen: Standardwerte, Lesezeichen und Stufe bleiben');

  // Dateien prüfen
  await page.click('[data-ac=files]');
  await page.waitForFunction(() => !document.querySelector('[data-ac=files]').disabled && /vorhanden|fehlen/.test(document.querySelector('[data-ac-msg]').textContent), null, { timeout: 90000 });
  const fmsg = await page.locator('[data-ac-msg]').textContent();
  check(/^Alle \d+ Audiodateien vorhanden/.test(fmsg), `Audiodateien prüfen: ${fmsg}`);

  if (!sw) {
    // Simuliert eine fehlende Datei auf dem Server
    breakFile = 'audio/voice/tupf_hallo.mp3';
    const r = await page.evaluate(async () => { const { _test } = await import('./src/parents/audiocenter.js'); const x = await _test.checkFiles(() => {}); return { m: x.missing, d: x.damaged.length }; });
    breakFile = null;
    check(r.m.length === 1 && r.m[0].endsWith('tupf_hallo.mp3') && r.d === 0, `Fehlende Datei erkannt (${r.m.join(', ')})`);
  } else {
    // Beschädigte Datei im Offline-Speicher → erkannt → durch geprüfte Kopie ersetzt
    const path = 'audio/voice/tupf_hallo.mp3';
    const r = await page.evaluate(async path => {
      const names = (await caches.keys()).filter(k => k.startsWith('tupfelland-'));
      for (const n of names) await (await caches.open(n)).put(new Request(path), new Response(new Uint8Array([1, 2, 3]), { headers: { 'Content-Type': 'audio/mpeg' } }));
      const { _test } = await import('./src/parents/audiocenter.js');
      const before = await _test.checkFiles(() => {});
      const fix = await _test.repairFiles([path], () => {});
      const after = await _test.checkFiles(() => {});
      const keysAfter = (await Promise.all(names.map(async n => (await (await caches.open(n)).keys()).length)));
      return { before: before.damaged, fixed: fix.fixed.length, after: after.damaged.length + after.missing.length, names: names.length, keysAfter };
    }, path);
    check(r.before.length === 1 && r.before[0].startsWith(path), `Beschädigte Datei im Offline-Speicher erkannt (${r.before[0]})`);
    check(r.fixed === 1 && r.after === 0, 'Beschädigte Datei durch geprüfte Kopie ersetzt');
    check(r.keysAfter.every(k => k > 500), `Offline-Speicher vollständig (${r.keysAfter.join(', ')} Einträge) – nichts gelöscht`);
    // Offline: reparierte Datei kommt aus dem Cache
    await ctx.setOffline(true);
    const off = await page.evaluate(() => fetch('audio/voice/tupf_hallo.mp3').then(r => r.arrayBuffer()).then(b => b.byteLength).catch(() => 0));
    await ctx.setOffline(false);
    check(off > 1000, `Offline: reparierte Datei verfügbar (${off} Bytes)`);
  }

  // Bericht
  await page.click('[data-ac=report]');
  await page.waitForFunction(() => document.querySelector('[data-ac-report]').value.length > 200);
  const rep = await page.locator('[data-ac-report]').inputValue();
  check(/Audio-Diagnosebericht/.test(rep) && /Zustand running/.test(rep) && /Protokoll:/.test(rep), 'Diagnosebericht enthält Engine-Zustand und Protokoll');
  check(!/@|tupfen":4/.test(rep), 'Diagnosebericht enthält keine Spielstände oder Adressen');
  await page.click('[data-ac=copy]');
  await page.waitForFunction(() => /kopiert|Kopieren nicht möglich/.test(document.querySelector('[data-ac-msg]').textContent));
  check(true, `Kopieren: ${await page.locator('[data-ac-msg]').textContent()}`);

  // Zurück → Elternbereich → schließen
  await page.click('.p-card [data-ac=back] >> nth=-1');
  await page.waitForSelector('#parents [data-act=audio-center]');
  check(true, 'Zurück zum Elternbereich');
  await page.click('#parents [data-act=close]');

  // Hintergrund / Vordergrund (PWA wird verlassen und wieder geöffnet)
  const setHidden = h => page.evaluate(h => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') }); document.dispatchEvent(new Event('visibilitychange')); }, h);
  await setHidden(true); await page.waitForTimeout(300);
  check((await engineState(page)).state === 'suspended', 'Hintergrund: Ton pausiert');
  await setHidden(false); await page.waitForTimeout(300);
  let st = (await engineState(page)).state;
  if (st !== 'running') { await page.touchscreen.tap(600, 400); await page.waitForTimeout(300); st = (await engineState(page)).state; }
  check(st === 'running', 'Vordergrund: Ton läuft wieder (spätestens nach einer Berührung)');
  const gen2 = await page.evaluate(async () => (await import('./src/core/audio.js')).audio.generation);
  for (let i = 0; i < 6; i++) { await page.touchscreen.tap(300 + i * 40, 400); await page.waitForTimeout(80); }
  const gen3 = await page.evaluate(async () => (await import('./src/core/audio.js')).audio.generation);
  check(gen2 === gen3, 'Viele Berührungen bei laufendem Ton bauen die Engine nicht neu auf');

  // Neustart der App (Reload): Einstellungen bleiben, Ton startet wieder
  await page.evaluate(async () => { const S = await import('./src/core/settings.js'); S.update(s => { s.vol.voice = 0.7; s.muted.music = true; }); });
  await page.reload();
  await page.waitForFunction(() => window.__tupfelland?.app.current?.name === 'start');
  const s3 = await page.evaluate(() => window.__tupfelland.settings());
  check(s3.vol.voice === 0.7 && s3.muted.music === true && s3.books.tupfen === 4, 'Neustart: Ton-Einstellungen und Lesezeichen gespeichert');
  await page.touchscreen.tap(590, 600); await page.waitForTimeout(400);
  const e3 = await engineState(page);
  check(e3.state === 'running' && e3.muted.music === true && e3.music === 0, 'Neustart: Engine läuft und übernimmt die gespeicherte Stummschaltung');

  // Der absichtlich simulierte 404 der „fehlenden Datei“ ist erwartet.
  const relevant = errors.filter(e => !/favicon/.test(e) && !(!sw && /404/.test(e)));
  check(relevant.length === 0, `Keine Fehler in der Konsole${relevant.length ? ': ' + relevant.join(' | ') : ''}`);
  await ctx.close();
}

try {
  console.log(`Browser-Engine: ${BROWSER}`);
  await run('ohne Service Worker', { sw: false });
  await run('mit Service Worker (installierte App)', { sw: true });
} finally {
  await browser.close();
  server.close();
}
console.log(failures ? `\n${failures} Prüfung(en) fehlgeschlagen.` : '\nAlle Prüfungen der Audio-Hilfe bestanden.');
process.exit(failures ? 1 : 0);
