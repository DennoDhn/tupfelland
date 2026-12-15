// Stempelmotive und Werkzeugbilder der Kreativwerkstatt – eigene Tupfelland-Motive.
// Stempel sind eigenständige SVGs (viewBox -50 -50 100 100), damit sie als Bild auf das
// Malblatt gedruckt werden können (keine gemeinsamen Verläufe/Muster).
const INK = '#4A3B5C';
const face = (y = 4, s = 1) => `<circle cx="${-9 * s}" cy="${y}" r="${3.6 * s}" fill="${INK}"/><circle cx="${9 * s}" cy="${y}" r="${3.6 * s}" fill="${INK}"/>
  <path d="M${-5 * s} ${y + 8 * s}Q0 ${y + 13 * s} ${5 * s} ${y + 8 * s}" stroke="${INK}" stroke-width="${2.6 * s}" fill="none" stroke-linecap="round"/>`;

export const STAMPS = [
  { id: 'stern', svg: `<path d="M0 -44l12 25 27 4 -20 19 5 27 -24 -13 -24 13 5 -27 -20 -19 27 -4z" fill="#FFD84A" stroke="#F2B53D" stroke-width="5" stroke-linejoin="round"/>${face(4, 0.8)}` },
  { id: 'herz', svg: `<path d="M0 38C-30 18 -44 0 -44 -16C-44 -32 -32 -42 -19 -42C-9 -42 -3 -36 0 -28C3 -36 9 -42 19 -42C32 -42 44 -32 44 -16C44 0 30 18 0 38Z" fill="#F07A8E"/><ellipse cx="-22" cy="-20" rx="7" ry="11" fill="#fff" opacity=".45" transform="rotate(-25 -22 -20)"/>` },
  { id: 'blume', svg: `${[0, 1, 2, 3, 4].map(i => `<circle cx="${(Math.cos(i * 1.2566 - 1.57) * 26).toFixed(1)}" cy="${(Math.sin(i * 1.2566 - 1.57) * 26).toFixed(1)}" r="19" fill="#F4A0BE"/>`).join('')}<circle r="17" fill="#FFD84A"/>${face(-2, 0.6)}` },
  { id: 'tupf', svg: `<path d="M0 -40C30 -40 44 -12 44 10C44 32 26 44 0 44C-26 44 -44 32 -44 10C-44 -12 -30 -40 0 -40Z" fill="#F49A80"/>
    <path d="M0 -40C-2 -46 0 -50 2 -52" stroke="#5E9B62" stroke-width="3" fill="none"/><path d="M2 -50C-8 -62 -26 -62 -30 -52C-20 -46 -8 -45 2 -50Z" fill="#7DBB76"/><path d="M3 -50C9 -61 23 -62 27 -54C20 -48 10 -47 3 -50Z" fill="#9CCF8A"/>
    <circle cx="26" cy="24" r="5" fill="#FFF4E2" opacity=".8"/><circle cx="-30" cy="22" r="4" fill="#FFF4E2" opacity=".8"/><circle cx="20" cy="-26" r="4" fill="#FFF4E2" opacity=".8"/>
    ${face(4, 1)}<circle cx="-24" cy="16" r="6" fill="#E8586A" opacity=".6"/><circle cx="24" cy="16" r="6" fill="#E8586A" opacity=".6"/>` },
  { id: 'sonne', svg: `${Array.from({ length: 10 }, (_, i) => `<path d="M0 -46L6 -34H-6Z" fill="#F7B53D" transform="rotate(${i * 36})"/>`).join('')}<circle r="30" fill="#FFD84A"/>${face(0, 0.9)}` },
  { id: 'fisch', svg: `<path d="M-40 0C-24 -26 18 -28 34 0C18 28 -24 26 -40 0Z" fill="#5AA6E0"/><path d="M28 0L48 -18V18Z" fill="#8EC5E8"/><circle cx="-20" cy="-4" r="5" fill="${INK}"/><path d="M-8 -14Q0 0 -8 14" stroke="#8EC5E8" stroke-width="4" fill="none"/>` },
  { id: 'schmetterling', svg: `<ellipse cx="-20" cy="-14" rx="20" ry="22" fill="#9B7FD1"/><ellipse cx="20" cy="-14" rx="20" ry="22" fill="#9B7FD1"/><ellipse cx="-16" cy="18" rx="15" ry="16" fill="#F4A0BE"/><ellipse cx="16" cy="18" rx="15" ry="16" fill="#F4A0BE"/>
    <circle cx="-20" cy="-14" r="7" fill="#FFF6E6"/><circle cx="20" cy="-14" r="7" fill="#FFF6E6"/><rect x="-5" y="-30" width="10" height="58" rx="5" fill="${INK}"/><path d="M-2 -30Q-10 -44 -16 -44M2 -30Q10 -44 16 -44" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>` },
  { id: 'kaefer', svg: `<circle cx="0" cy="-30" r="14" fill="${INK}"/><ellipse cx="0" cy="6" rx="36" ry="38" fill="#E8574A"/><path d="M0 -32V44" stroke="${INK}" stroke-width="4"/>
    <circle cx="-17" cy="-6" r="7" fill="${INK}"/><circle cx="17" cy="-6" r="7" fill="${INK}"/><circle cx="-18" cy="22" r="6" fill="${INK}"/><circle cx="18" cy="22" r="6" fill="${INK}"/><circle cx="-5" cy="-32" r="3" fill="#fff"/><circle cx="5" cy="-32" r="3" fill="#fff"/>` },
  { id: 'apfel', svg: `<path d="M0 -26C-10 -36 -42 -36 -42 0C-42 30 -20 44 0 36C20 44 42 30 42 0C42 -36 10 -36 0 -26Z" fill="#E8574A"/><path d="M0 -26C0 -34 2 -40 6 -46" stroke="#8A5A44" stroke-width="5" stroke-linecap="round"/><path d="M6 -40C14 -50 28 -48 30 -40C22 -34 12 -34 6 -40Z" fill="#7DBB5E"/><ellipse cx="-22" cy="-8" rx="6" ry="12" fill="#fff" opacity=".4"/>` },
  { id: 'blatt', svg: `<path d="M-38 38C-42 -10 -10 -40 40 -40C42 10 10 42 -38 38Z" fill="#7DBB5E"/><path d="M-38 38C-10 10 10 -10 34 -34" stroke="#5E9B62" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-10 10L-16 -12M6 -6L0 -26M-10 10L12 14M6 -6L26 -4" stroke="#5E9B62" stroke-width="3" stroke-linecap="round"/>` },
  { id: 'wolke', svg: `<path d="M-38 22C-50 22 -50 2 -36 -2C-38 -20 -16 -28 -6 -16C0 -32 30 -30 30 -10C46 -12 50 22 32 22Z" fill="#FFFFFF" stroke="#C8DDEE" stroke-width="4" stroke-linejoin="round"/>${face(4, 0.6)}` },
  { id: 'mond', svg: `<path d="M10 -42C-16 -38 -36 -16 -36 8C-36 32 -12 46 14 42C-8 34 -18 14 -16 -4C-14 -24 -4 -36 10 -42Z" fill="#FFE27A" stroke="#F2C53D" stroke-width="4" stroke-linejoin="round"/><circle cx="-18" cy="4" r="3.5" fill="${INK}"/><path d="M-16 16Q-11 20 -6 16" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>` },
  { id: 'ente', svg: `<path d="M-40 8C-40 34 30 40 40 14C46 -2 30 -6 20 0C26 -24 8 -42 -8 -36C-24 -30 -22 -10 -14 0C-30 -4 -40 -2 -40 8Z" fill="#FFD84A"/><path d="M-22 -26L-38 -20L-22 -16Z" fill="#F39A4C"/><circle cx="-10" cy="-24" r="4" fill="${INK}"/><path d="M0 10Q14 22 26 8" stroke="#F2B53D" stroke-width="4" fill="none" stroke-linecap="round"/>` },
  { id: 'pilz', svg: `<path d="M-14 0H14L18 40H-18Z" fill="#FFF6E6" stroke="#E2D6C8" stroke-width="3"/><path d="M-44 4C-44 -30 -20 -44 0 -44C20 -44 44 -30 44 4Z" fill="#E8574A"/><circle cx="-20" cy="-18" r="7" fill="#fff"/><circle cx="12" cy="-28" r="6" fill="#fff"/><circle cx="24" cy="-8" r="5" fill="#fff"/>${face(18, 0.55)}` },
];

