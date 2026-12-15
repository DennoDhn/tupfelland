// Eigene Strichschrift für Buchstaben und Ziffern – angelehnt an die deutsche Grundschrift.
// Jeder Strich ist ein Pfad in Schreibrichtung (Startpunkt = grüner Startpunkt beim Nachzeichnen).
// Koordinaten: Großbuchstaben/Ziffern von y=0 (oben) bis y=100 (Grundlinie),
// Kleinbuchstaben: x-Höhe bei y=40, Oberlänge ab y=0, Unterlänge bis y=132.
// w = Breite. dots = Punkte (i, j, Umlaute).
const BOWL_A = 'M50 50C44 42 38 40 30 40C14 40 4 54 4 70C4 88 16 100 30 100C40 100 48 94 52 84';
const O_UP = 'M42 0C18 0 4 22 4 50C4 78 18 100 42 100C66 100 80 78 80 50C80 22 66 0 42 0';
const U_UP = 'M8 0V62C8 86 20 100 36 100C52 100 64 86 64 62V0';
const A_UP = ['M40 0L4 100', 'M40 0L76 100', 'M17 66H63'];

export const GLYPHS = {
  A: { w: 80, s: A_UP },
  B: { w: 70, s: ['M8 0V100', 'M8 0H36C56 0 62 10 62 24C62 38 54 48 36 48H8', 'M8 48H40C60 48 66 60 66 74C66 90 58 100 38 100H8'] },
  C: { w: 76, s: ['M70 18C62 6 50 0 40 0C16 0 4 22 4 50C4 78 16 100 40 100C52 100 62 94 70 82'] },
  D: { w: 74, s: ['M8 0V100', 'M8 0H30C58 0 70 22 70 50C70 78 58 100 30 100H8'] },
  E: { w: 62, s: ['M58 0H8V100H58', 'M8 50H50'] },
  F: { w: 58, s: ['M56 0H8V100', 'M8 50H46'] },
  G: { w: 80, s: ['M72 18C64 6 52 0 42 0C18 0 4 22 4 50C4 78 18 100 42 100C60 100 74 88 74 64V56H46'] },
  H: { w: 72, s: ['M8 0V100', 'M64 0V100', 'M8 50H64'] },
  I: { w: 16, s: ['M8 0V100'] },
  J: { w: 52, s: ['M44 0V72C44 92 34 100 22 100C10 100 4 92 2 82'] },
  K: { w: 66, s: ['M8 0V100', 'M60 0L8 62', 'M26 42L62 100'] },
  L: { w: 56, s: ['M8 0V100H54'] },
  M: { w: 88, s: ['M6 100V0L44 66L82 0V100'] },
  N: { w: 74, s: ['M8 100V0L66 100V0'] },
  O: { w: 84, s: [O_UP] },
  P: { w: 64, s: ['M8 100V0H34C54 0 62 12 62 26C62 42 52 52 34 52H8'] },
  Q: { w: 84, s: [O_UP, 'M52 72L80 104'] },
  R: { w: 68, s: ['M8 100V0H34C54 0 62 12 62 26C62 42 52 52 34 52H8', 'M32 52L64 100'] },
  S: { w: 62, s: ['M58 14C52 4 42 0 32 0C16 0 6 8 6 24C6 40 20 45 32 49C46 53 58 60 58 76C58 92 46 100 30 100C18 100 8 94 2 84'] },
  T: { w: 68, s: ['M2 0H66', 'M34 0V100'] },
  U: { w: 72, s: [U_UP] },
  V: { w: 76, s: ['M2 0L38 100L74 0'] },
  W: { w: 104, s: ['M2 0L26 100L52 26L78 100L102 0'] },
  X: { w: 70, s: ['M4 0L66 100', 'M66 0L4 100'] },
  Y: { w: 70, s: ['M4 0L35 50', 'M66 0L35 50V100'] },
  Z: { w: 66, s: ['M6 0H62L4 100H62'] },
  'Ä': { w: 80, s: A_UP, dots: [[27, -18], [53, -18]] },
  'Ö': { w: 84, s: [O_UP], dots: [[30, -18], [54, -18]] },
  'Ü': { w: 72, s: [U_UP], dots: [[24, -18], [48, -18]] },

  a: { w: 60, s: [BOWL_A, 'M54 40V100'] },
  b: { w: 60, s: ['M6 0V100', 'M6 70C6 52 18 40 32 40C48 40 56 54 56 70C56 88 46 100 30 100C16 100 6 88 6 70'] },
  c: { w: 52, s: ['M48 50C42 43 36 40 28 40C14 40 4 54 4 70C4 88 14 100 28 100C36 100 42 97 48 90'] },
  d: { w: 60, s: [BOWL_A, 'M54 0V100'] },
  e: { w: 56, s: ['M6 70H52C52 52 42 40 28 40C14 40 4 54 4 70C4 88 14 100 30 100C40 100 46 96 50 90'] },
  f: { w: 40, s: ['M36 4C32 1 28 0 24 0C14 0 10 8 10 18V100', 'M0 44H32'] },
  g: { w: 60, s: [BOWL_A, 'M54 40V108C54 124 44 132 30 132C20 132 12 128 8 122'] },
  h: { w: 58, s: ['M6 0V100', 'M6 66C6 50 16 40 30 40C44 40 52 50 52 64V100'] },
  i: { w: 14, s: ['M7 40V100'], dots: [[7, 20]] },
  j: { w: 32, s: ['M24 40V112C24 126 16 132 6 130'], dots: [[24, 20]] },
  k: { w: 54, s: ['M6 0V100', 'M48 40L6 78', 'M22 64L50 100'] },
  l: { w: 14, s: ['M7 0V100'] },
  m: { w: 88, s: ['M6 40V100', 'M6 62C6 48 14 40 24 40C36 40 44 48 44 60V100', 'M44 60C44 48 52 40 64 40C76 40 82 48 82 60V100'] },
  n: { w: 58, s: ['M6 40V100', 'M6 64C6 50 16 40 30 40C44 40 52 50 52 64V100'] },
  o: { w: 62, s: ['M31 40C15 40 4 53 4 70C4 87 15 100 31 100C47 100 58 87 58 70C58 53 47 40 31 40'] },
  p: { w: 60, s: ['M6 40V132', 'M6 70C6 52 18 40 32 40C48 40 56 54 56 70C56 88 46 100 30 100C16 100 6 88 6 70'] },
  q: { w: 60, s: [BOWL_A, 'M54 40V132'] },
  r: { w: 40, s: ['M6 40V100', 'M6 66C6 50 16 40 30 40C34 40 37 41 40 43'] },
  s: { w: 48, s: ['M44 48C40 42 34 40 26 40C14 40 8 46 8 54C8 64 18 67 26 69C36 71 44 76 44 86C44 96 36 100 24 100C14 100 8 96 4 90'] },
  t: { w: 40, s: ['M14 14V86C14 96 20 100 28 100C32 100 35 99 38 97', 'M2 42H34'] },
  u: { w: 58, s: ['M6 40V76C6 90 14 100 28 100C42 100 52 90 52 76', 'M52 40V100'] },
  v: { w: 56, s: ['M2 40L28 100L54 40'] },
  w: { w: 84, s: ['M2 40L20 100L42 50L64 100L82 40'] },
  x: { w: 54, s: ['M4 40L50 100', 'M50 40L4 100'] },
  y: { w: 58, s: ['M2 40L29 98', 'M56 40L22 132'] },
  z: { w: 52, s: ['M6 40H48L4 100H48'] },
  'ä': { w: 60, s: [BOWL_A, 'M54 40V100'], dots: [[18, 22], [40, 22]] },
  'ö': { w: 62, s: ['M31 40C15 40 4 53 4 70C4 87 15 100 31 100C47 100 58 87 58 70C58 53 47 40 31 40'], dots: [[20, 22], [42, 22]] },
  'ü': { w: 58, s: ['M6 40V76C6 90 14 100 28 100C42 100 52 90 52 76', 'M52 40V100'], dots: [[16, 22], [38, 22]] },
  'ß': { w: 60, s: ['M6 100V26C6 10 16 0 30 0C44 0 52 10 52 22C52 34 44 42 30 44C48 46 58 58 58 72C58 88 48 100 32 100C26 100 22 99 18 97'] },

  0: { w: 64, s: ['M32 0C14 0 4 22 4 50C4 78 14 100 32 100C50 100 60 78 60 50C60 22 50 0 32 0'] },
  1: { w: 44, s: ['M6 22L30 0V100'] },
  2: { w: 60, s: ['M6 22C8 8 18 0 30 0C44 0 54 10 54 24C54 40 42 52 4 100H58'] },
  3: { w: 60, s: ['M6 12C12 4 20 0 30 0C44 0 52 10 52 24C52 38 42 46 26 46C44 46 56 56 56 72C56 90 44 100 28 100C18 100 10 96 4 88'] },
  4: { w: 66, s: ['M40 0L4 68H62', 'M46 36V100'] },
  5: { w: 60, s: ['M14 2L10 44C16 40 22 38 30 38C46 38 56 50 56 68C56 88 44 100 28 100C18 100 10 96 4 88', 'M14 2H54'] },
  6: { w: 60, s: ['M48 4C42 1 36 0 32 0C14 0 6 24 6 56C6 82 16 100 32 100C48 100 56 88 56 72C56 56 46 44 32 44C20 44 10 52 6 64'] },
  7: { w: 60, s: ['M4 0H56L22 100'] },
  8: { w: 60, s: ['M30 46C16 46 8 38 8 24C8 10 18 0 30 0C42 0 52 10 52 24C52 38 44 46 30 46C14 46 4 58 4 72C4 88 16 100 30 100C44 100 56 88 56 72C56 58 46 46 30 46'] },
  9: { w: 60, s: ['M54 36C50 50 42 56 30 56C16 56 6 46 6 28C6 12 16 0 30 0C46 0 54 14 54 36V48C54 80 44 100 26 100C18 100 12 98 8 94'] },
};

