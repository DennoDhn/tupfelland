// Instrumente der Musikwelt: Zeichnung + spielbare Bereiche.
// Jede Funktion bekommt eine Box {x, y, w, h} und die Liste ihrer Töne und liefert SVG.
// Spielbare Elemente: <g class="key" data-k="i"> mit einer unsichtbar vergrößerten Trefferfläche
// (.hit) und einem inneren <g class="kv"> für die Bewegung beim Anschlagen.
import { INK, darken, lighten, shine, groundShadow, blob } from './kit.js';
import { noteColor } from '../core/songs.js';

let ICON = false; // Symbole in der Auswahl: ohne Bodenschatten (sie stehen schräg)
const shadow = (...a) => (ICON ? '' : groundShadow(...a));

const f1 = v => v.toFixed(1);
const hit = (x, y, w, h) => `<rect class="hit" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="transparent"/>`;
const key = (i, inner, hitRect, extra = '') => `<g class="key" data-k="${i}" ${extra}>${hitRect}<g class="kv">${inner}</g></g>`;

/* ------------------------------------------------------------------ Klavier */

export function drawKlavier(B, notes) {
  const whites = notes.filter(n => !n.black), blacks = notes.filter(n => n.black);
  const kw = B.w / whites.length;
  const top = B.y + B.h * 0.26, kh = B.h * 0.7;
  let s = `
    <rect x="${f1(B.x - 30)}" y="${f1(B.y)}" width="${f1(B.w + 60)}" height="${f1(B.h + 26)}" rx="40" fill="#8A5A44"/>
    <rect x="${f1(B.x - 30)}" y="${f1(B.y)}" width="${f1(B.w + 60)}" height="${f1(B.h * 0.22)}" rx="40" fill="#A86E50"/>
    <rect x="${f1(B.x - 14)}" y="${f1(top - 16)}" width="${f1(B.w + 28)}" height="16" rx="6" fill="#6E4A3E"/>
    ${shine(B.x + B.w * 0.2, B.y + B.h * 0.08, B.w * 0.12, 10, 0, 0.25)}
    <g transform="translate(${f1(B.x + B.w / 2)} ${f1(B.y + B.h * 0.11)})">
      ${[-2, -1, 0, 1, 2].map(i => `<circle cx="${i * 30}" cy="0" r="${i ? 7 : 11}" fill="${['#F4A0BE', '#F7D04A', '#FFF6E6', '#8EC5E8', '#9CC5A1'][i + 2]}" opacity=".9"/>`).join('')}
    </g>`;
  whites.forEach((n, j) => {
    const x = B.x + j * kw;
    const c = noteColor(n.m);
    s += key(n.i, `
      <rect x="${f1(x + 3)}" y="${f1(top)}" width="${f1(kw - 6)}" height="${f1(kh)}" rx="14" fill="#FFFDF8"/>
      <rect x="${f1(x + 3)}" y="${f1(top + kh - 22)}" width="${f1(kw - 6)}" height="22" rx="11" fill="#EFE4D6"/>
      <circle cx="${f1(x + kw / 2)}" cy="${f1(top + kh - 54)}" r="${f1(Math.min(18, kw * 0.22))}" fill="${c}"/>`,
      hit(x, top, kw, kh + 20));
  });
  blacks.forEach(n => {
    const x = B.x + n.pos * kw - kw * 0.3;
    s += key(n.i, `
      <rect x="${f1(x)}" y="${f1(top - 4)}" width="${f1(kw * 0.6)}" height="${f1(kh * 0.6)}" rx="10" fill="#4A3B5C"/>
      <rect x="${f1(x + kw * 0.12)}" y="${f1(top + 6)}" width="${f1(kw * 0.12)}" height="${f1(kh * 0.45)}" rx="5" fill="#6E5A80"/>`,
      hit(x - 4, top - 4, kw * 0.6 + 8, kh * 0.6 + 6));
  });
  return s;
}

/* ------------------------------------------------------------------- Orgel */

