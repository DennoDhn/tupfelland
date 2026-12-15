// Buchstabenbaum – Buchstaben entdecken, nicht pauken.
// An einem Baum hängen Buchstaben-Früchte. Antippen: die Frucht fällt herab, wird groß, und ein
// Bild erscheint, das mit diesem Laut beginnt („M wie Maus“). Ab der Stufe „Ausprobieren“
// kann der Buchstabe mit dem Finger nachgezeichnet werden, dazu kommen kleine Buchstaben.
// Tupf spielt „Wo ist …?“ – wer etwas anderes antippt, hört einfach, welcher Buchstabe das ist.
//
// Buchstabenname und Laut: Gesprochen wird „M wie Maus“ (Name + Wort mit dem Anlaut).
// In der Einstellung „Laute“ sagt die Stimme stattdessen den gedehnten Laut („Mmm – Maus“).
import { makeStage, wait, origin, anim, pop, squash, wiggle, shuffle, pick } from '../core/scene.js';
import { tupf } from '../art/characters.js';
import { blob, darken, lighten, shine, groundShadow } from '../art/kit.js';
import { glyphText, UPPER, lower } from '../art/glyphs.js';
import { thing, instrumentThing } from '../art/things.js';
import { createTracer } from '../core/tracer.js';
import { burst } from '../core/fx.js';
import { sfx } from '../core/audio.js';
import { sayChain } from '../core/voice.js';
import { level, report, stageIndex } from '../core/stages.js';

/** Buchstabe → Bild mit diesem Anfangslaut. */
export const LETTERS = {
  A: 'apfel', B: 'ball', C: 'clown', D: 'delfin', E: 'ente', F: 'fisch', G: 'giraffe', H: 'hase', I: 'igel',
  J: 'jojo', K: 'katze', L: 'loewe', M: 'maus', N: 'nest', O: 'oktopus', P: 'pinguin', Q: 'qualle', R: 'rakete',
  S: 'sonne', T: 'tomate', U: 'uhr', V: 'vogel', W: 'wal', X: 'xylophon', Y: 'yak', Z: 'zebra',
  Ä: 'affe', Ö: 'oelkanne', Ü: 'geschenk', ß: 'fuss',
};
const FRUIT_COLORS = ['#E8574A', '#F39A4C', '#F2C53D', '#7DBB5E', '#3FAE9E', '#5AA6E0', '#9B7FD1', '#F07A8E'];
const key = c => c.toLowerCase().replace('ä', 'ae').replace('ö', 'oe').replace('ü', 'ue').replace('ß', 'sz');
const art = c => (LETTERS[c] === 'xylophon' ? instrumentThing('xylophon').draw() : thing(LETTERS[c], 100));

