// Tupfelland – grafische Grundbausteine.
// Alle Illustrationen werden als SVG-Strings erzeugt: gestochen scharf auf Retina,
// winzig in der Dateigröße und ohne externe Grafikdateien.

export const INK = '#4A3B5C';          // Konturen/Augen – nie reines Schwarz
export const CREAM = '#FFF6E6';

export const PALETTE = {
  ink: INK,
  cream: CREAM,
  apricot: '#F6B58E',
  coral: '#EE7B6A',
  rose: '#F4A6B8',
  butter: '#F7D774',
  sage: '#9CC5A1',
  leaf: '#6FAE74',
  moss: '#4E8A64',
  teal: '#2F6B6E',
  sky: '#8EC5E8',
  lavender: '#B9A6D9',
  plum: '#6B4E7A',
  bark: '#8A5A44',
};

/** Deterministischer Zufall (mulberry32) – Szenen sehen bei gleichem Seed gleich aus. */
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = n => Math.round(n * 10) / 10;

/** Weiche, geschlossene Kurve durch Punkte (Catmull-Rom → Bézier). */
export function smoothClosed(pts, tension = 1) {
  const n = pts.length;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6 * tension, c1y = p1[1] + (p2[1] - p0[1]) / 6 * tension;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6 * tension, c2y = p2[1] - (p3[1] - p1[1]) / 6 * tension;
    d += `C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}

/** Weiche, offene Kurve durch Punkte. */
export function smoothOpen(pts) {
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

/** Organischer Klecks um (cx,cy). */
export function blob(cx, cy, rx, ry, seed = 1, wobble = 0.12, n = 9) {
  const r = rng(seed);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + (r() - 0.5) * 2 * wobble;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return smoothClosed(pts);
}

/** Hügelkette über die Breite W: gefüllte Fläche bis zum unteren Rand. */
export function hillPath(W, H, baseY, amp, seed, count = 4, overscan = 200) {
  const r = rng(seed);
  const pts = [];
  const steps = count * 2 + 2;
  for (let i = 0; i <= steps; i++) {
    const x = -overscan + (W + overscan * 2) * (i / steps);
    const y = baseY - (i % 2 ? amp * (0.55 + r() * 0.45) : amp * r() * 0.25);
    pts.push([x, y]);
  }
  return smoothOpen(pts) + `L${W + overscan} ${H + 50}L${-overscan} ${H + 50}Z`;
}

/** Augen mit Glanzpunkt. */
export const eye = (x, y, r = 9) =>
  `<g class="eye" data-cx="${f(x)}" data-cy="${f(y)}"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 1.18)}" fill="${INK}"/>` +
  `<circle cx="${f(x + r * 0.32)}" cy="${f(y - r * 0.42)}" r="${f(r * 0.4)}" fill="#fff"/>` +
  `<circle cx="${f(x - r * 0.3)}" cy="${f(y + r * 0.42)}" r="${f(r * 0.16)}" fill="#fff" opacity=".7"/></g>`;

/** Geschlossene, schlafende Augen. */
export const sleepyEye = (x, y, r = 9) =>
  `<path d="M${f(x - r)} ${f(y)}Q${f(x)} ${f(y + r * 0.9)} ${f(x + r)} ${f(y)}" stroke="${INK}" stroke-width="${f(r * 0.42)}" stroke-linecap="round" fill="none"/>`;

export const cheek = (x, y, r = 10, color = '#F28C8C') =>
  `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 0.62)}" fill="${color}" opacity=".5"/>`;

export const smile = (x, y, w = 8, sw = 3.5) =>
  `<path d="M${f(x - w)} ${f(y)}Q${f(x)} ${f(y + w * 0.9)} ${f(x + w)} ${f(y)}" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" fill="none"/>`;

/** Weicher Glanz oben links – gibt flachen Formen Volumen. */
export const shine = (x, y, rx, ry, rot = -25, op = 0.45) =>
  `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(${rot} ${f(x)} ${f(y)})" fill="#fff" opacity="${op}"/>`;

export const groundShadow = (x, y, rx, op = 0.14) =>
  `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(rx * 0.2)}" fill="${INK}" opacity="${op}"/>`;

/** Mischt zwei Hex-Farben. */
export function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = s => [(s >> 16) & 255, (s >> 8) & 255, s & 255];
  const [r1, g1, b1] = ch(pa), [r2, g2, b2] = ch(pb);
  const h = v => Math.round(v).toString(16).padStart(2, '0');
  return '#' + h(r1 + (r2 - r1) * t) + h(g1 + (g2 - g1) * t) + h(b1 + (b2 - b1) * t);
}

export const darken = (c, t = 0.2) => mix(c, '#3a2a40', t);
export const lighten = (c, t = 0.3) => mix(c, '#ffffff', t);

let uidCounter = 0;
export const uid = (p = 'u') => `${p}${(++uidCounter).toString(36)}`;

/** Erzeugt ein SVG-Element aus einem String. */
export function svgEl(markup, viewBox, cls = '') {
  const ns = 'http://www.w3.org/2000/svg';
  const el = document.createElementNS(ns, 'svg');
  el.setAttribute('viewBox', viewBox);
  el.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  if (cls) el.setAttribute('class', cls);
  el.innerHTML = markup;
  return el;
}