export function drawOrgel(B, notes) {
  const n = notes.length;
  const pw = B.w / n;
  let s = `
    <path d="M${f1(B.x - 40)} ${f1(B.y + B.h)}V${f1(B.y + B.h * 0.2)}Q${f1(B.x + B.w / 2)} ${f1(B.y - B.h * 0.18)} ${f1(B.x + B.w + 40)} ${f1(B.y + B.h * 0.2)}V${f1(B.y + B.h)}Z" fill="#A86E50"/>
    <path d="M${f1(B.x - 20)} ${f1(B.y + B.h)}V${f1(B.y + B.h * 0.24)}Q${f1(B.x + B.w / 2)} ${f1(B.y - B.h * 0.08)} ${f1(B.x + B.w + 20)} ${f1(B.y + B.h * 0.24)}V${f1(B.y + B.h)}Z" fill="#7A4E3C"/>
    <rect x="${f1(B.x - 50)}" y="${f1(B.y + B.h * 0.86)}" width="${f1(B.w + 100)}" height="${f1(B.h * 0.16)}" rx="16" fill="#8A5A44"/>`;
  notes.forEach((nt, j) => {
    const x = B.x + j * pw + pw * 0.14, w = pw * 0.72;
    const ph = B.h * (0.78 - j * (0.42 / Math.max(1, n - 1)));
    const y = B.y + B.h * 0.86 - ph;
    const c = noteColor(nt.m);
    s += key(nt.i, `
      <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(ph)}" rx="${f1(w / 2)}" fill="#E6E2EE"/>
      <rect x="${f1(x + w * 0.62)}" y="${f1(y + 6)}" width="${f1(w * 0.2)}" height="${f1(ph - 12)}" rx="${f1(w * 0.1)}" fill="#C9C2D8"/>
      <rect x="${f1(x + w * 0.14)}" y="${f1(y + 8)}" width="${f1(w * 0.14)}" height="${f1(ph * 0.6)}" rx="${f1(w * 0.07)}" fill="#fff" opacity=".7"/>
      <path d="M${f1(x + w * 0.22)} ${f1(y + ph * 0.78)}h${f1(w * 0.56)}l${f1(-w * 0.12)} ${f1(-w * 0.32)}h${f1(-w * 0.32)}z" fill="#4A3B5C"/>
      <rect x="${f1(x - 3)}" y="${f1(y + ph - 26)}" width="${f1(w + 6)}" height="18" rx="9" fill="${c}"/>
      <ellipse class="air" cx="${f1(x + w / 2)}" cy="${f1(y + ph * 0.7)}" rx="${f1(w * 0.5)}" ry="${f1(w * 0.3)}" fill="#fff" opacity="0"/>`,
      hit(x - pw * 0.14, y - 30, pw, ph + 40));
  });
  return s;
}

/* -------------------------------------------- Xylophon / Glockenspiel / Kalimba */

export function drawBars(B, notes, { metal = false } = {}) {
  const n = notes.length;
  const bw = B.w / n;
  const railC = metal ? '#5A4350' : '#A86E50';
  const yMid = B.y + B.h / 2;
  let s = `
    ${shadow(B.x + B.w / 2, B.y + B.h + 20, B.w * 0.55, 0.12)}
    <path d="M${f1(B.x - 20)} ${f1(yMid - B.h * 0.36)}L${f1(B.x + B.w + 20)} ${f1(yMid - B.h * 0.22)}" stroke="${railC}" stroke-width="26" stroke-linecap="round"/>
    <path d="M${f1(B.x - 20)} ${f1(yMid + B.h * 0.36)}L${f1(B.x + B.w + 20)} ${f1(yMid + B.h * 0.22)}" stroke="${railC}" stroke-width="26" stroke-linecap="round"/>`;
  notes.forEach((nt, j) => {
    const x = B.x + j * bw + bw * 0.08, w = bw * 0.84;
    const h = B.h * (0.96 - j * (0.34 / Math.max(1, n - 1)));
    const y = yMid - h / 2;
    const c = noteColor(nt.m);
    const fill = metal ? '#E3E6EE' : c;
    const edge = metal ? '#B9BFCC' : darken(c, 0.14);
    s += key(nt.i, `
      <rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(Math.min(18, w * 0.3))}" fill="${fill}"/>
      <rect x="${f1(x + w * 0.7)}" y="${f1(y + 8)}" width="${f1(w * 0.18)}" height="${f1(h - 16)}" rx="${f1(w * 0.09)}" fill="${edge}" opacity=".6"/>
      <rect x="${f1(x + w * 0.12)}" y="${f1(y + 10)}" width="${f1(w * 0.14)}" height="${f1(h * 0.5)}" rx="${f1(w * 0.07)}" fill="#fff" opacity="${metal ? 0.9 : 0.35}"/>
      ${metal ? `<circle cx="${f1(x + w / 2)}" cy="${f1(yMid)}" r="${f1(Math.min(15, w * 0.2))}" fill="${c}"/>` : ''}
      <circle cx="${f1(x + w / 2)}" cy="${f1(y + h * 0.13)}" r="6" fill="${metal ? '#9AA0AE' : '#FFF6E6'}" opacity=".9"/>
      <circle cx="${f1(x + w / 2)}" cy="${f1(y + h * 0.87)}" r="6" fill="${metal ? '#9AA0AE' : '#FFF6E6'}" opacity=".9"/>`,
      hit(x - bw * 0.08, y - 20, bw, h + 40));
  });
  return s;
}

