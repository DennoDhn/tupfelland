// Atmosphäre: leiser Wind, Wasser, Vögel, Grillen. Alles synthetisch und sparsam,
// damit die Klangwelt lebendig, aber nie aufdringlich ist.
import { audio, sfx } from './audio.js';

const S = { layers: [], timers: [], name: null };

function loopNoise({ type = 'lowpass', freq = 500, q = 0.5, level = 0.05, lfoRate = 0.08, lfoDepth = 0.5 }) {
  const ctx = audio.ctx;
  const src = ctx.createBufferSource();
  src.buffer = audio.noise;
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain();
  g.gain.value = 0;
  g.gain.setTargetAtTime(level, ctx.currentTime, 1.2);
  // Langsames Atmen der Lautstärke
  const lfo = ctx.createOscillator();
  lfo.frequency.value = lfoRate;
  const lg = ctx.createGain();
  lg.gain.value = level * lfoDepth;
  lfo.connect(lg).connect(g.gain);
  src.connect(f).connect(g).connect(audio.bus.amb);
  src.start(); lfo.start();
  return { stop() { g.gain.setTargetAtTime(0, ctx.currentTime, 0.4); setTimeout(() => { try { src.stop(); lfo.stop(); } catch (_) {} }, 1600); } };
}

function every(minS, maxS, fn) {
  let alive = true;
  const go = () => {
    if (!alive) return;
    const id = setTimeout(() => { S.timers = S.timers.filter(t => t !== id); if (!alive) return; if (!document.hidden && audio.ctx?.state === 'running') fn(); go(); }, (minS + Math.random() * (maxS - minS)) * 1000);
    S.timers.push(id);
  };
  go();
  return () => { alive = false; };
}

function crickets() {
  const ctx = audio.ctx, t = ctx.currentTime;
  const o = ctx.createOscillator();
  o.frequency.value = 4200 + Math.random() * 600;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  const pulses = 3 + Math.floor(Math.random() * 3);
  for (let i = 0; i < pulses; i++) {
    const s = t + i * 0.09;
    g.gain.setValueAtTime(0, s);
    g.gain.linearRampToValueAtTime(0.018, s + 0.015);
    g.gain.linearRampToValueAtTime(0, s + 0.05);
  }
  const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  if (p) { p.pan.value = Math.random() * 1.6 - 0.8; o.connect(g).connect(p).connect(audio.bus.amb); } else o.connect(g).connect(audio.bus.amb);
  o.start(t); o.stop(t + pulses * 0.09 + 0.1);
}

const RECIPES = {
  home: night => [
    loopNoise({ freq: 420, level: 0.035, lfoRate: 0.07 }),
    night ? every(0.6, 2.4, crickets) : every(4, 9, () => sfx('chirp', { pan: Math.random() * 1.6 - 0.8, wet: 0.35, bus: 'amb' })),
  ],
  meadow: night => [
    loopNoise({ freq: 600, level: 0.04, lfoRate: 0.1 }),
    night ? every(0.5, 2, crickets) : every(2.5, 6, () => sfx('chirp', { pan: Math.random() * 1.6 - 0.8, wet: 0.35, bus: 'amb' })),
  ],
  pond: night => [
    loopNoise({ type: 'bandpass', freq: 900, q: 0.4, level: 0.03, lfoRate: 0.15 }),
    every(1.5, 4.5, () => sfx('bubble', { pan: Math.random() - 0.5, wet: 0.3, bus: 'amb', f: 300 + Math.random() * 300 })),
    night ? every(0.8, 2.6, crickets) : every(6, 12, () => sfx('chirp', { pan: Math.random() * 1.6 - 0.8, wet: 0.4, bus: 'amb' })),
  ],
  orchard: night => [
    loopNoise({ freq: 520, level: 0.035, lfoRate: 0.09 }),
    night ? every(0.8, 2.5, crickets) : every(3, 7, () => sfx('chirp', { pan: Math.random() * 1.6 - 0.8, wet: 0.35, bus: 'amb' })),
  ],
  atelier: () => [loopNoise({ freq: 300, level: 0.018, lfoRate: 0.05 })],
  book: () => [loopNoise({ freq: 300, level: 0.015, lfoRate: 0.05 })],
  night: () => [loopNoise({ freq: 350, level: 0.03, lfoRate: 0.06 }), every(0.8, 2.6, crickets)],
  // Bilderbuch
  brook: night => [
    loopNoise({ type: 'bandpass', freq: 1400, q: 0.5, level: 0.045, lfoRate: 0.35, lfoDepth: 0.35 }),
    loopNoise({ type: 'lowpass', freq: 500, level: 0.03, lfoRate: 0.12 }),
    every(0.9, 2.6, () => sfx('bubble', { pan: Math.random() - 0.5, wet: 0.3, bus: 'amb', f: 420 + Math.random() * 420 })),
    night ? every(0.8, 2.6, crickets) : every(4, 9, () => sfx('chirp', { pan: Math.random() * 1.6 - 0.8, wet: 0.4, bus: 'amb' })),
  ],
  wood: night => [
    loopNoise({ freq: 320, level: 0.04, lfoRate: 0.05, lfoDepth: 0.7 }),
    every(5, 11, () => sfx('rustle', { pan: Math.random() * 1.6 - 0.8, wet: 0.45, bus: 'amb' })),
    night ? every(0.7, 2.2, crickets) : every(6, 12, () => sfx('chirp', { pan: Math.random() * 1.6 - 0.8, wet: 0.55, bus: 'amb' })),
  ],
  fest: () => [
    loopNoise({ freq: 420, level: 0.03, lfoRate: 0.08 }),
    every(0.7, 2.2, crickets),
    every(7, 14, () => sfx('chime', { pan: Math.random() - 0.5, wet: 0.6, bus: 'amb' })),
  ],
};

export function setAmbience(name, night = false) {
  if (!audio.ctx) { S.name = name; return; }
  stopAmbience();
  S.name = name;
  const r = RECIPES[name];
  if (!r) return;
  for (const layer of r(night)) S.layers.push(layer);
}

export function stopAmbience() {
  for (const l of S.layers) (typeof l === 'function' ? l() : l.stop());
  S.layers = [];
  S.timers.forEach(clearTimeout);
  S.timers = [];
}
