// Tupfelland – Klang-Engine.
// Alles wird live mit der Web Audio API erzeugt (keine Sounddateien nötig, außer der Sprache).
// Drei getrennt regelbare Kanäle: Musik, Geräusche (inkl. Atmosphäre) und Sprache.
// iPadOS-Besonderheiten: AudioContext erst nach Berührung starten, Zustand „interrupted“
// behandeln, Stummschalter über navigator.audioSession umgehen (Safari 16.4+).

const A = {
  ctx: null,
  master: null,
  bus: {},
  reverb: null,
  noise: null,
  vol: { music: 0.5, sfx: 0.8, voice: 1 },
  muted: { music: false, sfx: false, voice: false },
  pluckCache: new Map(),
  duckLevel: 1,
  error: null,
  recoveries: 0,
};

export const audio = A;
export const now = () => (A.ctx ? A.ctx.currentTime : 0);

/** Notenname → Frequenz, z. B. 'A4' → 440. */
export function hz(name) {
  if (typeof name === 'number') return name;
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(name);
  const base = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]];
  const acc = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
  const semis = base + acc + (parseInt(m[3], 10) - 4) * 12;
  return 440 * Math.pow(2, semis / 12);
}

function makeImpulse(ctx, seconds = 2.4, decay = 3.2) {
  const rate = ctx.sampleRate, len = Math.floor(rate * seconds);
  const buf = ctx.createBuffer(2, len, rate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      lp = lp * 0.62 + (Math.random() * 2 - 1) * 0.38; // sanft abgedunkelt
      d[i] = lp * Math.pow(1 - t, decay) * (i < rate * 0.012 ? i / (rate * 0.012) : 1);
    }
  }
  return buf;
}

