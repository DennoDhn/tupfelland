// Audio-Hilfe im Elternbereich: Diagnose und Reparatur des Tons – verständlich für Eltern,
// mit einem technischen Bericht für Fachleute.
// Grundsatz: Hier wird nichts gelöscht, was Kind oder Eltern gehört. Spielstände, Bücher, Bilder
// und persönliche Einstellungen bleiben; der Offline-Speicher wird nur ergänzt, nie geleert.
import { audio, audioStatus, audioLog, logAudio, resumeAudio, measureOutput, note, sfx, setVolumes, fadeMusic, isAppleTouch } from '../core/audio.js';
import { say } from '../core/voice.js';
import { loadInstrument, playNote } from '../core/samples.js';
import { settings, update, loadReport, repairAudioSettings, resetAudioSettings, audioDefaults, storedSnapshot } from '../core/settings.js';

const CH = { music: 'Musik', sfx: 'Geräusche', voice: 'Sprache' };
const MIN_SIGNAL = 0.003; // Pegel, ab dem ein Test als „Ton erzeugt“ gilt

let host = null, opts = null;
let fileResult = null;   // letztes Ergebnis der Dateiprüfung
let testResults = {};    // letztes Ergebnis je Ton-Test
let lastRepair = [];     // Protokoll der letzten Reparatur
let busy = false;

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
const standalone = () => !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches));

/** Öffnet die Audio-Hilfe in der Karte des Elternbereichs. */
export function openAudioCenter(el, o) {
  host = el; opts = o;
  render();
  refresh();
}

/* ------------------------------------------------------------- Diagnose */

async function cacheInfo() {
  const info = { sw: 'nicht unterstützt', controller: false, caches: [], audioCached: 0, audioTotal: 0 };
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      info.controller = !!navigator.serviceWorker.controller;
      info.sw = reg ? (reg.waiting ? 'Update wartet' : reg.installing ? 'Update lädt' : reg.active ? 'aktiv' : 'registriert') : 'nicht registriert';
    }
    if (window.caches) {
      const { AUDIO_FILES } = await import('../core/audio-manifest.js');
      const names = (await caches.keys()).filter(k => k.startsWith('tupfelland-'));
      info.caches = names;
      info.audioTotal = Object.keys(AUDIO_FILES).length;
      const have = new Set();
      for (const n of names) {
        const keys = await (await caches.open(n)).keys();
        keys.forEach(r => { const p = new URL(r.url).pathname.replace(/^.*?(audio\/)/, '$1'); have.add(p); });
      }
      info.audioCached = Object.keys(AUDIO_FILES).filter(f => have.has(f)).length;
    }
  } catch (err) { info.error = String(err); }
  return info;
}

function storageWorks() {
  try {
    localStorage.setItem('tupfelland.probe', '1');
    const ok = localStorage.getItem('tupfelland.probe') === '1';
    localStorage.removeItem('tupfelland.probe');
    return ok;
  } catch (_) { return false; }
}

