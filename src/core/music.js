// Das „Tupfellied“ – ein eigens komponiertes Wiegenlied-Thema im 3/4-Takt (F-Dur).
// Jede Szene spielt dasselbe Leitmotiv in eigener Klangfarbe und eigenem Tempo.
// Dadurch klingt Tupfelland wie aus einem Guss. Nach jedem Durchlauf folgt bewusst
// eine ruhige Pause, damit die Musik nie zur Dauerberieselung wird.
import { audio, note, fadeMusic } from './audio.js';

// [Note | null, Schläge]
const A_SECTION = [
  [['A4', 2], ['C5', 1]],
  [['D5', 1], ['C5', 1], ['A4', 1]],
  [['G4', 2], ['F4', 1]],
  [['G4', 1], ['A4', 1], ['C5', 1]],
  [['A4', 2], ['C5', 1]],
  [['F5', 1], ['D5', 1], ['C5', 1]],
  [['D5', 1], ['C5', 1], ['A4', 1]],
  [['G4', 1], ['E4', 1], ['F4', 1]],
];
const A_CHORDS = [['F3', 'A3', 'C4'], ['D3', 'F3', 'A3'], ['Bb2', 'D3', 'F3'], ['C3', 'E3', 'G3'], ['F3', 'A3', 'C4'], ['D3', 'F3', 'A3'], ['G2', 'Bb2', 'D3'], ['C3', 'E3', 'G3']];

const B_SECTION = [
  [['D5', 2], ['C5', 1]],
  [['A4', 2], ['F4', 1]],
  [['G4', 1], ['A4', 1], ['D5', 1]],
  [['C5', 3]],
  [['D5', 1], ['F5', 1], ['D5', 1]],
  [['C5', 2], ['A4', 1]],
  [['G4', 1], ['A4', 1], ['G4', 1]],
  [['F4', 3]],
];
const B_CHORDS = [['Bb2', 'D3', 'F3'], ['F3', 'A3', 'C4'], ['G2', 'Bb2', 'D3'], ['C3', 'E3', 'G3'], ['Bb2', 'D3', 'F3'], ['F3', 'A3', 'C4'], ['C3', 'E3', 'G3'], ['F3', 'A3', 'C4']];

const shift = (n, oct) => n.replace(/-?\d$/, d => String(parseInt(d, 10) + oct));

/** Klangfarben je Szene. */
export const THEMES = {
  home:    { bpm: 84, lead: 'mallet', leadV: 0.55, oct: 0, pad: true, bass: 'mallet' },
  meadow:  { bpm: 78, lead: 'flute', leadV: 0.5, oct: 0, pad: true, bass: 'pluck' },
  atelier: { bpm: 70, lead: 'glock', leadV: 0.38, oct: 1, pad: true, bass: null },
  orchard: { bpm: 90, lead: 'pluck', leadV: 0.6, oct: 0, pad: true, bass: 'mallet' },
  book:    { bpm: 62, lead: 'glock', leadV: 0.22, oct: 1, pad: true, bass: null, sparse: true },
  pond:    { bpm: 60, lead: null, pad: true, bass: null },
  night:   { bpm: 56, lead: 'glock', leadV: 0.3, oct: 1, pad: true, bass: null, sparse: true },
  // Bilderbuch „Tupf und der verlorene Tupfen“: dieselbe Melodie, je Stimmung andere Farbe
  story_morning: { bpm: 80, lead: 'flute', leadV: 0.34, oct: 0, pad: true, bass: 'pluck' },
  story_sad:     { bpm: 50, lead: 'glock', leadV: 0.16, oct: 0, pad: true, bass: null, sparse: true },
  story_brave:   { bpm: 92, lead: 'pluck', leadV: 0.42, oct: 0, pad: true, bass: 'mallet' },
  story_wood:    { bpm: 58, lead: 'mallet', leadV: 0.24, oct: 0, pad: true, bass: null, sparse: true },
  story_friend:  { bpm: 72, lead: 'mallet', leadV: 0.4, oct: 1, pad: true, bass: 'pluck' },
  story_fest:    { bpm: 100, lead: 'glock', leadV: 0.3, oct: 1, pad: true, bass: 'pluck' },
};

