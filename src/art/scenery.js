// Landschaftsbausteine: Himmel, Hügel, Bäume, Büsche, Wolken, Blumen …
// Alle Funktionen liefern SVG-Strings und berücksichtigen Jahreszeit und Tageszeit.
import { INK, rng, blob, hillPath, smoothClosed, mix, darken, lighten, shine, groundShadow, uid } from './kit.js';
import { SKY } from '../core/world.js';

const Ci = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;

/** Himmel mit Verlauf, Sonne bzw. Mond und Sternen. */
export function sky(W, H, ph, { sunX = 0.82, sunY = 0.16, body = true } = {}) {
  const id = uid('sky');
  const [a, b, c] = SKY[ph];
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>
  </linearGradient></defs>
  <rect class="sky" x="-200" y="-50" width="${W + 400}" height="${H + 100}" fill="url(#${id})"/>`;
  if (ph === 'night' || ph === 'evening') {
    const r = rng(77);
    let stars = '';
    const n = ph === 'night' ? 60 : 14;
    for (let i = 0; i < n; i++) {
      const x = r() * W, y = r() * H * 0.5, sz = 1 + r() * 2.4;
      stars += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${sz.toFixed(1)}" fill="#FFF8DC" opacity="${(0.4 + r() * 0.6).toFixed(2)}" class="${r() < 0.3 ? 'twinkle' : ''}" style="animation-delay:${(r() * 4).toFixed(1)}s"/>`;
    }
    s += `<g class="stars">${stars}</g>`;
  }
  if (body) s += `<g class="sky-body" data-hit="${ph === 'night' ? 'mond' : 'sonne'}" transform="translate(${W * sunX} ${H * sunY})">${ph === 'night' ? moon() : sun(ph)}</g>`;
  return s;
}

export function sun(ph = 'day') {
  const warm = ph === 'evening';
  let rays = '';
  for (let i = 0; i < 12; i++) {
    const a = i * 30;
    rays += `<rect x="-7" y="-118" width="14" height="30" rx="7" fill="${warm ? '#FBC17A' : '#FFE38A'}" transform="rotate(${a})"/>`;
  }
  return `<circle r="150" fill="url(#g-glow)" opacity=".7"/>
    <g class="sun-rays">${rays}</g>
    <circle r="72" fill="url(#g-sun)"/>
    <g class="sun-face" opacity=".9">
      <path d="M-30 -6q8 -10 16 0M14 -6q8 -10 16 0" stroke="#D98A3E" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M-14 18q14 14 28 0" stroke="#D98A3E" stroke-width="5" fill="none" stroke-linecap="round"/>
      <ellipse cx="-38" cy="14" rx="10" ry="6" fill="#F59C6E" opacity=".45"/><ellipse cx="38" cy="14" rx="10" ry="6" fill="#F59C6E" opacity=".45"/>
    </g>`;
}

export function moon() {
  return `<circle r="160" fill="url(#g-glow)" opacity=".35"/>
    <circle r="64" fill="url(#g-moon)"/>
    <circle cx="22" cy="-18" r="10" fill="#E8D9B0" opacity=".6"/><circle cx="-24" cy="20" r="7" fill="#E8D9B0" opacity=".5"/>
    <path d="M-26 -2q8 8 16 0M10 -2q8 8 16 0" stroke="#B8A57A" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M-8 20q8 6 16 0" stroke="#B8A57A" stroke-width="4" fill="none" stroke-linecap="round"/>`;
}

/** Plüschige Wolke. */
export function cloud(scale = 1, color = '#FFFFFF', op = 0.95) {
  return `<g transform="scale(${scale})" opacity="${op}">
    <path d="M-110 20C-140 20 -146 -18 -116 -26C-118 -62 -70 -74 -48 -48C-36 -86 28 -90 40 -46C64 -70 112 -56 104 -18C136 -14 136 20 108 20Z" fill="${color}"/>
    <path d="M-112 20C-132 18 -134 -2 -118 -8C-70 6 40 6 114 -6C132 2 128 20 108 20Z" fill="${mix(color, '#DCE2F2', 0.7)}" opacity=".6"/>
  </g>`;
}

/** Hügelketten über die Breite der Szene. */
export function hills(W, H, g, se, { far = 0.52, mid = 0.64, near = 0.78, seed = 3 } = {}) {
  let s = '';
  s += `<path d="${hillPath(W, H, H * far, H * 0.12, seed, 3)}" fill="${g.far}"/>`;
  s += `<path d="${hillPath(W, H, H * mid, H * 0.1, seed + 7, 4)}" fill="${g.mid}"/>`;
  s += `<path d="${hillPath(W, H, H * near, H * 0.08, seed + 13, 5)}" fill="${g.near}"/>`;
  s += `<path d="${hillPath(W, H, H * near, H * 0.08, seed + 13, 5)}" fill="url(#p-dots)"/>`;
  return s;
}