export const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export const EXTRA_UPPER = ['Ä', 'Ö', 'Ü'];
export const lower = c => (c === 'ẞ' ? 'ß' : c.toLowerCase());

/** Breite einer Zeichenfolge (für Zentrierung). */
export function textWidth(str, gap = 14) {
  return [...str].reduce((w, c, i) => w + (GLYPHS[c]?.w || 40) + (i ? gap : 0), 0);
}

/**
 * Zeichnet Text als runde Striche. Ursprung: Mitte der Grundlinie (y = Grundlinie).
 * size = Höhe der Großbuchstaben in SVG-Einheiten.
 */
export function glyphText(str, { size = 100, color = '#4A3B5C', weight = 16, gap = 14, cls = '', extra = '' } = {}) {
  const k = size / 100;
  const total = textWidth(str, gap);
  let x = -total / 2;
  let out = '';
  for (const c of str) {
    const g = GLYPHS[c];
    if (!g) { x += 40 + gap; continue; }
    const paths = g.s.map(d => `<path d="${d}"/>`).join('');
    const dots = (g.dots || []).map(([dx, dy]) => `<circle cx="${dx}" cy="${dy}" r="${weight * 0.62}" fill="${color}" stroke="none"/>`).join('');
    out += `<g transform="translate(${x.toFixed(1)} -100)">${paths}${dots}</g>`;
    x += g.w + gap;
  }
  return `<g class="${cls}" transform="scale(${k})" fill="none" stroke="${color}" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round" ${extra}>${out}</g>`;
}
