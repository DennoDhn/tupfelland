// Wahrzeichen der neuen Orte (Ursprung: Mitte unten, Höhe etwa 260–320 Einheiten).
// Gleiche Bildsprache wie places.js: flache Flächen, weiche Schattenformen, Glanzlichter,
// Konturfarbe INK nur für Gesichter und feine Details.
import { INK, blob, darken, lighten, shine, groundShadow, smoothClosed } from './kit.js';
import { tree } from './scenery.js';
import { tupf, ANIMALS } from './characters.js';
import { glyphText } from './glyphs.js';

const Ci = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;

/* ---------------------------------------------------------------- Puzzle-Teil */

/**
 * Pfad eines Puzzleteils. edges = [oben, rechts, unten, links], je 1 = Nase nach außen,
 * -1 = Nase nach innen, 0 = gerade Kante. Wird auch vom Puzzlespiel benutzt.
 */
export function jigsawPath(x, y, w, h, edges, knob = 0.22) {
  const [t, r, b, l] = edges;
  const seg = (x0, y0, x1, y1, dir) => {
    if (!dir) return `L${x1.toFixed(1)} ${y1.toFixed(1)}`;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;      // entlang der Kante
    const nx = uy * dir, ny = -ux * dir;     // nach außen (bei Umlauf im Uhrzeigersinn)
    const k = Math.min(w, h) * knob;
    const P = (a, n) => `${(x0 + ux * a + nx * n).toFixed(1)} ${(y0 + uy * a + ny * n).toFixed(1)}`;
    const m = len / 2;
    return `L${P(m - k * 0.75, 0)}` +
      `C${P(m - k * 0.55, k * 0.05)} ${P(m - k * 1.15, k * 0.9)} ${P(m, k * 1.05)}` +
      `C${P(m + k * 1.15, k * 0.9)} ${P(m + k * 0.55, k * 0.05)} ${P(m + k * 0.75, 0)}` +
      `L${P(len, 0)}`;
  };
  return `M${x} ${y}` + seg(x, y, x + w, y, t) + seg(x + w, y, x + w, y + h, r) +
    seg(x + w, y + h, x, y + h, b) + seg(x, y + h, x, y, l) + 'Z';
}

/* --------------------------------------------------------------- Musikpavillon */

