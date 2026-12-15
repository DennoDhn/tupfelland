// Nachzeichnen von Buchstaben und Ziffern mit dem Finger.
// Jeder Strich hat einen grünen Startpunkt und einen Pfeil in Schreibrichtung. Der Finger zieht
// die Farbe entlang der Spur – verlässt er sie, wartet die Spur einfach (kein Fehler).
// Wer den Weg noch nicht kennt: ein kleiner Stern fährt ihn einmal vor.
import { GLYPHS } from '../art/glyphs.js';
import { note } from './audio.js';

const NS = 'http://www.w3.org/2000/svg';
const STEP = 2;          // Abtastabstand in Glyphen-Einheiten
const TOL = 30;          // so weit darf der Finger neben der Spur sein
const AHEAD = 30;        // so weit (in Abtastpunkten) darf er vorausspringen
const NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];

function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent?.appendChild(e);
  return e;
}

/**
 * Legt eine Nachzeichen-Fläche an. parent: SVG-<g>. ch: Zeichen aus GLYPHS.
 * x, y: Mitte; size: Höhe der Großbuchstaben in SVG-Einheiten.
 */
export function createTracer(parent, ch, { x = 0, y = 0, size = 300, color = '#E8574A', onDone, demo = true } = {}) {
  const g = GLYPHS[ch];
  if (!g) return null;
  const k = size / 100;
  const isLower = ch !== ch.toUpperCase() || ch === 'ß';
  const midY = isLower ? 66 : 50;
  const root = el('g', { transform: `translate(${x} ${y}) scale(${k}) translate(${-g.w / 2} ${-midY})`, class: 'tracer' }, parent);
  // großzügige Trefferfläche
  el('rect', { x: -30, y: -30, width: g.w + 60, height: (isLower ? 132 : 100) + 60, fill: 'transparent' }, root);
  const strokes = g.s.map(d => {
    el('path', { d, fill: 'none', stroke: '#F3E6D2', 'stroke-width': 30, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, root);
    return d;
  });
  (g.dots || []).forEach(([dx, dy]) => el('circle', { cx: dx, cy: dy, r: 13, fill: '#F3E6D2' }, root));
  const guides = strokes.map(d => el('path', { d, fill: 'none', stroke: '#D9C2A0', 'stroke-width': 3.5, 'stroke-dasharray': '0.1 9', 'stroke-linecap': 'round' }, root));
  const inks = strokes.map(d => el('path', { d, fill: 'none', stroke: color, 'stroke-width': 22, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, root));
  const dotInks = (g.dots || []).map(([dx, dy]) => el('circle', { cx: dx, cy: dy, r: 11, fill: color, opacity: 0 }, root));
  const startG = el('g', {}, root);
  const startDot = el('circle', { r: 13, fill: '#7DBB5E', stroke: '#fff', 'stroke-width': 4 }, startG);
  const arrow = el('path', { d: 'M-7 -9L9 0L-7 9Z', fill: '#fff' }, startG);
  const star = el('path', { d: 'M0 -12l3.5 7 7.7 1.1 -5.6 5.4 1.3 7.7 -6.9 -3.6 -6.9 3.6 1.3 -7.7 -5.6 -5.4 7.7 -1.1z', fill: '#FFD84A', stroke: '#F2B53D', 'stroke-width': 2, opacity: 0 }, root);

  // Abtastung der Striche
  const samples = inks.map(p => {
    const len = p.getTotalLength();
    const pts = [];
    for (let s = 0; s <= len; s += STEP) { const q = p.getPointAtLength(s); pts.push([q.x, q.y]); }
    const q = p.getPointAtLength(len); pts.push([q.x, q.y]);
    p.setAttribute('stroke-dasharray', `0 ${len + 10}`);
    return { len, pts };
  });

  let cur = 0, idx = 0, done = false, demoRaf = 0, lastNote = 0;
  const ptrs = new Set();

  function showStart() {
    if (cur >= samples.length) { startG.setAttribute('opacity', 0); return; }
    const { pts } = samples[cur];
    const [sx, sy] = pts[0];
    const [nx, ny] = pts[Math.min(pts.length - 1, 6)];
    startG.setAttribute('transform', `translate(${sx} ${sy}) rotate(${(Math.atan2(ny - sy, nx - sx) * 180 / Math.PI).toFixed(0)})`);
    startG.setAttribute('opacity', 1);
    guides.forEach((gd, i) => gd.setAttribute('opacity', i === cur ? 1 : 0.35));
    if (demo) runDemo();
  }

  function runDemo() {
    cancelAnimationFrame(demoRaf);
    const { pts } = samples[cur];
    const t0 = performance.now(), dur = Math.max(900, pts.length * 9);
    const step = t => {
      const f = Math.max(0, (t - t0) / dur);
      if (f > 1 || ptrs.size || done) { star.setAttribute('opacity', 0); return; }
      const [px, py] = pts[Math.floor(f * (pts.length - 1))];
      star.setAttribute('transform', `translate(${px} ${py})`);
      star.setAttribute('opacity', 1);
      demoRaf = requestAnimationFrame(step);
    };
    demoRaf = requestAnimationFrame(step);
  }

  function setInk(i, n) {
    const { pts, len } = samples[i];
    const l = Math.min(len, (n / (pts.length - 1)) * len);
    inks[i].setAttribute('stroke-dasharray', `${l.toFixed(1)} ${len + 10}`);
    inks[i].setAttribute('opacity', 1);
  }

  function local(e) {
    const m = root.getScreenCTM();
    if (!m) return [0, 0];
    const inv = m.inverse();
    return [inv.a * e.clientX + inv.c * e.clientY + inv.e, inv.b * e.clientX + inv.d * e.clientY + inv.f];
  }

  function track(e) {
    if (done) return;
    const [lx, ly] = local(e);
    const { pts } = samples[cur];
    let best = -1, bd = TOL * TOL;
    for (let i = idx; i < Math.min(pts.length, idx + AHEAD); i++) {
      const dx = pts[i][0] - lx, dy = pts[i][1] - ly;
      const d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = i; }
    }
    if (best > idx) {
      idx = best;
      setInk(cur, idx);
      const frac = idx / (pts.length - 1);
      const step = Math.floor(frac * 8);
      if (step > lastNote) { lastNote = step; note(NOTES[Math.min(7, step)], { inst: 'glock', v: 0.25, wet: 0.35 }); }
    }
    if (idx >= pts.length - 7) {
      setInk(cur, pts.length - 1);
      cur++; idx = 0; lastNote = 0;
      if (cur >= samples.length) finish();
      else showStart();
    }
  }

  function finish() {
    done = true;
    startG.setAttribute('opacity', 0);
    guides.forEach(gd => gd.setAttribute('opacity', 0));
    dotInks.forEach(d => d.setAttribute('opacity', 1));
    onDone?.();
  }

  const down = e => { if (done) return; e.stopPropagation(); ptrs.add(e.pointerId); root.setPointerCapture?.(e.pointerId); cancelAnimationFrame(demoRaf); star.setAttribute('opacity', 0); track(e); };
  const move = e => {
    if (!ptrs.has(e.pointerId)) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
    for (const ev of (evs && evs.length ? evs : [e])) track(ev);
  };
  const up = e => ptrs.delete(e.pointerId);
  root.addEventListener('pointerdown', down);
  root.addEventListener('pointermove', move);
  root.addEventListener('pointerup', up);
  root.addEventListener('pointercancel', up);
  root.style.touchAction = 'none';

  showStart();
  return {
    el: root,
    get done() { return done; },
    demo: () => { if (!done) runDemo(); },
    destroy() { cancelAnimationFrame(demoRaf); root.remove(); },
  };
}