function buildCycle(theme) {
  // Ereignisse in Schlägen: A, B, A, dann 4 Takte Atempause nur mit Fläche
  const ev = [];
  let beat = 0;
  const sections = [[A_SECTION, A_CHORDS], [B_SECTION, B_CHORDS], [A_SECTION, A_CHORDS]];
  for (const [mel, chords] of sections) {
    mel.forEach((bar, bi) => {
      const chord = chords[bi];
      if (theme.pad && bi % 2 === 0) ev.push({ b: beat, kind: 'pad', notes: chord, dur: 6 });
      if (theme.bass) ev.push({ b: beat, kind: 'bass', n: shift(chord[0], 0), inst: theme.bass });
      let off = 0;
      for (const [n, len] of bar) {
        if (theme.lead && n && !(theme.sparse && off > 0 && Math.random() < 0.5)) {
          ev.push({ b: beat + off, kind: 'lead', n: shift(n, theme.oct), len });
        }
        off += len;
      }
      beat += 3;
    });
  }
  ev.push({ b: beat, kind: 'pad', notes: ['F3', 'C4', 'A4'], dur: 9 });
  beat += 12; // Atempause
  return { ev, beats: beat };
}

const M = { theme: null, name: null, timer: 0, cycle: null, idx: 0, start: 0, spb: 0.7 };

function tick() {
  const ctx = audio.ctx;
  if (!ctx || ctx.state !== 'running' || document.hidden || !M.theme) return;
  const horizon = ctx.currentTime + 0.6;
  while (true) {
    if (M.idx >= M.cycle.ev.length) {
      M.start += M.cycle.beats * M.spb;
      M.cycle = buildCycle(M.theme);
      M.idx = 0;
    }
    const e = M.cycle.ev[M.idx];
    const t = M.start + e.b * M.spb;
    if (t > horizon) break;
    M.idx++;
    if (t < ctx.currentTime - 0.05) continue;
    const th = M.theme;
    if (e.kind === 'pad') {
      e.notes.forEach(n => note(n, { inst: 'pad', t, v: 0.9, bus: 'music', wet: 0.5, dur: e.dur * M.spb }));
    } else if (e.kind === 'bass') {
      note(e.n, { inst: e.inst, t, v: 0.32, bus: 'music', wet: 0.25, pan: -0.15 });
    } else {
      // kleine menschliche Ungenauigkeit – klingt weniger maschinell
      const human = (Math.random() - 0.5) * 0.018;
      const v = th.leadV * (0.85 + Math.random() * 0.2);
      note(e.n, { inst: th.lead, t: t + human, v, bus: 'music', wet: 0.35, pan: 0.12, dur: e.len * M.spb * 0.95 });
    }
  }
}

/** Startet (oder wechselt) das Thema einer Szene. */
export function playTheme(name) {
  if (!audio.ctx) { M.name = name; return; }
  if (M.name === name && M.theme) return;
  const theme = THEMES[name];
  M.name = name;
  fadeMusic(0, 0.6);
  clearInterval(M.timer);
  M.theme = null;
  clearTimeout(M.pending);
  if (!theme) return;
  M.pending = setTimeout(() => {
    if (M.name !== name || !audio.ctx) return;
    M.theme = theme;
    M.spb = 60 / theme.bpm;
    M.cycle = buildCycle(theme);
    M.idx = 0;
    M.start = audio.ctx.currentTime + 0.15;
    fadeMusic(1, 1.5);
    M.timer = setInterval(tick, 120);
    tick();
  }, 650);
}

export function stopMusic() {
  clearTimeout(M.pending);
  M.name = null;
  M.theme = null;
  clearInterval(M.timer);
  fadeMusic(0, 1);
}

/** Wenn die Audio-Engine erst später startet, das vorgemerkte Thema nachholen. */
export function resumeTheme() {
  const n = M.name;
  M.name = null;
  if (n) playTheme(n);
}
