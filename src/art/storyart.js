// Figuren und Bausteine für die Bilderbuch-Geschichten.
// Konvention wie in characters.js: Ursprung (0,0) = Mitte unten auf dem Boden.
import { INK, eye, sleepyEye, cheek, smile, shine, groundShadow, darken, lighten, blob, rng } from './kit.js';

const E = (cx, cy, rx, ry, fill, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const Ci = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;

/* ------------------------------------------------------------ Der Tupfen */

/** Tupfs verlorener Tupfen: rund, hell, „wie ein kleiner Mond“. Ursprung: Mitte. */
export function lostDot(r = 18, glow = true) {
  return `<g class="lost-dot">${glow ? Ci(0, 0, r * 3.2, 'url(#g-glow)') : ''}
    ${Ci(0, 0, r, '#FFF4E2')}${Ci(0, 0, r, 'none', 'stroke="#F6D9B8" stroke-width="2"')}
    ${Ci(-r * 0.35, -r * 0.35, r * 0.3, '#fff', 'opacity=".8"')}</g>`;
}

/* ------------------------------------------------------------ Pieks, der kleine Igel */

/**
 * Pieks – ein kleiner, schüchterner Igel mit einem roten Herbstblatt in den Stacheln.
 * mood: 'happy' | 'sad' | 'shy' | 'sleep' | 'ball' (zusammengerollt)
 * dot: Tupfs Tupfen steckt auf den Stacheln; painted: bunte Beerentupfen auf den Stacheln.
 */
export function pieks({ mood = 'happy', dot = false, painted = false } = {}) {
  const spike = '#7A5646', spike2 = '#96705A', face = '#F3D6B4';
  const spikes = (rx, ry, cy, n, len, col, a0 = Math.PI + 0.1, a1 = 2 * Math.PI - 0.1) => {
    let o = '';
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / (n - 1)) * (a1 - a0);
      const bx = Math.cos(a) * rx, by = Math.sin(a) * ry + cy;
      const tx = Math.cos(a) * (rx + len), ty = Math.sin(a) * (ry + len) + cy;
      const nx = -Math.sin(a) * 9, ny = Math.cos(a) * 9;
      o += `<path d="M${(bx - nx).toFixed(1)} ${(by - ny).toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}L${(bx + nx).toFixed(1)} ${(by + ny).toFixed(1)}Z" fill="${col}" stroke="${col}" stroke-width="5" stroke-linejoin="round"/>`;
    }
    return o;
  };
  const leaf = `<g transform="translate(-8 -118) rotate(-20)"><path d="M0 0C10 -18 30 -20 40 -8C28 0 12 4 0 0Z" fill="#E0674E"/><path d="M2 -1C14 -8 26 -10 36 -8" stroke="#B5473A" stroke-width="2" fill="none"/></g>`;
  const paint = painted
    ? [[-50, -86, '#EE7B6A'], [-22, -112, '#F7D774'], [14, -116, '#8EC5E8'], [44, -96, '#F4A6B8'], [-60, -52, '#B9A6D9'], [62, -60, '#9CCF8A']]
      .map(([x, y, c]) => Ci(x, y, 8, c, 'stroke="#fff" stroke-width="2.5"')).join('')
    : '';
  const dotEl = dot ? `<g class="pieks-dot" transform="translate(30 -104)">${lostDot(15)}</g>` : '';

  if (mood === 'ball') {
    // zusammengerollt: nur Stacheln, eine kleine Nase und ein Auge lugen heraus
    return `<g class="pieks">${groundShadow(0, 0, 66)}
      ${spikes(56, 50, -56, 20, 24, spike, 0, 2 * Math.PI)}
      ${Ci(0, -56, 60, spike2)}
      ${spikes(42, 38, -58, 14, 14, spike, 0.3, 2 * Math.PI + 0.3)}
      ${shine(-26, -84, 16, 8, -25, 0.18)}
      ${E(44, -30, 16, 13, face)}${E(56, -30, 6, 5, INK)}
      <path d="M30 -40q5 -4 10 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${leaf}${dotEl}</g>`;
  }
  const eyes = mood === 'sleep'
    ? sleepyEye(-15, -62, 6.5) + sleepyEye(15, -62, 6.5)
    : mood === 'sad'
      ? eye(-15, -60, 7) + eye(15, -60, 7) + `<path d="M-24 -76Q-16 -79 -8 -74M24 -76Q16 -79 8 -74" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`
        + `<path d="M-20 -52q-4 9 0 11q4 -2 0 -11Z" fill="#8EC5E8"/>`
      : eye(-15, -62, 7.5) + eye(15, -62, 7.5);
  const mouth = mood === 'sad' ? `<path d="M-6 -31Q0 -37 6 -31" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : mood === 'sleep' ? smile(0, -32, 4, 2.6) : smile(0, -32, 6, 3);
  return `<g class="pieks">${groundShadow(0, 0, 66)}
    ${spikes(62, 46, -48, 15, 28, spike)}
    ${E(0, -50, 66, 50, spike2)}
    ${spikes(50, 36, -52, 11, 15, spike, Math.PI + 0.3, 2 * Math.PI - 0.3)}
    ${shine(-30, -80, 18, 8, -25, 0.18)}
    ${paint}
    ${E(-22, -5, 12, 7, '#C08E72')}${E(22, -5, 12, 7, '#C08E72')}
    ${P('M0 -94C28 -94 40 -66 38 -44C34 -22 18 -14 0 -14C-18 -14 -34 -22 -38 -44C-40 -66 -28 -94 0 -94Z', face)}
    ${eyes}
    ${cheek(-25, -42, 7.5, mood === 'shy' ? '#E8586A' : '#F28C8C')}${cheek(25, -42, 7.5, mood === 'shy' ? '#E8586A' : '#F28C8C')}
    ${E(0, -44, 8, 6, INK)}${Ci(-2.5, -46, 2.2, '#fff', 'opacity=".7"')}
    ${mouth}
    ${leaf}${dotEl}</g>`;
}

/* ------------------------------------------------------------ Lotte, die Schnecke */

export function lotte({ sleep = false } = {}) {
  const body = '#D9E59A', shell = '#C9A6D9', shellDk = '#A383B8';
  return `<g class="lotte">${groundShadow(0, 0, 70, 0.12)}
    ${P('M-70 0C-74 -18 -60 -26 -40 -26L48 -22C70 -22 84 -14 80 0Z', body)}
    ${P('M-70 0C-60 -6 -20 -8 30 -6C60 -6 78 -4 80 0Z', darken(body, 0.12), 'opacity=".5"')}
    <g class="lotte-shell">
      ${Ci(-8, -62, 46, shell)}
      <path d="M-8 -62m-30 0a30 30 0 1 0 30 -30a20 20 0 1 0 14 26a10 10 0 1 0 -10 -8" stroke="${shellDk}" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${shine(-26, -86, 12, 7, -30, 0.4)}
      <g transform="translate(-14 -108)">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="5" ry="8" transform="rotate(${a}) translate(0 -7)" fill="#FFF6E6"/>`).join('')}${Ci(0, 0, 4.5, '#F7D774')}</g>
    </g>
    ${P('M44 -22C44 -48 56 -64 72 -64C88 -64 96 -48 92 -28C88 -16 70 -14 56 -16Z', body)}
    <path d="M70 -60C66 -80 62 -92 58 -100M82 -58C86 -78 90 -90 96 -98" stroke="${body}" stroke-width="7" stroke-linecap="round" fill="none"/>
    ${Ci(58, -102, 9, body)}${Ci(96, -100, 9, body)}
    ${sleep ? sleepyEye(58, -102, 5.5) + sleepyEye(96, -100, 5.5) : eye(58, -102, 5.5) + eye(96, -100, 5.5)}
    ${cheek(64, -36, 6)}${cheek(88, -36, 6)}
    ${smile(77, -40, 6, 2.6)}
  </g>`;
}