/** Sammelt alle Befunde. level: ok | warn | bad | info */
async function diagnose() {
  const a = audioStatus(), s = settings();
  const items = [];
  const add = (level, title, text) => items.push({ level, title, text });
  const AC = window.AudioContext || window.webkitAudioContext;

  // 1. Klang-Engine
  if (!AC) add('bad', 'Klang-Engine', 'Dieser Browser kann keinen Ton über Web Audio abspielen. Bitte Safari oder Chrome in aktueller Version verwenden.');
  else if (a.state === 'running' && !a.stalled) add('ok', 'Klang-Engine', 'Läuft.');
  else if (a.state === 'running' && a.stalled) add('bad', 'Klang-Engine', 'Gestartet, aber die Wiedergabe steht still. „Klang-Engine neu starten“ hilft meistens.');
  else if (a.state === 'suspended' || a.state === 'interrupted') add('warn', 'Klang-Engine', a.state === 'interrupted'
    ? 'Vom System unterbrochen (z. B. Anruf, Siri, anderes Programm). „Ton freigeben“ antippen.'
    : 'Pausiert – wartet auf eine Berührung. „Ton freigeben“ antippen.');
  else if (a.state === 'closed') add('bad', 'Klang-Engine', 'Geschlossen. „Klang-Engine neu starten“ antippen.');
  else add('warn', 'Klang-Engine', 'Noch nicht gestartet. Sie startet bei der ersten Berührung – „Ton freigeben“ antippen.');

  // 2. Lautstärken / Stummschaltung
  const silent = Object.keys(CH).filter(k => s.muted[k] || !(s.vol[k] > 0.02));
  if (silent.length === 3) add('bad', 'Lautstärke in Tupfelland', 'Alle drei Tonkanäle sind aus oder auf null. „Einstellungen reparieren“ schaltet sie wieder ein.');
  else if (silent.length) add('warn', 'Lautstärke in Tupfelland', `Ausgeschaltet oder auf null: ${silent.map(k => CH[k]).join(', ')}. Falls gewollt, ist alles in Ordnung.`);
  else add('ok', 'Lautstärke in Tupfelland', `Musik ${Math.round(s.vol.music * 100)} %, Geräusche ${Math.round(s.vol.sfx * 100)} %, Sprache ${Math.round(s.vol.voice * 100)} %.`);

  // 3. Gespeicherte Einstellungen
  const works = storageWorks();
  if (!works) add('warn', 'Speichern von Einstellungen', 'Dieses Gerät erlaubt gerade kein dauerhaftes Speichern (z. B. privates Surfen). Einstellungen gelten nur bis zum Schließen.');
  else if (loadReport.storage === 'beschädigt') add('warn', 'Gespeicherte Einstellungen', 'Die gespeicherten Einstellungen waren unlesbar; Tupfelland nutzt Standardwerte.');
  else if (loadReport.fixed.length) add('ok', 'Gespeicherte Einstellungen', `Beim Start automatisch repariert: ${loadReport.fixed.join(', ')}.`);
  else add('ok', 'Gespeicherte Einstellungen', 'Gültig und speicherbar.');

  // 4. Audio-Sitzung / Stummschalter
  if (navigator.audioSession) {
    const t = navigator.audioSession.type;
    add(t === 'playback' ? 'ok' : 'info', 'Audio-Sitzung', t === 'playback'
      ? 'Wiedergabe-Modus aktiv: der Stummschalter des Geräts schaltet Tupfelland nicht stumm.'
      : `Modus „${t}“. Wird bei der nächsten Engine-Erneuerung auf Wiedergabe gestellt.`);
  } else if (isAppleTouch()) {
    add('info', 'Audio-Sitzung', 'Ältere iPadOS/iOS-Version: Ist der Stummschalter bzw. „Stumm“ im Kontrollzentrum aktiv, bleibt Tupfelland leise. Tupfelland versucht das mit einem stillen Freigabe-Ton zu umgehen.');
  }

  // 5. Offline-Speicher / Version
  const c = await cacheInfo();
  if (c.sw === 'nicht unterstützt') add('info', 'Offline-Speicher', 'Dieser Browser bietet keinen Offline-Modus.');
  else if (!c.controller) add('warn', 'Offline-Speicher', 'Noch nicht aktiv. Nach dem nächsten Öffnen mit Internet steht Tupfelland offline bereit.');
  else if (c.audioTotal && c.audioCached < c.audioTotal) add('warn', 'Offline-Speicher', `${c.audioCached} von ${c.audioTotal} Audiodateien offline gespeichert. „Audiodateien prüfen“ ergänzt die fehlenden.`);
  else add('ok', 'Offline-Speicher', `Aktiv. ${c.audioCached} von ${c.audioTotal} Audiodateien offline gespeichert.`);
  if (c.sw === 'Update wartet' || c.sw === 'Update lädt') add('info', 'Update', 'Eine neue Version wird vorbereitet und beim nächsten Öffnen übernommen.');

  // 6. Dateien (nur wenn geprüft)
  if (fileResult) {
    const bad = fileResult.missing.length + fileResult.damaged.length;
    if (bad) add('bad', 'Audiodateien', `${fileResult.missing.length} fehlen, ${fileResult.damaged.length} beschädigt. „Fehlerhafte Dateien ersetzen“ lädt sie neu (Internet nötig).`);
    else add('ok', 'Audiodateien', `Alle ${fileResult.total} Dateien vorhanden und unbeschädigt.`);
  } else add('info', 'Audiodateien', 'Noch nicht geprüft.');

  // 7. Ton-Tests
  const failed = Object.entries(testResults).filter(([, r]) => !r.ok).map(([k]) => TESTS[k].label);
  if (failed.length) add('bad', 'Ton-Tests', `Kein Signal bei: ${failed.join(', ')}.`);

  const rank = { bad: 3, warn: 2, info: 1, ok: 0 };
  const worst = items.reduce((m, i) => (rank[i.level] > rank[m] ? i.level : m), 'ok');
  const level = worst === 'info' ? 'ok' : worst;
  const headline = level === 'ok'
    ? ['Ton ist bereit', 'Tupfelland erzeugt Ton. Hören Sie trotzdem nichts, prüfen Sie Lautstärketasten, Stummschalter und ob Kopfhörer/Bluetooth verbunden sind.']
    : level === 'warn'
      ? ['Fast alles in Ordnung', 'Ein Punkt braucht Aufmerksamkeit – meist genügt „Automatisch reparieren“.']
      : ['Ton gestört', 'Bitte „Automatisch reparieren“ antippen. Spielstände, Geschichten und Bilder bleiben erhalten.'];
  return { level, headline, items, cache: c, status: a, storage: works };
}

