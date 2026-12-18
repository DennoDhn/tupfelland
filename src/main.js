// Tupfelland – Einstiegspunkt: Router, Übergänge, Navigation, Leerlauf-Hinweise, Spielzeit.
import { installDefs } from './art/defs.js';
import { initAudio, resumeAudio, disposeAudio, needsAudioRecovery, setVolumes, sfx, audio, logAudio } from './core/audio.js';
import { playTheme, resumeTheme, stopMusic } from './core/music.js';
import { setAmbience, stopAmbience } from './core/ambience.js';
import { say, stopVoice, preload } from './core/voice.js';
import { initFx, setAmbientFx, setCalm, cover, uncover, touchRing, burst } from './core/fx.js';
import { settings, update, onChange, requestPersistence } from './core/settings.js';
import { season, phase } from './core/world.js';
import { openParents } from './parents/parents.js';

import { PLACES, place } from './core/registry.js';

import start from './scenes/start.js';
import map from './scenes/map.js';

// Start und Karte sind sofort da; alle Orte werden erst beim Betreten geladen
// (schneller Start, weniger Speicher). Offline kommen sie aus dem Cache des Service Workers.
const SCENES = { start, map };
async function loadScene(name) {
  if (SCENES[name]) return SCENES[name];
  const p = place(name);
  if (!p) throw new Error('Unbekannter Ort: ' + name);
  const mod = await p.load();
  SCENES[name] = mod.default;
  return mod.default;
}

const stage = document.getElementById('stage');
const btnHome = document.getElementById('btn-home');
const btnParents = document.getElementById('btn-parents');

const app = {
  current: null,     // { name, inst, data }
  busy: false,
  lastTouch: performance.now(),
  playMs: 0,
  locked: false,     // Schlafenszeit erreicht
  idleTimers: [],
  back: null,        // Zurück-Funktion der aktuellen Szene (sonst: Karte)
};

/* ------------------------------------------------------------ Audio */

function applyAudioSettings() {
  const s = settings();
  setVolumes(s.vol, s.muted);
  setCalm(s.calm);
  document.body.classList.toggle('calm', s.calm);
}

// Ereignisse, die iOS/iPadOS und Android als echte Benutzeraktion für Ton anerkennen.
// pointerdown gehört bei Fingerberührung NICHT dazu: dort wird höchstens angelegt, nie ersetzt.
const ACTIVATION = new Set(['pointerup', 'touchend', 'click', 'keydown']);

/** Startet die Musik/Atmosphäre der aktuellen Szene in einer (neuen) Engine. */
function restartSceneSound() {
  const cur = app.current && SCENES[app.current.name];
  if (cur) {
    playTheme(cur.theme(phase()));
    setAmbience(cur.amb, phase() === 'night');
  } else resumeTheme();
}

/** Ersetzt die Klang-Engine vollständig (nur in einer Benutzeraktion aufrufen). */
function rebuildAudio(reason = 'manuell', auto = false) {
  stopVoice();
  stopMusic();
  stopAmbience();
  disposeAudio(reason, auto);
  audio.recoveries++;
  if (initAudio()) { applyAudioSettings(); restartSceneSound(); return true; }
  return false;
}

function ensureAudio(type = 'click') {
  const activation = ACTIVATION.has(type);
  if (audio.ctx && activation && needsAudioRecovery()) { rebuildAudio('blockiert/eingefroren', true); return; }
  if (!audio.ctx) {
    if (initAudio()) { applyAudioSettings(); restartSceneSound(); }
  } else resumeAudio(activation);
}

/* ------------------------------------------------------------ Szenen */

function ambientFxFor(sceneDef) {
  if (sceneDef.indoor) return null;
  const se = season(), ph = phase();
  const list = [];
  if (se === 'winter') list.push('snow');
  if (se === 'spring' && ph !== 'night') list.push('petals');
  if (se === 'autumn') list.push('leaves');
  if (ph === 'night' || ph === 'evening') list.push('fireflies');
  else if (se === 'summer') list.push('motes');
  return list;
}

function makeApi(name, data) {
  return {
    data: data || {},
    season: season(),
    phase: phase(),
    night: phase() === 'night',
    go,
    say,
    sfx,
    burst,
    idle: setIdle,
    settings,
    update,
    /** Der runde Knopf oben links wird zum Zurück-Knopf (null = wieder zur Karte). */
    setBack(fn) {
      app.back = fn || null;
      btnHome.classList.toggle('is-back', !!fn);
      btnHome.setAttribute('aria-label', fn ? 'Zurück' : 'Zurück zur Karte');
    },
  };
}