export function landmarkMusik(se, night) {
  const roofA = '#EE7B6A', roofB = '#FFF1DE';
  let scallops = '';
  for (let i = 0; i < 9; i++) {
    const x = -132 + i * 33;
    scallops += `<path d="M${x} -196a16.5 18 0 0 0 33 0Z" fill="${i % 2 ? roofB : roofA}"/>`;
  }
  let stripes = '';
  for (let i = 0; i < 6; i++) {
    const x0 = -132 + i * 44;
    stripes += `<path d="M0 -300L${x0} -196L${x0 + 44} -196Z" fill="${i % 2 ? roofB : roofA}"/>`;
  }
  const col = x => `<rect x="${x - 7}" y="-196" width="14" height="150" rx="7" fill="#FFF6E6"/><rect x="${x - 7}" y="-196" width="5" height="150" rx="2.5" fill="#E9D8C2"/>`;
  const lit = night ? `<ellipse cx="0" cy="-110" rx="110" ry="70" fill="#FFE7A6" opacity=".35"/>` : '';
  return `
    ${groundShadow(0, 0, 160, 0.13)}
    <ellipse cx="0" cy="-22" rx="150" ry="26" fill="#B07A52"/>
    <rect x="-150" y="-46" width="300" height="24" fill="#C98E60"/>
    <ellipse cx="0" cy="-46" rx="150" ry="26" fill="#DDA675"/>
    ${[-60, -20, 20, 60].map(x => `<rect x="${x - 4}" y="-40" width="8" height="18" rx="3" fill="#B07A52" opacity=".5"/>`).join('')}
    ${lit}
    <g transform="translate(-50 -66)">
      <ellipse cx="0" cy="0" rx="30" ry="10" fill="#E8574A"/><rect x="-30" y="-34" width="60" height="34" fill="#F08A6E"/>
      <ellipse cx="0" cy="-34" rx="30" ry="10" fill="#FFF6E6"/><path d="M-30 -30L-12 -4M-12 -30L6 -4M6 -30L24 -4" stroke="#F7D04A" stroke-width="4"/>
    </g>
    <g transform="translate(46 -60)">
      ${['#E8574A', '#F39A4C', '#F7D04A', '#7DBB5E', '#5AA6E0'].map((c, i) => `<rect x="${-40 + i * 17}" y="${-30 + i * 2}" width="13" height="${32 - i * 4}" rx="4" fill="${c}"/>`).join('')}
      <rect x="-44" y="-4" width="90" height="6" rx="3" fill="#8A5A44"/>
    </g>
    ${col(-118)}${col(-60)}${col(60)}${col(118)}
    ${stripes}
    <path d="M-140 -196H140" stroke="${darken(roofA, 0.15)}" stroke-width="6" stroke-linecap="round"/>
    ${scallops}
    ${shine(-50, -250, 16, 30, 35, 0.3)}
    <circle cx="0" cy="-306" r="10" fill="#F7D04A"/>
    <g class="note-vane" transform="translate(0 -316)">
      <path d="M0 0V-46" stroke="#E0A93A" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="-9" cy="-2" rx="12" ry="9" fill="#F7D04A" transform="rotate(-20 -9 -2)"/>
      <path d="M0 -46Q18 -40 16 -24" stroke="#E0A93A" stroke-width="5" stroke-linecap="round" fill="none"/>
    </g>
    <g class="music-notes" opacity=".95">
      <g class="float" style="animation-delay:-1s"><g transform="translate(-170 -230)">${noteGlyph('#B9A6D9')}</g></g>
      <g class="float" style="animation-delay:-2.6s"><g transform="translate(168 -250) scale(.8)">${noteGlyph('#8EC5E8')}</g></g>
    </g>`;
}