export function drawKalimba(B, notes) {
  const n = notes.length;
  const cx = B.x + B.w / 2;
  const tw = Math.min(56, B.w / (n + 1));
  let s = `
    ${shadow(cx, B.y + B.h + 16, B.w * 0.45, 0.12)}
    <rect x="${f1(B.x + B.w * 0.06)}" y="${f1(B.y)}" width="${f1(B.w * 0.88)}" height="${f1(B.h)}" rx="60" fill="#C98E60"/>
    <rect x="${f1(B.x + B.w * 0.06)}" y="${f1(B.y + B.h * 0.5)}" width="${f1(B.w * 0.88)}" height="${f1(B.h * 0.5)}" rx="60" fill="#B07A52"/>
    <circle cx="${f1(cx)}" cy="${f1(B.y + B.h * 0.76)}" r="${f1(B.h * 0.09)}" fill="#6E4A3E"/>
    <rect x="${f1(cx - (n * tw) / 2 - 20)}" y="${f1(B.y + B.h * 0.52)}" width="${f1(n * tw + 40)}" height="24" rx="12" fill="#8A8F9C"/>`;
  // Mitte = tiefster Ton, dann abwechselnd rechts/links aufsteigend (wie bei echten Kalimbas)
  notes.forEach((nt, j) => {
    const slot = j === 0 ? 0 : (j % 2 ? 1 : -1) * Math.ceil(j / 2);
    const x = cx + slot * tw - tw * 0.34;
    const len = B.h * (0.5 - Math.abs(slot) * 0.045);
    const y = B.y + B.h * 0.58 - len;
    const c = noteColor(nt.m);
    s += key(nt.i, `
      <rect x="${f1(x)}" y="${f1(y)}" width="${f1(tw * 0.68)}" height="${f1(len + 20)}" rx="${f1(tw * 0.34)}" fill="#DADDE6"/>
      <rect x="${f1(x + tw * 0.44)}" y="${f1(y + 8)}" width="${f1(tw * 0.14)}" height="${f1(len)}" rx="4" fill="#B5BAC6"/>
      <circle cx="${f1(x + tw * 0.34)}" cy="${f1(y + tw * 0.4)}" r="${f1(tw * 0.22)}" fill="${c}"/>`,
      hit(x - tw * 0.16, y - 24, tw, len + 50));
  });
  return s;
}

/* ------------------------------------------------------------------- Harfe */

export function drawHarfe(B, notes) {
  const n = notes.length;
  const x0 = B.x + B.w * 0.16, x1 = B.x + B.w * 0.9;
  const sw = (x1 - x0) / (n - 1);
  const base = B.y + B.h * 0.94;
  const topAt = x => B.y + B.h * (0.1 + 0.42 * ((x - x0) / (x1 - x0)) ** 1.4);
  let s = `
    ${shadow(B.x + B.w * 0.5, B.y + B.h + 14, B.w * 0.45, 0.12)}
    <path d="M${f1(B.x + B.w * 0.08)} ${f1(B.y + B.h)}L${f1(B.x + B.w * 0.12)} ${f1(B.y + B.h * 0.06)}" stroke="#C98E60" stroke-width="34" stroke-linecap="round"/>
    <path d="M${f1(B.x + B.w * 0.1)} ${f1(B.y + B.h * 0.06)}C${f1(B.x + B.w * 0.4)} ${f1(B.y - B.h * 0.08)} ${f1(B.x + B.w * 0.6)} ${f1(B.y + B.h * 0.36)} ${f1(B.x + B.w * 0.96)} ${f1(B.y + B.h * 0.5)}" stroke="#B07A52" stroke-width="30" stroke-linecap="round" fill="none"/>
    <path d="M${f1(B.x + B.w * 0.1)} ${f1(base + 10)}L${f1(B.x + B.w * 0.96)} ${f1(base - B.h * 0.02)}" stroke="#A86E50" stroke-width="40" stroke-linecap="round"/>
    <circle cx="${f1(B.x + B.w * 0.12)}" cy="${f1(B.y + B.h * 0.05)}" r="26" fill="#F7D04A"/>`;
  notes.forEach((nt, j) => {
    const x = x0 + j * sw;
    const top = topAt(x);
    const c = noteColor(nt.m);
    s += key(nt.i, `
      <path class="str" d="M${f1(x)} ${f1(top)}L${f1(x)} ${f1(base)}" stroke="#FFF1DE" stroke-width="${nt.m < 60 ? 7 : 5}" stroke-linecap="round"/>
      <circle cx="${f1(x)}" cy="${f1(base - 40)}" r="12" fill="${c}"/>
      <circle cx="${f1(x)}" cy="${f1(top + 10)}" r="6" fill="#E0A93A"/>`,
      hit(x - sw / 2, top - 10, sw, base - top + 30));
  });
  return s;
}

/* ------------------------------------------------------------------ Gitarre */