/* ------------------------------------------------------------ Glühwürmchen */

/** Ein Glühwürmchen. on: leuchtet; Ursprung: Mitte. */
export function firefly(on = true, s = 1) {
  return `<g class="firefly" transform="scale(${s})">
    <g class="ff-glow" opacity="${on ? 1 : 0.15}">${Ci(10, 6, 46, 'url(#g-glow)')}</g>
    <g class="flap">${E(-6, -12, 14, 8, '#fff', 'opacity=".7" transform="rotate(-25 -6 -12)"')}${E(6, -12, 14, 8, '#fff', 'opacity=".7" transform="rotate(25 6 -12)"')}</g>
    ${E(-2, 0, 14, 11, '#6B5A7A')}
    <g class="ff-tail">${E(12, 6, 11, 10, on ? '#FFF2A0' : '#D9CF9A')}</g>
    ${Ci(-14, -4, 9, '#7D6B8C')}${Ci(-17, -6, 2.6, '#fff')}${Ci(-16.4, -5.6, 1.5, INK)}
    <path d="M-18 -12q-4 -10 -10 -12M-12 -13q0 -10 -4 -14" stroke="#6B5A7A" stroke-width="2" fill="none" stroke-linecap="round"/>
  </g>`;
}

/* ------------------------------------------------------------ Kleinkram aus der Geschichte */