/* ------------------------------------------------------------- Ton-Tests */

const TESTS = {
  voice: { label: 'Sprache', bus: 'voice', play: () => say('tupf_hallo').then(ok => ok) },
  music: { label: 'Musik', bus: 'music', play: () => {
    // Die Melodie läuft über den Musikkanal. Ist gerade keine Musik an (Regler der Szene auf 0),
    // wird er für den Test kurz geöffnet und danach wieder auf den alten Stand gebracht.
    const before = audio.musicFade ? audio.musicFade.gain.value : 1;
    if (before < 0.5) fadeMusic(1, 0.05);
    ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => note(n, { inst: 'mallet', bus: 'music', t: audio.ctx.currentTime + 0.08 + i * 0.16, v: 0.9 }));
    if (before < 0.5) setTimeout(() => fadeMusic(before, 0.3), 1100);
    return true;
  } },
  inst: { label: 'Instrumente', bus: 'sfx', prep: () => loadInstrument('klavier'), play: async () => {
    const inst = await loadInstrument('klavier');
    if (!inst) return 'Die Klavier-Aufnahmen konnten nicht geladen werden.';
    [72, 76, 79].forEach((m, i) => playNote('klavier', m, { v: 0.8, t: audio.ctx.currentTime + 0.05 + i * 0.18 }));
    return true;
  } },
  sfx: { label: 'Geräusche', bus: 'sfx', play: () => { sfx('chime'); setTimeout(() => sfx('pop'), 350); return true; } },
};

async function runTest(key) {
  const T = TESTS[key];
  const s = settings();
  const chan = key === 'inst' ? 'sfx' : key;
  if (s.muted[chan] || !(s.vol[chan] > 0.02)) {
    return { ok: false, text: `${CH[chan]} ist in Tupfelland ausgeschaltet oder auf null.` };
  }
  if (!audio.ctx) return { ok: false, text: 'Klang-Engine nicht gestartet. Zuerst „Ton freigeben“.' };
  if (audio.ctx.state !== 'running') {
    await wait(350);
    if (audio.ctx?.state !== 'running') return { ok: false, text: `Klang-Engine ${audio.ctx?.state || 'fehlt'} – „Ton freigeben“ oder „neu starten“.` };
  }
  if (T.prep && !(await T.prep())) return { ok: false, text: 'Die Aufnahmen konnten nicht geladen werden – „Audiodateien prüfen“.' };
  const measuring = measureOutput(key === 'voice' ? 2000 : 1100, T.bus);
  let played;
  try { played = await T.play(); } catch (err) { played = String(err); }
  const peak = await measuring;
  if (played !== true && key === 'voice' && played === false) return { ok: false, text: 'Die Sprachaufnahme konnte nicht geladen werden.' };
  if (typeof played === 'string') return { ok: false, text: played };
  const ok = peak > MIN_SIGNAL;
  logAudio(`Test ${T.label}: Pegel ${peak.toFixed(3)}`);
  return {
    ok, peak,
    text: ok ? `Ton erzeugt (Pegel ${Math.min(100, Math.round(peak * 100))} %). Nichts gehört? Lautstärke am Gerät prüfen.`
      : 'Kein Signal gemessen. „Automatisch reparieren“ versuchen.',
  };
}

