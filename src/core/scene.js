// Werkzeuge für Szenen: SVG-Bühne, Berührung, Animationen, Koordinaten.
// Wichtig: CSS-/WAAPI-Transformationen ersetzen das SVG-transform-Attribut.
// Deshalb gilt überall: Position über ein äußeres <g transform>, Animation auf einem inneren <g>.
import { svgEl } from '../art/kit.js';
import { settings } from './settings.js';

export const H = 1000;

/** Erzeugt die SVG-Bühne passend zum aktuellen Seitenverhältnis (Höhe immer 1000). */
export function makeStage(root, markupFn) {
  const vw = window.innerWidth, vh = window.innerHeight;
  const W = Math.round(H * vw / vh);
  const svg = svgEl('', `0 0 ${W} ${H}`, 'scene');
  svg.innerHTML = markupFn(W, H);
  root.appendChild(svg);
  return { svg, W, H, portrait: vh > vw };
}

/** SVG-Koordinate → Bildschirmkoordinate (für Partikel). */
export function toScreen(svg, x, y) {
  const m = svg.getScreenCTM();
  if (!m) return { x, y };
  return { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f };
}

/** Bildschirm → SVG. */
export function toSvg(svg, cx, cy) {
  const m = svg.getScreenCTM();
  if (!m) return { x: cx, y: cy };
  const inv = m.inverse();
  return { x: inv.a * cx + inv.c * cy + inv.e, y: inv.b * cx + inv.d * cy + inv.f };
}

/** Mittelpunkt eines Elements in Bildschirmkoordinaten. */
export function centerOf(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/**
 * Reagiert sofort beim Berühren (pointerdown statt click: fühlt sich für Kleinkinder
 * viel direkter an). Mehrfach-Auslösung durch zitternde Finger wird gedämpft.
 */
export function onTap(el, fn, cooldown = 350) {
  let last = -Infinity;
  const h = e => {
    if (e.button > 0) return;
    const t = performance.now();
    if (t - last < cooldown) return;
    last = t;
    e.stopPropagation();
    fn(e, e.clientX, e.clientY);
  };
  el.addEventListener('pointerdown', h);
  return () => el.removeEventListener('pointerdown', h);
}

const calm = () => settings().calm;

/** Web-Animations-API mit sanften Standardwerten. */
export function anim(el, frames, opts = {}) {
  if (!el || !el.animate) return null;
  const o = { duration: 600, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'none', ...opts };
  if (calm()) o.duration = Math.min(o.duration, 300);
  try { return el.animate(frames, o); } catch (_) { return null; }
}

/** Gummiartiges Hüpfen – die Grundbewegung aller Figuren in Tupfelland. */
export function squash(el, strength = 1) {
  const s = strength;
  return anim(el, [
    { transform: 'translateY(0) scale(1,1)' },
    { transform: `translateY(0) scale(${1 + 0.12 * s},${1 - 0.14 * s})`, offset: 0.15 },
    { transform: `translateY(${-38 * s}px) scale(${1 - 0.06 * s},${1 + 0.1 * s})`, offset: 0.45 },
    { transform: `translateY(0) scale(${1 + 0.08 * s},${1 - 0.08 * s})`, offset: 0.78 },
    { transform: 'translateY(0) scale(1,1)' },
  ], { duration: 720, easing: 'ease-out' });
}

export function wiggle(el, deg = 6, duration = 600) {
  return anim(el, [
    { transform: 'rotate(0)' }, { transform: `rotate(${-deg}deg)` }, { transform: `rotate(${deg}deg)` },
    { transform: `rotate(${-deg * 0.6}deg)` }, { transform: `rotate(${deg * 0.3}deg)` }, { transform: 'rotate(0)' },
  ], { duration, easing: 'ease-in-out' });
}

export function pop(el, scale = 1.12) {
  return anim(el, [{ transform: 'scale(1)' }, { transform: `scale(${scale})`, offset: 0.35 }, { transform: 'scale(1)' }], { duration: 420 });
}

/** Wartet ms Millisekunden. */
export const wait = ms => new Promise(r => setTimeout(r, ms));

/** Zufällige Auswahl / Mischen */
export const pick = arr => arr[(Math.random() * arr.length) | 0];
export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Setzt Transform-Ursprung für Animationen auf ein SVG-Element (relativ zu seiner Box). */
export function origin(el, ox = '50%', oy = '100%') {
  el.style.transformBox = 'fill-box';
  el.style.transformOrigin = `${ox} ${oy}`;
  return el;
}