function makeNoise(ctx) {
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

// Alle drei Tonkanäle hängen an einem AudioContext. iPadOS kann ihn beim
// Sperren/Wechseln der App unterbrechen oder sogar mit eingefrorener Uhr melden.
let lastClock = 0, lastProgress = 0, firstAttempt = 0;
function resetWatch() {
  lastClock = A.ctx?.currentTime || 0;
  lastProgress = performance.now();
  firstAttempt = 0;
}
function watchClock() {
  if (!A.ctx || document.hidden) { resetWatch(); return; }
  if (A.ctx.currentTime > lastClock + 0.001) {
    lastClock = A.ctx.currentTime;
    lastProgress = performance.now();
    firstAttempt = 0;
  }
}
setInterval(watchClock, 500);

function playbackSession() {
  try {
    if (navigator.audioSession && navigator.audioSession.type !== 'playback') {
      navigator.audioSession.type = 'playback';
    }
  } catch (_) { /* auf älteren iPads optional */ }
}
function unlockBuffer(ctx) {
  try {
    const src = ctx.createBufferSource();
    src.buffer = ctx.createBuffer(1, 1, 22050);
    src.connect(ctx.destination);
    src.onended = () => src.disconnect();
    src.start();
  } catch (_) { /* resume() bleibt der primäre Freigabeweg */ }
}

/** Muss innerhalb einer Berührung aufgerufen werden. */
export function initAudio() {
  if (A.ctx) return A.ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  playbackSession();
  let ctx;
  try {
    ctx = new AC({ latencyHint: 'interactive' });
    A.ctx = ctx;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 18; comp.ratio.value = 3.5;
    comp.attack.value = 0.004; comp.release.value = 0.25;
    A.master = ctx.createGain();
    A.master.gain.value = 0.9;
    A.master.connect(comp).connect(ctx.destination);
    A.reverb = ctx.createConvolver();
    A.reverb.buffer = makeImpulse(ctx);
    const revOut = ctx.createGain();
    revOut.gain.value = 0.55;
    A.reverb.connect(revOut).connect(A.master);
    for (const name of ['music', 'sfx', 'voice', 'amb']) {
      const g = ctx.createGain();
      g.connect(A.master);
      A.bus[name] = g;
    }
    A.musicDuck = ctx.createGain();
    A.musicDuck.connect(A.bus.music);
    A.musicFade = ctx.createGain();
    A.musicFade.connect(A.musicDuck);
    A.noise = makeNoise(ctx);
    applyVolumes(true);
    A.error = null;
    resetWatch();
    unlockBuffer(ctx);
    resumeAudio(true);
    return ctx;
  } catch (err) {
    A.error = String(err);
    disposeAudio();
    return null;
  }
}

/** Auch bei unterbrochenem Audio niemals auf ein bereits ausstehendes resume() warten:
 * bei Safari muss der Aufruf direkt im nächsten echten Touch-/Click-Ereignis erfolgen. */
export function resumeAudio(gesture = false) {
  const ctx = A.ctx;
  if (!ctx || document.hidden || ctx.state === 'closed') return;
  watchClock();
  if (gesture) {
    playbackSession();
    if (ctx.state !== 'running' || performance.now() - lastProgress > 1500) {
      if (!firstAttempt) firstAttempt = performance.now();
      unlockBuffer(ctx);
    }
  }
  if (ctx.state !== 'running' || (gesture && performance.now() - lastProgress > 1500)) {
    try {
      ctx.resume().then(() => { if (ctx === A.ctx) A.error = null; }).catch(err => {
        if (ctx === A.ctx) A.error = String(err);
      });
    } catch (err) { A.error = String(err); }
  }
}

// Nur nach erfolglosem Wiederanlauf und einem weiteren echten Tipp neu aufbauen;
// keine Schleife im Hintergrund, kein dauerndes Erzeugen neuer AudioContexts.
export function needsAudioRecovery() {
  if (!A.ctx || document.hidden) return false;
  if (A.ctx.state === 'closed') return true;
  watchClock();
  const t = performance.now();
  return !!firstAttempt && t - firstAttempt > 2400 && t - lastProgress > 2400;
}

export function disposeAudio() {
  const old = A.ctx;
  A.ctx = null;
  A.bus = {};
  A.master = A.reverb = A.noise = A.musicDuck = A.musicFade = null;
  A.pluckCache.clear();
  if (old && old.state !== 'closed') {
    try { old.close().catch(() => {}); } catch (_) {}
  }
  resetWatch();
}

export function audioStatus() {
  watchClock();
  return { state: A.ctx?.state || 'not-initialized', clock: A.ctx?.currentTime || 0,
    stalled: !!A.ctx && !document.hidden && performance.now() - lastProgress > 2400,
    session: navigator.audioSession?.state || 'unknown', error: A.error, recoveries: A.recoveries };
}

// Listener nur einmal installieren, nicht bei jedem Neuaufbau des Kontextes.
function foreground() { resetWatch(); resumeAudio(); }
document.addEventListener('visibilitychange', () => {
  resetWatch();
  const ctx = A.ctx;
  if (document.hidden && ctx?.state === 'running') {
    ctx.suspend().then(() => {
      if (A.ctx === ctx && !document.hidden) resumeAudio();
    }).catch(() => {});
  } else if (!document.hidden) resumeAudio();
});
window.addEventListener('pageshow', foreground);
window.addEventListener('focus', foreground);

export function setVolumes(vol, muted) {
  Object.assign(A.vol, vol || {});
  Object.assign(A.muted, muted || {});
  applyVolumes();
}

function applyVolumes(instant = false) {
  if (!A.ctx) return;
  const t = A.ctx.currentTime;
  const set = (bus, v) => {
    const g = A.bus[bus].gain;
    g.cancelScheduledValues(t);
    if (instant) g.value = v; else g.setTargetAtTime(v, t, 0.08);
  };
  const curve = v => v * v; // wahrgenommene Lautstärke
  set('music', A.muted.music ? 0 : curve(A.vol.music) * 0.55);
  set('sfx', A.muted.sfx ? 0 : curve(A.vol.sfx));
  set('amb', A.muted.sfx ? 0 : curve(A.vol.sfx) * 0.7);
  set('voice', A.muted.voice ? 0 : curve(A.vol.voice) * 1.15);
}

/** Musik unter Sprache absenken. */
export function duck(on) {
  if (!A.ctx) return;
  const g = A.musicDuck.gain, t = A.ctx.currentTime;
  g.cancelScheduledValues(t);
  g.setTargetAtTime(on ? 0.32 : 1, t, on ? 0.08 : 0.6);
}

/** Blendet die Musik weich auf einen Zielpegel. */
export function fadeMusic(target, seconds = 0.8) {
  if (!A.ctx) return;
  const g = A.musicFade.gain, t = A.ctx.currentTime;
  g.cancelScheduledValues(t);
  g.setValueAtTime(g.value, t);
  g.linearRampToValueAtTime(target, t + seconds);
}

/* ------------------------------------------------------------ Bausteine */

function out(bus = 'sfx', pan = 0, wet = 0.25) {
  const ctx = A.ctx;
  const g = ctx.createGain();
  let node = g;
  if (pan && ctx.createStereoPanner) {
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    g.connect(p);
    node = p;
  }
  const dest = bus === 'music' ? A.musicFade : A.bus[bus];
  node.connect(dest);
  if (wet > 0) {
    const s = ctx.createGain();
    s.gain.value = wet;
    node.connect(s);
    s.connect(A.reverb);
  }
  return g;
}

function env(param, t, peak, attack, decay, floor = 0.0001) {
  param.setValueAtTime(0.0001, t);
  param.exponentialRampToValueAtTime(peak, t + attack);
  param.exponentialRampToValueAtTime(floor, t + attack + decay);
}

function osc(type, f, t, dur, dest, gainPeak, attack, decay) {
  const o = A.ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  const g = A.ctx.createGain();
  env(g.gain, t, gainPeak, attack, decay);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + attack + decay + 0.05);
  return o;
}