export function drawGitarre(B, strings) {
  // Liegende Gitarre: Korpus rechts, Hals links. Saiten waagerecht – Streichen = senkrecht wischen.
  const cy = B.y + B.h / 2;
  const bodyX = B.x + B.w * 0.68;
  const sh = B.h * 0.36;
  const gap = sh / (strings - 1);
  let s = `
    ${shadow(bodyX, B.y + B.h + 10, B.w * 0.3, 0.12)}
    <path d="${blob(bodyX, cy, B.w * 0.26, B.h * 0.46, 5, 0.04, 10)}" fill="#E39150"/>
    <path d="${blob(bodyX + B.w * 0.02, cy + B.h * 0.06, B.w * 0.22, B.h * 0.36, 7, 0.04, 10)}" fill="#D07E42" opacity=".5"/>
    <circle cx="${f1(bodyX - B.w * 0.06)}" cy="${f1(cy)}" r="${f1(B.h * 0.17)}" fill="#5A3B30"/>
    <circle cx="${f1(bodyX - B.w * 0.06)}" cy="${f1(cy)}" r="${f1(B.h * 0.2)}" fill="none" stroke="#F7D04A" stroke-width="6" opacity=".8"/>
    <rect x="${f1(B.x)}" y="${f1(cy - sh * 0.72)}" width="${f1(B.w * 0.5)}" height="${f1(sh * 1.44)}" rx="20" fill="#8A5A44"/>
    <rect x="${f1(B.x - 30)}" y="${f1(cy - sh * 0.9)}" width="80" height="${f1(sh * 1.8)}" rx="26" fill="#6E4A3E"/>
    ${[0.2, 0.32, 0.44].map(t => `<rect x="${f1(B.x + B.w * t)}" y="${f1(cy - sh * 0.72)}" width="6" height="${f1(sh * 1.44)}" fill="#C9B8A0" opacity=".7"/>`).join('')}
    <rect x="${f1(bodyX + B.w * 0.1)}" y="${f1(cy - sh * 0.7)}" width="24" height="${f1(sh * 1.4)}" rx="8" fill="#5A3B30"/>
    ${shine(bodyX + B.w * 0.1, cy - B.h * 0.28, 20, 40, 30, 0.25)}`;
  for (let i = 0; i < strings; i++) {
    const y = cy - sh / 2 + i * gap;
    s += key(i, `<path class="str" d="M${f1(B.x + 20)} ${f1(y)}L${f1(bodyX + B.w * 0.11)} ${f1(y)}" stroke="#F3E6C8" stroke-width="${f1(7 - i * 0.7)}" stroke-linecap="round"/>`,
      hit(B.x + B.w * 0.5, y - gap / 2, B.w * 0.36, gap));
  }
  return s;
}

/** Akkordknöpfe für die Gitarre (große farbige Punkte auf dem Hals). */
export function chordButtons(B, chords, active) {
  const cy = B.y + B.h / 2;
  const r = Math.min(36, B.w * 0.046);
  return chords.map((c, i) => {
    const x = B.x + B.w * (0.07 + i * 0.115);
    return `<g class="chord" data-c="${i}">
      <circle cx="${f1(x)}" cy="${f1(cy)}" r="${f1(r * 1.6)}" fill="transparent"/>
      <circle class="ring" cx="${f1(x)}" cy="${f1(cy)}" r="${f1(r + 10)}" fill="none" stroke="#FFF6E6" stroke-width="7" opacity="${i === active ? 1 : 0}"/>
      <circle cx="${f1(x)}" cy="${f1(cy)}" r="${f1(r)}" fill="${c.color}"/>
      ${shine(x - r * 0.28, cy - r * 0.33, r * 0.22, r * 0.33, -25, 0.5)}
    </g>`;
  }).join('');
}

/* ----------------------------------------------------------------- Trommeln */

export function drawTrommeln(B, pads) {
  // pads: [{i, kind, x, y, r}] relativ zur Box (0–1)
  let s = shadow(B.x + B.w / 2, B.y + B.h + 6, B.w * 0.5, 0.12);
  for (const p of pads) {
    const x = B.x + p.x * B.w, y = B.y + p.y * B.h, r = p.r * Math.min(B.w, B.h * 1.4);
    s += key(p.i, padArt(p.kind, x, y, r), `<circle class="hit" cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 1.12)}" fill="transparent"/>`);
  }
  return s;
}