const cache = new Map();
/** Stempel als Bild (für Canvas). Liefert Promise<HTMLImageElement>. */
export function stampImage(id, px = 256) {
  const key = id + px;
  if (cache.has(key)) return cache.get(key);
  const st = STAMPS.find(s => s.id === id) || STAMPS[0];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="-52 -56 104 108">${st.svg}</svg>`;
  const p = new Promise(ok => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => ok(null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
  cache.set(key, p);
  return p;
}

/* ------------------------------------------------------------ Werkzeuge (Symbole) */

const shineL = (x, y, rx, ry, rot = -25) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".45" transform="rotate(${rot} ${x} ${y})"/>`;

/** Werkzeugsymbol, Ursprung Mitte, ca. 100×100. c = aktuelle Farbe. */
export function toolIcon(id, c) {
  switch (id) {
    case 'finger': return `<g transform="rotate(-12)">
      <ellipse cx="0" cy="30" rx="34" ry="14" fill="${c}" opacity=".9"/>
      <path d="M-14 26V-30C-14 -42 6 -42 6 -30V-6C8 -14 22 -12 22 -2V-4C24 -12 36 -10 36 0V14C36 34 22 44 6 44C-12 44 -24 36 -30 22L-40 4C-44 -4 -34 -12 -26 -4Z" fill="#F9C9A8" stroke="#E0A486" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-14 -30C-14 -38 6 -38 6 -30V-22C6 -16 -14 -16 -14 -22Z" fill="${c}"/></g>`;
    case 'wachs': return `<g transform="rotate(35)">
      <rect x="-15" y="-34" width="30" height="70" rx="6" fill="${c}"/>
      <rect x="-15" y="-14" width="30" height="34" fill="#FFF6E6" opacity=".9"/>
      <path d="M-10 -8H10M-10 0H10M-10 8H10" stroke="${c}" stroke-width="3" opacity=".7"/>
      <path d="M-15 -34L-8 -50H8L15 -34Z" fill="${c}"/>${shineL(-8, 20, 3, 10, 0)}</g>`;
    case 'stift': return `<g transform="rotate(35)">
      <rect x="-9" y="-30" width="18" height="74" rx="3" fill="#F7D774"/>
      <rect x="-3" y="-30" width="6" height="74" fill="#F2C53D"/>
      <path d="M-9 -30L0 -54L9 -30Z" fill="#F3DDBE"/><path d="M-3.5 -43L0 -54L3.5 -43Z" fill="${c}"/>
      <rect x="-9" y="38" width="18" height="10" rx="3" fill="#F4A0BE"/></g>`;
    case 'aquarell': return `<g transform="rotate(30)">
      <rect x="-6" y="-6" width="12" height="56" rx="6" fill="#C98E60"/>
      <rect x="-8" y="-16" width="16" height="14" rx="3" fill="#B5BAC6"/>
      <path d="M-8 -16C-12 -30 -6 -44 0 -52C6 -44 12 -30 8 -16Z" fill="${c}"/>
      <path d="M-8 -16C-12 -30 -6 -44 0 -52C6 -44 12 -30 8 -16Z" fill="#fff" opacity=".25"/></g>
      <circle cx="-30" cy="34" r="10" fill="${c}" opacity=".45"/><circle cx="-14" cy="42" r="6" fill="${c}" opacity=".35"/>`;
    case 'regenbogen': return `<g transform="rotate(30)">
      <rect x="-6" y="-4" width="12" height="54" rx="6" fill="#C98E60"/>
      <rect x="-9" y="-14" width="18" height="12" rx="3" fill="#B5BAC6"/>
      <path d="M-9 -14C-12 -30 -6 -44 0 -52C6 -44 12 -30 9 -14Z" fill="#E8574A"/>
      <path d="M-5 -14C-7 -28 -3 -40 0 -46C3 -40 7 -28 5 -14Z" fill="#F2C53D"/>
      <path d="M-2 -14C-3 -24 -1 -32 0 -36C1 -32 3 -24 2 -14Z" fill="#5AA6E0"/></g>
      <path d="M-44 30A24 24 0 0 1 -4 30" stroke="#E8574A" stroke-width="5" fill="none"/><path d="M-38 30A18 18 0 0 1 -10 30" stroke="#F2C53D" stroke-width="5" fill="none"/><path d="M-32 30A12 12 0 0 1 -16 30" stroke="#5AA6E0" stroke-width="5" fill="none"/>`;
    case 'glitzer': return `<g transform="rotate(25)">
      <rect x="-5" y="-10" width="10" height="60" rx="5" fill="#9B7FD1"/>
      <path d="M0 -50l8 16 17 2 -12 12 3 17 -16 -8 -16 8 3 -17 -12 -12 17 -2z" fill="#FFE27A" stroke="#F2B53D" stroke-width="3" stroke-linejoin="round" transform="translate(0 8)"/></g>
      <path d="M-34 -30l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="${c}"/><path d="M36 22l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#FFE27A"/>`;
    case 'stempel': return `
      <rect x="-30" y="18" width="60" height="18" rx="6" fill="${c}"/>
      <rect x="-26" y="6" width="52" height="16" rx="4" fill="#C98E60"/>
      <rect x="-8" y="-22" width="16" height="30" fill="#B07A52"/>
      <circle cx="0" cy="-32" r="17" fill="#E39150"/>${shineL(-6, -38, 4, 6)}
      <path d="M0 26l3 6 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" fill="#fff" opacity=".8" transform="translate(0 -4) scale(.8)"/>`;
    case 'eimer': return `
      <path d="M-30 -14H30L24 40H-24Z" fill="#8EC5E8"/>
      <path d="M-30 -14H30L28 2H-28Z" fill="#B5D8EF"/>
      <ellipse cx="0" cy="-14" rx="30" ry="9" fill="${c}"/>
      <path d="M-30 -14C-30 -46 30 -46 30 -14" stroke="#6E7891" stroke-width="5" fill="none"/>
      <path d="M26 -8C38 -4 40 10 34 22C32 26 26 26 26 20C26 12 30 6 24 0Z" fill="${c}"/>`;
    case 'radierer': return `<g transform="rotate(-25)">
      <rect x="-34" y="-18" width="68" height="36" rx="10" fill="#F4A0BE"/>
      <rect x="6" y="-18" width="28" height="36" rx="10" fill="#8EC5E8"/>
      <rect x="6" y="-18" width="10" height="36" fill="#8EC5E8"/>${shineL(-18, -8, 10, 4, 0)}</g>`;
    default: return '';
  }
}

/** Kleine Steuer-Symbole. */
export function ctrlIcon(id) {
  switch (id) {
    case 'undo': return `<path d="M-6 -24L-30 -4L-6 16V2C14 2 24 10 28 26C30 2 18 -12 -6 -12Z" fill="#7A6A8E"/>`;
    case 'redo': return `<path d="M6 -24L30 -4L6 16V2C-14 2 -24 10 -28 26C-30 2 -18 -12 6 -12Z" fill="#7A6A8E"/>`;
    case 'blatt': return `<rect x="-20" y="-28" width="44" height="56" rx="6" fill="#E9DCCB"/><rect x="-26" y="-22" width="44" height="56" rx="6" fill="#FFFDF8" stroke="#E2D6C8" stroke-width="3"/>
      <path d="M-14 16C-8 2 0 22 8 6" stroke="#EE7B6A" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="6" cy="-8" r="6" fill="#F7D04A"/>`;
    case 'galerie': return `<rect x="-30" y="-24" width="60" height="48" rx="6" fill="#C98E60"/><rect x="-22" y="-16" width="44" height="32" rx="3" fill="#BFE0F2"/>
      <path d="M-22 16L-6 -2L4 8L12 0L22 10V16Z" fill="#7DBB5E"/><circle cx="12" cy="-8" r="4" fill="#F7D04A"/><path d="M0 -24V-32M-8 -32H8" stroke="#8A5A44" stroke-width="3" stroke-linecap="round"/>`;
    default: return '';
  }
}