function noiseSrc(t, dur, dest) {
  const s = A.ctx.createBufferSource();
  s.buffer = A.noise;
  s.loop = true;
  s.connect(dest);
  s.start(t, Math.random() * 1.5);
  s.stop(t + dur);
  return s;
}

/* ----------------------------------------------------------- Instrumente */

const INSTR = {
  // Warmer Holz-Schlägel (Marimba/Kalimba-artig)
  mallet(f, t, v, dest) {
    const d = Math.min(2.2, 0.9 + 180 / f);
    osc('sine', f, t, d, dest, 0.5 * v, 0.004, d);
    osc('sine', f * 2.005, t, 0.5, dest, 0.08 * v, 0.003, 0.5);
    osc('sine', f * 3.98, t, 0.12, dest, 0.12 * v, 0.002, 0.12);
    osc('sine', f * 9.1, t, 0.04, dest, 0.04 * v, 0.001, 0.04);
  },
  // Spieluhr / Glockenspiel
  glock(f, t, v, dest) {
    osc('sine', f, t, 2.6, dest, 0.36 * v, 0.002, 2.6);
    osc('sine', f * 2.76, t, 0.7, dest, 0.12 * v, 0.002, 0.7);
    osc('sine', f * 5.4, t, 0.2, dest, 0.06 * v, 0.001, 0.2);
  },
  // Gezupfte Saite (Karplus-Strong, vorberechnet und zwischengespeichert)
  pluck(f, t, v, dest) {
    const key = Math.round(f);
    let buf = A.pluckCache.get(key);
    if (!buf) {
      const rate = A.ctx.sampleRate, len = Math.floor(rate * 1.6);
      buf = A.ctx.createBuffer(1, len, rate);
      const d = buf.getChannelData(0);
      const p = Math.max(2, Math.round(rate / f));
      const ring = new Float32Array(p);
      for (let i = 0; i < p; i++) ring[i] = (Math.random() * 2 - 1) * 0.6;
      let idx = 0, last = 0;
      for (let i = 0; i < len; i++) {
        const cur = ring[idx];
        const nxt = 0.497 * (cur + last);
        last = cur;
        ring[idx] = nxt;
        d[i] = cur;
        idx = (idx + 1) % p;
      }
      A.pluckCache.set(key, buf);
    }
    const s = A.ctx.createBufferSource();
    s.buffer = buf;
    const lp = A.ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = Math.min(6000, f * 6);
    const g = A.ctx.createGain();
    g.gain.value = 0.9 * v;
    s.connect(lp).connect(g).connect(dest);
    s.start(t);
  },
  // Weiche Holzflöte mit Vibrato
  flute(f, t, v, dest, dur = 0.6) {
    const o = A.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = f;
    const lfo = A.ctx.createOscillator();
    lfo.frequency.value = 5.2;
    const lg = A.ctx.createGain();
    lg.gain.setValueAtTime(0, t);
    lg.gain.linearRampToValueAtTime(f * 0.006, t + 0.25);
    lfo.connect(lg).connect(o.frequency);
    const o2 = A.ctx.createOscillator();
    o2.type = 'triangle'; o2.frequency.value = f * 2;
    const g2 = A.ctx.createGain(); g2.gain.value = 0.05;
    o2.connect(g2);
    const g = A.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.28 * v, t + 0.07);
    g.gain.setValueAtTime(0.28 * v, t + Math.max(0.08, dur - 0.1));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.25);
    o.connect(g); g2.connect(g); g.connect(dest);
    for (const x of [o, o2, lfo]) { x.start(t); x.stop(t + dur + 0.3); }
  },
  // Flächiger Klangteppich
  pad(f, t, v, dest, dur = 4) {
    const lp = A.ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.3;
    const g = A.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09 * v, t + Math.min(1.6, dur * 0.4));
    g.gain.setValueAtTime(0.09 * v, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 1.6);
    lp.connect(g).connect(dest);
    for (const det of [-6, 5]) {
      const o = A.ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = f;
      o.detune.value = det;
      o.connect(lp);
      o.start(t); o.stop(t + dur + 1.7);
    }
  },
};