function mount(name, data) {
  const def = SCENES[name];
  stage.innerHTML = '';
  clearIdle();
  app.back = null;
  btnHome.classList.remove('is-back');
  const inst = def.mount(stage, makeApi(name, data));
  app.current = { name, inst, data };
  btnHome.hidden = name === 'map' || name === 'start' || app.locked;
  btnParents.hidden = name === 'start' && false;
  setAmbientFx(ambientFxFor(def));
  if (audio.ctx) {
    playTheme(def.theme(phase()));
    setAmbience(def.amb, phase() === 'night');
  } else playTheme(def.theme(phase()));
  if (def.preload) preload(def.preload);
}

async function go(name, { x, y, data } = {}) {
  if (app.busy) return;
  if (app.locked && name !== 'haus') return;
  if (name !== 'map' && name !== 'start' && !place(name)?.always && settings().places[name] === false) return;
  app.busy = true;
  stopVoice();
  sfx('whoosh', { wet: 0.3 });
  try {
    await Promise.all([cover(x, y), loadScene(name)]);
  } catch (e) {
    console.error(e);
    uncover();
    app.busy = false;
    return;
  }
  try {
    app.current?.inst?.unmount?.();
  } catch (e) { console.error(e); }
  mount(name, data);
  await new Promise(r => setTimeout(r, 60));
  uncover();
  app.busy = false;
}

/** Leerlauf-Hinweis: Szene meldet eine Funktion, die nach ms ohne Berührung läuft. */
function setIdle(fn, ms = 9000, repeat = true) {
  const entry = { fn, ms, repeat, t: performance.now() };
  app.idleTimers.push(entry);
  return () => { app.idleTimers = app.idleTimers.filter(e => e !== entry); };
}
function clearIdle() { app.idleTimers = []; }

setInterval(() => {
  const t = performance.now();
  if (!settings().hints || document.hidden || app.busy) return;
  for (const e of app.idleTimers) {
    const since = t - Math.max(app.lastTouch, e.t);
    if (since > e.ms) {
      e.t = t;
      try { e.fn(); } catch (err) { console.error(err); }
      if (!e.repeat) app.idleTimers = app.idleTimers.filter(x => x !== e);
    }
  }
}, 500);

/* ------------------------------------------------------- Spielzeit */

let lastTick = performance.now();
setInterval(() => {
  const t = performance.now();
  const dt = t - lastTick;
  lastTick = t;
  const lim = settings().limitMin;
  if (!lim || document.hidden || app.locked || !document.getElementById('parents').hidden) return;
  if (app.current && app.current.name !== 'start') app.playMs += dt;
  if (app.playMs >= lim * 60000 && !app.busy) {
    app.locked = true;
    go('haus', { data: { bedtime: true, locked: true } });
  }
}, 1000);

function unlock() {
  app.locked = false;
  app.playMs = 0;
  if (app.current?.name === 'haus' && app.current.data?.locked) go('map');
  else btnHome.hidden = !app.current || app.current.name === 'map' || app.current.name === 'start';
}

/* ------------------------------------------------------- Eingabe */

document.addEventListener('pointerdown', e => {
  app.lastTouch = performance.now();
  ensureAudio('pointerdown');
  if (!e.target.closest('#parents')) touchRing(e.clientX, e.clientY);
}, { capture: true });

