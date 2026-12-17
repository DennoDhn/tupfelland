// Tupf und die Tiere von Tupfelland.
// Konvention: Ursprung (0,0) = Mitte unten auf dem Boden, y wächst nach unten (Figur liegt bei y<0).
import { INK, eye, sleepyEye, cheek, smile, shine, groundShadow, darken, lighten } from './kit.js';

const E = (cx, cy, rx, ry, fill, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const Ci = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const shade = () => '';

/* ------------------------------------------------------------------ Tupf */

/**
 * Tupf – ein kleines, rundes Wesen mit Blattsprossen und Tupfen.
 * mood: 'happy' | 'sleep' | 'wow' | 'sad'
 * missing: der große Bauchtupfen fehlt (Bilderbuch „Der verlorene Tupfen“) – an seiner Stelle ein blasser Ring.
 * tear: eine Träne (nur bei 'sad').
 */
export function tupf({ mood = 'happy', scarf = false, missing = false, tear = false } = {}) {
  const eyes = mood === 'sleep'
    ? sleepyEye(-19, -72, 9) + sleepyEye(19, -72, 9)
    : mood === 'sad'
      ? eye(-19, -72, 9) + eye(19, -72, 9) + `<path d="M-30 -90Q-20 -94 -10 -88M30 -90Q20 -94 10 -88" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
        + (tear ? `<path d="M-27 -62q-5 10 0 13q5 -3 0 -13Z" fill="#8EC5E8"/>` : '')
      : eye(-19, -74, 9.5) + eye(19, -74, 9.5);
  const mouth = mood === 'wow'
    ? E(0, -50, 6, 7.5, INK)
    : mood === 'sleep' ? smile(0, -52, 5, 3)
      : mood === 'sad' ? `<path d="M-8 -47Q0 -55 8 -47" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
        : `<path d="M-9 -54Q0 -43 9 -54Q0 -49 -9 -54Z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  return `<g class="tupf">
    ${groundShadow(0, 0, 52)}
    <g class="tupf-body">
      <g class="tupf-sprout">
        <path d="M0 -128C-2 -138 -1 -146 3 -152" stroke="#5E9B62" stroke-width="5" stroke-linecap="round" fill="none"/>
        ${P('M2 -150C-14 -170 -44 -170 -52 -152C-36 -142 -14 -140 2 -150Z', '#7DBB76')}
        ${P('M4 -150C14 -168 38 -170 44 -156C32 -146 16 -144 4 -150Z', '#9CCF8A')}
        <path d="M-2 -151C-16 -156 -30 -157 -42 -153" stroke="#5E9B62" stroke-width="2" fill="none" opacity=".6"/>
      </g>
      <g class="tupf-arm-l">${E(-60, -46, 13, 17, '#F49A80', 'transform="rotate(25 -60 -46)"')}</g>
      <g class="tupf-arm-r">${E(60, -46, 13, 17, '#F49A80', 'transform="rotate(-25 60 -46)"')}</g>
      ${E(-24, -4, 17, 9, '#E07A66')}${E(24, -4, 17, 9, '#E07A66')}
      <path d="M0 -132C42 -132 64 -86 64 -50C64 -16 36 0 0 0C-36 0 -64 -16 -64 -50C-64 -86 -42 -132 0 -132Z" fill="url(#g-tupf)"/>
      ${missing ? Ci(38, -30, 8.5, 'none', 'stroke="#FFF4E2" stroke-width="2" stroke-dasharray="3 4" opacity=".7"') : `<g class="tupf-dot">${Ci(38, -30, 8.5, '#FFF4E2', 'opacity=".8"')}</g>`}${Ci(48, -60, 5, '#FFF4E2', 'opacity=".75"')}
      ${Ci(-44, -28, 6.5, '#FFF4E2', 'opacity=".75"')}${Ci(-34, -112, 4.5, '#FFF4E2', 'opacity=".7"')}
      ${Ci(28, -114, 6, '#FFF4E2', 'opacity=".75"')}${Ci(-50, -62, 3.5, '#FFF4E2', 'opacity=".7"')}
      ${shine(-28, -98, 13, 22, -25, 0.55)}
      <g class="tupf-eyes">${eyes}</g>
      ${cheek(-36, -55, 10, '#E8586A')}${cheek(36, -55, 10, '#E8586A')}
      ${mouth}
      ${scarf ? `<path d="M-52 -30Q0 -12 52 -30L54 -18Q0 0 -54 -18Z" fill="#EE7B6A"/><path d="M30 -20l10 26 14-6-8-24z" fill="#D9645A"/>` : ''}
    </g>
  </g>`;
}

/* --------------------------------------------------------------- Tiere */

function cow() {
  const W = '#FFFDF8', B = '#7A5244';
  return `
  ${groundShadow(0, 0, 70)}
  ${E(-34, -14, 13, 18, W)}${E(34, -14, 13, 18, W)}${E(-34, -2, 13, 6, '#6B5560')}${E(34, -2, 13, 6, '#6B5560')}
  ${E(0, -58, 64, 50, W)}
  ${P('M18 -96C40 -100 58 -84 56 -66C46 -60 30 -70 22 -78C14 -86 10 -93 18 -96Z', B)}
  ${P('M-58 -48C-44 -56 -32 -46 -36 -30C-40 -18 -56 -22 -60 -30Z', B)}
  ${shade(0, -30, 60, 26)}
  ${E(-54, -140, 22, 10, W, 'transform="rotate(-18 -54 -140)"')}${E(-54, -140, 13, 5, '#F4B9C2', 'transform="rotate(-18 -54 -140)"')}
  ${E(54, -140, 22, 10, W, 'transform="rotate(18 54 -140)"')}${E(54, -140, 13, 5, '#F4B9C2', 'transform="rotate(18 54 -140)"')}
  ${P('M-28 -158C-36 -172 -34 -182 -26 -186C-24 -176 -18 -168 -16 -160Z', '#F3DFA8')}
  ${P('M28 -158C36 -172 34 -182 26 -186C24 -176 18 -168 16 -160Z', '#F3DFA8')}
  ${E(0, -130, 46, 40, W)}
  ${P('M10 -168C30 -170 44 -150 40 -132C30 -128 20 -136 14 -146C8 -156 4 -164 10 -168Z', B)}
  ${Ci(-6, -168, 7, B)}${Ci(4, -170, 6, B)}
  ${E(0, -100, 34, 22, '#F6BDBD')}${E(-11, -100, 4.5, 6.5, '#C67D8C')}${E(11, -100, 4.5, 6.5, '#C67D8C')}
  ${shine(-24, -148, 9, 14, -20, 0.5)}
  ${eye(-19, -132, 7.5)}${eye(19, -132, 7.5)}
  ${smile(0, -88, 7, 3)}`;
}

function sheep() {
  const wool = '#FFF9F0', face = '#F1E1D2', dark = '#6B5866';
  let curls = '';
  const ring = [[-52, -40, 26], [-30, -18, 26], [0, -12, 28], [30, -18, 26], [52, -40, 26], [56, -70, 26], [40, -94, 26], [12, -104, 26], [-18, -102, 26], [-44, -90, 26], [-58, -66, 26]];
  for (const [x, y, r] of ring) curls += Ci(x, y, r, wool);
  return `
  ${groundShadow(0, 0, 70)}
  ${E(-28, -10, 9, 18, dark)}${E(28, -10, 9, 18, dark)}
  ${curls}${Ci(0, -58, 52, wool)}
  ${shade(0, -28, 58, 22)}
  ${shine(-30, -84, 16, 10, -20, 0.6)}
  ${E(-44, -118, 20, 9, dark, 'transform="rotate(-25 -44 -118)"')}${E(44, -118, 20, 9, dark, 'transform="rotate(25 44 -118)"')}
  ${E(0, -110, 31, 36, face)}
  ${Ci(-16, -142, 14, wool)}${Ci(0, -148, 15, wool)}${Ci(16, -142, 14, wool)}
  ${eye(-13, -112, 7)}${eye(13, -112, 7)}
  ${cheek(-21, -98, 7)}${cheek(21, -98, 7)}
  ${E(0, -92, 6, 4.5, '#B98A92')}${smile(0, -86, 5, 2.6)}`;
}

function rabbit() {
  const fur = '#EBD7C2', belly = '#FFF6EA', pink = '#F4B5C0';
  return `
  ${groundShadow(0, 0, 54)}
  ${E(-25, -8, 18, 10, fur)}${E(25, -8, 18, 10, fur)}
  ${E(0, -48, 44, 46, fur)}${E(0, -42, 28, 32, belly)}
  ${shade(0, -22, 42, 20)}
  <g class="ears">
  ${E(-20, -176, 14, 46, fur, 'transform="rotate(-10 -20 -176)"')}${E(-20, -172, 7, 34, pink, 'transform="rotate(-10 -20 -172)"')}
  ${E(22, -174, 14, 46, fur, 'transform="rotate(14 22 -174)"')}${E(22, -170, 7, 34, pink, 'transform="rotate(14 22 -170)"')}
  </g>
  ${Ci(0, -112, 40, fur)}
  ${shine(-18, -132, 9, 14, -20, 0.5)}
  ${eye(-15, -116, 7.5)}${eye(15, -116, 7.5)}
  ${cheek(-25, -100, 8)}${cheek(25, -100, 8)}
  ${P('M-6 -101L6 -101L0 -94Z', '#D97F92', 'stroke="#D97F92" stroke-width="3" stroke-linejoin="round"')}
  <path d="M0 -94v6M0 -88q-6 5-10 1M0 -88q6 5 10 1" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <rect x="-4.5" y="-87" width="9" height="7" rx="2" fill="#fff"/>`;
}

function hedgehog() {
  const spike = '#6E4E3E', spike2 = '#8A644F', face = '#EFCFAA';
  const row = (rx, ry, cy, n, len, col, off = 0) => {
    let o = '';
    for (let i = 0; i < n; i++) {
      const a = Math.PI + 0.12 + (i + off) / (n - 1 + off) * (Math.PI - 0.24);
      const bx = Math.cos(a) * rx, by = Math.sin(a) * ry + cy;
      const tx = Math.cos(a) * (rx + len), ty = Math.sin(a) * (ry + len) + cy;
      const nx = -Math.sin(a) * 11, ny = Math.cos(a) * 11;
      o += `<path d="M${(bx - nx).toFixed(1)} ${(by - ny).toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}L${(bx + nx).toFixed(1)} ${(by + ny).toFixed(1)}Z" fill="${col}" stroke="${col}" stroke-width="5" stroke-linejoin="round"/>`;
    }
    return o;
  };
  return `
  ${groundShadow(0, 0, 80)}
  ${row(74, 52, -50, 15, 30, spike)}
  ${E(0, -52, 80, 56, spike2)}
  ${row(62, 42, -54, 11, 16, spike, 0.5)}
  ${shine(-36, -84, 20, 9, -25, 0.18)}
  ${E(-24, -6, 14, 8, '#B8846A')}${E(24, -6, 14, 8, '#B8846A')}
  ${P('M0 -102C34 -102 48 -70 46 -46C40 -22 22 -14 0 -14C-22 -14 -40 -22 -46 -46C-48 -70 -34 -102 0 -102Z', face)}
  ${eye(-17, -66, 7)}${eye(17, -66, 7)}
  ${cheek(-28, -48, 8)}${cheek(28, -48, 8)}
  ${E(0, -46, 9, 7, INK)}${Ci(-3, -48, 2.5, '#fff', 'opacity=".7"')}
  ${smile(0, -32, 6, 2.8)}`;
}

function fox() {
  const o = '#EE8A4C', w = '#FFF4E4', dk = '#5A4350';
  return `
  ${groundShadow(0, 0, 70)}
  <g class="tail">${P('M30 -20C80 -14 104 -60 86 -104C76 -82 60 -70 40 -64Z', o)}${P('M92 -84C98 -96 96 -104 86 -104C82 -94 78 -88 72 -84Z', w)}</g>
  ${E(-20, -8, 12, 9, dk)}${E(20, -8, 12, 9, dk)}
  ${E(0, -46, 40, 44, o)}${P('M0 -84C18 -84 24 -40 0 -14C-24 -40 -18 -84 0 -84Z', w)}
  ${shade(0, -22, 40, 18)}
  ${P('M-50 -150L-34 -192L-12 -150Z', o)}${P('M-42 -158L-34 -180L-24 -158Z', dk, 'opacity=".75"')}
  ${P('M50 -150L34 -192L12 -150Z', o)}${P('M42 -158L34 -180L24 -158Z', dk, 'opacity=".75"')}
  ${P('M0 -172C38 -172 58 -146 56 -122C54 -104 30 -88 0 -88C-30 -88 -54 -104 -56 -122C-58 -146 -38 -172 0 -172Z', o)}
  ${P('M-56 -122C-46 -100 -24 -92 0 -92C24 -92 46 -100 56 -122C46 -112 30 -110 18 -114C12 -100 -12 -100 -18 -114C-30 -110 -46 -112 -56 -122Z', w)}
  ${shine(-26, -150, 10, 14, -30, 0.45)}
  ${eye(-20, -130, 7.5)}${eye(20, -130, 7.5)}
  ${E(0, -106, 7, 5.5, INK)}
  ${cheek(-34, -112, 7)}${cheek(34, -112, 7)}`;
}

function mouse() {
  const g = '#C4B8CC', pink = '#F4B5C0';
  return `
  ${groundShadow(0, 0, 46)}
  <path d="M30 -14C66 -4 76 -40 60 -52" stroke="${pink}" stroke-width="6" fill="none" stroke-linecap="round"/>
  ${E(-18, -6, 13, 7, pink)}${E(18, -6, 13, 7, pink)}
  ${E(0, -38, 36, 36, g)}${E(0, -34, 22, 24, lighten(g, 0.45))}
  ${Ci(-34, -118, 26, g)}${Ci(-34, -118, 16, pink)}
  ${Ci(34, -118, 26, g)}${Ci(34, -118, 16, pink)}
  ${E(0, -92, 34, 30, g)}
  ${shine(-16, -108, 8, 11, -20, 0.5)}
  ${eye(-13, -96, 6.5)}${eye(13, -96, 6.5)}
  ${cheek(-22, -82, 7)}${cheek(22, -82, 7)}
  ${Ci(0, -80, 5.5, '#D97F92')}
  <path d="M-8 -80H-34M-8 -76L-32 -68M8 -80H34M8 -76L32 -68" stroke="${INK}" stroke-width="1.6" opacity=".5" stroke-linecap="round"/>`;
}

function pig() {
  const p = '#F7B6C1', dk = '#E28C9F';
  return `
  ${groundShadow(0, 0, 66)}
  ${E(-30, -10, 13, 14, dk)}${E(30, -10, 13, 14, dk)}
  ${E(0, -52, 58, 48, p)}
  ${shade(0, -24, 54, 20)}
  <path d="M56 -60c14-4 14 12 4 10s-2-16 8-14" stroke="${dk}" stroke-width="4" fill="none" stroke-linecap="round"/>
  ${P('M-40 -144L-58 -170L-20 -150Z', dk, `stroke="${dk}" stroke-width="10" stroke-linejoin="round"`)}
  ${P('M40 -144L58 -170L20 -150Z', dk, `stroke="${dk}" stroke-width="10" stroke-linejoin="round"`)}
  ${Ci(0, -114, 46, p)}
  ${shine(-22, -136, 10, 15, -25, 0.5)}
  ${eye(-18, -124, 7.5)}${eye(18, -124, 7.5)}
  ${cheek(-31, -104, 9)}${cheek(31, -104, 9)}
  ${E(0, -98, 20, 15, '#F09AAE')}${E(-7, -98, 4, 6, '#C46C82')}${E(7, -98, 4, 6, '#C46C82')}
  ${smile(0, -78, 6, 2.8)}`;
}

function cat() {
  const o = '#F3B47E', st = '#D98B55', w = '#FFF3E4';
  return `
  ${groundShadow(0, 0, 60)}
  <path class="tail" d="M34 -18C78 -18 80 -70 62 -92" stroke="${o}" stroke-width="16" fill="none" stroke-linecap="round"/>
  <path d="M68 -78L62 -92" stroke="${st}" stroke-width="16" stroke-linecap="round"/>
  ${E(-20, -8, 14, 9, w)}${E(20, -8, 14, 9, w)}
  ${E(0, -46, 42, 44, o)}${E(0, -40, 22, 30, w)}
  ${shade(0, -22, 40, 18)}
  ${P('M-46 -136L-40 -184L-8 -156Z', o, `stroke="${o}" stroke-width="8" stroke-linejoin="round"`)}${P('M-38 -146L-36 -170L-20 -154Z', '#F4B5C0')}
  ${P('M46 -136L40 -184L8 -156Z', o, `stroke="${o}" stroke-width="8" stroke-linejoin="round"`)}${P('M38 -146L36 -170L20 -154Z', '#F4B5C0')}
  ${E(0, -122, 50, 42, o)}
  <path d="M-8 -162v12M0 -164v14M8 -162v12" stroke="${st}" stroke-width="4" stroke-linecap="round"/>
  ${E(0, -102, 22, 15, w)}
  ${shine(-24, -142, 9, 13, -25, 0.45)}
  ${eye(-19, -126, 8)}${eye(19, -126, 8)}
  ${cheek(-33, -108, 8)}${cheek(33, -108, 8)}
  ${P('M-5 -108H5L0 -102Z', '#D97F92', 'stroke="#D97F92" stroke-width="3" stroke-linejoin="round"')}
  <path d="M0 -102q-5 6-10 2M0 -102q5 6 10 2M-16 -104H-44M-16 -99L-42 -92M16 -104H44M16 -99L42 -92" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/>`;
}

function dog() {
  const t = '#DDAE7E', br = '#9A6A4E', w = '#FFF3E4';
  return `
  ${groundShadow(0, 0, 62)}
  <path class="tail" d="M36 -30C62 -40 66 -64 58 -80" stroke="${t}" stroke-width="13" fill="none" stroke-linecap="round"/>
  ${E(-22, -8, 15, 9, w)}${E(22, -8, 15, 9, w)}
  ${E(0, -48, 44, 46, t)}${E(0, -42, 24, 30, w)}
  ${shade(0, -22, 42, 18)}
  ${Ci(0, -122, 46, t)}
  ${P('M18 -156C34 -164 50 -150 46 -132C40 -126 30 -128 24 -136C18 -144 12 -152 18 -156Z', br)}
  ${E(-48, -112, 16, 32, br, 'transform="rotate(16 -48 -112)"')}${E(48, -112, 16, 32, br, 'transform="rotate(-16 48 -112)"')}
  ${E(0, -100, 26, 19, w)}
  ${shine(-22, -146, 9, 13, -25, 0.45)}
  ${eye(-18, -128, 7.5)}${eye(18, -128, 7.5)}
  ${E(0, -110, 9, 7, INK)}${Ci(-3, -112, 2.4, '#fff', 'opacity=".7"')}
  ${P('M-6 -96C-6 -84 6 -84 6 -96Z', '#EF8A92')}
  <path d="M0 -103v5M0 -98q-7 6-12 0M0 -98q7 6 12 0" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
}

function owl() {
  const b = '#9C7FB2', lt = '#E9DDF2', beak = '#F3A65A';
  let chev = '';
  for (const [x, y] of [[-14, -52], [8, -52], [-4, -36], [18, -38], [-24, -38]]) chev += `<path d="M${x - 6} ${y}q6 6 12 0" stroke="${b}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return `
  ${groundShadow(0, 0, 50)}
  ${E(-16, -4, 10, 6, beak)}${E(16, -4, 10, 6, beak)}
  ${P('M0 -148C40 -148 56 -110 56 -70C56 -26 32 -4 0 -4C-32 -4 -56 -26 -56 -70C-56 -110 -40 -148 0 -148Z', b)}
  ${E(0, -46, 34, 38, lt)}${chev}
  <g class="wing-l">${E(-52, -62, 14, 34, darken(b, 0.15), 'transform="rotate(12 -52 -62)"')}</g>
  <g class="wing-r">${E(52, -62, 14, 34, darken(b, 0.15), 'transform="rotate(-12 52 -62)"')}</g>
  ${P('M-44 -136L-50 -166L-22 -144Z', b)}${P('M44 -136L50 -166L22 -144Z', b)}
  ${Ci(-21, -108, 22, '#FFF6E6')}${Ci(21, -108, 22, '#FFF6E6')}
  ${eye(-21, -108, 11)}${eye(21, -108, 11)}
  ${P('M-7 -90H7L0 -78Z', beak, `stroke="${beak}" stroke-width="4" stroke-linejoin="round"`)}
  ${shine(-30, -132, 8, 12, -30, 0.35)}`;
}

function duck() {
  const y = '#F8D45E', o = '#F39A4C';
  return `
  ${groundShadow(0, 0, 50)}
  ${E(-14, -4, 13, 6, o)}${E(14, -4, 13, 6, o)}
  ${E(0, -42, 46, 38, y)}
  ${P('M24 -58C52 -58 62 -40 50 -22C40 -30 30 -36 20 -40Z', darken(y, 0.1))}
  ${shade(0, -20, 44, 16)}
  ${Ci(-4, -104, 36, y)}
  ${P('M-6 -138C-2 -150 8 -152 12 -146C6 -146 2 -142 -2 -136Z', y)}
  ${shine(-20, -122, 8, 12, -25, 0.55)}
  ${eye(-18, -110, 6.5)}${eye(12, -110, 6.5)}
  ${cheek(-26, -96, 7)}${cheek(22, -96, 7)}
  ${E(-3, -90, 20, 8, o)}${P('M-21 -90Q-3 -80 15 -90Q-3 -86 -21 -90Z', darken(o, 0.2))}`;
}

function horse() {
  const b = '#C98B5E', m = '#6E4A3E', lt = '#F3D9BE';
  return `
  ${groundShadow(0, 0, 60)}
  ${E(-22, -8, 13, 10, '#5A4350')}${E(22, -8, 13, 10, '#5A4350')}
  ${E(0, -48, 46, 46, b)}${shade(0, -22, 44, 18)}
  ${P('M-30 -176L-22 -204L-6 -178Z', b)}${P('M30 -176L22 -204L6 -178Z', b)}
  ${P('M0 -186C26 -186 38 -160 38 -130C38 -104 30 -84 0 -84C-30 -84 -38 -104 -38 -130C-38 -160 -26 -186 0 -186Z', b)}
  ${P('M-6 -194C10 -200 24 -190 22 -170C14 -176 6 -176 -2 -172C-10 -180 -14 -188 -6 -194Z', m)}
  ${E(0, -98, 30, 20, lt)}${E(-10, -98, 4, 6, '#9E6B5A')}${E(10, -98, 4, 6, '#9E6B5A')}
  ${P('M-4 -170L4 -170L0 -150Z', '#FFF6E6', 'opacity=".9"')}
  ${shine(-20, -160, 7, 12, -20, 0.4)}
  ${eye(-18, -138, 7)}${eye(18, -138, 7)}
  ${smile(0, -86, 6, 2.6)}`;
}

/** Katalog: name = Anzeigename (Eltern/Doku), voice = Sprachzeile, sfx = Klangfarbe. */
export const ANIMALS = {
  kuh: { name: 'Kuh', draw: cow, h: 190, voice: 'an_kuh', sfx: 'low' },
  schaf: { name: 'Schaf', draw: sheep, h: 160, voice: 'an_schaf', sfx: 'mid' },
  hase: { name: 'Hase', draw: rabbit, h: 220, voice: 'an_hase', sfx: 'hop' },
  igel: { name: 'Igel', draw: hedgehog, h: 120, voice: 'an_igel', sfx: 'mid' },
  fuchs: { name: 'Fuchs', draw: fox, h: 190, voice: 'an_fuchs', sfx: 'mid' },
  maus: { name: 'Maus', draw: mouse, h: 145, voice: 'an_maus', sfx: 'high' },
  schwein: { name: 'Schwein', draw: pig, h: 170, voice: 'an_schwein', sfx: 'low' },
  katze: { name: 'Katze', draw: cat, h: 190, voice: 'an_katze', sfx: 'mid' },
  hund: { name: 'Hund', draw: dog, h: 170, voice: 'an_hund', sfx: 'mid' },
  eule: { name: 'Eule', draw: owl, h: 166, voice: 'an_eule', sfx: 'low' },
  ente: { name: 'Ente', draw: duck, h: 150, voice: 'an_ente', sfx: 'high' },
  pferd: { name: 'Pferd', draw: horse, h: 205, voice: 'an_pferd', sfx: 'low' },
};

/** Frosch für den Teich (sitzend, Ursprung Mitte unten). */
export function frog(color = '#7DBB76', size = 1) {
  const dk = darken(color, 0.18), lt = lighten(color, 0.55);
  return `<g transform="scale(${size})">
    ${E(-36, -6, 22, 9, dk)}${E(36, -6, 22, 9, dk)}
    ${E(0, -38, 50, 38, color)}
    <ellipse class="throat" cx="0" cy="-30" rx="26" ry="16" fill="${lt}"/>
    ${Ci(-26, -78, 19, color)}${Ci(26, -78, 19, color)}
    ${Ci(-26, -80, 13, '#FFF6E6')}${Ci(26, -80, 13, '#FFF6E6')}
    ${eye(-26, -80, 8)}${eye(26, -80, 8)}
    ${cheek(-34, -46, 8)}${cheek(34, -46, 8)}
    ${smile(0, -50, 14, 3)}
    ${shine(-24, -58, 12, 7, -15, 0.35)}
  </g>`;
}