function padArt(kind, x, y, r) {
  const C = (rr, fill, extra = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="${fill}" ${extra}/>`;
  const E = (rx, ry, fill, dy = 0) => `<ellipse cx="${f1(x)}" cy="${f1(y + dy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${fill}"/>`;
  switch (kind) {
    case 'pauke': return `${C(r, '#EE7B6A')}${C(r * 0.86, '#FFF8EE')}${C(r * 0.3, '#F7D04A', 'opacity=".5"')}
      <g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(r / 110)})"><circle cx="-20" cy="-10" r="7" fill="${INK}"/><circle cx="20" cy="-10" r="7" fill="${INK}"/><path d="M-16 14q16 14 32 0" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/></g>
      ${shine(x - r * 0.45, y - r * 0.45, r * 0.12, r * 0.2, -30, 0.45)}`;
    case 'snare': return `${E(r, r * 0.95, '#8EC5E8', r * 0.18)}${E(r, r * 0.82, '#F4F1EA')}${E(r * 0.9, r * 0.7, '#FFFDF8')}${shine(x - r * 0.4, y - r * 0.3, r * 0.1, r * 0.18, -30, 0.5)}`;
    case 'tom': return `${E(r, r * 0.95, '#9CC5A1', r * 0.18)}${E(r, r * 0.82, '#F4F1EA')}${E(r * 0.9, r * 0.7, '#FFFDF8')}${shine(x - r * 0.4, y - r * 0.3, r * 0.1, r * 0.18, -30, 0.5)}`;
    case 'becken': return `${E(r, r * 0.42, '#E0A93A', 6)}${E(r, r * 0.38, '#F7D04A')}${E(r * 0.62, r * 0.22, '#FBE08A')}${E(r * 0.12, r * 0.06, '#C98E30')}`;
    case 'tamburin': {
      let jingles = '';
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; jingles += `<ellipse cx="${f1(x + Math.cos(a) * r * 0.92)}" cy="${f1(y + Math.sin(a) * r * 0.92)}" rx="${f1(r * 0.17)}" ry="${f1(r * 0.1)}" fill="#E3E6EE" transform="rotate(${k * 60 + 90} ${f1(x + Math.cos(a) * r * 0.92)} ${f1(y + Math.sin(a) * r * 0.92)})"/>`; }
      return `${C(r, '#F4A0BE')}${C(r * 0.78, '#FFF8EE')}${jingles}`;
    }
    case 'triangel': return `<path d="M${f1(x)} ${f1(y - r)}L${f1(x + r * 0.9)} ${f1(y + r * 0.7)}L${f1(x - r * 0.9)} ${f1(y + r * 0.7)}Z" fill="none" stroke="#C9CDD8" stroke-width="${f1(r * 0.16)}" stroke-linejoin="round"/>
      <path d="M${f1(x)} ${f1(y - r)}V${f1(y - r * 1.3)}" stroke="#8A5A44" stroke-width="4"/>`;
    case 'rassel': return `<rect x="${f1(x - r * 0.12)}" y="${f1(y + r * 0.3)}" width="${f1(r * 0.24)}" height="${f1(r * 0.8)}" rx="${f1(r * 0.1)}" fill="#A86E50"/>
      ${E(r * 0.62, r * 0.72, '#F39A4C', -r * 0.2)}${C(r * 0.12, '#FFF6E6', `transform="translate(${f1(-r * 0.2)} ${f1(-r * 0.3)})"`)}${C(r * 0.1, '#FFF6E6', `transform="translate(${f1(r * 0.22)} ${f1(-r * 0.1)})"`)}`;
    case 'holzblock': return `<rect x="${f1(x - r)}" y="${f1(y - r * 0.5)}" width="${f1(r * 2)}" height="${f1(r)}" rx="${f1(r * 0.3)}" fill="#C98E60"/><rect x="${f1(x - r * 0.7)}" y="${f1(y - r * 0.12)}" width="${f1(r * 1.4)}" height="${f1(r * 0.16)}" rx="5" fill="#6E4A3E"/>`;
    case 'bongo_tief': case 'bongo_hoch': {
      const c = kind === 'bongo_tief' ? '#C98E60' : '#E39150';
      return `${E(r * 0.92, r * 0.5, darken(c, 0.15), r * 0.75)}<rect x="${f1(x - r * 0.92)}" y="${f1(y)}" width="${f1(r * 1.84)}" height="${f1(r * 0.75)}" fill="${c}"/>
        ${E(r, r * 0.55, '#8A5A44')}${E(r * 0.92, r * 0.48, '#F3E3C6')}${E(r * 0.62, r * 0.32, '#F8ECD6')}
        ${shine(x - r * 0.4, y - r * 0.12, r * 0.12, r * 0.08, 0, 0.5)}`;
    }
    default: return C(r, '#ccc');
  }
}

/* ------------------------------------------------------------------ Handpan */

export function drawHandpan(B, notes) {
  const cx = B.x + B.w / 2, cy = B.y + B.h / 2;
  const R = Math.min(B.w, B.h) * 0.5;
  let s = `
    <ellipse cx="${f1(cx)}" cy="${f1(cy + R * 0.12)}" rx="${f1(R * 1.02)}" ry="${f1(R * 0.98)}" fill="#3E4656" opacity=".35"/>
    <circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(R)}" fill="url(#g-pan)"/>
    <circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(R * 0.98)}" fill="none" stroke="#8C94A8" stroke-width="6" opacity=".6"/>
    <defs><radialGradient id="g-pan" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#9AA6BC"/><stop offset=".6" stop-color="#6E7891"/><stop offset="1" stop-color="#4D556B"/></radialGradient></defs>`;
  notes.forEach((nt, j) => {
    let x, y, rx, ry, rot = 0;
    if (j === 0) { x = cx; y = cy; rx = ry = R * 0.24; }
    else {
      const k = j - 1;
      const side = k % 2 ? 1 : -1;
      const a = Math.PI / 2 + side * (0.4 + Math.floor(k / 2) * 0.72);
      x = cx + Math.cos(a) * R * 0.64; y = cy + Math.sin(a) * R * 0.64;
      rx = R * 0.17 - k * R * 0.006; ry = rx * 0.78; rot = (a * 180) / Math.PI + 90;
    }
    const c = noteColor(nt.m);
    s += key(nt.i, `
      <ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx * 1.12)}" ry="${f1(ry * 1.12)}" fill="#5B647C" transform="rotate(${f1(rot)} ${f1(x)} ${f1(y)})"/>
      <ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="#A8B2C6" transform="rotate(${f1(rot)} ${f1(x)} ${f1(y)})"/>
      <ellipse cx="${f1(x - rx * 0.2)}" cy="${f1(y - ry * 0.25)}" rx="${f1(rx * 0.45)}" ry="${f1(ry * 0.3)}" fill="#fff" opacity=".35" transform="rotate(${f1(rot)} ${f1(x)} ${f1(y)})"/>
      <circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(Math.min(rx, ry) * 0.28)}" fill="${c}" opacity=".9"/>`,
      `<ellipse class="hit" cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx * 1.4)}" ry="${f1(ry * 1.5)}" fill="transparent" transform="rotate(${f1(rot)} ${f1(x)} ${f1(y)})"/>`);
  });
  return s;
}

