// Bildkatalog für Memory, Buchstabenbaum, Zahlenzug und Puzzle – eigene Tupfelland-Motive.
// Jedes Motiv ist um (0,0) zentriert und etwa 100×100 groß.
// word: Wort mit Artikel (für Eltern/Doku), voice: Sprachzeile „der Apfel“ (tools/lines.json).
import { INK, darken, lighten } from './kit.js';
import { ANIMALS } from './characters.js';
import { instrumentIcon } from './instruments.js';

const eyes = (x = 10, y = -4, r = 4.5) => `<circle cx="${-x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>
  <circle cx="${-x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="#fff"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="#fff"/>`;
const smile = (y = 8, w = 6) => `<path d="M${-w} ${y}Q0 ${y + w} ${w} ${y}" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
const cheeks = (x = 18, y = 6, c = '#F28C8C') => `<ellipse cx="${-x}" cy="${y}" rx="5.5" ry="3.5" fill="${c}" opacity=".6"/><ellipse cx="${x}" cy="${y}" rx="5.5" ry="3.5" fill="${c}" opacity=".6"/>`;
const hl = (x, y, rx, ry, rot = -25, o = 0.45) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" transform="rotate(${rot} ${x} ${y})"/>`;

const animal = id => () => {
  const a = ANIMALS[id];
  const s = 104 / Math.max(a.h, 165);
  return `<g transform="scale(${s.toFixed(3)}) translate(0 ${(a.h / 2 + 4).toFixed(0)})">${a.draw()}</g>`;
};