export default {
  theme: () => 'orchard',
  amb: 'meadow',
  indoor: false,
  preload: ['abc_intro', 'abc_wo', 'abc_klein', 'abc_toll'],
  mount(root, api) {
    const stg = stageIndex('abc');
    const band = level('abc');
    const S = api.settings();
    const both = S.lettersCase === 'beide' || (S.lettersCase !== 'gross' && stg >= 2);
    const letters = [...UPPER, ...(S.lettersExtra ? ['Ä', 'Ö', 'Ü', 'ß'] : [])];
    const tracing = stg >= 2 || band === 'zeichnen' || band === 'paare';
    const laut = S.lettersMode === 'laut';
    let W, H, L;

    const { svg } = makeStage(root, (w, h) => {
      W = w; H = h;
      const pt = w < h;
      L = pt
        ? { tree: [w * 0.46, h * 0.66, 0.86], show: [w * 0.5, h * 0.82], tupf: [w * 0.86, h * 0.66, 0.6], fruitR: 44 }
        : { tree: [w * 0.3, h * 0.9, 1.25], show: [w * 0.73, h * 0.5], tupf: [w * 0.08, h * 0.97, 0.7], fruitR: 46 };
      const [tx, ty, ts] = L.tree;
      const se = api.season;
      const leaves = se === 'winter' ? '#7FA690' : se === 'autumn' ? '#E3A24F' : '#7DBB76';
      return `
        <rect x="-50" y="-50" width="${w + 100}" height="${h + 100}" fill="#E4F2FA"/>
        <path d="M-50 ${h * 0.8}Q${w * 0.4} ${h * 0.72} ${w + 50} ${h * 0.8}V${h + 50}H-50Z" fill="#B8DBA0"/>
        <path d="M-50 ${h * 0.88}Q${w * 0.6} ${h * 0.82} ${w + 50} ${h * 0.9}V${h + 50}H-50Z" fill="#A6D08C"/>
        <g transform="translate(${tx} ${ty}) scale(${ts})">
          ${groundShadow(0, 0, 160, 0.14)}
          <path d="M-34 0C-24 -90 -26 -180 -12 -250L12 -250C26 -180 24 -90 34 0Z" fill="#9A6B4F"/>
          <path d="M-6 -200C-50 -230 -80 -260 -100 -300M8 -214C50 -246 76 -280 96 -310" stroke="#9A6B4F" stroke-width="20" stroke-linecap="round" fill="none"/>
          <path d="${blob(0, -390, 270, 200, 31, 0.1, 12)}" fill="${darken(leaves, 0.08)}"/>
          <path d="${blob(-30, -420, 220, 160, 37, 0.12, 10)}" fill="${leaves}"/>
          <path d="${blob(-90, -480, 100, 60, 41, 0.15, 8)}" fill="${lighten(leaves, 0.18)}" opacity=".8"/>
          <g class="fruits"></g>
        </g>
        <g class="show" transform="translate(${L.show[0]} ${L.show[1]})"></g>
        <g transform="translate(${L.tupf[0]} ${L.tupf[1]}) scale(${L.tupf[2]})"><g class="tupf-g">${tupf({ mood: 'happy' })}</g></g>`;
    });
    const portrait = W < H;
    const fruitsG = svg.querySelector('.fruits');
    const showG = svg.querySelector('.show');
    const tupfEl = svg.querySelector('.tupf-g');
    origin(tupfEl, '50%', '100%');
    let alive = true;
    let tracer = null;
    let tracerExtra = [];
    let quest = null;    // { target, upper }

    // Sieben Früchte – Plätze in der Krone (Baumkoordinaten)
    const SPOTS = [[-170, -420], [-80, -520], [40, -540], [150, -470], [190, -360], [-180, -300], [-60, -380], [70, -400], [-10, -270]];
    let shown = [];

    function fillTree(force) {
      const n = portrait ? 7 : 9;
      shown = force || shuffle(letters).slice(0, n);
      fruitsG.innerHTML = shown.map((c, i) => {
        const [x, y] = SPOTS[i];
        const col = FRUIT_COLORS[i % FRUIT_COLORS.length];
        const txt = quest && !quest.upper ? lower(c) : c;
        return `<g transform="translate(${x} ${y})"><g class="fruit" data-c="${c}">
          <path d="M0 -42V-58" stroke="#6E8F5A" stroke-width="6" stroke-linecap="round"/>
          <circle r="52" fill="transparent"/>
          <circle r="44" fill="${col}"/><circle r="44" fill="none" stroke="${darken(col, 0.15)}" stroke-width="5"/>
          <g transform="translate(0 ${txt === lower(c) && txt !== c ? 16 : 22})">${glyphText(txt, { size: txt === lower(c) && txt !== c ? 34 : 44, color: '#FFF6E6', weight: 15 })}</g>
          ${shine(-17, -18, 7, 12, -25, 0.45)}</g></g>`;
      }).join('');
      fruitsG.querySelectorAll('.fruit').forEach((el, i) => {
        origin(el, '50%', '0%');
        anim(el, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 500, delay: i * 50, fill: 'backwards' });
        el.style.animation = `sway ${4 + (i % 3)}s ease-in-out ${-i * 0.7}s infinite`;
      });
    }

    function sayLetter(c) {
      const k = key(c);
      return laut ? sayChain(['al_' + k]) : sayChain(['aw_' + k]);
    }

    /** Buchstabe groß zeigen, mit Bild. */
    async function showcase(c, fromEl) {
      tracer?.destroy(); tracer = null;
      tracerExtra.forEach(t => t.destroy()); tracerExtra = [];
      const big = portrait ? 180 : 300;
      const picS = portrait ? 1.25 : 2.0;
      const lx = portrait ? -110 : 0, ly = portrait ? 40 : -60;
      const px = portrait ? 200 : 0, py = portrait ? 0 : 230;
      showG.innerHTML = `
        <g transform="translate(${px} ${py})"><g class="pic"><circle r="${70 * picS}" fill="#FFFDF8" opacity=".85"/><g transform="scale(${picS})">${art(c)}</g></g></g>
        <g class="letter-g" transform="translate(${lx} ${ly})"></g>`;
      const letterG = showG.querySelector('.letter-g');
      const pic = showG.querySelector('.pic');
      origin(pic, '50%', '50%');
      if (tracing) {
        const twoUp = both && c !== 'ß';
        tracer = createTracer(letterG, c, { x: twoUp ? -big * 0.4 : 0, size: big * 0.8, color: FRUIT_COLORS[letters.indexOf(c) % FRUIT_COLORS.length], onDone: () => traced(c) });
        if (twoUp) {
          const lw = createTracer(letterG, lower(c), { x: big * 0.4, y: big * 0.08, size: big * 0.55, color: '#9B7FD1', demo: false });
          if (lw) tracerExtra.push(lw);
        }
      } else {
        const col = FRUIT_COLORS[letters.indexOf(c) % FRUIT_COLORS.length];
        letterG.innerHTML = `<g class="letter-big">
          <circle r="${big * 0.62}" fill="${col}"/><circle r="${big * 0.62}" fill="none" stroke="${darken(col, 0.15)}" stroke-width="8"/>
          ${both && c !== 'ß'
            ? `<g transform="translate(${-big * 0.2} ${big * 0.25})">${glyphText(c, { size: big * 0.5, color: '#FFF6E6', weight: 16 })}</g><g transform="translate(${big * 0.24} ${big * 0.25})">${glyphText(lower(c), { size: big * 0.36, color: '#FFF6E6', weight: 16 })}</g>`
            : `<g transform="translate(0 ${big * 0.27})">${glyphText(c, { size: big * 0.55, color: '#FFF6E6', weight: 16 })}</g>`}
          ${shine(-big * 0.3, -big * 0.3, big * 0.06, big * 0.1, -25, 0.45)}</g>`;
        const lb = letterG.querySelector('.letter-big');
        origin(lb, '50%', '50%');
        anim(lb, [{ transform: 'scale(.2) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 600 });
        lb.addEventListener('pointerdown', e => { e.stopPropagation(); pop(lb, 1.1); sayLetter(c); });
      }
      anim(pic, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 600, delay: 350, fill: 'backwards' });
      pic.addEventListener('pointerdown', e => { e.stopPropagation(); squash(pic, 0.6); sayLetter(c); });
      sfx('chime');
      await sayLetter(c);
    }

    function traced(c) {
      sfx('joy');
      const r = showG.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, { kind: 'star', n: 18 });
      squash(tupfEl, 1);
      report('abc', 'done');
      setTimeout(() => alive && sayLetter(c), 400);
    }

    /* ------------------------------------------------------------ Tippen */

    fruitsG.addEventListener('pointerdown', async e => {
      const f = e.target.closest('.fruit');
      if (!f) return;
      e.stopPropagation();
      const c = f.dataset.c;
      if (quest) {
        if (c === quest.target) {
          const q = quest;
          quest = null;
          sfx('joy');
          const r = f.getBoundingClientRect();
          burst(r.left + r.width / 2, r.top + r.height / 2, { kind: 'star', n: 14 });
          squash(tupfEl, 1.1);
          report('abc', 'done');
          fillTree(shown);
          showcase(c, f);
        } else {
          // Kein Fehler: die Frucht sagt, welcher Buchstabe sie ist
          wiggle(f, 6, 500);
          sayChain(['ln_' + key(c)]);
        }
        return;
      }
      pop(f, 1.2);
      sfx('pop', { f: 500 + letters.indexOf(c) * 15 });
      showcase(c, f);
    });

    tupfEl.addEventListener('pointerdown', e => {
      e.stopPropagation();
      squash(tupfEl, 1);
      if (band === 'schauen') {
        // Für die Kleinsten: Tupf schüttelt den Baum, neue Früchte
        sfx('rustle');
        fillTree();
        return;
      }
      ask();
    });

    async function ask() {
      const upper = !(band === 'paare' && Math.random() < 0.6);
      quest = { upper };
      fillTree();
      quest.target = pick(shown);
      fruitsG.querySelectorAll('.fruit').forEach(el => wiggle(el, 4, 500));
      await sayChain(upper ? ['abc_wo', 'ln_' + key(quest.target)] : ['abc_klein', 'ln_' + key(quest.target)]);
    }

    fillTree();
    const t0 = setTimeout(() => api.say('abc_intro'), 600);
    const stopIdle = api.idle(() => {
      const fs = [...fruitsG.querySelectorAll('.fruit')];
      if (quest) { const f = fs.find(x => x.dataset.c === quest.target); if (f) { wiggle(f, 8, 700); sayChain([quest.upper ? 'abc_wo' : 'abc_klein', 'ln_' + key(quest.target)]); } }
      else if (tracer && !tracer.done) tracer.demo();
      else if (fs.length) wiggle(pick(fs), 6, 700);
    }, 10000);

    return {
      unmount() { alive = false; clearTimeout(t0); stopIdle(); tracer?.destroy(); },
      showcase, ask, fillTree,
    };
  },
};