export function radish(s = 1) {
  return `<g transform="scale(${s})">
    <path d="M0 -40C-8 -58 -22 -70 -30 -72C-20 -60 -10 -50 -2 -40ZM2 -40C6 -60 18 -74 28 -76C22 -62 12 -50 4 -40Z" fill="#7DBB76"/>
    ${Ci(0, -20, 22, '#E8586A')}${E(-7, -27, 6, 8, '#fff', 'opacity=".35"')}
    <path d="M0 2v12" stroke="#F4D4C8" stroke-width="3" stroke-linecap="round"/></g>`;
}

export function carrot(s = 1, rot = 0) {
  return `<g transform="rotate(${rot}) scale(${s})">
    <path d="M-4 -60C-14 -76 -16 -88 -10 -96M0 -60C0 -78 4 -90 12 -98M4 -60C12 -72 22 -78 30 -78" stroke="#6FAE6C" stroke-width="6" stroke-linecap="round" fill="none"/>
    ${P('M-14 -60C-14 -64 14 -64 14 -60C12 -30 4 -6 0 0C-4 -6 -12 -30 -14 -60Z', '#F39A4C')}
    <path d="M-10 -46h8M4 -34h7M-7 -22h6" stroke="#D97B36" stroke-width="3" stroke-linecap="round"/></g>`;
}

/** Wasserfläche mit sanften Wellenlinien (Ursprung links oben). */
export function water(w, h, night = false, seed = 3) {
  const r = rng(seed);
  let waves = '';
  for (let i = 0; i < Math.round(w / 90); i++) {
    const x = r() * w, y = 14 + r() * (h - 28), l = 30 + r() * 40;
    waves += `<path d="M${x.toFixed(0)} ${y.toFixed(0)}q${(l / 4).toFixed(0)} -6 ${(l / 2).toFixed(0)} 0t${(l / 2).toFixed(0)} 0" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".45"/>`;
  }
  return `<rect width="${w}" height="${h}" fill="url(#${night ? 'g-water-night' : 'g-water'})"/><g class="water-waves">${waves}</g>`;
}

/** Bach quer über das Bild: Ufer oben/unten, dazwischen fließendes Wasser. */
export function brook(W, y, h, night = false) {
  const bank = night ? '#4C6A62' : '#86B97A';
  return `<path d="M-50 ${y - 10}Q${W * 0.3} ${y - 24} ${W * 0.6} ${y - 8}T${W + 50} ${y - 12}V${y + h + 20}H-50Z" fill="${darken(bank, 0.15)}"/>
    <g transform="translate(-50 ${y})">${water(W + 100, h, night, 11)}</g>
    <path d="M-50 ${y + h}Q${W * 0.35} ${y + h + 16} ${W * 0.7} ${y + h - 4}T${W + 50} ${y + h + 4}V${y + h + 30}H-50Z" fill="${darken(bank, 0.15)}"/>`;
}