// Ältere iPadOS-Versionen entsperren Audio zuverlässiger beim Loslassen
['pointerup', 'touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, e => ensureAudio(e.type), { capture: true, passive: true }));

// Kein Zoomen, kein Scrollen, kein Kontextmenü – das iPad bleibt ruhig in der Hand.
['gesturestart', 'gesturechange', 'gestureend', 'dblclick', 'contextmenu'].forEach(ev =>
  document.addEventListener(ev, e => { if (!e.target.closest || !e.target.closest('#parents')) e.preventDefault(); }, { passive: false }));
document.addEventListener('touchmove', e => {
  if (!e.target.closest('#parents') && !e.target.closest('.allow-touch')) e.preventDefault();
}, { passive: false });

btnHome.addEventListener('pointerdown', e => {
  e.stopPropagation();
  if (app.busy) return;
  const r = btnHome.getBoundingClientRect();
  sfx('pop', { f: 520 });
  if (app.back) { const fn = app.back; fn(); return; }
  go('map', { x: r.left + r.width / 2, y: r.top + r.height / 2 });
});

// Elternknopf: 1,5 Sekunden gedrückt halten (Kinder tippen nur kurz).
(() => {
  const ring = btnParents.querySelector('.hold-ring');
  let t0 = 0, raf = 0;
  const HOLD = 1500;
  const step = () => {
    const k = Math.min(1, (performance.now() - t0) / HOLD);
    ring.setAttribute('stroke-dasharray', `${(k * 100).toFixed(1)} 100`);
    if (k >= 1) { reset(); openParents({ onClose: afterParents, onUnlock: unlock, onAudioReset: () => rebuildAudio('Elternbereich'), onAudioResume: () => ensureAudio('click'), isLocked: () => app.locked }); return; }
    raf = requestAnimationFrame(step);
  };
  const reset = () => { cancelAnimationFrame(raf); raf = 0; ring.setAttribute('stroke-dasharray', '0 100'); };
  btnParents.addEventListener('pointerdown', e => { e.stopPropagation(); t0 = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(step); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btnParents.addEventListener(ev, reset));
})();

let lastLimit = settings().limitMin;
function afterParents(changed) {
  applyAudioSettings();
  if (settings().limitMin !== lastLimit) { lastLimit = settings().limitMin; app.playMs = 0; }
  if (app.busy) return;
  if (changed && app.current) {
    // Szene mit neuen Einstellungen (Jahreszeit, Orte …) frisch aufbauen
    const { name, data } = app.current;
    if (name === 'start') return;
    try { app.current.inst?.unmount?.(); } catch (_) {}
    mount(name === 'haus' && !app.locked ? 'map' : name, data);
  }
}

onChange(() => applyAudioSettings());

/* ------------------------------------------- Größe / Drehung des iPads */

let lastAspect = window.innerWidth / window.innerHeight;
let rT = 0;
window.addEventListener('resize', () => {
  clearTimeout(rT);
  rT = setTimeout(() => {
    const a = window.innerWidth / window.innerHeight;
    if (Math.abs(a - lastAspect) / lastAspect > 0.06 && app.current && !app.busy) {
      lastAspect = a;
      const { name, data, inst } = app.current;
      try { inst?.unmount?.(); } catch (_) {}
      mount(name, data);
    }
  }, 220);
});

/* ---------------------------------------------------------- Blinzeln */
// Figuren blinzeln ab und zu. Per SVG-Attribut (nicht CSS), damit es auch in bewegten,
// verschachtelten Gruppen überall exakt sitzt.
setInterval(() => {
  if (document.hidden || settings().calm) return;
  const eyes = stage.querySelectorAll('.eye');
  if (!eyes.length) return;
  const first = eyes[(Math.random() * eyes.length) | 0];
  const pair = [...first.parentNode.querySelectorAll(':scope > .eye')];
  pair.forEach(e => {
    const cx = e.dataset.cx, cy = e.dataset.cy;
    e.setAttribute('transform', `translate(${cx} ${cy}) scale(1 .12) translate(${-cx} ${-cy})`);
    setTimeout(() => e.removeAttribute('transform'), 140);
  });
}, 900);

/* ------------------------------------------------------------ Start */

installDefs();
initFx(document.getElementById('fx'), document.getElementById('curtain'));
applyAudioSettings();
requestPersistence();
mount('start');

// Service Worker: offline spielen. Ein Update wird im Hintergrund vollständig geladen und
// erst übernommen, wenn die Seite neu geladen wird – aber nie mitten im Spiel: nur wenn die
// App im Hintergrund ist oder das Kind gerade auf Start/Karte ist. So laufen nie alte und neue
// Programmteile gemischt (eine Ursache für „plötzlich kein Ton nach dem Update“).
let swReloadPending = false, swReloaded = false;
function reloadForUpdate() {
  if (swReloaded) return;
  swReloaded = true;
  logAudio('Neue Version übernommen – Seite wird neu geladen');
  location.reload();
}
function maybeReloadForUpdate() {
  if (!swReloadPending || app.busy) return;
  const n = app.current?.name;
  if (document.hidden || n === 'start' || n === 'map') reloadForUpdate();
}
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadController = !!navigator.serviceWorker.controller;
  try {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController) return; // allererste Installation: nichts neu laden
      swReloadPending = true;
      maybeReloadForUpdate();
    });
  } catch (_) {}
  window.addEventListener('load', () => {
    try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (_) { /* z. B. in eingebetteten Vorschauen */ }
  });
  // Installierte PWAs werden auf iPad selten neu gestartet: beim Zurückkehren nach Updates sehen.
  let lastCheck = performance.now();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { maybeReloadForUpdate(); return; }
    if (performance.now() - lastCheck < 30 * 60 * 1000) return;
    lastCheck = performance.now();
    navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {});
  });
  setInterval(maybeReloadForUpdate, 4000);
}

// Für automatisierte Tests
window.__tupfelland = { go, app, settings, places: PLACES.map(p => p.id), rebuildAudio };
export { go, stopMusic, stopAmbience };