/** Baum. kind: round | pine | fruit. Jahreszeitlich angepasst. Ursprung: Fuß des Stamms. */
export function tree(se, g, { kind = 'round', scale = 1, seed = 1, fruit = null } = {}) {
  const r = rng(seed);
  const trunk = `<path d="M-14 0C-10 -40 -12 -80 -8 -120L8 -120C12 -80 10 -40 16 0Z" fill="#8A5A44"/><path d="M-2 -70C-18 -86 -30 -92 -42 -104M2 -96C16 -108 26 -116 36 -128" stroke="#8A5A44" stroke-width="9" stroke-linecap="round" fill="none"/>`;
  let crown = '';
  if (kind === 'pine') {
    const c = se === 'winter' ? '#5E8C74' : g.tree;
    crown = `<path d="M0 -250L-70 -90H70Z" fill="${darken(c, 0.08)}"/><path d="M0 -270L-56 -150H56Z" fill="${c}"/><path d="M0 -290L-40 -200H40Z" fill="${lighten(c, 0.1)}"/>`;
    if (se === 'winter') crown += `<path d="M0 -290L-22 -240Q0 -230 22 -240Z" fill="#fff"/><path d="M-50 -160Q-20 -150 0 -158Q20 -150 50 -160L40 -150H-40Z" fill="#fff" opacity=".9"/><path d="M-66 -96Q-30 -84 0 -92Q30 -84 66 -96L60 -90H-60Z" fill="#fff" opacity=".9"/>`;
    return `<g transform="scale(${scale})">${groundShadow(0, 0, 70, 0.12)}<rect x="-9" y="-100" width="18" height="100" rx="6" fill="#7D5240"/>${crown}</g>`;
  }
  if (se === 'winter' && kind !== 'pine') {
    // kahle Äste mit Schnee
    const branches = `<path d="M-4 -120C-30 -150 -60 -160 -80 -190M2 -120C20 -160 40 -180 70 -200M0 -130C0 -170 -6 -200 4 -240M-40 -150C-46 -170 -40 -186 -50 -200M40 -168C52 -176 66 -170 82 -176" stroke="#8A5A44" stroke-width="10" stroke-linecap="round" fill="none"/>
      <path d="M-80 -194q12 -8 20 2M70 -204q12 -6 18 4M4 -244q8 -8 14 2M-52 -204q10 -6 14 2" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none"/>`;
    return `<g transform="scale(${scale})">${groundShadow(0, 0, 80, 0.12)}${trunk}${branches}</g>`;
  }
  const base = g.tree, hi = g.tree2;
  crown = `<path d="${blob(0, -190, 120, 100, seed, 0.1, 10)}" fill="${darken(base, 0.08)}"/>
    <path d="${blob(-30, -210, 88, 76, seed + 1, 0.12, 9)}" fill="${base}"/>
    <path d="${blob(36, -220, 74, 64, seed + 2, 0.12, 9)}" fill="${hi}" opacity=".9"/>
    <circle cx="-50" cy="-250" r="24" fill="#fff" opacity=".12"/>`;
  let extras = '';
  if (se === 'spring') for (let i = 0; i < 14; i++) extras += Ci(-100 + r() * 200, -280 + r() * 170, 6 + r() * 5, i % 2 ? '#FBD3DE' : '#fff', 'opacity=".9"');
  if (fruit) {
    for (let i = 0; i < 9; i++) extras += `<g transform="translate(${(-90 + r() * 180).toFixed(0)} ${(-270 + r() * 150).toFixed(0)})"><circle r="13" fill="${fruit}"/><circle cx="-4" cy="-4" r="4" fill="#fff" opacity=".5"/></g>`;
  }
  return `<g transform="scale(${scale})">${groundShadow(0, 0, 100, 0.12)}${trunk}${crown}${extras}</g>`;
}

/** Busch (Versteck). Ursprung: Mitte unten. */
export function bush(g, se, seed = 1, w = 150) {
  const r = rng(seed);
  const col = se === 'winter' ? '#7FA690' : se === 'autumn' ? '#B8A050' : g.tree;
  let s = groundShadow(0, 0, w * 0.6, 0.12);
  s += `<path d="${blob(0, -w * 0.38, w * 0.62, w * 0.42, seed, 0.12, 9)}" fill="${darken(col, 0.1)}"/>`;
  s += `<path d="${blob(-w * 0.18, -w * 0.5, w * 0.42, w * 0.34, seed + 3, 0.12, 8)}" fill="${col}"/>`;
  s += `<path d="${blob(w * 0.22, -w * 0.46, w * 0.38, w * 0.3, seed + 5, 0.12, 8)}" fill="${lighten(col, 0.12)}"/>`;
  if (se === 'winter') s += `<path d="${blob(-w * 0.05, -w * 0.78, w * 0.42, w * 0.1, seed + 9, 0.15, 8)}" fill="#fff"/>`;
  else for (let i = 0; i < 6; i++) s += Ci((r() - 0.5) * w * 0.9, -w * (0.25 + r() * 0.5), 5 + r() * 4, se === 'autumn' ? '#E06C4E' : g.accent, 'opacity=".9"');
  return s;
}