/* -------------------------------------------------------------------- Flöte */

export function drawFloete(B, notes) {
  const cy = B.y + B.h / 2;
  const th = Math.min(130, B.h * 0.36);
  const n = notes.length;
  const hx0 = B.x + B.w * 0.26, hx1 = B.x + B.w * 0.92;
  const step = (hx1 - hx0) / (n - 1);
  let s = `
    <path d="M${f1(B.x)} ${f1(cy - th * 0.38)}Q${f1(B.x + B.w * 0.08)} ${f1(cy - th * 0.62)} ${f1(B.x + B.w * 0.2)} ${f1(cy - th / 2)}H${f1(B.x + B.w * 0.97)}Q${f1(B.x + B.w + 20)} ${f1(cy)} ${f1(B.x + B.w * 0.97)} ${f1(cy + th / 2)}H${f1(B.x + B.w * 0.2)}Q${f1(B.x + B.w * 0.08)} ${f1(cy + th * 0.62)} ${f1(B.x)} ${f1(cy + th * 0.38)}Z" fill="#E7C49A"/>
    <rect x="${f1(B.x + B.w * 0.2)}" y="${f1(cy + th * 0.12)}" width="${f1(B.w * 0.77)}" height="${f1(th * 0.38)}" rx="${f1(th * 0.19)}" fill="#D7AE80"/>
    <rect x="${f1(B.x + B.w * 0.2)}" y="${f1(cy - th * 0.4)}" width="${f1(B.w * 0.7)}" height="${f1(th * 0.14)}" rx="${f1(th * 0.07)}" fill="#fff" opacity=".35"/>
    <rect x="${f1(B.x + B.w * 0.11)}" y="${f1(cy - th * 0.16)}" width="${f1(B.w * 0.05)}" height="${f1(th * 0.32)}" rx="8" fill="#6E4A3E"/>
    ${[0.2, 0.6].map(t => `<rect x="${f1(B.x + B.w * t)}" y="${f1(cy - th / 2)}" width="12" height="${f1(th)}" fill="#C99C6E"/>`).join('')}
    <g class="flute-out" transform="translate(${f1(B.x + B.w * 0.99)} ${f1(cy)})"></g>`;
  notes.forEach((nt, j) => {
    const x = hx0 + j * step;
    const c = noteColor(nt.m);
    const r = Math.min(th * 0.32, step * 0.36);
    s += key(nt.i, `
      <circle cx="${f1(x)}" cy="${f1(cy)}" r="${f1(r + 8)}" fill="${c}"/>
      <circle class="hole" cx="${f1(x)}" cy="${f1(cy)}" r="${f1(r * 0.7)}" fill="#5A3B30"/>`,
      hit(x - step / 2, cy - th, step, th * 2));
  });
  return s;
}

/* -------------------------------------------------------------------- Geige */

