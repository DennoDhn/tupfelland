// Bilderbuch 2 – „Tupf und der verlorene Tupfen“.
//
// Eine eigene Geschichte für Kinder von zwei bis vier Jahren (23 Seiten, ca. 10 Minuten).
// Tupf vermisst eines Morgens seinen großen Bauchtupfen und macht sich auf die Suche:
// durch den Garten, an den Teich, über den Bach und in den dunklen Wald. Dort findet er
// den kleinen, einsamen Igel Pieks, der den Tupfen für einen „kleinen Mond“ gehalten hat.
//
// Pädagogische Fäden:
//   * Wiederholung („Rund und hell, wie ein kleiner Mond“) – Kleinkinder lieben das Wiedererkennen.
//   * Mut in kleinen Schritten (Bach: „Immer nur ein Stein“), später gibt Tupf diesen Mut weiter.
//   * Angst vor der Dunkelheit wird ernst genommen und sanft gewendet („Im Dunkeln ist es nur dunkel“).
//   * Anders sein ist in Ordnung (Pieks ist „außen pieksig, innen weich“), Freundschaft statt Besitz.
//   * Zählen nebenbei (fünf statt sechs Tupfen), Humor (Lotte, die langsame Schnecke).
import { squash, wiggle, pop, anim, origin } from '../core/scene.js';
import { sky, cloud, hills, tree, flowers, grassTufts, fence, bush } from '../art/scenery.js';
import { tupf, ANIMALS, frog } from '../art/characters.js';
import { INK, darken } from '../art/kit.js';
import { landmarkHaus } from '../art/places.js';
import {
  pieks, lotte, firefly, lostDot, radish, carrot, water, brook, stone, leafPile, garland,
  lilyPad, reeds, mushroom, berryBowl, puddle, forest, bigTrunk, fern,
} from '../art/storyart.js';
import { littleStar } from './stern.js';
import { T, at } from './kit.js';

/* ------------------------------------------------------------ Hilfen */

const X = (c, l, p = l) => c.W * (c.P ? p : l);
const K = c => (c.P ? 0.8 : 1);
const kueken = () => `<g transform="scale(.55)">${ANIMALS.ente.draw()}</g>`;

/** Tupfs Tupfen (die hellen Kreise) innerhalb einer gezeichneten Tupf-Figur. */
const dotsOf = el => [...el.querySelectorAll('.tupf-body > circle[fill="#FFF4E2"], .tupf-body .tupf-dot circle')];

/** Ein Tupfen nach dem anderen aufleuchten lassen und mitzählen. */
function countDots(el, c, state) {
  const dots = dotsOf(el);
  const i = state.n % (dots.length + 1);
  state.n++;
  if (i === dots.length) {
    // nach dem letzten Tupfen: kurz an die leere Stelle bzw. alle zusammen leuchten lassen
    dots.forEach(d => anim(d, [{ opacity: 0.8 }, { opacity: 1, fill: '#FFFFFF' }, { opacity: 0.8 }], { duration: 700 }));
    c.sfx('chime');
    return;
  }
  const d = dots[i];
  origin(d, '50%', '50%');
  anim(d, [{ transform: 'scale(1)' }, { transform: 'scale(2.1)', fill: '#FFFFFF', opacity: 1 }, { transform: 'scale(1)' }], { duration: 650, easing: 'ease-out' });
  c.note(['C5', 'D5', 'E5', 'F5', 'G5', 'A5'][i], { inst: 'glock', v: 0.4 });
  c.say(`n_${i + 1}`);
}

/** Hüpfer an eine neue Stelle (dx/dy im Koordinatensystem des Elements). */
function hopTo(el, from, to, dur = 520) {
  return anim(el, [
    { transform: `translate(${from[0]}px, ${from[1]}px)` },
    { transform: `translate(${(from[0] + to[0]) / 2}px, ${Math.min(from[1], to[1]) - 120}px) scale(.96,1.06)`, offset: 0.5 },
    { transform: `translate(${to[0]}px, ${to[1]}px)` },
  ], { duration: dur, easing: 'ease-in-out', fill: 'forwards' });
}

/* ------------------------------------------------------------ Hintergründe */

const SE = 'summer'; // Die Geschichte spielt im Spätsommer – die Bilder sind fest wie in einem echten Buch.

function meadow(c, ph = 'day', { sun = true } = {}) {
  const g = ph === 'day' ? c.g : ph === 'evening' ? c.ge : c.gn;
  return sky(c.W, c.H, ph, { sunX: c.P ? 0.8 : 0.86, sunY: 0.13, body: sun })
    + (ph === 'day' ? at(c.W * 0.22, c.H * 0.13, 0.75, cloud(1)) + at(c.W * 0.62, c.H * 0.08, 0.5, cloud(1)) : '')
    + hills(c.W, c.H, g, SE, { far: 0.5, mid: 0.62, near: 0.76, seed: 5 })
    + grassTufts(c.W, c.H + 4, g.front, 7, 80);
}

function woods(c, { night = true, trunks = true, seed = 14, ray = 0.4 } = {}) {
  const ph = night ? 'night' : 'evening';
  let s = sky(c.W, c.H, ph, { body: false });
  s += `<rect x="-100" y="-50" width="${c.W + 200}" height="${c.H + 100}" fill="${night ? '#1B2440' : '#6E5E8C'}" opacity="${night ? 0.45 : 0.2}"/>`;
  s += forest(c.W, c.H, { night, seed, density: c.P ? 0.6 : 1 });
  if (night) s += `<path d="M${c.W * ray} -40L${c.W * (ray - 0.15)} ${c.H}H${c.W * (ray + 0.25)}L${c.W * (ray + 0.15)} -40Z" fill="#FFF6D8" opacity=".07"/>`;
  if (trunks) s += at(X(c, 0.06, 0.04), c.H * 1.02, 1, bigTrunk(1100, 120, night)) + at(X(c, 0.95, 0.97), c.H * 1.02, 1, bigTrunk(1100, 140, night));
  s += at(X(c, 0.18, 0.12), c.H * 0.97, 0.9, fern(1, night)) + at(X(c, 0.84, 0.9), c.H * 0.98, 1.1, fern(1, night));
  return s;
}

/* ------------------------------------------------------------ Seiten */

/** Glühwürmchen auf Seite 12: [x, y] quer, [x, y] hoch. */
const FIREFLY_SPOTS = [[0.2, 0.3, 0.18, 0.28], [0.36, 0.18, 0.4, 0.16], [0.55, 0.3, 0.7, 0.3], [0.72, 0.16, 0.24, 0.48], [0.82, 0.42, 0.8, 0.52], [0.62, 0.52, 0.56, 0.66]];

const MORNING = { theme: 'story_morning', amb: 'meadow' };
const POND = { theme: 'story_morning', amb: 'pond' };
const BROOK = { theme: 'story_brave', amb: 'brook' };
const DUSK = { theme: 'story_wood', amb: 'wood', fx: ['fireflies'] };
const WOOD = { theme: 'story_wood', amb: 'wood', night: true, fx: ['fireflies'] };
const FRIEND = { theme: 'story_friend', amb: 'wood', night: true, fx: ['fireflies'] };
const FEST = { theme: 'story_fest', amb: 'fest', fx: ['fireflies'] };
const NIGHT = { theme: 'night', amb: 'night', night: true, fx: ['fireflies'] };