/** Trittstein im Bach. Ursprung: Mitte oben. */
export function stone(w = 110, seed = 1) {
  return `<ellipse cx="0" cy="10" rx="${w / 2 + 6}" ry="${w * 0.17}" fill="#fff" opacity=".35"/>
    <path d="${blob(0, 0, w / 2, w * 0.22, seed, 0.1, 8)}" fill="#A9A2B6"/>
    <path d="${blob(-w * 0.08, -w * 0.06, w * 0.34, w * 0.12, seed + 2, 0.1, 7)}" fill="#C4BED0"/>`;
}

/** Laubhaufen. Ursprung: Mitte unten. */
export function leafPile(w = 260, seed = 5) {
  const r = rng(seed);
  const cols = ['#E39150', '#F2B65A', '#D9704A', '#C9A04E', '#E0674E', '#B8844A'];
  let s = groundShadow(0, 0, w * 0.52, 0.14) + `<path d="M${-w / 2} 0C${-w / 2} ${-w * 0.36} ${-w * 0.2} ${-w * 0.48} 0 ${-w * 0.48}C${w * 0.2} ${-w * 0.48} ${w / 2} ${-w * 0.36} ${w / 2} 0Z" fill="#B97A47"/>`;
  for (let i = 0; i < 46; i++) {
    const a = Math.PI + r() * Math.PI, rr = Math.sqrt(r());
    const x = Math.cos(a) * rr * w * 0.46, y = Math.sin(a) * rr * w * 0.44 - 6;
    const c = cols[Math.floor(r() * cols.length)], rot = r() * 360, l = 16 + r() * 12;
    s += `<path transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${rot.toFixed(0)})" d="M0 0C${l * 0.3} ${-l * 0.45} ${l * 0.8} ${-l * 0.45} ${l} 0C${l * 0.8} ${l * 0.45} ${l * 0.3} ${l * 0.45} 0 0Z" fill="${c}"/>`;
  }
  return s;
}

/** Papierlaterne. Ursprung: Aufhängung oben. */
export function lantern(c = '#EE7B6A', s = 1) {
  return `<g transform="scale(${s})"><path d="M0 0v14" stroke="${INK}" stroke-width="2" opacity=".5"/>
    ${Ci(0, 48, 60, 'url(#g-glow)', 'opacity=".7"')}
    <rect x="-14" y="12" width="28" height="8" rx="3" fill="${darken(c, 0.3)}"/>
    ${E(0, 46, 30, 30, c)}${E(0, 46, 20, 30, lighten(c, 0.25))}${E(0, 46, 8, 30, lighten(c, 0.5))}
    <rect x="-14" y="72" width="28" height="8" rx="3" fill="${darken(c, 0.3)}"/>
    <path d="M0 80v12" stroke="${darken(c, 0.3)}" stroke-width="3" stroke-linecap="round"/></g>`;
}

/** Wimpel-/Laternenkette zwischen zwei Punkten. */
export function garland(x0, y0, x1, y1, sag = 60, n = 7) {
  const pts = [];
  for (let i = 0; i <= n + 1; i++) {
    const t = i / (n + 1);
    pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * sag]);
  }
  const cols = ['#EE7B6A', '#F7D774', '#8EC5E8', '#B9A6D9', '#9CCF8A', '#F4A6B8'];
  return `<path d="M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag * 2} ${x1} ${y1}" stroke="${INK}" stroke-width="2.5" fill="none" opacity=".45"/>` +
    pts.slice(1, -1).map(([x, y], i) => `<g transform="translate(${x.toFixed(0)} ${(y - 6).toFixed(0)})"><g class="sway" style="animation-delay:${-i * 0.7}s">${lantern(cols[i % cols.length], 0.8)}</g></g>`).join('');
}