export function noteGlyph(c) {
  return `<ellipse cx="0" cy="0" rx="13" ry="10" fill="${c}" transform="rotate(-20)"/><path d="M11 -4V-42Q26 -36 24 -20" stroke="${c}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
}

/* ---------------------------------------------------------------- Puzzlehaus */

export function landmarkPuzzle(se, night) {
  const cols = ['#8EC5E8', '#F7D04A', '#9CC5A1', '#F4A0BE'];
  const s = 92;
  const x0 = -s, y0 = -2 * s;
  const pieces = [
    [0, 0, [0, 1, -1, 0]], [1, 0, [0, 0, 1, -1]],
    [0, 1, [1, -1, 0, 0]], [1, 1, [-1, 0, 0, 1]],
  ].map(([c, r, e], i) => {
    const d = jigsawPath(x0 + c * s, y0 + r * s, s, s, e, 0.2);
    return `<path d="${d}" fill="${cols[i]}" stroke="${darken(cols[i], 0.12)}" stroke-width="4" stroke-linejoin="round"/>`;
  }).join('');
  const win = night ? '#FFE39A' : '#DFF1FA';
  return `
    ${groundShadow(0, 0, 130, 0.13)}
    ${pieces}
    <path d="M${x0 - 24} ${y0 + 6}L0 ${y0 - 96}L${-x0 + 24} ${y0 + 6}Z" fill="#EE7B6A" stroke="${darken('#EE7B6A', 0.12)}" stroke-width="5" stroke-linejoin="round"/>
    <path d="${jigsawPath(-34, y0 - 66, 68, 50, [1, 0, 0, 0], 0.3)}" fill="#FFF1DE" opacity=".9"/>
    <circle cx="0" cy="${y0 - 40}" r="11" fill="${night ? '#FFE39A' : '#B9E0F2'}"/>
    <rect x="-24" y="-74" width="48" height="74" rx="22" fill="#8A5A44"/>
    <circle cx="14" cy="-36" r="4" fill="#F7D04A"/>
    <rect x="-80" y="-168" width="46" height="44" rx="10" fill="${win}" stroke="#FFF6E6" stroke-width="6"/>
    <rect x="34" y="-168" width="46" height="44" rx="10" fill="${win}" stroke="#FFF6E6" stroke-width="6"/>
    ${shine(-60, -160, 8, 12, -20, 0.5)}
    <g class="bob" style="animation-delay:-1.2s"><g transform="translate(118 -58) rotate(14)">
      <path d="${jigsawPath(-22, -22, 44, 44, [1, -1, 1, 0], 0.24)}" fill="#B9A6D9" stroke="${darken('#B9A6D9', 0.12)}" stroke-width="4"/>
    </g></g>`;
}

/* ---------------------------------------------------------------- Memory-Zelt */

export function landmarkMemory(se, night) {
  const back = '#7B8FD6', back2 = '#9FB0E8';
  const dots = (cx, cy, rot) => {
    let o = '';
    for (let i = -2; i <= 2; i++) for (let j = 0; j < 5; j++) o += Ci(cx + i * 22 + (j % 2) * 11, cy - j * 34, 5.5, '#FFF6E6', 'opacity=".65"');
    return `<g transform="rotate(${rot} ${cx} ${cy})">${o}</g>`;
  };
  return `
    ${groundShadow(0, 0, 150, 0.13)}
    <path d="M-150 0L-8 -250L-2 -246L-120 0Z" fill="${darken(back, 0.1)}"/>
    <path d="M-150 0L-12 -252L6 -240L-118 4Z" fill="${back}"/>
    ${dots(-70, -30, 29)}
    <path d="M150 0L8 -250L2 -246L120 0Z" fill="${darken(back2, 0.08)}"/>
    <path d="M150 0L12 -252L-6 -240L118 4Z" fill="${back2}"/>
    <path d="M-62 0L0 -150L62 0Z" fill="${night ? '#5D4C7A' : '#7A6A9C'}"/>
    <path d="M-44 0L0 -112L44 0Z" fill="${night ? '#FFE39A' : '#FFF1DE'}" opacity="${night ? 0.7 : 0.95}"/>
    <g transform="translate(0 -6) scale(.42)">${tupfPeek()}</g>
    <path d="M0 -252V-316" stroke="#8A5A44" stroke-width="6" stroke-linecap="round"/>
    <path class="flag" d="M3 -314Q32 -306 48 -296Q30 -290 3 -286Z" fill="#F7D04A"/>
    <g transform="translate(-112 -6) rotate(-8)">${card('#FFF6E6', apple())}</g>
    <g transform="translate(116 -4) rotate(9)">${card('#FFF6E6', apple())}</g>`;
}

function tupfPeek() {
  return tupf({ mood: 'happy' });
}

function card(bg, inner) {
  return `<rect x="-34" y="-86" width="68" height="86" rx="12" fill="${bg}" stroke="#E2D2BE" stroke-width="4"/>
    <g transform="translate(0 -43)">${inner}</g>`;
}

function apple() {
  return `<circle cx="0" cy="4" r="20" fill="#E8574A"/><path d="M0 -14Q2 -24 8 -28" stroke="#8A5A44" stroke-width="4" stroke-linecap="round" fill="none"/>
    <path d="M4 -18Q16 -26 22 -16Q12 -12 4 -18Z" fill="#7DBB5E"/>${shine(-8, -2, 5, 8, -20, 0.5)}`;
}

/* ------------------------------------------------------------- Buchstabenbaum */

export function landmarkAbc(se, g, night) {
  const leaves = se === 'winter' ? '#7FA690' : se === 'autumn' ? '#E3A24F' : '#7DBB76';
  const fruits = [['A', -78, -232, '#E8574A'], ['B', 20, -282, '#5AA6E0'], ['C', 88, -214, '#F7D04A'], ['M', -18, -196, '#9B7FD1'], ['O', 52, -150, '#F39A4C'], ['T', -92, -152, '#7DBB5E']];
  return `
    ${groundShadow(0, 0, 120, 0.14)}
    <path d="M-20 0C-14 -50 -16 -100 -8 -140L8 -140C16 -100 14 -50 22 0Z" fill="#9A6B4F"/>
    <path d="M-4 -110C-30 -130 -46 -150 -60 -170M6 -120C30 -140 44 -160 58 -176" stroke="#9A6B4F" stroke-width="12" stroke-linecap="round" fill="none"/>
    <path d="${blob(0, -214, 150, 118, 31, 0.1, 12)}" fill="${darken(leaves, 0.08)}"/>
    <path d="${blob(-20, -234, 120, 92, 37, 0.12, 10)}" fill="${leaves}"/>
    <path d="${blob(-50, -268, 60, 40, 41, 0.15, 8)}" fill="${lighten(leaves, 0.18)}" opacity=".8"/>
    ${se === 'winter' ? `<path d="${blob(-10, -320, 110, 22, 5, 0.18, 9)}" fill="#fff"/>` : ''}
    ${fruits.map(([ch, x, y, c], i) => `
      <g transform="translate(${x} ${y})"><g class="sway" style="animation-delay:${-i * 0.7}s">
        <path d="M0 -26V-40" stroke="#6E8F5A" stroke-width="4" stroke-linecap="round"/>
        <circle r="27" fill="${c}"/><circle r="27" fill="none" stroke="${darken(c, 0.15)}" stroke-width="4"/>
        <g transform="translate(0 15)">${glyphText(ch, { size: 30, color: '#FFF6E6', weight: 14 })}</g>
        ${shine(-11, -12, 5, 8, -25, 0.45)}
      </g></g>`).join('')}
    <g transform="translate(98 0) scale(.62)">${tupfLetterSign()}</g>`;
}

function tupfLetterSign() {
  return `<rect x="-8" y="-120" width="16" height="120" rx="6" fill="#B07A52"/>
    <rect x="-64" y="-170" width="128" height="70" rx="16" fill="#FFF1DE" stroke="#C98E60" stroke-width="6"/>
    <g transform="translate(0 -116)">${glyphText('Aa', { size: 36, color: '#EE7B6A', weight: 14, gap: 10 })}</g>`;
}

/* ---------------------------------------------------------------- Zahlenzug */

export function landmarkZahlen(se, night) {
  const wagon = (x, n, c, who) => `
    <g transform="translate(${x} 0)">
      <rect x="-56" y="-96" width="112" height="70" rx="14" fill="${c}"/>
      <rect x="-56" y="-46" width="112" height="20" rx="8" fill="${darken(c, 0.12)}"/>
      <g transform="translate(0 -40) scale(.78)">${who}</g>
      <circle cx="0" cy="-64" r="0" />
      <rect x="-30" y="-94" width="60" height="40" rx="10" fill="#FFF6E6" opacity="0"/>
      ${wheel(-32)}${wheel(32)}
      <g transform="translate(0 -104)"><circle r="21" fill="#FFF6E6" stroke="${darken(c, 0.1)}" stroke-width="4"/>
        <g transform="translate(0 11)">${glyphText(String(n), { size: 22, color: INK, weight: 14 })}</g></g>
    </g>`;
  const loco = `
    <g transform="translate(-170 0)">
      <rect x="-70" y="-120" width="80" height="94" rx="16" fill="#EE7B6A"/>
      <rect x="-60" y="-110" width="58" height="44" rx="10" fill="${night ? '#FFE39A' : '#DFF1FA'}"/>
      <rect x="-4" y="-84" width="96" height="58" rx="22" fill="#F08A6E"/>
      <rect x="54" y="-124" width="24" height="44" rx="8" fill="#8A5A44"/>
      <rect x="48" y="-132" width="36" height="14" rx="6" fill="#6E4A3E"/>
      <circle cx="90" cy="-56" r="9" fill="#F7D04A"/>
      <path d="M-74 -124H14" stroke="#C9584A" stroke-width="12" stroke-linecap="round"/>
      ${wheel(-40, 26)}${wheel(18)}${wheel(62)}
      <g class="steam">
        <circle class="puff p1" cx="66" cy="-150" r="16" fill="#fff" opacity=".85"/>
        <circle class="puff p2" cx="84" cy="-178" r="12" fill="#fff" opacity=".7"/>
        <circle class="puff p3" cx="100" cy="-200" r="9" fill="#fff" opacity=".55"/>
      </g>
    </g>`;
  return `
    ${groundShadow(0, 0, 230, 0.13)}
    <path d="M-280 -6H260" stroke="#9A7A62" stroke-width="8" stroke-linecap="round"/>
    ${[-260, -220, -180, -140, -100, -60, -20, 20, 60, 100, 140, 180, 220].map(x => `<rect x="${x}" y="-10" width="16" height="12" rx="3" fill="#B08A6E"/>`).join('')}
    <g class="train">
      ${loco}
      <path d="M-82 -48H-56M58 -48H86" stroke="#6E4A3E" stroke-width="7" stroke-linecap="round"/>
      ${wagon(-2, 1, '#F7D04A', `<g transform="translate(0 14) scale(.55)">${ANIMALS.ente.draw()}</g>`)}
      ${wagon(142, 2, '#8EC5E8', `<g transform="translate(-22 14) scale(.42)">${ANIMALS.maus.draw()}</g><g transform="translate(24 14) scale(.42)">${ANIMALS.maus.draw()}</g>`)}
    </g>`;
}

function wheel(x, r = 18) {
  return `<g transform="translate(${x} -22)"><circle r="${r}" fill="#5A4350"/><circle r="${r * 0.42}" fill="#B9A6D9"/></g>`;
}

/* ------------------------------------------------------- Kleine Dorfdetails */

export function lampPost(night) {
  return `<rect x="-5" y="-150" width="10" height="150" rx="5" fill="#6E5A6E"/>
    <path d="M-22 -150H22L14 -184H-14Z" fill="#6E5A6E"/>
    <rect x="-13" y="-180" width="26" height="28" rx="6" fill="${night ? '#FFE39A' : '#FFF6E6'}"/>
    ${night ? `<circle cx="0" cy="-166" r="70" fill="url(#g-glow)" opacity=".9"/>` : ''}`;
}

export function kite(c1 = '#EE7B6A', c2 = '#F7D04A') {
  return `<path d="M0 -60L34 0L0 70L-34 0Z" fill="${c1}"/><path d="M0 -60L34 0L0 0Z" fill="${c2}"/><path d="M0 0L-34 0L0 70Z" fill="${darken(c1, 0.1)}"/>
    <path d="M0 70C10 100 -12 120 4 150C16 172 -6 190 8 214" stroke="${INK}" stroke-width="3" fill="none" opacity=".45"/>
    ${[110, 150, 190].map((y, i) => `<path d="M${(i % 2 ? -6 : 6)} ${y}l-10 -6l0 12z" fill="${i % 2 ? c2 : c1}"/>`).join('')}`;
}

export function bunting(w, colors = ['#EE7B6A', '#F7D04A', '#9CC5A1', '#8EC5E8', '#B9A6D9']) {
  let o = `<path d="M0 0Q${w / 2} 40 ${w} 0" stroke="#8A5A44" stroke-width="3" fill="none"/>`;
  const n = Math.floor(w / 36);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = w * t, y = 80 * t * (1 - t);
    o += `<path d="M${x - 11} ${y}L${x + 11} ${y}L${x} ${y + 24}Z" fill="${colors[i % colors.length]}"/>`;
  }
  return o;
}

export function signpost(colors) {
  return `<rect x="-6" y="-120" width="12" height="120" rx="5" fill="#B07A52"/>
    ${colors.map((c, i) => `<path d="M${i % 2 ? -50 : -6} ${-110 + i * 30}h56l${i % 2 ? -12 : 12} 11l${i % 2 ? 12 : -12} 11h-56z" fill="${c}"/>`).join('')}`;
}
