// Echte Instrumentenaufnahmen (CC0, siehe docs/AUDIO.md) für die Musikwelt und die Hintergrundmusik.
// Jede Note wird aus der nächstgelegenen Aufnahme abgeleitet (Tonhöhe per playbackRate),
// gehaltene Instrumente (Flöte, Orgel, Geige) laufen in einer nahtlosen Schleife, bis losgelassen wird.
// Speicher: dekodierte Aufnahmen sind groß. Deshalb werden nur wenige Instrumente gleichzeitig
// im Speicher gehalten (LRU), der Rest wird bei Bedarf neu geladen (aus dem Offline-Cache).
import { audio as A } from './audio.js';
import { SAMPLE_MAP, LOOPS } from './sample-map.js';

const BASE = 'audio/inst/';
const MAX_LOADED = 4;
const loaded = new Map();   // id → { buffers: [{midi, buf, off}], hits: {key: {buf, off}} }
const loading = new Map();  // id → Promise

/** Sucht in einem dekodierten Puffer den tatsächlichen Tonbeginn (MP3 hat Encoder-Vorlauf). */
function onset(buf) {
  const d = buf.getChannelData(0);
  let peak = 0;
  const n = Math.min(d.length, Math.floor(buf.sampleRate * 0.3));
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(d[i]));
  const thr = peak * 0.02;
  for (let i = 0; i < n; i++) if (Math.abs(d[i]) > thr) return Math.max(0, i - Math.floor(buf.sampleRate * 0.0015)) / buf.sampleRate;
  return 0;
}

async function fetchDecode(url, ctx) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(url);
  const arr = await res.arrayBuffer();
  return await new Promise((ok, err) => {
    const p = ctx.decodeAudioData(arr, ok, err);
    if (p && p.then) p.then(ok, err);
  });
}

function touch(id) {
  const v = loaded.get(id);
  loaded.delete(id);
  loaded.set(id, v);
  while (loaded.size > MAX_LOADED) loaded.delete(loaded.keys().next().value);
}

/** Lädt ein Instrument (idempotent). Braucht einen laufenden AudioContext. */
export function loadInstrument(id) {
  if (loaded.has(id)) { touch(id); return Promise.resolve(loaded.get(id)); }
  if (loading.has(id)) return loading.get(id);
  if (!A.ctx || !SAMPLE_MAP[id]) return Promise.resolve(null);
  const ctx = A.ctx;
  const entries = Object.entries(SAMPLE_MAP[id]);
  const p = Promise.all(entries.map(async ([file, midi]) => {
    try {
      const buf = await fetchDecode(`${BASE}${id}/${file}.mp3`, ctx);
      return { file, midi, buf, off: onset(buf) };
    } catch (_) { return null; }
  })).then(list => {
    const ok = list.filter(Boolean);
    const inst = {
      buffers: ok.filter(e => e.midi > 0).sort((a, b) => a.midi - b.midi),
      hits: Object.fromEntries(ok.filter(e => e.midi === 0).map(e => [e.file, e])),
    };
    loading.delete(id);
    if (!ok.length) return null; // fehlgeschlagen: später erneut versuchen
    loaded.set(id, inst);
    touch(id);
    return inst;
  });
  loading.set(id, p);
  return p;
}

export const isLoaded = id => loaded.has(id);

function dest(bus, pan, wet) {
  const ctx = A.ctx;
  const g = ctx.createGain();
  let node = g;
  if (pan && ctx.createStereoPanner) {
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    g.connect(p);
    node = p;
  }
  node.connect(bus === 'music' ? A.musicFade : A.bus[bus] || A.bus.sfx);
  if (wet > 0 && A.reverb) {
    const s = ctx.createGain();
    s.gain.value = wet;
    node.connect(s);
    s.connect(A.reverb);
  }
  return g;
}

/**
 * Spielt eine Note. midi darf gebrochen sein. Gibt einen Griff zurück: stop(release) beendet
 * gehaltene Töne weich, bend(midi) verändert die Tonhöhe (Geige/Flöte gleiten).
 * Opts: v (0–1), pan, bus ('sfx' | 'music'), wet, t (Startzeit), hold (Schleife bis stop),
 * bright (0–1, sanfter Tiefpass bei leisen Tönen = wärmer).
 */
