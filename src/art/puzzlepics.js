// Puzzlebilder (600 × 450). art(alive): alive = true setzt Bewegungsklassen –
// so wird das fertige Bild lebendig, während die Teile beim Legen ruhig bleiben.
import { thing } from './things.js';
import { tupf, ANIMALS } from './characters.js';
import { balloon, cloud } from './scenery.js';
import { STAMPS } from './stamps.js';

const butterfly = () => STAMPS.find(x => x.id === 'schmetterling').svg;

const at = (x, y, s, inner, cls = '', alive = false) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="${alive ? cls : ''}">${inner}</g></g>`;
const sky = (a = '#BFE0F5', b = '#EEF7FC') => `<defs><linearGradient id="pz-sky-${a.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="600" height="450" fill="url(#pz-sky-${a.slice(1)})"/>`;
const sunAt = (x, y, alive) => at(x, y, 0.9, thing('sonne', 100), 'spin', alive);
const animal = (id, x, y, s, cls, alive) => at(x, y, s, ANIMALS[id].draw(), cls, alive);

export const PUZZLES = [
  {
    id: 'wiese', voice: 'an_kuh', sound: 'low',
    art: alive => `${sky()}${sunAt(510, 80, alive)}
      ${at(120, 90, 0.8, cloud(1), 'bob', alive)}
      <path d="M0 300Q150 250 300 290T600 280V450H0Z" fill="#A6D08C"/><path d="M0 360Q200 320 380 360T600 350V450H0Z" fill="#8EC27A"/>
      ${animal('kuh', 290, 400, 1.25, 'breathe', alive)}
      ${at(470, 230, 0.8, butterfly(), 'float', alive)}
      ${at(90, 400, 0.6, thing('blume', 100), 'sway', alive)}${at(520, 410, 0.5, thing('blume', 100), 'sway', alive)}`,
  },
  {
    id: 'zug', voice: 't_lok', sound: 'toot',
    art: alive => `${sky('#F9D9B0', '#FFF4E2')}${sunAt(100, 90, alive)}
      ${at(420, 110, 0.7, cloud(1), 'bob', alive)}
      <path d="M0 330H600V450H0Z" fill="#9CC5A1"/><path d="M0 352H600" stroke="#A8714E" stroke-width="10"/>
      ${Array.from({ length: 13 }, (_, i) => `<rect x="${i * 48 + 6}" y="346" width="26" height="14" rx="3" fill="#8A5A44"/>`).join('')}
      ${at(300, 270, 2.6, thing('lok', 100), 'bob', alive)}
      ${at(80, 420, 0.5, thing('baum', 100), 'sway', alive)}${at(540, 420, 0.55, thing('baum', 100), 'sway', alive)}`,
  },
  {
    id: 'meer', voice: 't_wal', sound: 'bubble',
    art: alive => `${sky('#8EC5E8', '#4A86C0')}
      <path d="M0 0H600V60Q450 80 300 60T0 60Z" fill="#BFE0F5"/>
      ${at(420, 200, 1.7, thing('wal', 100), 'bob', alive)}
      ${at(150, 300, 1.1, thing('fisch', 100), 'float', alive)}${at(110, 140, 0.8, thing('qualle', 100), 'float', alive)}
      <path d="M0 410Q150 380 300 410T600 400V450H0Z" fill="#F3DDA4"/>
      ${at(520, 420, 0.7, thing('oktopus', 100), 'breathe', alive)}
      ${[[250, 120], [270, 90], [300, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>`).join('')}`,
  },
  {
    id: 'weltall', voice: 't_rakete', sound: 'whoosh',
    art: alive => `<rect width="600" height="450" fill="#2B2F5C"/>
      ${Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 137) % 590 + 5}" cy="${(i * 211) % 440 + 5}" r="${1.5 + (i % 3)}" fill="#FFF3C2" class="${alive ? 'twinkle' : ''}" style="animation-delay:${(i % 7) * 0.4}s"/>`).join('')}
      ${at(120, 110, 1.1, thing('mond', 100), 'bob', alive)}
      ${at(330, 220, 2.2, thing('rakete', 100), 'float', alive)}
      <circle cx="520" cy="370" r="70" fill="#9B7FD1"/><ellipse cx="520" cy="370" rx="110" ry="20" fill="none" stroke="#F4A0BE" stroke-width="8"/>
      ${at(500, 120, 0.7, thing('stern', 100), 'pulse', alive)}`,
  },
  {
    id: 'tupf', voice: 'tupf_hallo', sound: 'boing',
    art: alive => `${sky()}${sunAt(520, 70, alive)}
      <path d="M0 340Q300 300 600 340V450H0Z" fill="#A6D08C"/>
      ${at(420, 300, 1.1, balloon(), 'float', alive)}
      ${at(220, 420, 1.6, tupf({ mood: 'happy' }), 'breathe', alive)}
      ${at(80, 160, 0.7, cloud(1), 'bob', alive)}
      ${at(540, 420, 0.5, thing('blume', 100), 'sway', alive)}`,
  },
  {
    id: 'zoo', voice: 't_loewe', sound: 'low',
    art: alive => `${sky('#F9E3B0', '#FFF6E2')}${sunAt(90, 80, alive)}
      <path d="M0 320Q300 290 600 320V450H0Z" fill="#E3C27A"/>
      ${at(420, 230, 2.0, thing('giraffe', 100), 'sway', alive)}
      ${at(180, 330, 1.9, thing('loewe', 100), 'breathe', alive)}
      ${at(540, 400, 0.6, thing('baum', 100), 'sway', alive)}`,
  },
  {
    id: 'bauernhof', voice: 'an_schwein', sound: 'low',
    art: alive => `${sky()}${at(500, 80, 0.8, cloud(1), 'bob', alive)}
      <path d="M0 300H600V450H0Z" fill="#A6D08C"/>
      ${at(150, 240, 2.2, thing('haus', 100), '', alive)}
      ${animal('schwein', 380, 420, 1.1, 'breathe', alive)}
      ${animal('ente', 530, 420, 0.8, 'bob', alive)}`,
  },
  {
    id: 'garten', voice: 't_schnecke', sound: 'mid',
    art: alive => `${sky('#DCEFD5', '#F4FAF0')}${sunAt(520, 80, alive)}
      <path d="M0 330Q300 300 600 330V450H0Z" fill="#8EC27A"/>
      ${[80, 180, 450, 540].map((x, i) => at(x, 360 - (i % 2) * 20, 1.1, thing('blume', 100), 'sway', alive)).join('')}
      ${at(310, 380, 1.6, thing('schnecke', 100), 'breathe', alive)}
      ${at(260, 150, 0.9, butterfly(), 'float', alive)}`,
  },
];

/** Schatten- und Formenpuzzle: welche Motive. */
export const SHADOW_SETS = {
  tiere: ['kuh', 'schaf', 'hase', 'igel', 'fuchs', 'maus', 'schwein', 'katze', 'hund', 'eule', 'ente', 'pferd'],
  dinge: ['apfel', 'birne', 'banane', 'auto', 'bus', 'lok', 'flugzeug', 'boot', 'ball', 'schirm', 'teddy', 'hut', 'tasse', 'schuh'],
};
