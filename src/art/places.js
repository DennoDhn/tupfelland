// Wahrzeichen der sechs Orte auf der Karte. Ursprung: Mitte unten.
import { INK, blob, darken, lighten, shine, groundShadow, smoothClosed } from './kit.js';
import { tree, bush, haystack } from './scenery.js';
import { frog, ANIMALS } from './characters.js';

const Ci = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;

export function landmarkGarten(se, g) {
  const fruitTree = tree(se === 'winter' ? 'summer' : se, se === 'winter' ? { ...g, tree: '#6C9A7E', tree2: '#86B095' } : g, { kind: 'round', scale: 1, seed: 21, fruit: '#E8574A' });
  const snowCap = se === 'winter' ? `<path d="${blob(-10, -292, 90, 22, 4, 0.15, 9)}" fill="#fff"/>` : '';
  return `${fruitTree}${snowCap}
    <g transform="translate(92 0)">
      ${groundShadow(0, 0, 46, 0.12)}
      <path d="M-40 -46H40L32 0H-32Z" fill="#C98E60"/><path d="M-40 -46H40L38 -36H-38Z" fill="#B07A52"/>
      <path d="M-30 -46C-30 -84 30 -84 30 -46" stroke="#B07A52" stroke-width="7" fill="none"/>
      ${Ci(-16, -50, 13, '#E8574A')}${Ci(8, -54, 13, '#F7C948')}${Ci(22, -48, 12, '#7B6BC4')}
      ${Ci(-20, -54, 4, '#fff', 'opacity=".5"')}${Ci(4, -58, 4, '#fff', 'opacity=".5"')}
    </g>`;
}

export function landmarkWiese(se, g) {
  const front = se === 'winter' ? '#7FA690' : se === 'autumn' ? '#B8A050' : g.tree;
  return `
    <g transform="translate(78 4)">${haystack(se, 170)}</g>
    <g transform="translate(-70 0)">${bush(g, se, 7, 190)}</g>
    <g class="peek" transform="translate(-74 -6) scale(.9)">${ANIMALS.hase.draw()}</g>
    <g transform="translate(-70 0)">
      <path d="${blob(-4, -62, 104, 58, 17, 0.1, 10)}" fill="${darken(front, 0.04)}"/>
      <path d="${blob(-40, -78, 60, 40, 23, 0.12, 8)}" fill="${lighten(front, 0.1)}"/>
      ${se === 'winter' ? `<path d="${blob(-20, -112, 70, 14, 29, 0.15, 8)}" fill="#fff"/>` : ''}
    </g>`;
}

export function landmarkTeich(se, night) {
  const water = se === 'winter' ? 'url(#g-ice)' : night ? 'url(#g-water-night)' : 'url(#g-water)';
  const pad = (x, y, r) => `<path d="M${x} ${y}m${-r} 0a${r} ${r * 0.45} 0 1 0 ${r * 2} 0a${r} ${r * 0.45} 0 1 0 ${-r * 2} 0Z" fill="#6FAE6C"/><path d="M${x} ${y}l${r} ${-r * 0.2}l0 ${r * 0.25}z" fill="${se === 'winter' ? '#CFE6EE' : '#7FBFCC'}"/>`;
  return `
    ${groundShadow(0, -6, 170, 0.1)}
    <path d="${smoothClosed([[-170, -40], [-110, -92], [10, -100], [150, -80], [180, -30], [100, 4], [-60, 6], [-160, -6]])}" fill="#B9D9A6" opacity=".7"/>
    <path d="${smoothClosed([[-150, -40], [-100, -80], [10, -88], [136, -70], [160, -32], [90, -6], [-60, -4], [-140, -14]])}" fill="${water}"/>
    <path d="M-80 -60q40 -10 80 0M30 -40q30 -8 60 0" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".5"/>
    ${se !== 'winter' ? pad(-70, -40, 30) + pad(70, -54, 24) + pad(10, -22, 20) : ''}
    ${se !== 'winter' ? `<g transform="translate(-70 -44) scale(.62)">${frog('#7DBB76')}</g>` : `<g transform="translate(-20 -40)"><path d="M-40 0q20 -16 40 0q20 -16 40 0" stroke="#fff" stroke-width="6" fill="none" opacity=".8"/></g>`}
    <g transform="translate(150 -50)">
      <path d="M0 0V-110M14 0V-90M-12 0V-80" stroke="#6E8F5A" stroke-width="6" stroke-linecap="round"/>
      <rect x="-5" y="-130" width="10" height="34" rx="5" fill="#8A5A44"/><rect x="9" y="-108" width="10" height="30" rx="5" fill="#8A5A44"/>
    </g>`;
}