/** Seerosenblatt mit Blüte. Ursprung: Mitte. */
export function lilyPad(w = 120, flower = true) {
  const rx = w / 2, ry = w * 0.22, a = 0.32;
  const x1 = (rx * Math.cos(-a)).toFixed(1), y1 = (ry * Math.sin(-a)).toFixed(1), y2 = (ry * Math.sin(a)).toFixed(1);
  return `<path d="M0 0L${x1} ${y1}A${rx} ${ry} 0 1 0 ${x1} ${y2}Z" fill="#6FAE6C"/>
    <path d="M0 0L${-rx * 0.7} ${-ry * 0.2}M0 0L${-rx * 0.2} ${ry * 0.8}M0 0L${rx * 0.1} ${-ry * 0.85}" stroke="#5A9A5A" stroke-width="2.5" opacity=".6"/>
    ${flower ? `<g transform="translate(${-w * 0.16} ${-w * 0.04})">${[-50, -18, 18, 50].map(d => `<ellipse rx="8" ry="20" transform="rotate(${d}) translate(0 -12)" fill="#F8C3CF"/>`).join('')}${Ci(0, -4, 7, '#F7D774')}</g>` : ''}`;
}

/** Schilf. Ursprung: Fuß. */
export function reeds(seed = 2, h = 140) {
  const r = rng(seed);
  let s = '';
  for (let i = 0; i < 6; i++) {
    const x = (r() - 0.5) * 60, hh = h * (0.6 + r() * 0.4), bend = (r() - 0.5) * 30;
    s += `<path d="M${x.toFixed(0)} 0Q${(x + bend / 2).toFixed(0)} ${(-hh / 2).toFixed(0)} ${(x + bend).toFixed(0)} ${(-hh).toFixed(0)}" stroke="#6E9E5E" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    if (i % 2 === 0) s += `<ellipse cx="${(x + bend * 0.85).toFixed(0)}" cy="${(-hh * 0.82).toFixed(0)}" rx="7" ry="20" fill="#9A6A4E"/>`;
  }
  return s;
}

/** Pilz. Ursprung: Fuß. */
export function mushroom(c = '#E0674E', s = 1) {
  return `<g transform="scale(${s})">${groundShadow(0, 0, 26, 0.12)}
    ${P('M-10 0C-10 -16 -8 -30 -6 -36H6C8 -30 10 -16 10 0Z', '#FFF6E6')}
    ${P('M-34 -32C-34 -58 -16 -70 0 -70C16 -70 34 -58 34 -32C20 -36 -20 -36 -34 -32Z', c)}
    ${Ci(-14, -52, 5, '#fff', 'opacity=".9"')}${Ci(10, -58, 4, '#fff', 'opacity=".9"')}${Ci(18, -42, 3.5, '#fff', 'opacity=".9"')}</g>`;
}

/** Schale mit Beeren (Farbe für die Tupfen). Ursprung: Fuß. */
export function berryBowl(s = 1) {
  const b = [['#E8586A', -20, -40], ['#6A5ACD', -4, -44], ['#E8586A', 12, -42], ['#F7D774', 24, -36], ['#6A5ACD', -26, -34], ['#8EC5E8', 4, -36]];
  return `<g transform="scale(${s})">${groundShadow(0, 0, 44, 0.12)}
    ${b.map(([c, x, y]) => Ci(x, y, 10, c) + Ci(x - 3, y - 3, 3, '#fff', 'opacity=".5"')).join('')}
    ${P('M-46 -34H46C42 -10 26 0 0 0C-26 0 -42 -10 -46 -34Z', '#C98E60')}
    <path d="M-44 -28H44" stroke="#B07A52" stroke-width="4"/></g>`;
}

/** Pfütze mit Spiegelbild einer Figur (inner = SVG der Figur, Ursprung Mitte unten). */
export function puddle(w, inner, id) {
  return `<defs><clipPath id="${id}"><ellipse cx="0" cy="0" rx="${w / 2}" ry="${w * 0.18}"/></clipPath></defs>
    <ellipse cx="0" cy="4" rx="${w / 2 + 10}" ry="${w * 0.18 + 6}" fill="#7A9F6E" opacity=".5"/>
    <ellipse cx="0" cy="0" rx="${w / 2}" ry="${w * 0.18}" fill="url(#g-water)"/>
    <g clip-path="url(#${id})"><g transform="translate(0 ${-w * 0.16}) scale(1 -0.55)" opacity=".55">${inner}</g>
    <ellipse class="ripple" cx="0" cy="0" rx="${w * 0.12}" ry="${w * 0.04}" fill="none" stroke="#fff" stroke-width="3" opacity="0"/></g>
    <ellipse cx="${-w * 0.22}" cy="${-w * 0.07}" rx="${w * 0.1}" ry="${w * 0.025}" fill="#fff" opacity=".5"/>`;
}

/** Waldkulisse (dunkle Stämme und Kronen) für Abend und Nacht. */
export function forest(W, H, { night = false, seed = 8, density = 1 } = {}) {
  const r = rng(seed);
  const far = night ? '#2E3E52' : '#5B6E66', mid = night ? '#26384A' : '#4D6158', near = night ? '#1E2E3E' : '#3F5449';
  let s = '';
  const row = (col, y0, n, sc) => {
    let o = '';
    for (let i = 0; i < n; i++) {
      const x = (i + r() * 0.6) / n * (W + 200) - 100, h = (180 + r() * 140) * sc, w = (60 + r() * 50) * sc;
      if (r() < 0.55) o += `<path d="M${x} ${y0}V${y0 - h * 0.35}L${x - w} ${y0 - h * 0.35}L${x} ${y0 - h}L${x + w} ${y0 - h * 0.35}L${x} ${y0 - h * 0.35}Z" fill="${col}"/><path d="M${x - w * 0.8} ${y0 - h * 0.6}L${x} ${y0 - h * 1.1}L${x + w * 0.8} ${y0 - h * 0.6}Z" fill="${col}"/>`;
      else o += `<rect x="${x - 10 * sc}" y="${y0 - h * 0.5}" width="${20 * sc}" height="${h * 0.5}" fill="${col}"/><path d="${blob(x, y0 - h * 0.7, w * 1.1, h * 0.33, Math.floor(r() * 99), 0.12, 9)}" fill="${col}"/>`;
    }
    return o;
  };
  s += row(far, H * 0.6, Math.round(9 * density), 0.9);
  s += row(mid, H * 0.68, Math.round(7 * density), 1.15);
  s += `<rect x="-100" y="${H * 0.66}" width="${W + 200}" height="${H * 0.4}" fill="${night ? '#24363A' : '#55704F'}"/>`;
  return s;
}

/** Großer Baumstamm im Vordergrund (Wald). Ursprung: Fuß. */
export function bigTrunk(h = 900, w = 90, night = false) {
  const c = night ? '#3A2E3A' : '#5E4636';
  return `<path d="M${-w / 2} 0C${-w * 0.4} ${-h * 0.3} ${-w * 0.36} ${-h * 0.7} ${-w * 0.3} ${-h}H${w * 0.3}C${w * 0.36} ${-h * 0.7} ${w * 0.4} ${-h * 0.3} ${w / 2} 0Z" fill="${c}"/>
    <path d="M${-w / 2} 0C${-w * 0.8} 4 ${-w} 8 ${-w * 1.1} 4M${w / 2} 0C${w * 0.8} 4 ${w} 8 ${w * 1.1} 4" stroke="${c}" stroke-width="14" stroke-linecap="round" fill="none"/>
    <path d="M${-w * 0.1} ${-h * 0.2}c4 -40 -4 -80 2 -120M${w * 0.15} ${-h * 0.5}c-4 -30 4 -60 -2 -90" stroke="${lighten(c, 0.15)}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5"/>`;
}

/** Farn. Ursprung: Fuß. */
export function fern(s = 1, night = false) {
  const c = night ? '#3E5A4E' : '#6FAE6C';
  let o = '';
  for (const a of [-55, -30, -8, 14, 38, 60]) {
    o += `<g transform="rotate(${a})"><path d="M0 0Q6 -40 0 -86" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    for (let i = 1; i < 6; i++) o += `<ellipse cx="${i % 2 ? 9 : -9}" cy="${-i * 14}" rx="10" ry="4" fill="${c}" transform="rotate(${i % 2 ? -25 : 25} ${i % 2 ? 9 : -9} ${-i * 14})"/>`;
    o += '</g>';
  }
  return `<g transform="scale(${s})">${o}</g>`;
}