export function playNote(id, midi, opts = {}) {
  const inst = loaded.get(id);
  if (!A.ctx || !inst || !inst.buffers.length) return null;
  const { v = 0.8, pan = 0, bus = 'sfx', wet = 0.22, hold = false, bright } = opts;
  const ctx = A.ctx;
  const t = Math.max(ctx.currentTime, opts.t || 0);
  let best = inst.buffers[0];
  for (const b of inst.buffers) if (Math.abs(b.midi - midi) < Math.abs(best.midi - midi)) best = b;
  const src = A.ctx.createBufferSource();
  src.buffer = best.buf;
  src.playbackRate.setValueAtTime(Math.pow(2, (midi - best.midi) / 12), t);
  const loop = hold && LOOPS[id];
  if (loop) {
    src.loop = true;
    src.loopStart = best.off + loop[0];
    src.loopEnd = best.off + loop[1];
  }
  const g = dest(bus, pan, wet);
  const lp = A.ctx.createBiquadFilter();
  lp.type = 'lowpass';
  const br = bright ?? (0.35 + v * 0.65);
  lp.frequency.value = 1400 + br * br * 16000;
  lp.Q.value = 0.4;
  const vol = v * v * 0.95;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + (loop ? 0.06 : 0.003));
  src.connect(lp).connect(g);
  src.start(t, best.off);
  let stopped = false;
  src.onended = () => { src.disconnect(); lp.disconnect(); g.disconnect(); };
  return {
    stop(release = loop ? 0.25 : 0.4) {
      if (stopped) return;
      stopped = true;
      const n = ctx.currentTime;
      g.gain.cancelScheduledValues(n);
      g.gain.setValueAtTime(g.gain.value, n);
      g.gain.exponentialRampToValueAtTime(0.0001, n + release);
      try { src.stop(n + release + 0.05); } catch (_) {}
    },
    bend(m, time = 0.08) {
      const n = ctx.currentTime;
      src.playbackRate.cancelScheduledValues(n);
      src.playbackRate.setTargetAtTime(Math.pow(2, (m - best.midi) / 12), n, time / 3);
    },
    gain(x, time = 0.05) {
      const n = ctx.currentTime;
      g.gain.cancelScheduledValues(n);
      g.gain.setTargetAtTime(Math.max(0.0002, x * x * 0.95), n, time / 3);
    },
    src,
  };
}

/** Schlagwerk: spielt eine Aufnahme ohne Tonhöhe (key wie in sample-map, z. B. 'pauke'). */
export function playHit(key, opts = {}) {
  const inst = loaded.get('schlagwerk');
  if (!A.ctx || !inst || !inst.hits[key]) return null;
  const { v = 0.8, pan = 0, bus = 'sfx', wet = 0.15, rate = 1 } = opts;
  const ctx = A.ctx;
  const t = Math.max(ctx.currentTime, opts.t || 0);
  const e = inst.hits[key];
  const src = A.ctx.createBufferSource();
  src.buffer = e.buf;
  // Winzige Variation – echte Trommeln klingen nie zweimal gleich
  src.playbackRate.value = rate * (1 + (Math.random() - 0.5) * 0.02);
  const g = dest(bus, pan, wet);
  g.gain.value = v * v * 0.95;
  src.connect(g);
  src.start(t, e.off);
  src.onended = () => { src.disconnect(); g.disconnect(); };
  return src;
}

/** Alle Instrumente mit Aufnahmen (für Elternbereich/Tests). */
export const SAMPLED = Object.keys(SAMPLE_MAP);

/**
 * Handpan – es gibt keine freie Aufnahme, daher Modalsynthese nach dem Vorbild echter Instrumente:
 * jedes Tonfeld klingt mit Grundton, Oktave und Duodezime (Quinte über der Oktave), die
 * unterschiedlich schnell ausklingen; dazu ein weicher Anschlag mit dem Handballen.
 */
export function playHandpan(midi, opts = {}) {
  if (!A.ctx) return;
  const { v = 0.8, pan = 0, bus = 'sfx', wet = 0.35 } = opts;
  const ctx = A.ctx;
  const t = ctx.currentTime + 0.002;
  const f = 440 * Math.pow(2, (midi - 69) / 12);
  const out = dest(bus, pan, wet);
  out.gain.value = v * v * 0.8;
  const partials = [
    [1, 1.0, 3.2], [1.003, 0.35, 2.6],   // Grundton + leichte Schwebung
    [2, 0.42, 1.9], [3, 0.2, 1.1], [4.2, 0.05, 0.4],
  ];
  for (const [ratio, amp, dec] of partials) {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = f * ratio;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(amp * 0.5, t + 0.006 + (ratio > 2 ? 0 : 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dec * (midi < 55 ? 1.25 : 1));
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + dec * 1.3 + 0.1);
  }
  // Anschlag: kurzes, gefiltertes Rauschen
  if (A.noise) {
    const s = ctx.createBufferSource();
    s.buffer = A.noise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = f * 2.2; bp.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    s.connect(bp).connect(g).connect(out);
    s.start(t, Math.random());
    s.stop(t + 0.06);
  }
}