export function landmarkMalhaus(se) {
  const roofStripes = ['#EE7B6A', '#F7D774', '#9CC5A1', '#8EC5E8', '#B9A6D9'];
  let roof = '';
  roofStripes.forEach((c, i) => {
    const y0 = -238 + i * 22;
    roof += `<path d="M${-30 - i * 22} ${y0 + 22}L0 ${-250 + i * 0}L${30 + i * 22} ${y0 + 22}" fill="none" stroke="${c}" stroke-width="22" stroke-linejoin="round"/>`;
  });
  return `
    ${groundShadow(0, 0, 150, 0.12)}
    <rect x="-110" y="-150" width="220" height="150" rx="18" fill="#FFF1DE"/>
    <rect x="-110" y="-30" width="220" height="30" rx="10" fill="#F4DDC0"/>
    <path d="M-150 -138L0 -262L150 -138Z" fill="#EE7B6A"/>
    <path d="M-150 -138L0 -262L150 -138" stroke="#D9645A" stroke-width="16" stroke-linejoin="round" fill="none"/>
    <circle cx="-60" cy="-172" r="13" fill="#F7D774"/><circle cx="-20" cy="-206" r="11" fill="#9CC5A1"/><circle cx="30" cy="-190" r="14" fill="#8EC5E8"/>
    <circle cx="74" cy="-162" r="11" fill="#B9A6D9"/><circle cx="2" cy="-160" r="9" fill="#FFF6E6"/><circle cx="-90" cy="-150" r="7" fill="#FFF6E6"/>
    ${se === 'winter' ? `<path d="M-150 -138L0 -262L150 -138L140 -132Q0 -240 -140 -132Z" fill="#fff"/><path d="M-160 -140q80 -30 160 -126q80 96 160 126" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round"/>` : ''}
    <rect x="-24" y="-92" width="48" height="92" rx="22" fill="#8EC5E8"/><circle cx="12" cy="-46" r="5" fill="#FFF6E6"/>
    <rect x="-90" y="-112" width="48" height="46" rx="12" fill="#FFF6E6" stroke="#F6B58E" stroke-width="8"/>
    <rect x="42" y="-112" width="48" height="46" rx="12" fill="#FFF6E6" stroke="#F6B58E" stroke-width="8"/>
    <path d="M-84 -80q10 -18 18 -4q8 -18 18 0" stroke="#EE7B6A" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="66" cy="-90" r="10" fill="#F7D774"/>
    <g transform="translate(140 0)">
      <path d="M-26 0L-14 -40H14L26 0Z" fill="#B9A6D9"/><ellipse cx="0" cy="-40" rx="14" ry="5" fill="#8C78B8"/>
      <path d="M0 -40l14 -60" stroke="#C98E60" stroke-width="7" stroke-linecap="round"/><path d="M14 -100l4 -16 -10 -2z" fill="#EE7B6A" stroke="#EE7B6A" stroke-width="6" stroke-linejoin="round"/>
    </g>
    <g transform="translate(-140 0)">
      <rect x="-22" y="-40" width="44" height="40" rx="10" fill="#F7D774"/><ellipse cx="0" cy="-40" rx="22" ry="7" fill="#E8B93A"/>
      <path d="M-22 -36q6 14 0 24" stroke="#F7D774" stroke-width="8" stroke-linecap="round" fill="none"/>
    </g>`;
}

export function landmarkBuch(night) {
  return `
    ${groundShadow(0, 0, 150, 0.14)}
    <path d="M-4 -20C-60 -40 -120 -40 -170 -24L-160 -210C-110 -226 -50 -224 -4 -200Z" fill="#FFF8EC"/>
    <path d="M4 -20C60 -40 120 -40 170 -24L160 -210C110 -226 50 -224 4 -200Z" fill="#FFFDF6"/>
    <path d="M-4 -20C-60 -40 -120 -40 -170 -24L-176 -12C-120 -28 -60 -28 0 -8C60 -28 120 -28 176 -12L170 -24C120 -40 60 -40 4 -20Z" fill="#EE7B6A"/>
    <path d="M0 -200V-14" stroke="#E9D9C2" stroke-width="5"/>
    <g transform="translate(-86 -128)">
      <circle r="38" fill="${night ? '#3A3F7A' : '#BFE0F0'}"/>
      <circle cx="6" cy="-4" r="18" fill="url(#g-moon)"/><circle cx="14" cy="-10" r="14" fill="${night ? '#3A3F7A' : '#BFE0F0'}"/>
      <path d="M-18 16l4 -10 4 10-10 -6h12z" fill="#F7D774"/>
    </g>
    <g transform="translate(84 -116)">
      <path d="M0 -40l11 23 25 3 -18 17 5 25 -23 -12 -23 12 5 -25 -18 -17 25 -3z" fill="#F7D774" stroke="#F7D774" stroke-width="6" stroke-linejoin="round"/>
      <circle cx="-7" cy="-4" r="3.5" fill="${INK}"/><circle cx="7" cy="-4" r="3.5" fill="${INK}"/>
      <path d="M-6 6q6 6 12 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
    </g>
    <path d="M-150 -60h120M-150 -78h100M30 -60h120M50 -78h100" stroke="#E9D9C2" stroke-width="6" stroke-linecap="round"/>
    <rect x="-8" y="-230" width="16" height="44" rx="4" fill="#F6B58E"/><path d="M-8 -186l8 -10 8 10z" fill="#FFF8EC"/>`;
}

export function landmarkHaus(se, night) {
  const window = night ? '#FFE38A' : '#BFE0F0';
  return `
    ${groundShadow(0, 0, 130, 0.14)}
    <path d="M-110 0C-110 -120 -70 -170 0 -170C70 -170 110 -120 110 0Z" fill="#FFF1DE"/>
    <path d="M-150 -110C-150 -210 -80 -250 0 -250C80 -250 150 -210 150 -110C150 -86 120 -80 0 -80C-120 -80 -150 -86 -150 -110Z" fill="#9CC5A1"/>
    <path d="M-150 -110C-150 -86 -120 -80 0 -80C120 -80 150 -86 150 -110C130 -100 80 -96 0 -96C-80 -96 -130 -100 -150 -110Z" fill="${darken('#9CC5A1', 0.15)}"/>
    ${Ci(-80, -180, 16, '#FFF6E6', 'opacity=".9"')}${Ci(-20, -220, 12, '#FFF6E6', 'opacity=".9"')}${Ci(50, -200, 18, '#FFF6E6', 'opacity=".9"')}${Ci(100, -150, 10, '#FFF6E6', 'opacity=".9"')}${Ci(10, -160, 9, '#FFF6E6', 'opacity=".9"')}
    ${se === 'winter' ? `<path d="M-150 -116C-150 -210 -80 -250 0 -250C80 -250 150 -210 150 -116C120 -170 70 -200 0 -200C-70 -200 -120 -170 -150 -116Z" fill="#fff"/>` : ''}
    <path d="M-36 0V-50A36 36 0 0 1 36 -50V0Z" fill="#B07A52"/><circle cx="20" cy="-36" r="5" fill="#F7D774"/>
    <circle cx="-70" cy="-48" r="22" fill="${window}" stroke="#F6B58E" stroke-width="8"/>
    <circle cx="70" cy="-48" r="22" fill="${window}" stroke="#F6B58E" stroke-width="8"/>
    <g transform="translate(0 -272)"><circle r="20" fill="#F7D774"/><circle cx="8" cy="-6" r="16" fill="#9CC5A1"/></g>
    <rect x="80" y="-246" width="26" height="54" rx="8" fill="#C98E60"/>
    <g class="smoke" fill="#fff" opacity=".7">
      <circle class="float" cx="94" cy="-266" r="12"/><circle class="float" style="animation-delay:-2s" cx="108" cy="-290" r="15"/>
    </g>`;
}