/** Spielt einen Ton. inst: mallet|glock|pluck|flute|pad */
export function note(n, { inst = 'mallet', t = 0, v = 1, bus = 'sfx', pan = 0, wet = 0.22, dur } = {}) {
  if (!A.ctx) return;
  const when = Math.max(A.ctx.currentTime, t || A.ctx.currentTime);
  const dest = out(bus, pan, wet);
  INSTR[inst](hz(n), when, v, dest, dur);
}

/* ------------------------------------------------------------ Effekte */

const FX = {
  pop(t, d, o = {}) {
    const f0 = o.f || 620;
    const os = A.ctx.createOscillator();
    os.frequency.setValueAtTime(f0, t);
    os.frequency.exponentialRampToValueAtTime(f0 * 2.2, t + 0.07);
    const g = A.ctx.createGain();
    env(g.gain, t, 0.35, 0.004, 0.12);
    os.connect(g).connect(d); os.start(t); os.stop(t + 0.2);
  },
  bubble(t, d, o = {}) {
    const f0 = o.f || 500 + Math.random() * 400;
    const os = A.ctx.createOscillator();
    os.frequency.setValueAtTime(f0, t);
    os.frequency.exponentialRampToValueAtTime(f0 * 2.4, t + 0.11);
    const g = A.ctx.createGain();
    env(g.gain, t, 0.28, 0.006, 0.13);
    os.connect(g).connect(d); os.start(t); os.stop(t + 0.2);
  },
  plop(t, d, o = {}) {
    const f0 = o.f || 380;
    const os = A.ctx.createOscillator();
    os.frequency.setValueAtTime(f0, t);
    os.frequency.exponentialRampToValueAtTime(f0 * 0.35, t + 0.14);
    const g = A.ctx.createGain();
    env(g.gain, t, 0.5, 0.004, 0.18);
    os.connect(g).connect(d); os.start(t); os.stop(t + 0.25);
  },
  rustle(t, d) {
    const bp = A.ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 0.6;
    const g = A.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    for (let i = 0; i < 5; i++) {
      const s = t + i * 0.075 + Math.random() * 0.03;
      g.gain.exponentialRampToValueAtTime(0.32 - i * 0.04, s + 0.02);
      g.gain.exponentialRampToValueAtTime(0.03, s + 0.07);
    }
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    bp.connect(g).connect(d);
    noiseSrc(t, 0.6, bp);
  },
  whoosh(t, d, o = {}) {
    const dur = o.dur || 0.7;
    const bp = A.ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(350, t);
    bp.frequency.exponentialRampToValueAtTime(2200, t + dur * 0.5);
    bp.frequency.exponentialRampToValueAtTime(500, t + dur);
    const g = A.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    bp.connect(g).connect(d);
    noiseSrc(t, dur + 0.05, bp);
  },
  chirp(t, d, o = {}) {
    const base = o.f || 2800 + Math.random() * 1400;
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const s = t + i * (0.11 + Math.random() * 0.05);
      const os = A.ctx.createOscillator();
      os.frequency.setValueAtTime(base * (1 + Math.random() * 0.15), s);
      os.frequency.exponentialRampToValueAtTime(base * (1.35 + Math.random() * 0.3), s + 0.035);
      os.frequency.exponentialRampToValueAtTime(base * 0.85, s + 0.08);
      const g = A.ctx.createGain();
      env(g.gain, s, 0.09, 0.006, 0.08);
      os.connect(g).connect(d); os.start(s); os.stop(s + 0.12);
    }
  },
  sparkle(t, d, o = {}) {
    const scale = [1568, 1760, 2093, 2349, 2637, 3136];
    const k = o.n || 4;
    const start = Math.floor(Math.random() * 2);
    for (let i = 0; i < k; i++) INSTR.glock(scale[(start + i) % scale.length], t + i * 0.065, 0.32, d);
  },
  boing(t, d) {
    const os = A.ctx.createOscillator();
    os.type = 'sine';
    os.frequency.setValueAtTime(220, t);
    os.frequency.exponentialRampToValueAtTime(520, t + 0.09);
    os.frequency.exponentialRampToValueAtTime(330, t + 0.3);
    const lfo = A.ctx.createOscillator(); lfo.frequency.value = 18;
    const lg = A.ctx.createGain(); lg.gain.value = 30;
    lfo.connect(lg).connect(os.frequency);
    const g = A.ctx.createGain();
    env(g.gain, t, 0.3, 0.006, 0.38);
    os.connect(g).connect(d);
    os.start(t); lfo.start(t); os.stop(t + 0.45); lfo.stop(t + 0.45);
  },
  // Kleiner, freundlicher „Hm?“-Laut, wenn etwas nicht passt (nie ein Fehlerton)
  hmm(t, d) {
    const os = A.ctx.createOscillator();
    os.type = 'triangle';
    os.frequency.setValueAtTime(330, t);
    os.frequency.linearRampToValueAtTime(392, t + 0.22);
    const lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
    const g = A.ctx.createGain();
    env(g.gain, t, 0.22, 0.03, 0.3);
    os.connect(lp).connect(g).connect(d); os.start(t); os.stop(t + 0.4);
  },
  // Fröschchen: weiches, schnarrendes „Quak“ auf Tonhöhe f
  croak(t, d, o = {}) {
    const f0 = o.f || 220;
    const os = A.ctx.createOscillator();
    os.type = 'sawtooth';
    os.frequency.setValueAtTime(f0 * 0.5, t);
    os.frequency.linearRampToValueAtTime(f0 * 0.56, t + 0.12);
    const am = A.ctx.createOscillator(); am.frequency.value = 32;
    const amg = A.ctx.createGain(); amg.gain.value = 0.5;
    const vca = A.ctx.createGain(); vca.gain.value = 0.5;
    am.connect(amg).connect(vca.gain);
    const bp = A.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f0 * 3; bp.Q.value = 2.5;
    const g = A.ctx.createGain();
    env(g.gain, t, 0.22, 0.01, 0.16);
    os.connect(vca).connect(bp).connect(g).connect(d);
    os.start(t); am.start(t); os.stop(t + 0.22); am.stop(t + 0.22);
  },
  chime(t, d) {
    [784, 988, 1175, 1568].forEach((f, i) => INSTR.glock(f, t + i * 0.09, 0.4, d));
  },
  // Kleine Fanfare beim Gelingen – leise, kurz, ohne Jubel-Exzess
  joy(t, d) {
    ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => INSTR.mallet(hz(n), t + i * 0.1, 0.6, d));
    INSTR.glock(hz('G6'), t + 0.42, 0.3, d);
  },
  page(t, d) {
    const hp = A.ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1400;
    const g = A.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    hp.connect(g).connect(d);
    noiseSrc(t, 0.35, hp);
  },
  splash(t, d) {
    const bp = A.ctx.createBiquadFilter(); bp.type = 'lowpass';
    bp.frequency.setValueAtTime(3000, t); bp.frequency.exponentialRampToValueAtTime(400, t + 0.4);
    const g = A.ctx.createGain();
    env(g.gain, t, 0.3, 0.005, 0.4);
    bp.connect(g).connect(d);
    noiseSrc(t, 0.45, bp);
    FX.bubble(t + 0.05, d, { f: 420 });
  },
  paint(t, d) {
    const bp = A.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.8;
    bp.frequency.setValueAtTime(900, t); bp.frequency.exponentialRampToValueAtTime(2600, t + 0.3);
    const g = A.ctx.createGain();
    env(g.gain, t, 0.18, 0.04, 0.3);
    bp.connect(g).connect(d);
    noiseSrc(t, 0.4, bp);
    INSTR.glock(1318, t + 0.05, 0.22, d);
  },
};

/** Spielt einen Effekt. */
export function sfx(name, { pan = 0, wet = 0.18, delay = 0, bus = 'sfx', ...o } = {}) {
  if (!A.ctx || !FX[name]) return;
  const t = A.ctx.currentTime + 0.005 + delay;
  FX[name](t, out(bus, pan, wet), o);
}

/** Bildschirm-x (0..1) → Stereoposition. */
export const panFor = fx => (fx - 0.5) * 1.2;