/* ------------------------------------------------------------- Dateien */

const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
function looksLikeMp3(buf) {
  const b = new Uint8Array(buf, 0, Math.min(4, buf.byteLength));
  return (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) || (b[0] === 0xFF && (b[1] & 0xE0) === 0xE0);
}
async function verify(buf, [size, sum]) {
  if (buf.byteLength !== size) return `Größe ${buf.byteLength} statt ${size} Bytes`;
  if (!looksLikeMp3(buf)) return 'kein gültiger MP3-Anfang';
  if (crypto?.subtle) {
    const h = hex(await crypto.subtle.digest('SHA-256', buf)).slice(0, 16);
    if (h !== sum) return 'Prüfsumme weicht ab';
  }
  return null;
}

/** Prüft alle Audiodateien so, wie Tupfelland sie lädt (über den Offline-Speicher). */
async function checkFiles(progress) {
  const { AUDIO_FILES } = await import('../core/audio-manifest.js');
  const list = Object.entries(AUDIO_FILES);
  const res = { total: list.length, missing: [], damaged: [], notCached: [], at: new Date().toISOString() };
  const cacheNames = window.caches ? (await caches.keys()).filter(k => k.startsWith('tupfelland-')) : [];
  let done = 0;
  const worker = async () => {
    while (list.length) {
      const [path, meta] = list.shift();
      try {
        let inCache = false;
        for (const n of cacheNames) if (await (await caches.open(n)).match(path, { ignoreSearch: true })) { inCache = true; break; }
        if (cacheNames.length && !inCache) res.notCached.push(path);
        const r = await fetch(path);
        if (!r.ok) res.missing.push(path);
        else {
          const why = await verify(await r.arrayBuffer(), meta);
          if (why) res.damaged.push(`${path} (${why})`);
        }
      } catch (_) { res.missing.push(path); }
      progress(++done / res.total);
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  logAudio(`Dateiprüfung: ${res.missing.length} fehlen, ${res.damaged.length} beschädigt, ${res.notCached.length} nicht offline`);
  return res;
}

/** Lädt fehlende/beschädigte Dateien frisch vom Server und legt sie in den Offline-Speicher.
 *  Es wird nur hinzugefügt oder durch eine geprüfte, korrekte Kopie ersetzt – nie gelöscht. */
async function repairFiles(paths, progress) {
  const { AUDIO_FILES } = await import('../core/audio-manifest.js');
  const cacheNames = window.caches ? (await caches.keys()).filter(k => k.startsWith('tupfelland-')) : [];
  const out = { fixed: [], failed: [] };
  let i = 0;
  for (const path of paths) {
    try {
      const r = await fetch(`${path}?tupfel-fresh=${Date.now()}`, { cache: 'reload' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const buf = await r.arrayBuffer();
      const why = await verify(buf, AUDIO_FILES[path]);
      if (why) throw new Error(why);
      for (const n of cacheNames) {
        await (await caches.open(n)).put(new Request(path), new Response(buf, { headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': String(buf.byteLength) } }));
      }
      out.fixed.push(path);
    } catch (err) { out.failed.push(`${path} (${err.message || err})`); }
    progress(++i / paths.length);
  }
  logAudio(`Dateireparatur: ${out.fixed.length} ersetzt, ${out.failed.length} fehlgeschlagen`);
  return out;
}

/* ------------------------------------------------------------- Aktionen */

function unlockNow() {
  // Muss direkt im Tipp passieren (iPadOS gibt Ton nur in einer Benutzeraktion frei).
  opts.onResume?.();
  resumeAudio(true);
}

/** Repariert die Ton-Einstellungen. Ist alles stumm, wird der Ton wieder eingeschaltet. */
function repairSettings() {
  const fixed = repairAudioSettings();
  const s = settings();
  const silent = Object.keys(CH).filter(k => s.muted[k] || !(s.vol[k] > 0.02));
  if (silent.length === 3) {
    const d = audioDefaults();
    update(st => { for (const k of silent) { st.muted[k] = false; if (!(st.vol[k] > 0.02)) st.vol[k] = d.vol[k]; } });
    fixed.push('alle Tonkanäle waren aus – wieder eingeschaltet');
  }
  setVolumes(settings().vol, settings().muted);
  // Kontrolle: ist die Änderung wirklich gespeichert?
  const snap = storedSnapshot();
  if (snap && JSON.stringify(snap.muted) !== JSON.stringify(settings().muted)) fixed.push('Achtung: Speichern wurde vom Gerät abgelehnt');
  logAudio(`Einstellungen geprüft: ${fixed.length ? fixed.join('; ') : 'alles gültig'}`);
  return fixed;
}

async function autoRepair() {
  const log = [];
  // 1. Einstellungen (sofort, im Tipp)
  const fixed = repairSettings();
  log.push(fixed.length ? `Einstellungen repariert: ${fixed.join(', ')}.` : 'Einstellungen waren in Ordnung.');
  // 2. Engine: fehlt/geschlossen/steht → sofort neu aufbauen (noch innerhalb des Tipps), sonst freigeben
  const st = audioStatus();
  if (!audio.ctx || st.state === 'closed' || st.stalled) {
    opts.onRebuild?.();
    log.push('Klang-Engine neu gestartet.');
  } else if (st.state !== 'running') {
    unlockNow();
    log.push('Klang-Engine freigegeben.');
  } else log.push('Klang-Engine lief bereits.');
  // 3. Offline-Speicher auffrischen lassen (wird erst beim nächsten Öffnen aktiv)
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (!reg && location.protocol !== 'file:') { await navigator.serviceWorker.register('sw.js'); log.push('Offline-Speicher neu angemeldet.'); }
      else if (reg) reg.update().catch(() => {});
    }
  } catch (_) {}
  // 4. Engine-Zustand nach kurzer Zeit
  await wait(500);
  if (audio.ctx?.state !== 'running') log.push('Die Klang-Engine wartet noch: bitte einmal auf „Ton freigeben“ tippen.');
  // 5. Dateien prüfen und fehlerhafte ersetzen
  setMsg('Prüfe Audiodateien …');
  fileResult = await checkFiles(p => setProgress(p * 0.8));
  const broken = [...fileResult.missing, ...fileResult.damaged.map(d => d.split(' (')[0]), ...fileResult.notCached];
  if (broken.length) {
    const r = await repairFiles([...new Set(broken)], p => setProgress(0.8 + p * 0.2));
    log.push(r.fixed.length ? `${r.fixed.length} Audiodateien neu geladen.` : '');
    if (r.failed.length) log.push(`${r.failed.length} Dateien konnten nicht geladen werden (Internet nötig).`);
    fileResult = await checkFiles(() => {});
  } else log.push(`Alle ${fileResult.total} Audiodateien in Ordnung.`);
  setProgress(1);
  // 6. Kurzer Probeton mit Messung
  if (audio.ctx?.state === 'running' && settings().muted.sfx === false) {
    const r = await runTest('sfx');
    testResults.sfx = r;
    log.push(r.ok ? 'Probeton erfolgreich gemessen.' : 'Beim Probeton kam kein Signal.');
  }
  return log.filter(Boolean);
}

/* ------------------------------------------------------------- Bericht */

async function report() {
  const d = await diagnose();
  const a = d.status, s = settings();
  const lines = [
    'Tupfelland – Audio-Diagnosebericht',
    `Zeit: ${new Date().toISOString()}`,
    `Version: ${opts.version} · Offline-Cache: ${d.cache.caches.join(', ') || '–'} · Service Worker: ${d.cache.sw}${d.cache.controller ? ' (steuert Seite)' : ''}`,
    `Modus: ${standalone() ? 'installierte App (Home-Bildschirm)' : 'Browser'} · Sichtbar: ${!document.hidden}`,
    `Gerät: ${navigator.userAgent} · Touchpunkte: ${navigator.maxTouchPoints || 0}`,
    '',
    `Gesamtstatus: ${d.headline[0]}`,
    ...d.items.map(i => `[${i.level.toUpperCase()}] ${i.title}: ${i.text}`),
    '',
    'Engine:',
    `  Zustand ${a.state} · Uhr ${a.clock.toFixed(2)} s · seit letztem Fortschritt ${a.sinceProgressMs} ms · steht: ${a.stalled}`,
    `  Abtastrate ${a.sampleRate} Hz · Latenz ${a.baseLatency ?? '–'} / ${a.outputLatency ?? '–'} · Generation ${a.generation} · Neustarts ${a.recoveries} (automatisch ${a.autoRebuilds})`,
    `  Audio-Sitzung: Typ ${a.sessionType}, Zustand ${a.session} · stilles <audio>: ${a.htmlUnlock}${a.error ? ' · Fehler: ' + a.error : ''}`,
    `  Engine-Pegel: ${JSON.stringify(a.vol)} · stumm: ${JSON.stringify(a.muted)}`,
    'Einstellungen:',
    `  gespeichert: vol ${JSON.stringify(s.vol)} · stumm ${JSON.stringify(s.muted)} · Speicher ${loadReport.storage}, ${loadReport.size} Zeichen · schreibbar: ${d.storage}`,
    `  beim Laden repariert: ${loadReport.fixed.join(', ') || 'nichts'}`,
    'Dateien:',
    fileResult ? `  geprüft ${fileResult.at}: ${fileResult.total} gesamt · fehlen ${fileResult.missing.length} · beschädigt ${fileResult.damaged.length} · nicht offline ${fileResult.notCached.length}` : '  noch nicht geprüft',
    ...(fileResult ? [...fileResult.missing.slice(0, 20).map(f => '  fehlt: ' + f), ...fileResult.damaged.slice(0, 20).map(f => '  beschädigt: ' + f)] : []),
    `  offline gespeichert: ${d.cache.audioCached}/${d.cache.audioTotal}`,
    'Ton-Tests:',
    ...(Object.keys(testResults).length ? Object.entries(testResults).map(([k, r]) => `  ${TESTS[k].label}: ${r.ok ? 'OK' : 'FEHLER'} – ${r.text}`) : ['  keine']),
    ...(lastRepair.length ? ['Letzte Reparatur:', ...lastRepair.map(l => '  ' + l)] : []),
    'Protokoll:',
    ...audioLog().map(l => '  ' + l),
    '',
    'Hinweis: Die Tests messen, ob Tupfelland ein Tonsignal erzeugt. Ob es aus dem Lautsprecher kommt, kann nur ein Mensch hören.',
  ];
  return lines.join('\n');
}

/* ------------------------------------------------------------- Oberfläche */

const $ = sel => host.querySelector(sel);
function setMsg(t) { const m = $('[data-ac-msg]'); if (m) m.textContent = t; }
function setProgress(p) {
  const bar = $('[data-ac-progress]');
  if (!bar) return;
  bar.hidden = p >= 1;
  bar.firstElementChild.style.width = `${Math.round(p * 100)}%`;
}

function render() {
  host.innerHTML = `<div class="p-card">
    <div class="p-head"><div><h1>Audio-Hilfe</h1><p class="muted">Ton prüfen und reparieren · Spielstände, Geschichten und Bilder bleiben erhalten</p></div>
      <button class="p-close" data-ac="back" aria-label="Zurück">×</button></div>

    <div class="ac-status" data-ac-status><span class="ac-dot"></span><div><b>Wird geprüft …</b><span class="muted"></span></div></div>
    <p style="margin-top:14px"><button class="p-btn primary" data-ac="auto">Automatisch reparieren</button></p>
    <div class="ac-progress" data-ac-progress hidden><i></i></div>
    <div class="ac-msg" data-ac-msg></div>

    <h2>Ton-Tests</h2>
    <p class="muted">Jeder Test spielt einen kurzen Klang und misst, ob Tupfelland ihn erzeugt.</p>
    <div class="ac-tests">${Object.entries(TESTS).map(([k, t]) => `<div class="ac-test" data-test-box="${k}">
      <button class="p-btn" data-test="${k}">${t.label} testen</button><div class="ac-res" data-test-res="${k}">noch nicht getestet</div></div>`).join('')}</div>

    <h2>Befunde</h2>
    <ul class="ac-list" data-ac-items></ul>

    <h2>Einzelne Schritte</h2>
    <div class="ac-actions">
      <button class="p-btn" data-ac="resume">Ton freigeben<small>weckt eine pausierte oder blockierte Klang-Engine</small></button>
      <button class="p-btn" data-ac="rebuild">Klang-Engine neu starten<small>baut die Klang-Engine komplett neu auf</small></button>
      <button class="p-btn" data-ac="settings">Einstellungen reparieren<small>ersetzt nur ungültige Ton-Werte</small></button>
      <button class="p-btn" data-ac="files">Audiodateien prüfen<small>sucht fehlende oder beschädigte Dateien</small></button>
      <button class="p-btn" data-ac="fixfiles" hidden>Fehlerhafte Dateien ersetzen<small>lädt sie neu (Internet nötig)</small></button>
      <button class="p-btn danger" data-ac="defaults">Ton-Einstellungen zurücksetzen<small>Lautstärken auf Standard, alle Kanäle an</small></button>
    </div>

    <h2>Technischer Bericht</h2>
    <p class="muted">Für Rückfragen: enthält keine persönlichen Daten, nur technische Angaben zu Gerät und Ton.</p>
    <p><button class="p-btn" data-ac="report">Bericht erstellen</button> <button class="p-btn" data-ac="copy" hidden>Kopieren</button></p>
    <textarea class="ac-report" data-ac-report readonly hidden></textarea>

    <p style="margin-top:22px"><button class="p-btn primary" data-ac="back">Zurück zum Elternbereich</button></p>
  </div>`;

  host.querySelectorAll('[data-ac=back]').forEach(b => b.onclick = () => opts.back());
  const guard = fn => async e => {
    if (busy) return;
    busy = true;
    host.querySelectorAll('.p-btn').forEach(b => b.disabled = b.dataset.ac !== 'back');
    try { await fn(e); } catch (err) { setMsg('Fehler: ' + (err.message || err)); logAudio('Audio-Hilfe Fehler: ' + err); }
    host.querySelectorAll('.p-btn').forEach(b => b.disabled = false);
    busy = false;
    refresh();
  };

  $('[data-ac=auto]').onclick = guard(async () => {
    setMsg('Repariere …');
    lastRepair = await autoRepair();
    setMsg(lastRepair.join(' '));
  });
  $('[data-ac=resume]').onclick = guard(async () => {
    unlockNow();
    await wait(450);
    const st = audio.ctx?.state || 'fehlt';
    setMsg(st === 'running' ? 'Ton ist freigegeben.' : `Klang-Engine ist noch „${st}“. Bitte „Klang-Engine neu starten“ antippen.`);
    if (st === 'running') note('C5', { inst: 'glock', v: 0.6 });
  });
  $('[data-ac=rebuild]').onclick = guard(async () => {
    opts.onRebuild?.();
    await wait(450);
    const st = audio.ctx?.state || 'fehlt';
    setMsg(st === 'running' ? 'Klang-Engine neu gestartet – sie läuft.' : `Neu gestartet, Zustand „${st}“. Bitte einmal „Ton freigeben“ antippen.`);
    if (st === 'running') note('C5', { inst: 'glock', v: 0.6 });
  });
  $('[data-ac=settings]').onclick = guard(async () => {
    const f = repairSettings();
    setMsg(f.length ? `Repariert: ${f.join(', ')}.` : 'Alle Ton-Einstellungen sind gültig – nichts zu tun.');
  });
  $('[data-ac=defaults]').onclick = guard(async () => {
    if (!confirm('Lautstärken auf Standard setzen und alle Tonkanäle einschalten? Spielstände, Geschichten und Bilder bleiben erhalten.')) return;
    resetAudioSettings();
    setVolumes(settings().vol, settings().muted);
    logAudio('Ton-Einstellungen auf Standard gesetzt');
    setMsg('Ton-Einstellungen sind auf Standard: Musik 50 %, Geräusche 80 %, Sprache 100 %, alle an.');
  });
  $('[data-ac=files]').onclick = guard(async () => {
    setMsg('Prüfe Audiodateien …');
    fileResult = await checkFiles(setProgress);
    setProgress(1);
    const bad = fileResult.missing.length + fileResult.damaged.length;
    setMsg(bad ? `${fileResult.missing.length} fehlen, ${fileResult.damaged.length} beschädigt.`
      : `Alle ${fileResult.total} Audiodateien vorhanden und unbeschädigt.${fileResult.notCached.length ? ` ${fileResult.notCached.length} sind noch nicht offline gespeichert.` : ''}`);
  });
  $('[data-ac=fixfiles]').onclick = guard(async () => {
    const broken = [...new Set([...fileResult.missing, ...fileResult.damaged.map(d => d.split(' (')[0]), ...fileResult.notCached])];
    setMsg(`Lade ${broken.length} Dateien neu …`);
    const r = await repairFiles(broken, setProgress);
    fileResult = await checkFiles(() => {});
    setProgress(1);
    setMsg(`${r.fixed.length} Dateien ersetzt.${r.failed.length ? ` ${r.failed.length} nicht möglich – bitte mit Internet erneut versuchen.` : ''}`);
  });
  $('[data-ac=report]').onclick = guard(async () => {
    const ta = $('[data-ac-report]');
    ta.value = await report();
    ta.hidden = false;
    $('[data-ac=copy]').hidden = false;
  });
  $('[data-ac=copy]').onclick = async () => {
    const ta = $('[data-ac-report]');
    let ok = false;
    try { await navigator.clipboard.writeText(ta.value); ok = true; } catch (_) {}
    if (!ok) { ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length); try { ok = document.execCommand('copy'); } catch (_) {} }
    setMsg(ok ? 'Bericht kopiert.' : 'Kopieren nicht möglich – bitte den markierten Text lange drücken und „Kopieren“ wählen.');
  };
  host.querySelectorAll('[data-test]').forEach(b => b.onclick = guard(async () => {
    const k = b.dataset.test;
    if (audio.ctx?.state !== 'running') unlockNow(); // im Tipp freigeben
    $(`[data-test-res=${k}]`).textContent = 'läuft …';
    testResults[k] = await runTest(k);
  }));
}

async function refresh() {
  if (!host || !$('[data-ac-status]')) return;
  const d = await diagnose();
  if (!$('[data-ac-status]')) return;
  const box = $('[data-ac-status]');
  box.className = `ac-status ${d.level}`;
  box.querySelector('b').textContent = d.headline[0];
  box.querySelector('.muted').textContent = d.headline[1];
  $('[data-ac-items]').innerHTML = d.items.map(i => `<li class="ac-item ${i.level}"><span class="ac-dot"></span><div><b>${esc(i.title)}</b><small>${esc(i.text)}</small></div></li>`).join('');
  for (const [k, r] of Object.entries(testResults)) {
    const el = $(`[data-test-res=${k}]`);
    if (el) el.textContent = r.text;
    const bx = $(`[data-test-box=${k}]`);
    if (bx) bx.className = `ac-test ${r.ok ? 'ok' : 'bad'}`;
  }
  const fix = $('[data-ac=fixfiles]');
  if (fix) fix.hidden = !(fileResult && (fileResult.missing.length || fileResult.damaged.length || fileResult.notCached.length));
}

/** Für automatisierte Tests. */
export const _test = { diagnose, checkFiles, repairFiles, runTest, report, get fileResult() { return fileResult; } };
