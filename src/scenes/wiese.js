// Versteckwiese – Guck-guck mit Tieren.
// Pädagogik: Objektpermanenz („weg ist nicht weg“), Tiernamen und Tierlaute (Sprache),
// Ursache-Wirkung. Es gibt kein Falsch: jedes Versteck reagiert, jedes Tier freut sich.
import { makeStage, onTap, squash, wiggle, wait, pick, shuffle, origin, anim } from '../core/scene.js';
import { sky, hills, tree, bush, haystack, rock, fence, flowers, grassTufts, cloud } from '../art/scenery.js';
import { ANIMALS, tupf } from '../art/characters.js';
import { groundColors } from '../core/world.js';
import { burst } from '../core/fx.js';
import { sfx, note, panFor } from '../core/audio.js';

const SPOTS = {
  landscape: [[0.15, 0.6, 1], [0.5, 0.57, 1], [0.85, 0.6, 1], [0.3, 0.9, 1.1], [0.7, 0.9, 1.1]],
  portrait: [[0.27, 0.52, 0.85], [0.73, 0.52, 0.85], [0.5, 0.7, 0.9], [0.27, 0.9, 0.95], [0.73, 0.9, 0.95]],
};
const HIDES = ['bush', 'hay', 'rock', 'fence', 'bush2'];
const OBJ_H = { bush: 168, bush2: 155, hay: 144, rock: 95, fence: 112 };
const DAY_POOL = ['kuh', 'schaf', 'hase', 'igel', 'fuchs', 'maus', 'schwein', 'katze', 'hund', 'pferd', 'ente'];
const NIGHT_POOL = ['eule', 'igel', 'fuchs', 'maus', 'katze', 'hase'];
const NOTES = ['C5', 'D5', 'F5', 'G5', 'A5'];