const pages = [
  /* 1 ------------------------------------------------ Guten Morgen */
  {
    voice: 'tupfen_1',
    text: 'Guten Morgen, Tupfelland! Die Sonne kitzelt Tupf an der Nase. Tupf reckt sich und streckt sich, so hoch er nur kann. Dann hüpft er aus seinem Häuschen. Hopp! Der kleine Vogel singt: Tirili, tirili. „Guten Morgen, Vogel!“, ruft Tupf. Was für ein schöner Morgen.',
    mood: MORNING,
    draw: c => ({
      bg: sky(c.W, c.H, 'morning', { body: false }) + hills(c.W, c.H, c.g, SE, { far: 0.5, mid: 0.62, near: 0.76, seed: 5 }) + grassTufts(c.W, c.H + 4, c.g.front, 7, 80),
      art: T('sonne', `<g class="spin">${'<circle r="78" fill="url(#g-sun)"/>'}${Array.from({ length: 12 }, (_, i) => `<path d="M0 -96L8 -118L-8 -118Z" fill="#FFD66E" transform="rotate(${i * 30})"/>`).join('')}</g>`, X(c, 0.8, 0.78), c.H * 0.2, K(c))
        + at(X(c, 0.66, 0.66), c.H * 0.8, 1.05 * K(c), landmarkHaus(SE, false))
        + at(X(c, 0.12, 0.1), c.H * 0.9, 0.7, flowers(SE, 220, 4))
        + T('vogel', `<g class="bob">${birdSvg('#8EC5E8')}</g>`, X(c, 0.62, 0.58), c.H * 0.535, K(c))
        + T('tupf', tupf(), X(c, 0.3, 0.3), c.H * 0.88, 1.5 * K(c)),
    }),
    enter: c => {
      anim(c.el('sonne'), [{ transform: 'translateY(180px)', opacity: 0.4 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 2400, easing: 'ease-out' });
      anim(c.el('tupf'), [{ transform: 'scale(1,1)' }, { transform: 'scale(.92,1.14)', offset: 0.5 }, { transform: 'scale(1,1)' }], { duration: 1600, delay: 1200, easing: 'ease-in-out' });
    },
    taps: {
      tupf: (el, c) => { squash(el, 1); c.sfx('boing'); c.say('tupf_kichern'); },
      sonne: (el, c) => { pop(el, 1.15); c.sfx('sparkle'); c.burst(el, { kind: 'star', n: 12 }); },
      vogel: (el, c) => { anim(el, [{ transform: 'translate(0,0)' }, { transform: 'translate(-40px,-60px) rotate(-10deg)' }, { transform: 'translate(0,0)' }], { duration: 900, easing: 'ease-in-out' }); c.sfx('chirp'); },
    },
  },
  /* 2 ------------------------------------------------ Ein Tupfen fehlt */
  {
    voice: 'tupfen_2',
    text: 'Tupf schaut in die Pfütze. Da ist ja Tupf! Wie jeden Morgen zählt er seine Tupfen. Du kannst mitzählen! Eins, zwei, drei, vier, fünf. Fünf? Tupf zählt noch einmal. Eins, zwei, drei, vier, fünf. Oh nein! Ein Tupfen fehlt! Der große, runde Tupfen am Bauch ist weg.',
    mood: MORNING,
    draw: c => ({
      bg: meadow(c, 'day') + at(X(c, 0.85, 0.85), c.H * 0.86, 0.9, bush(c.g, SE, 4, 200)),
      art: `<g transform="translate(${X(c, 0.52, 0.5)} ${c.H * 0.9})">${T('pfuetze', puddle(c.P ? 440 : 560, tupf({ missing: true }), 'pf2'), 0, 0, 1)}</g>`
        + T('tupf', tupf({ mood: 'wow', missing: true }), X(c, 0.5, 0.5), c.H * 0.76, 1.55 * K(c))
        + at(X(c, 0.13, 0.12), c.H * 0.92, 0.7, flowers(SE, 200, 6)),
    }),
    state: () => ({ n: 0 }),
    taps: {
      tupf: (el, c) => countDots(el, c, c.state),
      pfuetze: (el, c) => {
        const r = el.querySelector('.ripple');
        anim(r, [{ opacity: 0.9, transform: 'scale(.4)' }, { opacity: 0, transform: 'scale(3)' }], { duration: 1100, easing: 'ease-out' });
        origin(r, '50%', '50%');
        c.sfx('plop');
      },
    },
  },
  /* 3 ------------------------------------------------ Traurig, dann entschlossen */
  {
    voice: 'tupfen_3',
    text: 'Tupf wird ganz traurig. Eine kleine Träne kullert über seine Wange. „Ohne meinen Tupfen bin ich doch nicht richtig Tupf“, schnieft er. Dann wischt er die Träne weg. „Ich gehe meinen Tupfen suchen“, sagt er. „Und wenn es ganz, ganz weit ist!“ Tupf holt tief Luft und hüpft los. Hopp, hopp, hopp.',
    mood: { theme: 'story_sad', amb: 'meadow' },
    draw: c => ({
      bg: meadow(c, 'day', { sun: false }) + `<rect x="-100" y="-50" width="${c.W + 200}" height="${c.H + 100}" fill="#8A9CC4" opacity=".18"/>`
        + at(X(c, 0.78, 0.82), c.H * 0.92, 1.25, tree(SE, c.g, { kind: 'round', seed: 21 })),
      art: at(X(c, 0.25, 0.2), c.H * 0.22, 0.9, cloud(1, '#E4E8F2'), 'float')
        + T('blaetter', [0, 1, 2, 3].map(i => `<g transform="translate(${i * 46 - 70} ${(i % 2) * 30})"><path d="M0 0C10 -14 26 -14 32 -4C22 4 8 6 0 0Z" fill="${['#9CCF8A', '#7DB877', '#F2B65A', '#A8D38E'][i]}"/></g>`).join(''), X(c, 0.66, 0.62), c.H * 0.5, 1.2)
        + T('tupf', tupf({ mood: 'sad', missing: true, tear: true }), X(c, 0.38, 0.38), c.H * 0.9, 1.7 * K(c)),
    }),
    enter: c => anim(c.el('blaetter'), [{ transform: 'translate(-60px,-40px) rotate(-12deg)' }, { transform: 'translate(0,0) rotate(0)' }], { duration: 2200, easing: 'ease-out' }),
    taps: {
      tupf: (el, c) => { wiggle(el, 3, 900); c.note('A4', { inst: 'glock', v: 0.25 }); c.note('F4', { inst: 'glock', v: 0.2, t: 0.25 }); },
      blaetter: (el, c) => { anim(el, [{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(-180px,-80px) rotate(-30deg)' }, { transform: 'translate(0,0) rotate(0)' }], { duration: 2000, easing: 'ease-in-out' }); c.sfx('whoosh', { dur: 0.9 }); },
    },
  },
  /* 4 ------------------------------------------------ Der Hase im Garten */
  {
    voice: 'tupfen_4',
    text: 'Im Garten sitzt der Hase und knabbert an einer Möhre. „Hase, hast du meinen Tupfen gesehen? Er ist rund und hell, wie ein kleiner Mond.“ Der Hase wackelt mit den Ohren. „Rund? Hier, nimm ein Radieschen!“ Das Radieschen ist rund. Aber es ist rot. Und es ist ein bisschen schmutzig. Tupf muss lachen. „Danke, Hase. Aber das ist kein Tupfen.“',
    mood: MORNING,
    draw: c => ({
      bg: meadow(c, 'day')
        + at(X(c, 0.5, 0.5), c.H * 0.74, c.P ? 1.3 : 2.2, fence(c.P ? 520 : 640, SE))
        + `<path d="M-50 ${c.H * 0.8}Q${c.W / 2} ${c.H * 0.76} ${c.W + 50} ${c.H * 0.8}V${c.H + 20}H-50Z" fill="#B98A5E"/>`
        + [0, 1, 2].map(row => `<path d="M-50 ${c.H * (0.84 + row * 0.055)}Q${c.W / 2} ${c.H * (0.82 + row * 0.055)} ${c.W + 50} ${c.H * (0.84 + row * 0.055)}" stroke="#A47650" stroke-width="10" fill="none" stroke-linecap="round"/>`).join('')
        + Array.from({ length: c.P ? 5 : 9 }, (_, i) => at(c.W * (0.06 + i / (c.P ? 4.6 : 8.6) * 0.9), c.H * 0.84, 0.55, carrot(1, i % 2 ? 6 : -6))).join(''),
      art: T('hase', ANIMALS.hase.draw() + `<g transform="translate(34 -70) rotate(-30)">${carrot(0.7)}</g>`, X(c, 0.66, 0.68), c.H * 0.92, 1.45 * K(c))
        + T('radieschen', radish(1.6), X(c, 0.5, 0.48), c.H * 0.86, K(c))
        + T('tupf', tupf({ missing: true }), X(c, 0.27, 0.24), c.H * 0.93, 1.35 * K(c)),
    }),
    taps: {
      hase: (el, c) => { anim(el.querySelector('.ears') || el, [{ transform: 'rotate(0)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(0)' }], { duration: 700 }); squash(el, 0.5); c.say('tb_hase'); },
      radieschen: (el, c) => { pop(el, 1.25); c.sfx('boing'); },
      tupf: (el, c) => { squash(el, 0.7); c.sfx('hmm'); },
    },
  },
  /* 5 ------------------------------------------------ Die Enten am Teich */
  {
    voice: 'tupfen_5',
    text: 'Am Teich schwimmt Mama Ente mit ihren drei Küken. „Habt ihr meinen Tupfen gesehen? Rund und hell, wie ein kleiner Mond?“ „Quak, quak!“ Die Küken tauchen unter. Blubb, blubb, blubb. Sie finden einen Kiesel, eine Feder und ein Blatt. Aber keinen Tupfen. „Tut uns leid“, piepsen die Küken.',
    mood: POND,
    draw: c => {
      const wy = c.H * 0.64;
      return {
        bg: meadow(c, 'day') + `<g transform="translate(-50 ${wy})">${water(c.W + 100, c.H - wy + 50, false, 4)}</g>`
          + `<path d="M-50 ${wy}Q${c.W * 0.5} ${wy - 26} ${c.W + 50} ${wy}" stroke="#86B97A" stroke-width="22" fill="none"/>`
          + at(X(c, 0.9, 0.92), wy + 30, 1, reeds(3, 170)) + at(X(c, 0.07, 0.06), wy + 40, 1, reeds(6, 150))
          + at(X(c, 0.84, 0.86), c.H * 0.9, 1, lilyPad(140)),
        art: T('mama', swimming(ANIMALS.ente.draw()), X(c, 0.42, 0.36), c.H * 0.79, 1.25 * K(c))
          + [0, 1, 2].map(i => T(`kueken${i}`, swimming(kueken()), X(c, 0.58 + i * 0.09, 0.6 + i * 0.12), c.H * (0.82 + (i % 2) * 0.05), K(c), 'bob')).join('')
          + `<g class="funde" opacity="0">${at(X(c, 0.6, 0.55), c.H * 0.68, 1, `<ellipse rx="16" ry="11" fill="#A9A2B6"/>`)}${at(X(c, 0.68, 0.7), c.H * 0.66, 1, `<path d="M-20 6C-6 -14 14 -16 22 -10C10 -4 -6 4 -20 6Z" fill="#fff"/>`)}${at(X(c, 0.77, 0.83), c.H * 0.68, 1, `<path d="M0 0C10 -14 26 -14 32 -4C22 4 8 6 0 0Z" fill="#7DB877"/>`)}</g>`
          + T('tupf', tupf({ missing: true }), X(c, 0.16, 0.14), c.H * 0.62, 1.05 * K(c)),
      };
    },
    taps: {
      mama: (el, c) => { wiggle(el, 5); c.sfx('chirp', { f: 500 }); },
      kueken0: (el, c) => dive(el, c),
      kueken1: (el, c) => dive(el, c),
      kueken2: (el, c) => dive(el, c),
      tupf: (el, c) => { squash(el, 0.6); c.sfx('boing'); },
    },
  },
  /* 6 ------------------------------------------------ Der Frosch hat etwas gesehen */
  {
    voice: 'tupfen_6',
    text: 'Da ruft der Frosch von seinem Seerosenblatt: „Quak! Ich habe etwas gesehen! Etwas Rundes, Helles. Es ist gerollt und gerollt, über den Bach bis in den Wald.“ Tupf hüpft vor Freude in die Luft, so hoch er kann. „Danke, lieber Frosch!“ Und schon ist er unterwegs.',
    mood: POND,
    draw: c => {
      const wy = c.H * 0.6;
      return {
        bg: meadow(c, 'day') + `<g transform="translate(-50 ${wy})">${water(c.W + 100, c.H - wy + 50, false, 9)}</g>`
          + `<path d="M-50 ${wy}Q${c.W * 0.5} ${wy - 26} ${c.W + 50} ${wy}" stroke="#86B97A" stroke-width="22" fill="none"/>`
          + at(X(c, 0.95, 0.94), wy + 40, 1, reeds(8, 170))
          // Fernsicht: hinter dem Teich der Wald, in den der Tupfen gerollt ist
          + `<g opacity=".85">${Array.from({ length: 6 }, (_, i) => at(X(c, 0.62 + i * 0.06, 0.55 + i * 0.08), c.H * 0.5, 0.45, tree(SE, { ...c.g, tree: '#5E8C6A', tree2: '#6E9E76' }, { kind: i % 2 ? 'pine' : 'round', seed: 30 + i }))).join('')}</g>`
          + `<path d="M${X(c, 0.55, 0.45)} ${c.H * 0.47}q40 -18 80 -6t90 -4" stroke="#fff" stroke-width="5" stroke-dasharray="2 16" stroke-linecap="round" fill="none" opacity=".8"/>`
          + at(X(c, 0.5, 0.42), c.H * 0.86, 1, lilyPad(160, false)) + at(X(c, 0.8, 0.82), c.H * 0.92, 1, lilyPad(120)),
        art: T('frosch', frog('#7DBB76', 1.5), X(c, 0.5, 0.42), c.H * 0.86, K(c))
          + T('tupf', tupf({ mood: 'wow', missing: true }), X(c, 0.2, 0.18), c.H * 0.6, 1.05 * K(c)),
      };
    },
    enter: c => anim(c.el('tupf'), [{ transform: 'translateY(0)' }, { transform: 'translateY(-90px)', offset: 0.4 }, { transform: 'translateY(0)' }], { duration: 900, delay: 9000 }),
    taps: {
      frosch: (el, c) => { const t = el.querySelector('.throat'); origin(t, '50%', '50%'); anim(t, [{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 500 }); c.sfx('croak'); c.say('tb_frosch'); },
      tupf: (el, c) => { squash(el, 1.1); c.sfx('boing'); },
    },
  },
  /* 7 ------------------------------------------------ Angst am Bach */
  {
    voice: 'tupfen_7',
    text: 'Doch am Bach bleibt Tupf stehen. Das Wasser gluckert und plätschert. Die Steine im Bach sind nass und glatt. Tupf wird ganz mulmig im Bauch. „Was ist, wenn ich ins Wasser plumpse?“ Tupf hüpft einen Schritt vor. Und wieder einen Schritt zurück. Hm. Was soll er nur machen?',
    mood: BROOK,
    draw: c => ({
      bg: meadow(c, 'day') + brook(c.W, c.H * 0.7, c.H * 0.16)
        + `<path d="M-50 ${c.H * 0.86}Q${c.W / 2} ${c.H * 0.84} ${c.W + 50} ${c.H * 0.86}V${c.H + 20}H-50Z" fill="${c.g.near}"/>`
        + `<g opacity=".9">${Array.from({ length: c.P ? 4 : 7 }, (_, i) => at(c.W * (0.08 + i * (c.P ? 0.28 : 0.14)), c.H * 0.6, 0.55, tree(SE, { ...c.g, tree: '#5E8C6A', tree2: '#6E9E76' }, { kind: i % 2 ? 'pine' : 'round', seed: 50 + i }))).join('')}</g>`,
      art: [0, 1, 2, 3].map(i => T(`stein${i}`, stone(c.P ? 90 : 120, i + 2), c.W * (c.P ? 0.18 + i * 0.22 : 0.3 + i * 0.14), c.H * (0.77 + (i % 2 ? 0.03 : 0)), 1)).join('')
        + T('wasser', `<rect x="-160" y="-30" width="320" height="60" fill="transparent"/><g class="splash" opacity="0">${[-30, 0, 30].map(x => `<circle cx="${x}" cy="0" r="10" fill="#fff"/>`).join('')}</g>`, X(c, 0.82, 0.8), c.H * 0.74, 1)
        + T('tupf', tupf({ mood: 'wow', missing: true }), X(c, 0.2, 0.26), c.H * 0.93, 1.25 * K(c)),
    }),
    taps: {
      tupf: (el, c) => { wiggle(el, 4, 800); c.sfx('hmm'); },
      wasser: (el, c) => { const s = el.querySelector('.splash'); anim(s, [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-50px)' }], { duration: 700 }); c.sfx('splash'); },
      stein0: (el, c) => stoneTap(el, c, 0), stein1: (el, c) => stoneTap(el, c, 1), stein2: (el, c) => stoneTap(el, c, 2), stein3: (el, c) => stoneTap(el, c, 3),
    },
  },
  /* 8 ------------------------------------------------ Schritt für Schritt */
  {
    voice: 'tupfen_8',
    text: 'Da paddelt das kleinste Küken heran. „Ich zeig dir, wie es geht! Immer nur ein Stein. Schritt für Schritt.“ Tupf atmet tief ein. Hopp, auf den ersten Stein. Hopp, auf den zweiten. Hopp, hopp, hopp! Geschafft! Tupf ist über den Bach gekommen.',
    mood: BROOK,
    draw: c => {
      const st = stonesFor(c);
      return {
        bg: meadow(c, 'day') + brook(c.W, c.H * 0.62, c.H * 0.22)
          + `<path d="M-50 ${c.H * 0.86}Q${c.W / 2} ${c.H * 0.84} ${c.W + 50} ${c.H * 0.86}V${c.H + 20}H-50Z" fill="${c.g.near}"/>`
          + st.map(([x, y], i) => T(`stein${i}`, stone(c.P ? 96 : 130, i + 5), x, y, 1)).join(''),
        art: T('kueken', swimming(kueken()), X(c, 0.5, 0.5), c.H * 0.79, 1.1 * K(c), 'bob')
          + `<g transform="translate(${st[0][0] - (c.P ? 90 : 150)} ${c.H * 0.6})"><g class="hopper">${at(0, 0, 1.05 * K(c), T('tupf', tupf({ missing: true }), 0, 0, 1))}</g></g>`,
      };
    },
    state: () => ({ at: -1 }),
    taps: {
      kueken: (el, c) => { squash(el, 0.6); c.say('tb_kueken2'); },
      tupf: (el, c) => { squash(el, 0.8); c.say('tb_mut'); },
      stein0: (el, c) => crossTo(c, 0), stein1: (el, c) => crossTo(c, 1), stein2: (el, c) => crossTo(c, 2), stein3: (el, c) => crossTo(c, 3), stein4: (el, c) => crossTo(c, 4),
    },
  },
  /* 9 ------------------------------------------------ Lotte, die Schnecke */
  {
    voice: 'tupfen_9',
    text: 'Am anderen Ufer kriecht eine Schnecke über ein Blatt. Ganz, ganz langsam. „Ich bin Lotte“, sagt sie. „Dein Tupfen ist hier vorbeigerollt. Schnell wie der Wind!“ „Na ja“, sagt Lotte und lächelt. „Für eine Schnecke ist alles schnell wie der Wind.“ Tupf kichert. „Danke, Lotte. Kommst du heute Abend zu mir? Dann feiern wir.“ „Ich komme“, sagt Lotte. „Aber es kann ein bisschen dauern.“',
    mood: { theme: 'story_morning', amb: 'meadow' },
    draw: c => ({
      bg: meadow(c, 'day') + at(X(c, 0.85, 0.86), c.H * 0.94, 1.4, tree(SE, c.g, { kind: 'round', seed: 9 }))
        + at(X(c, 0.1, 0.1), c.H * 0.92, 0.8, flowers(SE, 220, 11)),
      art: at(X(c, 0.5, 0.52), c.H * 0.9, c.P ? 1.6 : 2.2, `<path d="M-120 0C-100 -40 60 -50 130 -10C60 10 -60 12 -120 0Z" fill="#7DB877"/><path d="M-110 -2C-40 -20 60 -22 122 -10" stroke="#5E9B62" stroke-width="4" fill="none"/>`)
        + `<path d="M${X(c, 0.3, 0.2)} ${c.H * 0.86}C${X(c, 0.4, 0.36)} ${c.H * 0.85} ${X(c, 0.46, 0.44)} ${c.H * 0.87} ${X(c, 0.52, 0.5)} ${c.H * 0.86}" stroke="#E9F3F7" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>`
        + T('lotte', lotte(), X(c, 0.56, 0.58), c.H * 0.86, 1.5 * K(c))
        + T('tupf', tupf({ missing: true }), X(c, 0.24, 0.24), c.H * 0.93, 1.3 * K(c)),
    }),
    taps: {
      lotte: (el, c) => { anim(el, [{ transform: 'translateX(0)' }, { transform: 'translateX(14px)' }], { duration: 3000, easing: 'ease-in-out', fill: 'forwards' }); c.say('tb_lotte'); },
      tupf: (el, c) => { squash(el, 0.7); c.sfx('boing'); },
    },
  },
  /* 10 ----------------------------------------------- Am Waldrand */
  {
    voice: 'tupfen_10',
    text: 'Nun steht Tupf am Waldrand. Die Bäume sind hoch, viel höher als sein Häuschen. Die Sonne geht schon schlafen, und zwischen den Stämmen wird es dunkel. Tupf macht sich ganz klein. „Da drinnen ist es so dunkel“, flüstert er. „Ich traue mich nicht.“',
    mood: DUSK,
    draw: c => ({
      bg: sky(c.W, c.H, 'evening', { body: false })
        + T('sonne', '<circle r="80" fill="url(#g-sun)"/><circle r="130" fill="url(#g-glow)" opacity=".6"/>', X(c, 0.2, 0.22), c.H * 0.5, 1)
        + forest(c.W, c.H, { night: false, seed: 3, density: c.P ? 0.6 : 1 })
        + at(X(c, 0.66, 0.7), c.H * 0.98, 1, bigTrunk(900, 110)) + at(X(c, 0.88, 0.95), c.H * 0.99, 1, bigTrunk(1000, 130))
        + `<path d="M-50 ${c.H * 0.84}Q${c.W / 2} ${c.H * 0.8} ${c.W + 50} ${c.H * 0.84}V${c.H + 20}H-50Z" fill="${c.ge.near}"/>`
        + grassTufts(c.W, c.H + 4, c.ge.front, 7, 80),
      art: T('baum', `<rect x="-90" y="-500" width="180" height="500" fill="transparent"/>`, X(c, 0.66, 0.7), c.H * 0.98, 1)
        + T('tupf', tupf({ mood: 'wow', missing: true }), X(c, 0.4, 0.38), c.H * 0.95, 1.0 * K(c)),
    }),
    enter: c => anim(c.el('sonne'), [{ transform: 'translateY(0)' }, { transform: 'translateY(160px)' }], { duration: 12000, easing: 'ease-in', fill: 'forwards' }),
    taps: {
      tupf: (el, c) => { anim(el, [{ transform: 'scale(1)' }, { transform: 'scale(.86,.8)' }, { transform: 'scale(1)' }], { duration: 900 }); c.sfx('hmm'); },
      baum: (el, c) => { c.sfx('rustle'); c.burst(el, { kind: 'dots', n: 10, colors: ['#7DB877', '#5E8C6A', '#F2B65A'] }); },
      sonne: (el, c) => { pop(el, 1.1); c.sfx('chime'); },
    },
  },
  /* 11 ----------------------------------------------- Die Eule */
  {
    voice: 'tupfen_11',
    text: 'Schuhu! Auf einem dicken Ast sitzt die Eule. „Hab keine Angst, kleiner Tupf. Im Dunkeln ist es nur dunkel. Die Bäume sind dieselben Bäume wie am Tag. Und schau einmal genau hin: Du bist nicht allein.“ Tupf schaut genau hin. Was blinkt denn da?',
    mood: WOOD,
    draw: c => {
      const bx = X(c, 0.62, 0.58);
      return {
        bg: woods(c, { night: true, seed: 21, ray: 0.3 })
          + `<path d="M${X(c, 0.95, 0.97)} ${c.H * 0.42}C${bx + 160} ${c.H * 0.44} ${bx - 60} ${c.H * 0.44} ${bx - 200} ${c.H * 0.4}" stroke="#3A2E3A" stroke-width="34" fill="none" stroke-linecap="round"/>`
          + `<path d="M${bx - 120} ${c.H * 0.42}q-30 -30 -70 -40" stroke="#3A2E3A" stroke-width="14" fill="none" stroke-linecap="round"/>`,
        art: T('mond', '<circle r="60" fill="url(#g-moon)"/><circle r="120" fill="url(#g-glow)" opacity=".4"/>', X(c, 0.3, 0.28), c.H * 0.15, 0.9)
          + T('eule', ANIMALS.eule.draw(), bx, c.H * 0.42 - 14, 1.15 * K(c))
          + [[0.4, 0.55], [0.78, 0.62], [0.25, 0.7]].map(([x, y], i) => at(c.W * x, c.H * y, 0.7, `<g class="float" style="animation-delay:${-i}s">${firefly(true)}</g>`)).join('')
          + T('tupf', tupf({ mood: 'wow', missing: true }), X(c, 0.32, 0.3), c.H * 0.92, 1.15 * K(c)),
      };
    },
    taps: {
      eule: (el, c) => { const w = el.querySelectorAll('.wing-l, .wing-r'); w.forEach((x, i) => { origin(x, i ? '0%' : '100%', '20%'); anim(x, [{ transform: 'rotate(0)' }, { transform: `rotate(${i ? -25 : 25}deg)` }, { transform: 'rotate(0)' }], { duration: 500, iterations: 2 }); }); c.say('tb_eule'); },
      mond: (el, c) => { pop(el, 1.1); c.sfx('chime'); },
      tupf: (el, c) => { squash(el, 0.6); c.sfx('hmm'); },
    },
  },
  /* 12 ----------------------------------------------- Glühwürmchen */
  {
    voice: 'tupfen_12',
    text: 'Plötzlich leuchtet ein kleines Licht. Und noch eins. Und noch eins! Die Glühwürmchen sind aufgewacht. Sie tanzen um Tupf herum und machen ihm den Weg hell. Tupf lächelt. Mit so vielen kleinen Lichtern ist der Wald gar nicht mehr gruselig. Er ist sogar ein bisschen schön.',
    mood: WOOD,
    draw: c => ({
      bg: woods(c, { night: true, seed: 8, ray: 0.45 })
        + `<path d="M${X(c, 0.1, 0.05)} ${c.H}C${X(c, 0.3, 0.3)} ${c.H * 0.86} ${X(c, 0.6, 0.7)} ${c.H * 0.84} ${X(c, 0.9, 0.95)} ${c.H * 0.7}" stroke="#5E5A4A" stroke-width="70" fill="none" stroke-linecap="round" opacity=".6"/>`
        + at(X(c, 0.74, 0.8), c.H * 0.92, 1, mushroom('#E0674E', 1.1)) + at(X(c, 0.79, 0.88), c.H * 0.94, 1, mushroom('#F2B65A', 0.8)),
      art: FIREFLY_SPOTS.map(([x, y, xp, yp], i) => T(`gw${i}`, `<g class="float" style="animation-delay:${-i * 1.3}s">${firefly(false, 1.3)}</g>`, X(c, x, xp), c.H * (c.P ? yp : y), K(c))).join('')
        + T('tupf', tupf({ missing: true }), X(c, 0.4, 0.42), c.H * 0.9, 1.2 * K(c)),
    }),
    state: () => ({ lit: new Set() }),
    taps: Object.fromEntries([
      ...FIREFLY_SPOTS.map((_, i) => [`gw${i}`, (el, c) => {
        const glow = el.querySelector('.ff-glow');
        anim(glow, [{ opacity: 0.15 }, { opacity: 1 }], { duration: 400, fill: 'forwards' });
        el.querySelector('.ff-tail ellipse')?.setAttribute('fill', '#FFF2A0');
        if (!c.state.lit.has(i)) {
          c.state.lit.add(i);
          c.note(['C5', 'D5', 'E5', 'G5', 'A5', 'C6'][c.state.lit.size - 1], { inst: 'glock', v: 0.4 });
          if (c.state.lit.size === FIREFLY_SPOTS.length) { c.sfx('joy'); c.burst(c.el('tupf'), { kind: 'star', n: 18 }); c.say('tb_licht'); }
        } else c.sfx('sparkle');
        squash(el, 0.4);
      }]),
      ['tupf', (el, c) => { squash(el, 0.8); c.say('tupf_kichern'); }],
    ]),
  },
  /* 13 ----------------------------------------------- Es raschelt */
  {
    voice: 'tupfen_13',
    text: 'Da raschelt es im Laub. Rasch, rasch, rasch. Ein Blätterhaufen bewegt sich! Und dann hört Tupf etwas. Schnief. Schnief. Da weint ja jemand! Tupf nimmt seinen ganzen Mut zusammen und schaut nach.',
    mood: WOOD,
    draw: c => ({
      bg: woods(c, { night: true, seed: 33, ray: 0.55 }),
      art: T('laub', leafPile(c.P ? 280 : 360, 7), X(c, 0.62, 0.62), c.H * 0.9, 1, 'rustle-me')
        + T('tupf', tupf({ mood: 'wow', missing: true }), X(c, 0.26, 0.26), c.H * 0.92, 1.15 * K(c)),
    }),
    enter: c => {
      const el = c.el('laub');
      anim(el, [{ transform: 'translateX(0) rotate(0)' }, { transform: 'translateX(-6px) rotate(-1.5deg)' }, { transform: 'translateX(6px) rotate(1.5deg)' }, { transform: 'translateX(0) rotate(0)' }], { duration: 600, delay: 900, iterations: 3 });
    },
    taps: {
      laub: (el, c) => { wiggle(el, 3, 700); c.sfx('rustle'); c.burst(el, { kind: 'dots', n: 12, colors: ['#E39150', '#F2B65A', '#D9704A', '#C9A04E'] }); },
      tupf: (el, c) => { anim(el, [{ transform: 'translateX(0)' }, { transform: 'translateX(24px)' }, { transform: 'translateX(0)' }], { duration: 900 }); c.sfx('hmm'); },
    },
  },
  /* 14 ----------------------------------------------- Pieks */
  {
    voice: 'tupfen_14',
    text: 'Unter den Blättern liegt eine kleine, stachelige Kugel. „Hallo“, sagt Tupf ganz leise. „Ich bin Tupf. Warum weinst du denn?“ Langsam schaut ein Näschen heraus. Dann ein Auge. Dann zwei. „Ich bin Pieks“, sagt der kleine Igel. Und er schnieft noch einmal ganz leise.',
    mood: FRIEND,
    draw: c => ({
      bg: woods(c, { night: true, seed: 33, ray: 0.55 }) + at(X(c, 0.8, 0.82), c.H * 0.94, 0.7, leafPile(260, 3)),
      art: T('pieks', pieks({ mood: 'ball' }), X(c, 0.62, 0.64), c.H * 0.9, 1.5 * K(c))
        + T('tupf', tupf({ missing: true }), X(c, 0.3, 0.26), c.H * 0.92, 1.25 * K(c)),
    }),
    enter: c => {
      // nach dem Satz „Langsam schaut ein Näschen heraus“ rollt sich Pieks von allein auf
      c.later(10500, () => unroll(c.el('pieks'), c, false));
    },
    taps: {
      pieks: (el, c) => unroll(el, c, true),
      tupf: (el, c) => { squash(el, 0.5); c.sfx('hmm'); },
    },
  },
  /* 15 ----------------------------------------------- Keine Freunde */
  {
    voice: 'tupfen_15',
    text: '„Alle laufen vor mir weg“, schnieft Pieks. „Weil ich so pieksig bin. Ich habe keinen einzigen Freund.“ Tupf setzt sich neben ihn. Ganz nah, aber nicht zu nah, wegen der Stacheln. „Ich laufe nicht weg“, sagt Tupf. „Ich bleibe hier bei dir.“ Da hört Pieks auf zu weinen.',
    mood: FRIEND,
    draw: c => ({
      bg: woods(c, { night: true, seed: 41, ray: 0.42 }) + at(X(c, 0.5, 0.5), c.H * 0.94, 1.6, `<ellipse rx="220" ry="40" fill="#3E5A4E" opacity=".6"/>`),
      art: T('pieks', pieks({ mood: 'sad' }), X(c, 0.6, 0.66), c.H * 0.9, 1.5 * K(c))
        + T('tupf', tupf({ missing: true }), X(c, 0.36, 0.32), c.H * 0.92, 1.3 * K(c))
        + at(X(c, 0.5, 0.5), c.H * 0.3, 1, `<g class="heart" opacity="0"><path d="M0 18C-30 -4 -26 -30 -8 -30C0 -30 0 -22 0 -22C0 -22 0 -30 8 -30C26 -30 30 -4 0 18Z" fill="#EE7B6A"/></g>`),
    }),
    taps: {
      pieks: (el, c) => { squash(el, 0.4); c.sfx('hmm'); },
      tupf: (el, c) => {
        squash(el, 0.6); c.sfx('chime');
        const h = c.q('.heart'); origin(h, '50%', '50%');
        anim(h, [{ opacity: 0, transform: 'translateY(30px) scale(.5)' }, { opacity: 1, transform: 'translateY(0) scale(1.2)', offset: 0.4 }, { opacity: 0, transform: 'translateY(-60px) scale(1)' }], { duration: 1800 });
      },
    },
  },
  /* 16 ----------------------------------------------- Der Schatz */
  {
    voice: 'tupfen_16',
    text: 'Da strahlt Pieks. „Darf ich dir meinen Schatz zeigen? Heute Morgen ist ein kleiner Mond zu mir gerollt. Rund und hell. Er steckt auf meinen Stacheln, schau!“ Tupf macht große Augen. „Das ist kein Mond. Das ist mein Tupfen!“',
    mood: FRIEND,
    draw: c => ({
      bg: woods(c, { night: true, seed: 41, ray: 0.42 }) + at(X(c, 0.14, 0.1), c.H * 0.93, 1, mushroom('#E0674E', 0.9)),
      art: T('pieks', pieks({ mood: 'happy', dot: true }), X(c, 0.6, 0.64), c.H * 0.9, 1.7 * K(c))
        + T('tupf', tupf({ mood: 'wow', missing: true }), X(c, 0.3, 0.26), c.H * 0.92, 1.3 * K(c)),
    }),
    enter: c => { const d = c.q('.pieks-dot .lost-dot'); origin(d, '50%', '50%'); anim(d, [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 1600, iterations: 3, delay: 2500 }); },
    taps: {
      pieks: (el, c) => { const d = el.querySelector('.pieks-dot .lost-dot'); origin(d, '50%', '50%'); pop(d, 1.5); c.sfx('sparkle'); c.burst(d, { kind: 'star', n: 12 }); },
      tupf: (el, c) => { squash(el, 1); c.say('tb_tupfen'); },
    },
  },
  /* 17 ----------------------------------------------- Zurückgeben */
  {
    voice: 'tupfen_17',
    text: 'Pieks wird ganz still. „Dann ist er gar nicht für mich“, sagt er leise. Vorsichtig zupft er den Tupfen von seinen Stacheln. „Hier, Tupf. Er gehört dir.“ Tupf drückt den Tupfen an seinen Bauch. Klick! Da sitzt er wieder, genau an seinem Platz. „Danke, Pieks“, sagt Tupf. „Das war sehr lieb von dir.“',
    mood: FRIEND,
    draw: c => ({
      bg: woods(c, { night: true, seed: 41, ray: 0.42 }) + at(X(c, 0.14, 0.1), c.H * 0.93, 1, mushroom('#E0674E', 0.9)),
      art: T('pieks', pieks({ mood: 'shy' }), X(c, 0.62, 0.66), c.H * 0.9, 1.5 * K(c))
        + T('tupf', `<g class="t-missing">${tupf({ missing: true })}</g><g class="t-whole" opacity="0">${tupf()}</g>`, X(c, 0.32, 0.28), c.H * 0.92, 1.3 * K(c))
        + T('punkt', lostDot(18), X(c, 0.5, 0.48), c.H * 0.66, 1.4 * K(c)),
    }),
    state: () => ({ done: false }),
    enter: c => { c.later(14000, () => giveBack(c)); },
    taps: {
      punkt: (el, c) => giveBack(c),
      pieks: (el, c) => { squash(el, 0.4); c.sfx('hmm'); },
      tupf: (el, c) => { squash(el, 0.6); if (c.state.done) c.say('tupf_kichern'); else giveBack(c); },
    },
  },
  /* 18 ----------------------------------------------- Freunde */
  {
    voice: 'tupfen_18',
    text: 'Tupf zählt: Eins, zwei, drei, vier, fünf, sechs. Alle Tupfen sind wieder da! Aber Pieks schaut auf den Boden. Da hat Tupf eine Idee. „Pieks, willst du mein Freund sein? Komm mit nach Tupfelland!“ Pieks nickt so doll, dass alle seine Stacheln wackeln.',
    mood: { theme: 'story_friend', amb: 'wood', night: true, fx: ['fireflies'] },
    draw: c => ({
      bg: woods(c, { night: true, seed: 52, ray: 0.35 }) + [[0.2, 0.3], [0.5, 0.2], [0.75, 0.35], [0.35, 0.5]].map(([x, y], i) => at(c.W * x, c.H * y, 0.6, `<g class="float" style="animation-delay:${-i * 1.5}s">${firefly(true)}</g>`)).join(''),
      art: T('tupf', tupf(), X(c, 0.34, 0.3), c.H * 0.92, 1.45 * K(c))
        + T('pieks', pieks({ mood: 'happy' }), X(c, 0.64, 0.68), c.H * 0.9, 1.5 * K(c)),
    }),
    state: () => ({ n: 0 }),
    taps: {
      tupf: (el, c) => countDots(el, c, c.state),
      pieks: (el, c) => { anim(el, [{ transform: 'rotate(0)' }, { transform: 'rotate(-6deg) translateY(-10px)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(0)' }], { duration: 700 }); c.sfx('rustle'); c.say('tb_pieks_kitzel'); },
    },
  },
  /* 19 ----------------------------------------------- Zu zweit zurück */
  {
    voice: 'tupfen_19',
    text: 'Zusammen gehen die beiden durch den Wald. Pieks kennt jeden Weg, und die Glühwürmchen leuchten. Doch am Bach bleibt Pieks stehen. Jetzt zeigt Tupf, wie es geht: „Immer nur ein Stein.“ Hopp, hopp, hopp! Geschafft! Zu zweit ist man viel mutiger.',
    mood: { theme: 'story_brave', amb: 'brook', night: true, fx: ['fireflies'] },
    draw: c => {
      const st = stonesFor(c);
      return {
        bg: sky(c.W, c.H, 'night', { sunX: c.P ? 0.8 : 0.86, sunY: 0.13 }) + hills(c.W, c.H, c.gn, SE, { far: 0.5, mid: 0.6, near: 0.74, seed: 9 })
          + brook(c.W, c.H * 0.62, c.H * 0.22, true)
          + `<path d="M-50 ${c.H * 0.86}Q${c.W / 2} ${c.H * 0.84} ${c.W + 50} ${c.H * 0.86}V${c.H + 20}H-50Z" fill="${c.gn.near}"/>`
          + st.map(([x, y], i) => at(x, y, 1, stone(c.P ? 96 : 130, i + 5))).join(''),
        art: T('tupf', tupf(), st[2][0] - 40, st[2][1] + 10, 0.95 * K(c))
          + T('pieks', pieks({ mood: 'happy' }), st[1][0] - 20, st[1][1] + 10, 1.0 * K(c))
          + [[0.3, 0.42], [0.62, 0.35], [0.8, 0.5]].map(([x, y], i) => at(c.W * x, c.H * y, 0.7, `<g class="float" style="animation-delay:${-i * 1.1}s">${firefly(true)}</g>`)).join(''),
      };
    },
    taps: {
      tupf: (el, c) => { anim(el, [{ transform: 'translateY(0)' }, { transform: 'translateY(-70px)' }, { transform: 'translateY(0)' }], { duration: 500 }); c.note('E5', { inst: 'glock', v: 0.35 }); },
      pieks: (el, c) => { anim(el, [{ transform: 'translateY(0)' }, { transform: 'translateY(-60px)' }, { transform: 'translateY(0)' }], { duration: 500 }); c.note('C5', { inst: 'glock', v: 0.35 }); },
    },
  },
  /* 20 ----------------------------------------------- Ankunft in Tupfelland */
  {
    voice: 'tupfen_20',
    text: 'In Tupfelland warten schon alle. „Oh, ein Igel“, ruft der Hase und hüpft ein Stück zurück. „Der pikst doch!“ Tupf lacht. „Pieks ist außen ein bisschen pieksig. Aber innen ist er ganz weich und lieb. Das ist Pieks. Mein neuer Freund.“',
    mood: { theme: 'story_friend', amb: 'meadow', fx: ['fireflies'] },
    draw: c => ({
      bg: meadow(c, 'evening', { sun: false }) + at(X(c, 0.84, 0.86), c.H * 0.74, 0.8 * K(c), landmarkHaus(SE, true)),
      art: T('hase', ANIMALS.hase.draw(), X(c, 0.78, 0.76), c.H * 0.86, 1.15 * K(c))
        + T('ente', ANIMALS.ente.draw(), X(c, 0.64, 0.6), c.H * 0.93, 0.95 * K(c))
        + T('pieks', pieks({ mood: 'shy' }), X(c, 0.44, 0.4), c.H * 0.92, 1.25 * K(c))
        + T('tupf', tupf(), X(c, 0.22, 0.2), c.H * 0.9, 1.25 * K(c)),
    }),
    enter: c => anim(c.el('hase'), [{ transform: 'translateX(0)' }, { transform: 'translateX(30px) translateY(-60px)', offset: 0.5 }, { transform: 'translateX(50px)' }], { duration: 700, delay: 3200, fill: 'forwards', easing: 'ease-out' }),
    taps: {
      hase: (el, c) => { squash(el, 0.8); c.sfx('boing'); },
      ente: (el, c) => { wiggle(el, 6); c.sfx('chirp', { f: 520 }); },
      pieks: (el, c) => { pop(el, 1.08); c.say('tb_pieks_hallo'); },
      tupf: (el, c) => { squash(el, 0.8); c.say('tupf_kichern'); },
    },
  },
  /* 21 ----------------------------------------------- Das Tupfen-Fest */
  {
    voice: 'tupfen_21',
    text: 'Das muss gefeiert werden! Die Frösche singen, die Enten tanzen, und der Hase bringt Möhren für alle. Tupf hat noch eine Idee. Mit Beerensaft malt er Pieks bunte Tupfen auf die Stacheln. Rot, gelb und blau. „Jetzt sind wir Tupfen-Freunde“, ruft Pieks. Und er dreht sich im Kreis, damit alle seine bunten Tupfen sehen können.',
    mood: FEST,
    draw: c => ({
      bg: meadow(c, 'evening', { sun: false }) + garland(-20, c.H * 0.12, c.W + 20, c.H * 0.1, 70, c.P ? 5 : 8),
      art: [0, 1].map(i => T(`frosch${i}`, frog(i ? '#9CCF8A' : '#7DBB76', 0.95), X(c, 0.08 + i * 0.12, 0.1 + i * 0.2), c.H * (0.72 + i * 0.03), K(c))).join('')
        + T('ente', `<g class="dance">${ANIMALS.ente.draw()}</g>`, X(c, 0.86, 0.84), c.H * 0.76, 0.85 * K(c))
        + at(X(c, 0.73, 0.72), c.H * 0.8, 0.9 * K(c), ANIMALS.hase.draw() + `<g transform="translate(-40 -60) rotate(20)">${carrot(0.7)}</g>`)
        + at(X(c, 0.46, 0.5), c.H * 0.95, 0.9 * K(c), berryBowl(1))
        + T('pieks', pieks({ mood: 'happy', painted: true }), X(c, 0.6, 0.64), c.H * 0.9, 1.35 * K(c))
        + T('tupf', tupf(), X(c, 0.3, 0.27), c.H * 0.94, 1.3 * K(c)),
    }),
    state: () => ({ n: 0 }),
    taps: {
      frosch0: (el, c) => sing(el, c, 0), frosch1: (el, c) => sing(el, c, 1),
      ente: (el, c) => { anim(el, [{ transform: 'rotate(0)' }, { transform: 'rotate(-10deg)' }, { transform: 'rotate(10deg)' }, { transform: 'rotate(-10deg)' }, { transform: 'rotate(0)' }], { duration: 900 }); c.sfx('chirp', { f: 500 }); },
      pieks: (el, c) => { squash(el, 0.6); c.sfx('sparkle'); c.burst(el, { kind: 'dots', n: 14, colors: ['#EE7B6A', '#F7D774', '#8EC5E8', '#F4A6B8', '#9CCF8A'] }); c.say('tb_freunde'); },
      tupf: (el, c) => { squash(el, 1); c.sfx('joy'); },
    },
  },
  /* 22 ----------------------------------------------- Lotte kommt */
  {
    voice: 'tupfen_22',
    text: 'Ganz zum Schluss kommt noch jemand angekrochen. Es ist Lotte, die Schnecke. „Bin ich zu spät?“, fragt sie. „Nein“, rufen alle. „Du kommst genau richtig!“ Denn jetzt geht der Mond auf. Rund und hell. Fast wie ein großer Tupfen. Und alle schauen zusammen in den Himmel.',
    mood: { theme: 'story_fest', amb: 'fest', fx: ['fireflies'] },
    draw: c => ({
      bg: sky(c.W, c.H, 'evening', { body: false })
        + T('mond', '<circle r="70" fill="url(#g-moon)"/><circle r="150" fill="url(#g-glow)" opacity=".5"/>', X(c, 0.72, 0.7), c.H * 0.24, 1)
        + hills(c.W, c.H, c.ge, SE, { far: 0.52, mid: 0.64, near: 0.78, seed: 5 }) + grassTufts(c.W, c.H + 4, c.ge.front, 7, 80)
        + garland(-20, c.H * 0.08, c.W + 20, c.H * 0.06, 50, c.P ? 4 : 7),
      art: at(X(c, 0.42, 0.36), c.H * 0.86, 0.95 * K(c), tupf())
        + at(X(c, 0.56, 0.58), c.H * 0.86, 1 * K(c), pieks({ mood: 'happy', painted: true }))
        + at(X(c, 0.28, 0.12), c.H * 0.84, 0.8 * K(c), ANIMALS.hase.draw())
        + at(X(c, 0.68, 0.84), c.H * 0.84, 0.75 * K(c), ANIMALS.ente.draw())
        + T('lotte', lotte(), X(c, 0.18, 0.3), c.H * 0.97, 1.2 * K(c)),
    }),
    enter: c => {
      anim(c.el('lotte'), [{ transform: 'translateX(-220px)' }, { transform: 'translateX(0)' }], { duration: 6000, easing: 'ease-out' });
      anim(c.el('mond'), [{ transform: 'translateY(260px)' }, { transform: 'translateY(0)' }], { duration: 9000, delay: 8000, easing: 'ease-out', fill: 'backwards' });
    },
    taps: {
      lotte: (el, c) => { anim(el, [{ transform: 'translateX(0)' }, { transform: 'translateX(10px)' }], { duration: 2500, fill: 'forwards' }); c.say('tb_lotte'); },
      mond: (el, c) => { pop(el, 1.08); c.say('mond'); },
    },
  },
  /* 23 ----------------------------------------------- Gute Nacht */
  {
    voice: 'tupfen_23',
    text: 'Es wird Nacht in Tupfelland. Am Himmel blinkt der kleine Stern, als wollte er Hallo sagen. Pieks kuschelt sich in ein weiches Blätterbett vor Tupfs Häuschen. Er ist müde, aber glücklich. Gute Nacht, Pieks. Gute Nacht, Tupf. Ein Tupfen kann verloren gehen. Aber ein Freund, der bleibt.',
    mood: NIGHT,
    draw: c => ({
      bg: sky(c.W, c.H, 'night', { body: false }) + hills(c.W, c.H, c.gn, SE, { far: 0.5, mid: 0.62, near: 0.76, seed: 5 }) + grassTufts(c.W, c.H + 4, c.gn.front, 7, 80),
      art: T('stern', `<g class="twinkle-soft">${littleStar('happy', 0.9)}</g>`, X(c, 0.24, 0.26), c.H * 0.2, 1)
        + T('haus', landmarkHaus(SE, true), X(c, 0.55, 0.5), c.H * 0.84, 1.15 * K(c))
        + at(X(c, 0.78, 0.74), c.H * 0.93, 1.2 * K(c), leafPile(220, 12))
        + T('pieks', pieks({ mood: 'sleep', painted: true }), X(c, 0.78, 0.74), c.H * 0.9, 0.95 * K(c))
        + `<g class="zzz" opacity="0" transform="translate(${X(c, 0.82, 0.8)} ${c.H * 0.7})"><text font-size="44" font-weight="700" fill="#FFF6E6" font-family="system-ui, sans-serif">z</text><text x="26" y="-30" font-size="32" font-weight="700" fill="#FFF6E6" font-family="system-ui, sans-serif">z</text></g>`
        + T('tupf', tupf({ mood: 'sleep' }), X(c, 0.28, 0.24), c.H * 0.93, 1.25 * K(c)),
    }),
    taps: {
      stern: (el, c) => { pop(el, 1.2); c.sfx('chime'); c.burst(el, { kind: 'star', n: 14 }); c.say('tb_stern'); },
      haus: (el, c) => { const w = el.querySelectorAll('circle[fill="#FFE38A"]'); w.forEach(x => anim(x, [{ fill: '#FFE38A' }, { fill: '#BFC6E6' }, { fill: '#FFE38A' }], { duration: 1400 })); c.sfx('pop'); },
      pieks: (el, c) => { const z = c.q('.zzz'); anim(z, [{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'translateY(0)', offset: 0.3 }, { opacity: 0, transform: 'translateY(-40px)' }], { duration: 1800 }); c.sfx('hmm'); },
      tupf: (el, c) => { anim(el, [{ transform: 'scale(1)' }, { transform: 'scale(1.03,.97)' }, { transform: 'scale(1)' }], { duration: 1400 }); c.sfx('hmm'); },
    },
  },
];

/* ------------------------------------------------------------ Seitenlogik */


function birdSvg(col) {
  return `<g>${E2(0, -14, 22, 16, col)}<circle cx="16" cy="-26" r="12" fill="${col}"/><path d="M26 -28l12 4-12 4z" fill="#F3A65A"/><circle cx="19" cy="-29" r="3" fill="${INK}"/>
    <path d="M-6 -20C-16 -36 -30 -36 -36 -26C-26 -22 -16 -18 -6 -14Z" fill="${darken(col, 0.15)}"/><path d="M-20 -8l-16 4 14 4z" fill="${darken(col, 0.15)}"/></g>`;
}
function E2(cx, cy, rx, ry, fill) { return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/>`; }

/** Figur, die im Wasser schwimmt: unterer Teil verschwindet hinter einer Wellenkante. */
function swimming(inner) {
  return `<g>${inner}</g><path d="M-90 -18q15 -8 30 0t30 0t30 0t30 0t30 0t30 0V20H-90Z" fill="#7FBFD0"/><path d="M-90 -18q15 -8 30 0t30 0t30 0t30 0t30 0t30 0" stroke="#fff" stroke-width="4" fill="none" opacity=".6"/>`;
}

function dive(el, c) {
  anim(el, [{ transform: 'translateY(0)' }, { transform: 'translateY(40px)', opacity: 0.2, offset: 0.4 }, { transform: 'translateY(40px)', opacity: 0.2, offset: 0.6 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 1300 });
  c.sfx('bubble');
  c.later(500, () => c.sfx('bubble', { f: 500 }));
  const f = c.q('.funde');
  anim(f, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 900, fill: 'forwards' });
  c.say('tb_kueken');
}

function stoneTap(el, c, i) {
  anim(el, [{ transform: 'translateY(0)' }, { transform: 'translateY(6px)' }, { transform: 'translateY(0)' }], { duration: 300 });
  c.note(['C5', 'E5', 'G5', 'C6'][i], { inst: 'mallet', v: 0.4 });
}

function stonesFor(c) {
  const n = 5;
  return Array.from({ length: n }, (_, i) => [c.W * (c.P ? 0.2 + i * 0.15 : 0.28 + i * 0.11), c.H * (0.72 + (i % 2 ? 0.05 : 0))]);
}

/** Seite 8: Tupf hüpft Stein für Stein über den Bach (in beliebiger Reihenfolge antippbar). */
function crossTo(c, i) {
  const hop = c.q('.hopper');
  const st = stonesFor(c);
  const base = [st[0][0] - (c.P ? 90 : 150), c.H * 0.6];
  const target = i >= st.length ? [c.W * (c.P ? 0.92 : 0.9) - base[0], -40] : [st[i][0] - base[0], st[i][1] - base[1] + 6];
  const from = c.state.pos || [0, 0];
  hopTo(hop, from, target);
  c.state.pos = target;
  c.note(['C5', 'D5', 'E5', 'G5', 'A5'][Math.min(i, 4)], { inst: 'glock', v: 0.4 });
  c.later(260, () => c.sfx('plop'));
  if (i === st.length - 1) c.later(600, () => { c.sfx('joy'); c.burst(c.el('tupf'), { kind: 'star', n: 16 }); c.say('tb_mut'); });
}

/** Seite 14: Pieks rollt sich auf. */
function unroll(el, c, byTap) {
  if (c.state.unrolled) { squash(el, 0.4); if (byTap) c.say('tb_pieks_hallo'); return; }
  c.state.unrolled = true;
  anim(el, [{ transform: 'rotate(0) scale(1)' }, { transform: 'rotate(-20deg) scale(.9)' }, { transform: 'rotate(0) scale(1)' }], { duration: 700 });
  c.later(300, () => { el.innerHTML = pieks({ mood: 'shy' }); });
  c.sfx('rustle');
  if (byTap) c.later(700, () => c.say('tb_pieks_hallo'));
}

/** Seite 17: Der Tupfen fliegt zurück an Tupfs Bauch. */
function giveBack(c) {
  if (c.state.done) return;
  c.state.done = true;
  const dot = c.el('punkt');
  const tupfEl = c.el('tupf');
  // Ziel: Bauchtupfen (38, -30) im Koordinatensystem der Tupf-Figur
  const target = tupfEl.querySelector('.t-whole .tupf-dot circle');
  const a = dot.getBoundingClientRect(), b = target.getBoundingClientRect();
  const m = dot.getScreenCTM();
  const k = m ? m.a : 1;
  const dx = (b.left + b.width / 2 - (a.left + a.width / 2)) / k, dy = (b.top + b.height / 2 - (a.top + a.height / 2)) / k;
  anim(dot, [{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${dx / 2}px, ${dy / 2 - 80}px) scale(.8)`, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px) scale(.35)`, opacity: 1 }], { duration: 1100, easing: 'ease-in-out', fill: 'forwards' });
  c.later(1100, () => {
    dot.style.opacity = '0';
    anim(tupfEl.querySelector('.t-whole'), [{ opacity: 0 }, { opacity: 1 }], { duration: 250, fill: 'forwards' });
    tupfEl.querySelector('.t-missing').setAttribute('opacity', '0');
    squash(tupfEl, 1);
    c.sfx('pop', { f: 900 });
    c.sfx('chime');
    c.burst(target, { kind: 'star', n: 16 });
  });
}

function sing(el, c, i) {
  const t = el.querySelector('.throat');
  origin(t, '50%', '50%');
  anim(t, [{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 450 });
  const tune = [['F4', 'A4', 'C5'], ['C5', 'D5', 'F5']][i];
  tune.forEach((n, k) => c.note(n, { inst: 'mallet', v: 0.45, t: k * 0.22 }));
  c.sfx('croak', { f: i ? 260 : 180 });
}

export default {
  id: 'tupfen',
  title: 'Tupf und der verlorene Tupfen',
  titleVoice: 'titel_tupfen',
  cover(w, h) {
    return `<rect width="${w}" height="${h}" fill="#F7D9A8"/>
      <rect width="${w}" height="${h}" fill="url(#p-dots)"/>
      <circle cx="${w * 0.5}" cy="${h * 0.42}" r="${w * 0.42}" fill="#FCEBD0"/>
      <path d="M0 ${h * 0.78}Q${w * 0.5} ${h * 0.68} ${w} ${h * 0.78}V${h}H0Z" fill="#9CCB8E"/>
      <g transform="translate(${w * 0.5} ${h * 0.25})">${lostDot(16)}</g>
      <g transform="translate(${w * 0.33} ${h * 0.84}) scale(.66)">${tupf({ mood: 'wow', missing: true })}</g>
      <g transform="translate(${w * 0.7} ${h * 0.84}) scale(.62)">${pieks({ mood: 'happy' })}</g>`;
  },
  pages,
};