/** Heuhaufen bzw. Schneehaufen. */
export function haystack(se, w = 170) {
  if (se === 'winter') {
    return groundShadow(0, 0, w * 0.55, 0.12) +
      `<path d="M${-w / 2} 0C${-w / 2} ${-w * 0.5} ${-w * 0.2} ${-w * 0.75} 0 ${-w * 0.75}C${w * 0.2} ${-w * 0.75} ${w / 2} ${-w * 0.5} ${w / 2} 0Z" fill="#F7FBFD"/>` +
      `<path d="M${-w / 2} 0C${-w / 2} ${-w * 0.3} ${-w * 0.2} ${-w * 0.4} 0 ${-w * 0.36}C${w * 0.2} ${-w * 0.4} ${w / 2} ${-w * 0.3} ${w / 2} 0Z" fill="#DCEBF2"/>` +
      shine(-w * 0.2, -w * 0.5, w * 0.12, w * 0.07, -30, 0.8);
  }
  let straws = '';
  const r = rng(5);
  for (let i = 0; i < 22; i++) {
    const x = (r() - 0.5) * w * 0.8, y = -r() * w * 0.6;
    straws += `<path d="M${x.toFixed(0)} ${y.toFixed(0)}l${(r() * 16 - 8).toFixed(0)} ${(-8 - r() * 10).toFixed(0)}" stroke="#C9963E" stroke-width="3" stroke-linecap="round"/>`;
  }
  return groundShadow(0, 0, w * 0.55, 0.12) +
    `<path d="M${-w / 2} 0C${-w / 2} ${-w * 0.55} ${-w * 0.25} ${-w * 0.8} 0 ${-w * 0.8}C${w * 0.25} ${-w * 0.8} ${w / 2} ${-w * 0.55} ${w / 2} 0Z" fill="#F0C664"/>` +
    `<path d="M${-w / 2} 0C${-w / 2} ${-w * 0.25} ${-w * 0.2} ${-w * 0.32} 0 ${-w * 0.3}C${w * 0.2} ${-w * 0.32} ${w / 2} ${-w * 0.25} ${w / 2} 0Z" fill="#DDA94A"/>` +
    straws + shine(-w * 0.18, -w * 0.55, w * 0.1, w * 0.06, -30, 0.35);
}

/** Großer Stein. */
export function rock(w = 160, seed = 9) {
  return groundShadow(0, 0, w * 0.55, 0.12) +
    `<path d="${smoothClosed([[-w / 2, 0], [-w * 0.44, -w * 0.36], [-w * 0.1, -w * 0.56], [w * 0.3, -w * 0.48], [w / 2, -w * 0.1], [w * 0.4, 0]])}" fill="#A9A2B6"/>` +
    `<path d="${smoothClosed([[-w * 0.4, -w * 0.32], [-w * 0.1, -w * 0.5], [w * 0.26, -w * 0.43], [w * 0.1, -w * 0.3], [-w * 0.2, -w * 0.26]])}" fill="#C4BED0"/>` +
    `<circle cx="${w * 0.2}" cy="${-w * 0.2}" r="${w * 0.05}" fill="#8F88A0" opacity=".5"/><circle cx="${-w * 0.25}" cy="${-w * 0.12}" r="${w * 0.035}" fill="#8F88A0" opacity=".5"/>`;
}

/** Holzzaun. */
export function fence(w = 220, se = 'summer') {
  let s = groundShadow(0, 0, w * 0.55, 0.1);
  s += `<rect x="${-w / 2}" y="-78" width="${w}" height="14" rx="6" fill="#B07A52"/><rect x="${-w / 2}" y="-40" width="${w}" height="14" rx="6" fill="#B07A52"/>`;
  for (let i = 0; i < 4; i++) {
    const x = -w / 2 + 14 + i * (w - 28) / 3;
    s += `<path d="M${x - 14} 0V-96L${x} -112L${x + 14} -96V0Z" fill="#C98E60"/>`;
    if (se === 'winter') s += `<path d="M${x - 14} -96L${x} -112L${x + 14} -96Q${x} -100 ${x - 14} -96Z" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>`;
  }
  return s;
}