export default {
  theme: ph => (ph === 'night' ? 'night' : 'meadow'),
  amb: 'meadow',
  preload: ['wiese_intro', 'kuckuck', 'alle_gefunden', ...Object.values(ANIMALS).map(a => a.voice)],
  mount(root, api) {
    const se = api.season, ph = api.phase;
    const g = groundColors(se, ph);
    const hideObj = (k, i) => ({
      bush: () => bush(g, se, 11 + i, 200),
      bush2: () => bush(g, se, 31 + i, 185),
      hay: () => haystack(se, 180),
      rock: () => rock(170, 4),
      fence: () => fence(220, se),
    })[k]();

    let round = 0;
    let animals = [];
    let found = new Set();
    let busy = false;

    const { svg, W, H, portrait } = makeStage(root, (W, H) => {
      const spots = (W < H ? SPOTS.portrait : SPOTS.landscape);
      const spotMarkup = spots.map(([fx, fy, sc], i) => {
        const x = fx * W, y = fy * H;
        return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${sc})">
          <defs><clipPath id="clip-spot-${i}"><rect x="-260" y="-520" width="520" height="${520 - 8}"/></clipPath></defs>
          <g clip-path="url(#clip-spot-${i})"><g class="critter" data-i="${i}" style="transform: translateY(240px)"></g></g>
          <g class="hide" data-i="${i}" data-hit="hide">${hideObj(HIDES[i], i)}</g>
        </g>`;
      }).join('');
      return `
        ${sky(W, H, ph, { sunX: 0.84, sunY: 0.12 })}
        <g transform="translate(${W * 0.3} ${H * 0.12})"><g class="float">${cloud(0.7, ph === 'night' ? '#8C8FC0' : '#fff')}</g></g>
        ${hills(W, H, g, se, { far: 0.38, mid: 0.46, near: 0.56, seed: 21 })}
        <g transform="translate(${W * 0.06} ${H * 0.42}) scale(.55)">${tree(se, g, { kind: 'pine', seed: 2 })}</g>
        <g transform="translate(${W * 0.93} ${H * 0.4}) scale(.5)">${tree(se, g, { kind: 'round', seed: 7 })}</g>
        <g transform="translate(${W * 0.36} ${H * 0.43}) scale(.38)">${tree(se, g, { kind: 'round', seed: 9 })}</g>
        <rect x="-100" y="${H * 0.72}" width="${W + 200}" height="${H}" fill="${g.near}" opacity=".0"/>
        <g transform="translate(${W * 0.5} ${H * 0.985}) scale(1.2)">${flowers(se, W * 0.7, 6)}</g>
        ${spotMarkup}
        <g class="tupf-peek" transform="translate(${W * (W < H ? 0.5 : 0.5)} ${H + 10}) scale(.8)"><g class="tp" style="transform: translateY(260px)">${tupf({ scarf: se === 'winter' })}</g></g>
        ${grassTufts(W, H + 4, g.front, 13, 60)}`;
    });

    const critters = [...svg.querySelectorAll('.critter')];
    const hides = [...svg.querySelectorAll('.hide')];
    hides.forEach(h => origin(h, '50%', '100%'));

    function deal() {
      const pool = api.night ? NIGHT_POOL : DAY_POOL;
      animals = shuffle(pool).slice(0, critters.length);
      found = new Set();
      critters.forEach((c, i) => {
        const a = ANIMALS[animals[i]];
        c.innerHTML = `<g class="critter-body">${a.draw()}</g>`;
        c.style.transform = 'translateY(260px)';
        c.dataset.up = '';
        origin(c.firstElementChild, '50%', '100%');
      });
    }
    deal();

    // Tier steigt so weit auf, dass Kopf und Schultern über dem Versteck sind
    function riseHeight(i) {
      return -OBJ_H[HIDES[i]] + ANIMALS[animals[i]].h * 0.25;
    }
    function peekHeight(i) {
      return -OBJ_H[HIDES[i]] - 22 + ANIMALS[animals[i]].h;
    }

    async function reveal(i, x, y) {
      const c = critters[i];
      const a = ANIMALS[animals[i]];
      if (c.dataset.up) {
        // Schon draußen: nochmal hüpfen und rufen
        squash(c.firstElementChild, 0.8);
        note(NOTES[i % NOTES.length], { inst: 'mallet', v: 0.4, pan: panFor(x / innerWidth) });
        api.say(a.voice);
        return;
      }
      c.dataset.up = '1';
      wiggle(hides[i], 4, 500);
      sfx('rustle', { pan: panFor(x / innerWidth) });
      await wait(260);
      const up = riseHeight(i);
      anim(c, [{ transform: 'translateY(260px)' }, { transform: `translateY(${up - 26}px)`, offset: 0.7 }, { transform: `translateY(${up}px)` }], { duration: 620, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'forwards' });
      c.style.transform = `translateY(${up}px)`;
      sfx('pop', { f: 520 + i * 60, pan: panFor(x / innerWidth) });
      setTimeout(() => burst(x, y - 120, { n: 12 }), 350);
      found.add(i);
      await api.say(a.voice);
      if (found.size === critters.length && !busy) allFound();
    }

    async function allFound() {
      busy = true;
      await wait(400);
      sfx('joy');
      critters.forEach((c, i) => setTimeout(() => squash(c.firstElementChild, 1), i * 120));
      // Tupf schaut kurz vorbei
      const tp = svg.querySelector('.tp');
      anim(tp, [{ transform: 'translateY(260px)' }, { transform: 'translateY(-10px)' }], { duration: 700, fill: 'forwards' });
      await api.say('alle_gefunden');
      await wait(2600);
      // Alle verstecken sich wieder – neue Runde mit anderen Tieren
      sfx('whoosh');
      critters.forEach(c => anim(c, [{ transform: c.style.transform }, { transform: 'translateY(260px)' }], { duration: 500, easing: 'ease-in', fill: 'forwards' }));
      anim(tp, [{ transform: 'translateY(-10px)' }, { transform: 'translateY(260px)' }], { duration: 600, easing: 'ease-in', fill: 'forwards' });
      await wait(650);
      round++;
      critters.forEach(c => c.getAnimations().forEach(a => a.cancel()));
      deal();
      busy = false;
    }

    const offs = [];
    hides.forEach((h, i) => offs.push(onTap(h, (e, x, y) => { if (!busy) reveal(i, x, y); }, 500)));
    critters.forEach((c, i) => offs.push(onTap(c, (e, x, y) => { if (!busy) reveal(i, x, y); }, 500)));

    // Begrüßung
    const t0 = setTimeout(() => api.say('wiese_intro'), 700);

    // Leerlauf: ein Versteck raschelt einladend
    const stopIdle = api.idle(() => {
      const hidden = critters.map((c, i) => (c.dataset.up ? -1 : i)).filter(i => i >= 0);
      if (!hidden.length) return;
      const i = pick(hidden);
      wiggle(hides[i], 3, 700);
      sfx('rustle', { pan: 0 });
      // Ohrenspitzen gucken kurz hervor
      const c = critters[i];
      anim(c, [{ transform: 'translateY(260px)' }, { transform: `translateY(${peekHeight(i)}px)`, offset: 0.4 }, { transform: `translateY(${peekHeight(i)}px)`, offset: 0.6 }, { transform: 'translateY(260px)' }], { duration: 1300, easing: 'ease-in-out' });
    }, 7000);

    return { unmount() { offs.forEach(f => f()); stopIdle(); clearTimeout(t0); } };
  },
};