export function drawGeige(B, notes) {
  // Liegende Geige: Schnecke links, Korpus rechts. Mit dem Finger über den Korpus streichen.
  const cy = B.y + B.h / 2;
  const bx = B.x + B.w * 0.66;
  const sh = B.h * 0.3, gap = sh / (notes.length - 1);
  let s = `
    ${shadow(bx, B.y + B.h + 6, B.w * 0.3, 0.12)}
    <path d="M${f1(bx - B.w * 0.27)} ${f1(cy)}C${f1(bx - B.w * 0.27)} ${f1(cy - B.h * 0.5)} ${f1(bx - B.w * 0.1)} ${f1(cy - B.h * 0.44)} ${f1(bx)} ${f1(cy - B.h * 0.34)}C${f1(bx + B.w * 0.1)} ${f1(cy - B.h * 0.44)} ${f1(bx + B.w * 0.27)} ${f1(cy - B.h * 0.5)} ${f1(bx + B.w * 0.27)} ${f1(cy)}C${f1(bx + B.w * 0.27)} ${f1(cy + B.h * 0.5)} ${f1(bx + B.w * 0.1)} ${f1(cy + B.h * 0.44)} ${f1(bx)} ${f1(cy + B.h * 0.34)}C${f1(bx - B.w * 0.1)} ${f1(cy + B.h * 0.44)} ${f1(bx - B.w * 0.27)} ${f1(cy + B.h * 0.5)} ${f1(bx - B.w * 0.27)} ${f1(cy)}Z" fill="#C4703E"/>
    <path d="M${f1(bx - B.w * 0.08)} ${f1(cy - B.h * 0.16)}q-14 16 0 32M${f1(bx + B.w * 0.08)} ${f1(cy - B.h * 0.16)}q14 16 0 32" stroke="#5A3B30" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>
    ${[-1, 1].map(sg => `<path d="M${f1(bx + B.w * 0.02)} ${f1(cy + sg * B.h * 0.3)}c-10 ${sg * -4} -22 ${sg * 4} -36 0M${f1(bx + B.w * 0.02)} ${f1(cy + sg * B.h * 0.3)}q10 ${sg * 6} 24 ${sg * 2}" stroke="#5A3B30" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')}
    <rect x="${f1(B.x + B.w * 0.07)}" y="${f1(cy - sh * 0.62)}" width="${f1(bx - B.x - B.w * 0.11)}" height="${f1(sh * 1.24)}" rx="16" fill="#3A2A30"/>
    <circle cx="${f1(B.x + B.w * 0.05)}" cy="${f1(cy)}" r="${f1(sh * 0.62)}" fill="#A85E34"/>
    <circle cx="${f1(B.x + B.w * 0.05)}" cy="${f1(cy)}" r="${f1(sh * 0.3)}" fill="#C4703E"/>
    <rect x="${f1(bx + B.w * 0.07)}" y="${f1(cy - sh * 0.62)}" width="14" height="${f1(sh * 1.24)}" rx="5" fill="#F3E3C6"/>
    <path d="M${f1(bx + B.w * 0.13)} ${f1(cy - sh * 0.5)}L${f1(bx + B.w * 0.23)} ${f1(cy - sh * 0.2)}V${f1(cy + sh * 0.2)}L${f1(bx + B.w * 0.13)} ${f1(cy + sh * 0.5)}Z" fill="#3A2A30" stroke="#3A2A30" stroke-width="10" stroke-linejoin="round"/>
    ${shine(bx + B.w * 0.12, cy - B.h * 0.3, 18, 34, 30, 0.25)}
    <g class="bow" opacity="0">
      <path class="bow-stick" d="M0 -14H520" stroke="#8A5A44" stroke-width="12" stroke-linecap="round"/>
      <path d="M8 2H508" stroke="#FFF6E6" stroke-width="8" stroke-linecap="round"/>
      <rect x="-16" y="-24" width="40" height="40" rx="10" fill="#4A3B40"/>
    </g>`;
  notes.forEach((nt, j) => {
    const y = cy - sh / 2 + j * gap;
    const c = noteColor(nt.m);
    s += key(nt.i, `
      <path class="str" d="M${f1(B.x + B.w * 0.1)} ${f1(y)}L${f1(bx + B.w * 0.14)} ${f1(y)}" stroke="#EDE3CF" stroke-width="${f1(6 - j)}" stroke-linecap="round"/>
      <circle cx="${f1(B.x + B.w * 0.16)}" cy="${f1(y)}" r="11" fill="${c}"/>`,
      hit(B.x + B.w * 0.1, y - gap / 2, B.w * 0.82, gap));
  });
  return s;
}

/* -------------------------------------------------------- Symbole für die Auswahl */

export function instrumentIcon(id) {
  ICON = true;
  try { return iconArt(id); } finally { ICON = false; }
}

function iconArt(id) {
  const box = { x: -90, y: -80, w: 180, h: 150 };
  const tiny = (fn, b, ...a) => fn(b, ...a);
  const N = (arr, black = []) => arr.map((m, i) => ({ i, m, black: black.includes(i) }));
  switch (id) {
    case 'klavier': {
      const notes = [60, 62, 64, 65, 67].map((m, i) => ({ i, m }));
      return `<g transform="scale(.9)">${drawKlavier({ x: -80, y: -70, w: 160, h: 130 }, notes.concat([{ i: 9, m: 61, black: true, pos: 1 }, { i: 10, m: 63, black: true, pos: 2 }, { i: 11, m: 66, black: true, pos: 4 }]))}</g>`;
    }
    case 'xylophon': return drawBars({ x: -84, y: -60, w: 168, h: 120 }, N([60, 62, 64, 65, 67, 69]));
    case 'glockenspiel': return `<rect x="-100" y="-70" width="200" height="140" rx="24" fill="#5A4350"/>${drawBars({ x: -84, y: -56, w: 168, h: 112 }, N([60, 62, 64, 65, 67, 69]), { metal: true })}`;
    case 'kalimba': return drawKalimba({ x: -80, y: -80, w: 160, h: 170 }, N([60, 62, 64, 65, 67]));
    case 'harfe': return drawHarfe({ x: -80, y: -90, w: 160, h: 180 }, N([60, 62, 64, 65, 67, 69, 71]));
    case 'gitarre': return `<g transform="rotate(-28)">${drawGitarre({ x: -110, y: -60, w: 220, h: 120 }, 5)}</g>`;
    case 'trommeln': return drawTrommeln(box, [
      { i: 0, kind: 'pauke', x: 0.5, y: 0.66, r: 0.3 }, { i: 1, kind: 'snare', x: 0.16, y: 0.44, r: 0.17 },
      { i: 2, kind: 'becken', x: 0.84, y: 0.2, r: 0.2 }, { i: 3, kind: 'tom', x: 0.62, y: 0.18, r: 0.15 }]);
    case 'bongos': return drawTrommeln(box, [{ i: 0, kind: 'bongo_tief', x: 0.3, y: 0.42, r: 0.3 }, { i: 1, kind: 'bongo_hoch', x: 0.74, y: 0.48, r: 0.24 }]);
    case 'handpan': return drawHandpan({ x: -86, y: -86, w: 172, h: 172 }, N([50, 57, 58, 60, 62, 64, 65, 67, 69]));
    case 'floete': return `<g transform="rotate(-24)">${drawFloete({ x: -120, y: -50, w: 240, h: 100 }, N([72, 74, 76, 77, 79]))}</g>`;
    case 'orgel': return drawOrgel({ x: -76, y: -90, w: 152, h: 170 }, N([60, 62, 64, 65, 67]));
    case 'geige': return geigeIcon();
    default: return '';
  }
}

/** Aufrechte Geige mit Bogen – als Symbol klar von der Gitarre zu unterscheiden. */
function geigeIcon() {
  const body = 'M0 -40C-22 -40 -40 -34 -40 -12C-40 2 -30 8 -30 16C-30 24 -48 30 -48 52C-48 78 -26 88 0 88C26 88 48 78 48 52C48 30 30 24 30 16C30 8 40 2 40 -12C40 -34 22 -40 0 -40Z';
  return `<g transform="rotate(14) translate(0 -6)">
    <path d="${body}" fill="#C4703E"/>
    <path d="${body}" fill="none" stroke="#8E4A26" stroke-width="5"/>
    <path d="M-18 24q-8 10 0 22M18 24q8 10 0 22" stroke="#5A3B30" stroke-width="5" fill="none" stroke-linecap="round"/>
    <rect x="-9" y="-96" width="18" height="126" rx="6" fill="#3A2A30"/>
    <circle cx="0" cy="-104" r="14" fill="#A85E34"/><circle cx="0" cy="-104" r="6" fill="#C4703E"/>
    <rect x="-16" y="56" width="32" height="8" rx="3" fill="#3A2A30"/>
    ${[-6, -2, 2, 6].map((x, i) => `<path d="M${x} -90L${x * 1.4} 58" stroke="${['#F2C53D', '#7DBB5E', '#5AA6E0', '#E8574A'][i]}" stroke-width="2.5"/>`).join('')}
    ${shine(-24, -18, 6, 12, -20, 0.35)}
  </g>
  <g transform="rotate(-38)"><path d="M-110 30H110" stroke="#8A5A44" stroke-width="8" stroke-linecap="round"/><path d="M-100 40H100" stroke="#FFF6E6" stroke-width="5" stroke-linecap="round"/><rect x="-116" y="24" width="20" height="22" rx="6" fill="#4A3B40"/></g>`;
}