/** Blumenbeet (Frühling/Sommer), Pilze (Herbst) oder Schneeglöckchen (Winter). */
export function flowers(se, w = 200, seed = 2) {
  const r = rng(seed);
  let s = '';
  const cols = ['#F4A6B8', '#F7D774', '#B9A6D9', '#EE7B6A', '#FFFFFF', '#8EC5E8'];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + 0.5) * w / n + (r() - 0.5) * 12, h = 40 + r() * 50;
    if (se === 'autumn') {
      if (i % 3) continue;
      s += `<rect x="${x - 6}" y="${-h * 0.6}" width="12" height="${h * 0.6}" rx="5" fill="#F6E7D2"/><path d="M${x - 24} ${-h * 0.55}Q${x} ${-h * 1.2} ${x + 24} ${-h * 0.55}Z" fill="#D9604A"/><circle cx="${x - 7}" cy="${-h * 0.75}" r="4" fill="#fff"/>`;
      continue;
    }
    if (se === 'winter') {
      s += `<path d="M${x} 0V${-h * 0.6}" stroke="#7FA690" stroke-width="4"/><path d="M${x} ${-h * 0.6}q-8 4 -6 16q6 -4 6 -10q0 6 6 10q2 -12 -6 -16Z" fill="#fff"/>`;
      continue;
    }
    const c = cols[(r() * cols.length) | 0];
    s += `<path d="M${x} 0Q${x + 4} ${-h * 0.5} ${x} ${-h}" stroke="#5E9B62" stroke-width="5" fill="none"/>`;
    s += `<ellipse cx="${x + 10}" cy="${-h * 0.4}" rx="10" ry="5" fill="#7DBB76" transform="rotate(-30 ${x + 10} ${-h * 0.4})"/>`;
    for (let k = 0; k < 5; k++) {
      const a = k * 72 * Math.PI / 180;
      s += `<circle cx="${(x + Math.cos(a) * 10).toFixed(1)}" cy="${(-h + Math.sin(a) * 10).toFixed(1)}" r="9" fill="${c}"/>`;
    }
    s += `<circle cx="${x}" cy="${-h}" r="7" fill="${c === '#F7D774' ? '#EE9B4A' : '#F7D774'}"/>`;
  }
  return s;
}

/** Grasbüschel-Streifen am Vordergrund. */
export function grassTufts(W, y, color, seed = 4, every = 90) {
  const r = rng(seed);
  let s = '';
  for (let x = -40; x < W + 40; x += every * (0.6 + r() * 0.8)) {
    const h = 18 + r() * 22;
    s += `<path d="M${x.toFixed(0)} ${y}q4 ${-h} 2 ${-h * 1.4}q6 ${h * 0.6} 6 ${h * 1.4}q6 ${-h * 0.9} 12 ${-h * 1.1}q-2 ${h * 0.6} 2 ${h * 1.1}Z" fill="${color}"/>`;
  }
  return s;
}

/** Heißluftballon (Überraschung). */
export function balloon(c1 = '#EE7B6A', c2 = '#F7D774') {
  return `<g>
    <path d="M0 -150C60 -150 84 -100 74 -60C64 -26 26 -6 12 6H-12C-26 -6 -64 -26 -74 -60C-84 -100 -60 -150 0 -150Z" fill="${c1}"/>
    <path d="M0 -150C24 -150 34 -100 30 -60C26 -26 14 -6 6 6H-6C-14 -6 -26 -26 -30 -60C-34 -100 -24 -150 0 -150Z" fill="${c2}"/>
    <ellipse cx="-36" cy="-110" rx="12" ry="22" fill="#fff" opacity=".3" transform="rotate(20 -36 -110)"/>
    <path d="M-12 6L-14 30M12 6L14 30" stroke="${INK}" stroke-width="2" opacity=".6"/>
    <rect x="-18" y="28" width="36" height="26" rx="6" fill="#B07A52"/><rect x="-18" y="28" width="36" height="7" rx="3" fill="#C98E60"/>
  </g>`;
}

/** Schneemann. */
export function snowman() {
  return `${groundShadow(0, 0, 60, 0.12)}
    <circle cy="-46" r="50" fill="#FBFDFF"/><circle cy="-120" r="36" fill="#FBFDFF"/>
    <circle cx="-14" cy="-128" r="4.5" fill="${INK}"/><circle cx="14" cy="-128" r="4.5" fill="${INK}"/>
    <path d="M0 -118L34 -112L0 -108Z" fill="#F39A4C"/>
    <path d="M-30 -96Q0 -80 30 -96L32 -86Q0 -70 -32 -86Z" fill="#EE7B6A"/>
    <path d="M-30 -160h60l-6 -34h-48z" fill="#6B4E7A"/><rect x="-40" y="-164" width="80" height="10" rx="5" fill="#6B4E7A"/>
    <circle cy="-60" r="5" fill="${INK}"/><circle cy="-38" r="5" fill="${INK}"/>
    <ellipse cx="-20" cy="-70" rx="14" ry="20" fill="#fff" opacity=".7"/>`;
}