/* ---------------------------------------------------------------- Obst & Gemüse */
const D = {
  apfel: () => `<path d="M0 -30C-12 -42 -46 -40 -46 -2C-46 30 -22 46 0 38C22 46 46 30 46 -2C46 -40 12 -42 0 -30Z" fill="#E8574A"/>
    <path d="M0 -30C0 -38 3 -46 8 -50" stroke="#8A5A44" stroke-width="6" stroke-linecap="round" fill="none"/>
    <path d="M7 -44C16 -56 32 -54 34 -44C26 -38 14 -38 7 -44Z" fill="#7DBB5E"/>${hl(-26, -10, 7, 13)}`,
  birne: () => `<path d="M0 -36C12 -36 14 -22 18 -10C30 2 40 12 40 26C40 44 22 50 0 50C-22 50 -40 44 -40 26C-40 12 -30 2 -18 -10C-14 -22 -12 -36 0 -36Z" fill="#C9D65A"/>
    <path d="M0 -36V-48" stroke="#8A5A44" stroke-width="6" stroke-linecap="round"/><path d="M2 -46C10 -56 24 -54 26 -46C18 -40 8 -40 2 -46Z" fill="#7DBB5E"/>${hl(-20, 18, 7, 13)}`,
  banane: () => `<path d="M-40 -26C-46 20 -6 44 40 30C46 28 48 22 42 20C6 26 -22 6 -26 -30C-28 -38 -38 -36 -40 -26Z" fill="#F7D04A"/>
    <path d="M-38 -24C-36 4 -12 22 24 26" stroke="#E0B030" stroke-width="3" fill="none" opacity=".7"/><path d="M-40 -26L-36 -38" stroke="#8A6A44" stroke-width="7" stroke-linecap="round"/>`,
  erdbeere: () => `<path d="M0 46C-26 30 -40 6 -40 -12C-40 -30 -22 -36 0 -30C22 -36 40 -30 40 -12C40 6 26 30 0 46Z" fill="#E8574A"/>
    ${[[-20, -10], [0, -14], [20, -10], [-12, 8], [10, 8], [0, 26], [-24, 6], [24, 6]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.5" ry="3.5" fill="#FFE27A"/>`).join('')}
    <path d="M-24 -32L-8 -30L0 -44L8 -30L24 -32L12 -22H-12Z" fill="#7DBB5E" stroke="#7DBB5E" stroke-width="4" stroke-linejoin="round"/>`,
  kirsche: () => `<path d="M-16 10C-14 -14 0 -34 14 -46M20 14C18 -10 16 -30 14 -46" stroke="#5E9B62" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M14 -46C22 -54 38 -50 38 -40C28 -36 20 -38 14 -46Z" fill="#7DBB5E"/>
    <circle cx="-18" cy="26" r="22" fill="#D9405A"/><circle cx="22" cy="28" r="22" fill="#C93450"/>${hl(-26, 18, 5, 8)}${hl(14, 20, 5, 8)}`,
  traube: () => `${[[0, -26], [-16, -16], [16, -16], [-24, 2], [0, -6], [24, 2], [-14, 18], [14, 18], [0, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#9B7FD1"/>${hl(x - 4, y - 5, 3, 4)}`).join('')}
    <path d="M0 -38V-50" stroke="#8A5A44" stroke-width="5" stroke-linecap="round"/><path d="M2 -46C10 -56 26 -54 26 -44C18 -40 8 -40 2 -46Z" fill="#7DBB5E"/>`,
  zitrone: () => `<path d="M-46 0C-46 -24 -22 -36 0 -36C22 -36 46 -24 46 0C46 24 22 36 0 36C-22 36 -46 24 -46 0Z" fill="#F7D04A"/>
    <path d="M-46 0L-54 -4L-54 4Z M46 0L54 -4L54 4Z" fill="#F2C53D"/>${hl(-18, -14, 10, 6, 0)}`,
  orange: () => `<circle r="42" fill="#F39A4C"/><circle r="42" fill="url(#p-dots)" opacity=".25"/>
    <path d="M0 -42C2 -48 6 -52 10 -54" stroke="#8A5A44" stroke-width="5" stroke-linecap="round"/><path d="M8 -50C16 -60 32 -58 32 -48C24 -44 14 -44 8 -50Z" fill="#7DBB5E"/>${hl(-18, -16, 8, 12)}`,
  karotte: () => `<path d="M-10 -24C6 -30 24 -22 28 -10L-30 48C-36 52 -40 48 -36 42Z" fill="#F39A4C" transform="rotate(10)"/>
    <path d="M-6 -6L4 2M-14 10L-4 16M-22 26L-14 30" stroke="#D9773A" stroke-width="3" stroke-linecap="round"/>
    <path d="M14 -24C10 -40 14 -50 20 -54C22 -42 22 -34 18 -26ZM18 -24C24 -38 34 -44 42 -44C38 -34 30 -28 22 -22ZM20 -22C34 -28 44 -24 48 -18C38 -14 28 -16 22 -18Z" fill="#7DBB5E"/>`,
  tomate: () => `<path d="M0 -26C30 -32 46 -12 46 8C46 32 26 44 0 44C-26 44 -46 32 -46 8C-46 -12 -30 -32 0 -26Z" fill="#E8574A"/>
    <path d="M-20 -28L-6 -24L0 -36L6 -24L20 -28L10 -18L0 -22L-10 -18Z" fill="#5E9B62" stroke="#5E9B62" stroke-width="3" stroke-linejoin="round"/>${hl(-22, -6, 8, 12)}`,
  gurke: () => `<g transform="rotate(-30)"><rect x="-50" y="-17" width="100" height="34" rx="17" fill="#7DBB5E"/>
    ${[-30, -12, 6, 24].map(x => `<circle cx="${x}" cy="${x % 2 ? -5 : 5}" r="2.5" fill="#5E9B62"/>`).join('')}<rect x="-40" y="-12" width="60" height="7" rx="3.5" fill="#fff" opacity=".3"/></g>`,

  /* ---------------------------------------------------------------- Fahrzeuge */
  auto: () => `<path d="M-48 18V0C-48 -8 -42 -12 -34 -12L-20 -32C-16 -36 -12 -38 -6 -38H18C24 -38 28 -36 32 -30L42 -12C48 -10 50 -6 50 0V18Z" fill="#E8574A"/>
    <path d="M-16 -12L-6 -30H6V-12ZM12 -12V-30H24L32 -12Z" fill="#BFE0F2"/>
    <circle cx="-26" cy="20" r="13" fill="#4A3B5C"/><circle cx="-26" cy="20" r="5" fill="#D8D2E2"/><circle cx="28" cy="20" r="13" fill="#4A3B5C"/><circle cx="28" cy="20" r="5" fill="#D8D2E2"/>
    <circle cx="44" cy="0" r="4" fill="#FFE27A"/>`,
  bus: () => `<rect x="-50" y="-34" width="100" height="58" rx="12" fill="#F7D04A"/>
    ${[-38, -14, 10].map(x => `<rect x="${x}" y="-26" width="20" height="18" rx="4" fill="#BFE0F2"/>`).join('')}<rect x="34" y="-26" width="12" height="40" rx="3" fill="#BFE0F2"/>
    <rect x="-50" y="2" width="100" height="6" fill="#F2B53D"/>
    <circle cx="-28" cy="26" r="11" fill="#4A3B5C"/><circle cx="-28" cy="26" r="4" fill="#D8D2E2"/><circle cx="28" cy="26" r="11" fill="#4A3B5C"/><circle cx="28" cy="26" r="4" fill="#D8D2E2"/>`,
  lok: () => `<rect x="-6" y="-38" width="44" height="50" rx="6" fill="#E8574A"/><rect x="2" y="-30" width="28" height="20" rx="4" fill="#BFE0F2"/>
    <rect x="-48" y="-14" width="48" height="26" rx="8" fill="#5AA6E0"/><rect x="-40" y="-34" width="12" height="22" rx="3" fill="#4A3B5C"/>
    <path d="M-52 12H44V20H-52Z" fill="#4A3B5C"/>
    ${[-34, -8, 24].map(x => `<circle cx="${x}" cy="26" r="11" fill="#4A3B5C"/><circle cx="${x}" cy="26" r="4" fill="#F7D04A"/>`).join('')}
    <circle cx="-38" cy="-44" r="6" fill="#fff" opacity=".8"/><circle cx="-30" cy="-54" r="8" fill="#fff" opacity=".7"/>`,
  flugzeug: () => `<path d="M-50 -4C-50 -12 -40 -14 -30 -14H36C46 -14 52 -8 52 0C52 8 46 12 36 12H-30C-40 12 -50 8 -50 -4Z" fill="#F4F1EA"/>
    <path d="M-8 -12L-28 -44H-14L14 -12ZM-8 10L-24 38H-12L12 10Z" fill="#5AA6E0"/><path d="M-50 -4L-56 -30H-44L-34 -12Z" fill="#E8574A"/>
    ${[0, 12, 24].map(x => `<circle cx="${x}" cy="-3" r="4" fill="#5AA6E0"/>`).join('')}<path d="M40 -10C46 -8 48 -4 48 0H38Z" fill="#BFE0F2"/>`,
  boot: () => `<path d="M-48 10H48L36 34H-36Z" fill="#E8574A"/><path d="M-48 10H48L46 16H-46Z" fill="#fff" opacity=".5"/>
    <path d="M-2 6V-46" stroke="#8A5A44" stroke-width="5"/><path d="M2 -44L36 2H2Z" fill="#FFF6E6"/><path d="M-6 -36L-34 2H-6Z" fill="#F7D04A"/>
    <path d="M-56 40Q-42 32 -28 40T0 40T28 40T56 40" stroke="#5AA6E0" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  fahrrad: () => `<circle cx="-28" cy="14" r="20" fill="none" stroke="#4A3B5C" stroke-width="6"/><circle cx="30" cy="14" r="20" fill="none" stroke="#4A3B5C" stroke-width="6"/>
    <path d="M-28 14L-6 -18H20L30 14M-6 -18L4 14L20 -18M4 14H-28" stroke="#5AA6E0" stroke-width="6" fill="none" stroke-linejoin="round"/>
    <path d="M-12 -26H4" stroke="#4A3B5C" stroke-width="7" stroke-linecap="round"/><path d="M20 -18L16 -32H28" stroke="#4A3B5C" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  traktor: () => `<rect x="-6" y="-40" width="34" height="38" rx="5" fill="#7DBB5E"/><rect x="0" y="-34" width="22" height="20" rx="3" fill="#BFE0F2"/>
    <rect x="-44" y="-10" width="80" height="24" rx="6" fill="#7DBB5E"/><rect x="-36" y="-30" width="8" height="22" rx="3" fill="#4A3B5C"/>
    <circle cx="20" cy="18" r="24" fill="#4A3B5C"/><circle cx="20" cy="18" r="10" fill="#F7D04A"/><circle cx="-30" cy="26" r="14" fill="#4A3B5C"/><circle cx="-30" cy="26" r="6" fill="#F7D04A"/>`,
  rakete: () => `<g transform="rotate(30)"><path d="M0 -52C18 -36 22 -10 20 22H-20C-22 -10 -18 -36 0 -52Z" fill="#F4F1EA"/>
    <path d="M0 -52C10 -44 15 -34 18 -24H-18C-15 -34 -10 -44 0 -52Z" fill="#E8574A"/><circle cx="0" cy="-6" r="9" fill="#5AA6E0" stroke="#B5BAC6" stroke-width="4"/>
    <path d="M-20 4L-34 26H-20ZM20 4L34 26H20Z" fill="#E8574A"/><path d="M-12 22Q0 52 12 22Z" fill="#F7B53D"/><path d="M-6 22Q0 40 6 22Z" fill="#FFE27A"/></g>`,

  /* ---------------------------------------------------------------- Dinge */
  ball: () => `<circle r="44" fill="#F4F1EA"/><path d="M-44 0A44 44 0 0 1 0 -44V44A44 44 0 0 1 -44 0Z" fill="#E8574A"/>
    <path d="M0 -44A44 44 0 0 1 44 0H0Z" fill="#5AA6E0"/><path d="M0 44A44 44 0 0 0 44 0H0Z" fill="#F7D04A"/>${hl(-18, -20, 9, 14)}`,
  tasse: () => `<path d="M-34 -24H26V18C26 32 16 40 2 40H-10C-24 40 -34 32 -34 18Z" fill="#5AA6E0"/>
    <path d="M26 -12C44 -14 46 16 24 16" stroke="#5AA6E0" stroke-width="8" fill="none"/><ellipse cx="-4" cy="-24" rx="30" ry="6" fill="#A8714E"/>
    <circle cx="-14" cy="8" r="6" fill="#fff" opacity=".7"/><circle cx="4" cy="16" r="4" fill="#fff" opacity=".7"/>
    <path d="M-14 -34Q-8 -42 -14 -50M2 -34Q8 -42 2 -50" stroke="#C9B8D9" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  schuh: () => `<path d="M-46 22V-6C-46 -14 -40 -18 -32 -18L-28 -36H-6L-2 -14C18 -12 40 -6 46 8C48 14 48 22 44 26H-42C-46 26 -46 24 -46 22Z" fill="#F39A4C"/>
    <path d="M-46 26H46V32H-46Z" fill="#FFF6E6"/><path d="M-20 -24L-4 -26M-18 -16L-2 -18" stroke="#FFF6E6" stroke-width="4" stroke-linecap="round"/>`,
  uhr: () => `<circle r="44" fill="#9B7FD1"/><circle r="36" fill="#FFFDF8"/>
    ${Array.from({ length: 12 }, (_, i) => `<circle cx="${(Math.sin(i * 0.5236) * 29).toFixed(1)}" cy="${(-Math.cos(i * 0.5236) * 29).toFixed(1)}" r="${i % 3 ? 2 : 3.5}" fill="${INK}"/>`).join('')}
    <path d="M0 0V-22M0 0L14 8" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle r="4" fill="#E8574A"/>
    <path d="M-30 -36L-40 -46M30 -36L40 -46" stroke="#9B7FD1" stroke-width="8" stroke-linecap="round"/>`,
  hut: () => `<ellipse cx="0" cy="18" rx="50" ry="14" fill="#5AA6E0"/><path d="M-30 18V-20C-30 -34 30 -34 30 -20V18Z" fill="#5AA6E0"/>
    <rect x="-30" y="-2" width="60" height="12" fill="#F7D04A"/><circle cx="20" cy="4" r="7" fill="#F4A0BE"/>`,
  schirm: () => `<path d="M-48 0C-48 -30 -26 -46 0 -46C26 -46 48 -30 48 0C40 -6 32 -6 24 0C16 -6 8 -6 0 0C-8 -6 -16 -6 -24 0C-32 -6 -40 -6 -48 0Z" fill="#F4A0BE"/>
    <path d="M0 -46C-12 -30 -14 -14 -12 -2M0 -46C12 -30 14 -14 12 -2" stroke="#E27FA0" stroke-width="3" fill="none"/>
    <path d="M0 -2V36C0 44 12 44 12 36" stroke="#8A5A44" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  teddy: () => `<circle cx="-24" cy="-32" r="13" fill="#B07A52"/><circle cx="24" cy="-32" r="13" fill="#B07A52"/><circle cx="-24" cy="-32" r="6" fill="#E3B48C"/><circle cx="24" cy="-32" r="6" fill="#E3B48C"/>
    <ellipse cx="0" cy="30" rx="30" ry="22" fill="#B07A52"/><circle cx="0" cy="-12" r="30" fill="#C98E60"/><ellipse cx="0" cy="0" rx="13" ry="10" fill="#E3B48C"/>
    <ellipse cx="0" cy="-4" rx="5" ry="4" fill="${INK}"/>${eyes(11, -16, 4)}${smile(4, 4)}<ellipse cx="0" cy="32" rx="14" ry="12" fill="#E3B48C"/>`,
  schluessel: () => `<g transform="rotate(-35)"><circle cx="-26" cy="0" r="20" fill="#F2C53D"/><circle cx="-26" cy="0" r="8" fill="#FCE9D2"/>
    <rect x="-8" y="-6" width="58" height="12" rx="4" fill="#F2C53D"/><rect x="30" y="4" width="8" height="14" rx="2" fill="#F2C53D"/><rect x="42" y="4" width="8" height="10" rx="2" fill="#F2C53D"/></g>`,
  lampe: () => `<path d="M-30 -6L-18 -44H18L30 -6Z" fill="#F7D04A"/><rect x="-4" y="-6" width="8" height="40" fill="#8A5A44"/><ellipse cx="0" cy="38" rx="26" ry="8" fill="#A8714E"/>
    <path d="M-30 -6L-18 -44H18L30 -6Z" fill="url(#p-dots)" opacity=".5"/>`,
  geschenk: () => `<rect x="-40" y="-14" width="80" height="56" rx="6" fill="#5AA6E0"/><rect x="-46" y="-28" width="92" height="18" rx="5" fill="#8EC5E8"/>
    <rect x="-7" y="-28" width="14" height="70" fill="#F4A0BE"/><path d="M0 -28C-16 -48 -38 -42 -30 -30C-24 -24 -10 -26 0 -28ZM0 -28C16 -48 38 -42 30 -30C24 -24 10 -26 0 -28Z" fill="#F07A8E"/>`,
  buch: () => `<path d="M0 -30C-16 -40 -36 -40 -48 -34V36C-36 30 -16 30 0 40Z" fill="#5AA6E0"/><path d="M0 -30C16 -40 36 -40 48 -34V36C36 30 16 30 0 40Z" fill="#8EC5E8"/>
    <path d="M-40 -24C-28 -28 -14 -26 -6 -20M-40 -12C-28 -16 -14 -14 -6 -8M8 -20C16 -26 30 -28 40 -24M8 -8C16 -14 30 -16 40 -12" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  jojo: () => `<path d="M0 -52V-6" stroke="#8A5A44" stroke-width="3"/><circle cx="0" cy="12" r="34" fill="#9B7FD1"/><circle cx="0" cy="12" r="22" fill="#B9A6D9"/><circle cx="0" cy="12" r="6" fill="#F7D04A"/>${hl(-14, -2, 6, 10)}<circle cx="0" cy="-52" r="6" fill="#E8574A"/>`,
  nest: () => `<ellipse cx="0" cy="8" rx="24" ry="20" fill="#F4F1EA"/><ellipse cx="-16" cy="14" rx="18" ry="15" fill="#BFE0F2"/><ellipse cx="16" cy="14" rx="18" ry="15" fill="#F4F1EA"/>
    <path d="M-50 10C-48 40 48 40 50 10C30 20 -30 20 -50 10Z" fill="#B07A52"/>${Array.from({ length: 8 }, (_, i) => `<path d="M${-46 + i * 12} ${14 + (i % 2) * 6}q8 8 16 2" stroke="#8A5A44" stroke-width="3" fill="none"/>`).join('')}`,
  clown: () => `<path d="M-30 -24L0 -60L30 -24Z" fill="#9B7FD1"/><circle cx="0" cy="-60" r="7" fill="#F7D04A"/><circle cx="-34" cy="-6" r="14" fill="#F39A4C"/><circle cx="34" cy="-6" r="14" fill="#F39A4C"/>
    <circle cx="0" cy="6" r="34" fill="#FCE2CF"/>${eyes(13, -4, 4.5)}<circle cx="0" cy="8" r="8" fill="#E8574A"/>
    <path d="M-16 20Q0 34 16 20" stroke="#E8574A" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-30 38L0 50L30 38L20 30H-20Z" fill="#7DBB5E"/>`,
  fuss: () => `<path d="M-14 46C-34 46 -36 20 -30 0C-24 -20 -26 -30 -20 -38C-12 -46 8 -42 10 -26C12 -10 4 0 6 16C8 30 6 46 -14 46Z" fill="#F9C9A8"/>
    ${[[18, -40, 9], [24, -24, 7], [28, -10, 6], [30, 4, 5], [30, 16, 4.5]].map(([x, y, r]) => `<circle cx="${x - 6}" cy="${y}" r="${r}" fill="#F9C9A8"/>`).join('')}`,
  oelkanne: () => `<path d="M-30 -10H18V36H-30Z" fill="#7DBB5E"/><path d="M-30 -10C-30 -26 18 -26 18 -10" fill="#5E9B62"/><rect x="-12" y="-34" width="12" height="14" rx="3" fill="#5E9B62"/>
    <path d="M18 0L46 -26L50 -22L24 14Z" fill="#7DBB5E"/><path d="M-30 0C-44 0 -46 24 -30 26" stroke="#5E9B62" stroke-width="6" fill="none"/>
    <path d="M50 -18C52 -10 48 -6 46 -10" fill="#F7D04A" stroke="#F2C53D" stroke-width="3"/>${hl(-18, 12, 5, 12, 0)}`,
  sonne: () => `${Array.from({ length: 10 }, (_, i) => `<path d="M0 -50L7 -36H-7Z" fill="#F7B53D" transform="rotate(${i * 36})"/>`).join('')}<circle r="32" fill="#FFD84A"/>${eyes(10, -4, 4)}${smile(8, 6)}${cheeks(18, 6)}`,
  mond: () => `<path d="M12 -46C-18 -42 -40 -18 -40 10C-40 36 -14 50 16 46C-8 38 -20 16 -18 -4C-16 -26 -4 -40 12 -46Z" fill="#FFE27A"/><circle cx="-22" cy="4" r="4" fill="${INK}"/>`,
  stern: () => `<path d="M0 -48l13 27 30 4 -22 21 6 30 -27 -14 -27 14 6 -30 -22 -21 30 -4z" fill="#FFD84A" stroke="#F2B53D" stroke-width="5" stroke-linejoin="round"/>`,
  herz: () => `<path d="M0 42C-32 20 -48 0 -48 -18C-48 -36 -34 -46 -20 -46C-10 -46 -3 -40 0 -32C3 -40 10 -46 20 -46C34 -46 48 -36 48 -18C48 0 32 20 0 42Z" fill="#F07A8E"/>${hl(-24, -22, 7, 12)}`,
  blume: () => `${[0, 1, 2, 3, 4].map(i => `<circle cx="${(Math.cos(i * 1.2566 - 1.57) * 26).toFixed(1)}" cy="${(Math.sin(i * 1.2566 - 1.57) * 26 - 8).toFixed(1)}" r="19" fill="#F4A0BE"/>`).join('')}<circle cx="0" cy="-8" r="16" fill="#FFD84A"/>
    <path d="M0 10V50" stroke="#5E9B62" stroke-width="6"/><path d="M0 36C-14 24 -28 28 -30 36C-18 42 -8 40 0 36Z" fill="#7DBB5E"/>`,
  baum: () => `<rect x="-8" y="10" width="16" height="40" rx="5" fill="#A8714E"/><circle cx="0" cy="-14" r="34" fill="#7DBB5E"/><circle cx="-24" cy="2" r="20" fill="#7DBB5E"/><circle cx="24" cy="2" r="20" fill="#7DBB5E"/>
    <circle cx="-12" cy="-20" r="6" fill="#E8574A"/><circle cx="14" cy="-8" r="6" fill="#E8574A"/><circle cx="-4" cy="2" r="6" fill="#E8574A"/>`,
  haus: () => `<path d="M-40 -4L0 -42L40 -4Z" fill="#E8574A" stroke="#E8574A" stroke-width="8" stroke-linejoin="round"/><rect x="-32" y="-6" width="64" height="50" fill="#FCE2B8"/>
    <rect x="-8" y="16" width="16" height="28" rx="4" fill="#A8714E"/><rect x="-26" y="2" width="14" height="14" rx="2" fill="#BFE0F2"/><rect x="12" y="2" width="14" height="14" rx="2" fill="#BFE0F2"/>`,

  /* ---------------------------------------------------------------- weitere Tiere (für das ABC) */
  affe: () => `<circle cx="-36" cy="-6" r="14" fill="#A8714E"/><circle cx="36" cy="-6" r="14" fill="#A8714E"/><circle cx="-36" cy="-6" r="7" fill="#F3CDA4"/><circle cx="36" cy="-6" r="7" fill="#F3CDA4"/>
    <circle cx="0" cy="-6" r="36" fill="#A8714E"/><path d="M-24 -10C-24 -26 -4 -26 0 -16C4 -26 24 -26 24 -10C30 8 18 26 0 26C-18 26 -30 8 -24 -10Z" fill="#F3CDA4"/>
    ${eyes(10, -10, 4.5)}<ellipse cx="-4" cy="4" rx="2" ry="1.5" fill="${INK}"/><ellipse cx="4" cy="4" rx="2" ry="1.5" fill="${INK}"/>${smile(12, 7)}`,
  delfin: () => `<path d="M-50 10C-40 -24 0 -40 32 -20C42 -14 50 -10 54 -2C46 0 40 -2 36 0C30 14 6 26 -18 22C-30 30 -36 40 -46 40C-40 30 -40 24 -42 20C-48 18 -52 14 -50 10Z" fill="#5AA6E0"/>
    <path d="M-2 -32L6 -48L14 -30Z" fill="#5AA6E0"/><path d="M-30 14C-8 22 18 16 34 2" stroke="#BFE0F2" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="24" cy="-12" r="4" fill="${INK}"/><path d="M40 -4Q45 0 50 -3" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  fisch: () => `<path d="M-40 0C-24 -30 20 -32 36 0C20 32 -24 30 -40 0Z" fill="#F39A4C"/><path d="M30 0L52 -22V22Z" fill="#F7B53D"/>
    <path d="M-6 -24C0 -40 16 -36 16 -22Z" fill="#F7B53D"/><circle cx="-20" cy="-4" r="6" fill="${INK}"/><circle cx="-18" cy="-6" r="2" fill="#fff"/>
    <path d="M-4 -16Q4 0 -4 16M8 -14Q16 0 8 14" stroke="#F7B53D" stroke-width="4" fill="none"/>`,
  giraffe: () => `<path d="M-10 50V-10C-10 -30 -6 -40 -4 -44L10 -40C8 -30 10 -16 12 0L18 50Z" fill="#F7D04A"/>
    <ellipse cx="-2" cy="-42" rx="18" ry="13" fill="#F7D04A"/><ellipse cx="-14" cy="-38" rx="10" ry="8" fill="#F3DDA4"/>
    <path d="M-2 -54V-62M8 -52V-60" stroke="#A8714E" stroke-width="4" stroke-linecap="round"/><circle cx="-2" cy="-63" r="4" fill="#A8714E"/><circle cx="8" cy="-61" r="4" fill="#A8714E"/>
    ${[[-2, -20], [6, -4], [-4, 12], [8, 26], [0, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#D9A04A"/>`).join('')}<circle cx="4" cy="-46" r="3.5" fill="${INK}"/>`,
  loewe: () => `${Array.from({ length: 12 }, (_, i) => `<circle cx="${(Math.cos(i * 0.5236) * 34).toFixed(1)}" cy="${(Math.sin(i * 0.5236) * 34).toFixed(1)}" r="16" fill="#E39150"/>`).join('')}
    <circle r="32" fill="#F7C46A"/><ellipse cx="0" cy="12" rx="16" ry="12" fill="#FBE0A8"/><path d="M-6 6H6L0 12Z" fill="${INK}"/>${eyes(12, -8, 4.5)}${smile(16, 5)}`,
  oktopus: () => `${[-30, -18, -6, 6, 18, 30].map((x, i) => `<path d="M${x} 6C${x - 4} 26 ${x + (i % 2 ? 12 : -12)} 34 ${x + (i % 2 ? 6 : -6)} 46" stroke="#F07A8E" stroke-width="11" fill="none" stroke-linecap="round"/>`).join('')}
    <ellipse cx="0" cy="-12" rx="36" ry="32" fill="#F07A8E"/>${eyes(12, -14, 5)}${smile(0, 6)}${cheeks(22, -4)}`,
  pinguin: () => `<ellipse cx="0" cy="4" rx="32" ry="44" fill="#4A4F6A"/><ellipse cx="0" cy="12" rx="22" ry="34" fill="#FFFDF8"/>
    <path d="M-30 -4C-44 8 -44 22 -38 26C-32 18 -28 10 -28 2ZM30 -4C44 8 44 22 38 26C32 18 28 10 28 2Z" fill="#4A4F6A"/>
    ${eyes(10, -18, 4)}<path d="M-6 -10H6L0 -2Z" fill="#F39A4C"/><ellipse cx="-12" cy="48" rx="10" ry="5" fill="#F39A4C"/><ellipse cx="12" cy="48" rx="10" ry="5" fill="#F39A4C"/>`,
  qualle: () => `<path d="M-40 4C-40 -30 -20 -44 0 -44C20 -44 40 -30 40 4C30 0 20 8 10 2C0 8 -10 0 -20 6C-30 0 -36 8 -40 4Z" fill="#B9A6D9" opacity=".9"/>
    ${[-26, -10, 6, 22].map((x, i) => `<path d="M${x} 6C${x - 8} 20 ${x + 8} 30 ${x} 48" stroke="#B9A6D9" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}${eyes(10, -14, 4)}${smile(-4, 5)}${hl(-20, -26, 6, 10)}`,
  vogel: () => `<ellipse cx="0" cy="6" rx="34" ry="28" fill="#5AA6E0"/><circle cx="18" cy="-18" r="20" fill="#5AA6E0"/><path d="M36 -20L52 -14L36 -10Z" fill="#F7B53D"/>
    <path d="M-6 2C-24 -10 -36 4 -30 18C-18 16 -8 12 -6 2Z" fill="#8EC5E8"/><path d="M-34 0L-52 -8L-44 10Z" fill="#5AA6E0"/><ellipse cx="2" cy="20" rx="16" ry="10" fill="#FFF6E6"/>
    <circle cx="24" cy="-22" r="4" fill="${INK}"/><path d="M-6 34V44M8 34V44" stroke="#F7B53D" stroke-width="4" stroke-linecap="round"/>`,
  wal: () => `<path d="M-50 4C-50 -24 -20 -36 10 -32C36 -28 50 -8 50 10C50 28 30 36 6 36C-20 36 -34 30 -40 22C-50 30 -58 26 -60 18C-54 14 -50 10 -50 4Z" fill="#5A7FC0"/>
    <path d="M-30 20C-10 32 22 32 44 16" stroke="#BFD3EE" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="24" cy="-2" r="4.5" fill="${INK}"/>
    <path d="M0 -36C-4 -46 -10 -50 -14 -52M0 -36C4 -46 10 -50 14 -52M0 -36V-52" stroke="#8EC5E8" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  yak: () => `<path d="M-44 -8C-40 -30 40 -30 44 -8L46 30H-46Z" fill="#8A6A54"/><path d="M-46 30L-40 18L-34 30L-28 18L-22 30L-16 18L-10 30L-4 18L2 30L8 18L14 30L20 18L26 30L32 18L38 30L46 30Z" fill="#8A6A54"/>
    <ellipse cx="0" cy="-12" rx="22" ry="20" fill="#A8846A"/><ellipse cx="0" cy="0" rx="13" ry="9" fill="#D9BFA6"/>
    <path d="M-20 -24C-34 -30 -38 -44 -30 -48M20 -24C34 -30 38 -44 30 -48" stroke="#FFF6E6" stroke-width="7" fill="none" stroke-linecap="round"/>${eyes(9, -14, 3.5)}`,
  zebra: () => `<path d="M-30 30V0C-30 -20 -16 -34 0 -42L14 -44C24 -36 22 -18 14 -6L18 30Z" fill="#FFFDF8" stroke="${INK}" stroke-width="3"/>
    ${[-30, -18, -6, 6].map(y => `<path d="M-30 ${y + 22}Q-8 ${y + 16} 14 ${y + 26}" stroke="${INK}" stroke-width="6" fill="none"/>`).join('')}
    <ellipse cx="22" cy="-30" rx="14" ry="20" fill="#FFFDF8" stroke="${INK}" stroke-width="3" transform="rotate(30 22 -30)"/><ellipse cx="30" cy="-18" rx="9" ry="8" fill="#5A5068"/>
    <path d="M0 -44L-10 -40M2 -36L-14 -32M4 -28L-14 -22" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="-34" r="3.5" fill="${INK}"/>`,
  schnecke: () => `<path d="M-48 36C-50 20 -42 10 -34 10L30 16C40 18 40 34 30 36Z" fill="#F7C46A"/><circle cx="4" cy="2" r="30" fill="#E39150"/><path d="M4 2m-18 0a18 18 0 1 0 18 -18a10 10 0 1 0 8 14" stroke="#C9733A" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M-40 12L-46 -8M-32 12L-30 -10" stroke="#F7C46A" stroke-width="5" stroke-linecap="round"/><circle cx="-46" cy="-10" r="5" fill="${INK}"/><circle cx="-30" cy="-12" r="5" fill="${INK}"/>`,
  ...Object.fromEntries(Object.keys(ANIMALS).map(id => [id, animal(id)])),
};

/* ---------------------------------------------------------------- Formen & Farben */
export const SHAPES = {
  kreis: c => `<circle r="42" fill="${c}"/>`,
  quadrat: c => `<rect x="-38" y="-38" width="76" height="76" rx="8" fill="${c}"/>`,
  dreieck: c => `<path d="M0 -44L46 36H-46Z" fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round"/>`,
  rechteck: c => `<rect x="-48" y="-28" width="96" height="56" rx="8" fill="${c}"/>`,
  stern: c => `<path d="M0 -48l13 27 30 4 -22 21 6 30 -27 -14 -27 14 6 -30 -22 -21 30 -4z" fill="${c}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`,
  herz: c => `<path d="M0 42C-32 20 -48 0 -48 -18C-48 -36 -34 -46 -20 -46C-10 -46 -3 -40 0 -32C3 -40 10 -46 20 -46C34 -46 48 -36 48 -18C48 0 32 20 0 42Z" fill="${c}"/>`,
  oval: c => `<ellipse rx="48" ry="32" fill="${c}"/>`,
  raute: c => `<path d="M0 -48L38 0L0 48L-38 0Z" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>`,
};

export const COLORS = [
  { id: 'rot', c: '#E8574A', voice: 'c_rot' }, { id: 'orange', c: '#F39A4C', voice: 'c_orange' },
  { id: 'gelb', c: '#F7D04A', voice: 'c_gelb' }, { id: 'gruen', c: '#7DBB5E', voice: 'c_gruen' },
  { id: 'blau', c: '#5AA6E0', voice: 'c_blau' }, { id: 'lila', c: '#9B7FD1', voice: 'c_lila' },
  { id: 'rosa', c: '#F4A0BE', voice: 'c_rosa' }, { id: 'braun', c: '#A8714E', voice: 'c_braun' },
];

/** Farbklecks als Karte für Farben-Memory. */
export const blob = c => `<path d="M0 -40C22 -44 42 -28 40 -6C46 14 32 38 8 40C-14 46 -40 32 -40 8C-46 -14 -26 -40 0 -40Z" fill="${c}"/>${hl(-16, -16, 8, 12)}`;

/* ---------------------------------------------------------------- Katalog */

const W = (id, word, extra = {}) => ({ id, word, voice: 't_' + id, draw: D[id], ...extra });

export const THINGS = {
  apfel: W('apfel', 'der Apfel'), birne: W('birne', 'die Birne'), banane: W('banane', 'die Banane'),
  erdbeere: W('erdbeere', 'die Erdbeere'), kirsche: W('kirsche', 'die Kirschen'), traube: W('traube', 'die Trauben'),
  zitrone: W('zitrone', 'die Zitrone'), orange: W('orange', 'die Orange'), karotte: W('karotte', 'die Karotte'),
  tomate: W('tomate', 'die Tomate'), gurke: W('gurke', 'die Gurke'),
  auto: W('auto', 'das Auto'), bus: W('bus', 'der Bus'), lok: W('lok', 'die Lokomotive'), flugzeug: W('flugzeug', 'das Flugzeug'),
  boot: W('boot', 'das Boot'), fahrrad: W('fahrrad', 'das Fahrrad'), traktor: W('traktor', 'der Traktor'), rakete: W('rakete', 'die Rakete'),
  ball: W('ball', 'der Ball'), tasse: W('tasse', 'die Tasse'), schuh: W('schuh', 'der Schuh'), uhr: W('uhr', 'die Uhr'),
  hut: W('hut', 'der Hut'), schirm: W('schirm', 'der Regenschirm'), teddy: W('teddy', 'der Teddy'), schluessel: W('schluessel', 'der Schlüssel'),
  lampe: W('lampe', 'die Lampe'), geschenk: W('geschenk', 'die Überraschung'), buch: W('buch', 'das Buch'), jojo: W('jojo', 'das Jo-Jo'),
  nest: W('nest', 'das Nest'), clown: W('clown', 'der Clown'), fuss: W('fuss', 'der Fuß'), oelkanne: W('oelkanne', 'die Ölkanne'),
  sonne: W('sonne', 'die Sonne'), mond: W('mond', 'der Mond'), stern: W('stern', 'der Stern'), herz: W('herz', 'das Herz'),
  blume: W('blume', 'die Blume'), baum: W('baum', 'der Baum'), haus: W('haus', 'das Haus'),
  affe: W('affe', 'das Äffchen'), delfin: W('delfin', 'der Delfin'), fisch: W('fisch', 'der Fisch'), giraffe: W('giraffe', 'die Giraffe'),
  loewe: W('loewe', 'der Löwe'), oktopus: W('oktopus', 'der Oktopus'), pinguin: W('pinguin', 'der Pinguin'), qualle: W('qualle', 'die Qualle'),
  vogel: W('vogel', 'der Vogel'), wal: W('wal', 'der Wal'), yak: W('yak', 'der Yak'), zebra: W('zebra', 'das Zebra'), schnecke: W('schnecke', 'die Schnecke'),
  ...Object.fromEntries(Object.entries(ANIMALS).map(([id, a]) => [id, { id, word: a.name, voice: a.voice, draw: D[id], animal: true }])),
};

/** Instrument als Motiv (Memory, Klang-Memory). */
export const instrumentThing = id => ({ id: 'i_' + id, word: id, voice: 'i_' + id, draw: () => `<g transform="scale(.5)">${instrumentIcon(id)}</g>` });

export const CATEGORIES = {
  tiere: ['kuh', 'schaf', 'hase', 'igel', 'fuchs', 'maus', 'schwein', 'katze', 'hund', 'eule', 'ente', 'pferd'],
  obst: ['apfel', 'birne', 'banane', 'erdbeere', 'kirsche', 'traube', 'zitrone', 'orange', 'karotte', 'tomate', 'gurke'],
  fahrzeuge: ['auto', 'bus', 'lok', 'flugzeug', 'boot', 'fahrrad', 'traktor', 'rakete'],
  dinge: ['ball', 'tasse', 'schuh', 'uhr', 'hut', 'schirm', 'teddy', 'schluessel', 'lampe', 'buch', 'geschenk', 'jojo'],
};

/** Zeichnung eines Motivs (id aus THINGS) mit Größe in Einheiten. */
export function thing(id, size = 100) {
  const t = THINGS[id];
  if (!t || !t.draw) return '';
  return `<g transform="scale(${(size / 100).toFixed(3)})">${t.draw()}</g>`;
}
