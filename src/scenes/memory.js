// Memory-Zelt – Paare finden.
// Zwei Spielweisen:
//  * „Finde das Gleiche“ (für die Kleinsten): Tupf zeigt ein Bild, darunter liegen offene Karten –
//    das gleiche Bild antippen. Kein Merken nötig, nur Vergleichen.
//  * Memory: verdeckte Karten, zwei umdrehen. Passen sie nicht, drehen sie sich ruhig zurück –
//    ohne Fehlerton, ohne Zähler, ohne Zeit.
// Themen: Tiere, Farben, Formen, Obst & Gemüse, Fahrzeuge, Instrumente, Dinge, Buchstaben, Zahlen
// und Klänge (die Karten klingen – Paare werden mit den Ohren gefunden).
import { makeStage, wait, origin, anim, pop, squash, wiggle, shuffle, pick } from '../core/scene.js';
import { tupf } from '../art/characters.js';
import { INK, darken, shine } from '../art/kit.js';
import { THINGS, CATEGORIES, SHAPES, COLORS, blob, thing, instrumentThing } from '../art/things.js';
import { glyphText, UPPER, lower } from '../art/glyphs.js';
import { burst } from '../core/fx.js';
import { sfx, note } from '../core/audio.js';
import { loadInstrument, isLoaded, playNote, playHit } from '../core/samples.js';
import { level, report, stageIndex } from '../core/stages.js';

const SOUND_INST = [
  { id: 'klavier', m: 67 }, { id: 'xylophon', m: 79 }, { id: 'gitarre', m: 67, sample: 'gitarre' },
  { id: 'floete', m: 84 }, { id: 'trommeln', hit: 'pauke' }, { id: 'glockenspiel', m: 91 },
  { id: 'harfe', m: 64 }, { id: 'geige', m: 69 },
];

const dots = n => {
  const pos = { 1: [[0, 0]], 2: [[-18, 0], [18, 0]], 3: [[-22, 16], [0, -18], [22, 16]], 4: [[-18, -18], [18, -18], [-18, 18], [18, 18]],
    5: [[-22, -22], [22, -22], [0, 0], [-22, 22], [22, 22]], 6: [[-20, -26], [20, -26], [-20, 0], [20, 0], [-20, 26], [20, 26]] }[n] || [];
  return pos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#E8574A"/>`).join('');
};

/** Themen: items(n) liefert n Paare [{key, a: Zeichnung, b: Zeichnung, voice}] */
function topics(stg) {
  const pair = (key, art, voice, artB) => ({ key, a: art, b: artB || art, voice });
  const fromThings = ids => n => shuffle(ids).slice(0, n).map(id => pair(id, thing(id, 100), THINGS[id].voice));
  return [
    { id: 'tiere', icon: thing('kuh', 100), items: fromThings(CATEGORIES.tiere) },
    { id: 'farben', icon: blob('#F39A4C'), items: n => shuffle(COLORS).slice(0, n).map(c => pair(c.id, blob(c.c), c.voice)) },
    { id: 'formen', icon: SHAPES.stern('#F7D04A'), items: n => shuffle(Object.keys(SHAPES)).slice(0, n).map((k, i) => pair(k, SHAPES[k](COLORS[i % COLORS.length].c), 'form_' + k)) },
    { id: 'obst', icon: thing('apfel', 100), items: fromThings(CATEGORIES.obst) },
    { id: 'fahrzeuge', icon: thing('auto', 100), items: fromThings(CATEGORIES.fahrzeuge) },
    { id: 'instrumente', icon: instrumentThing('xylophon').draw(), items: n => shuffle(['klavier', 'xylophon', 'trommeln', 'gitarre', 'harfe', 'floete', 'geige', 'handpan']).slice(0, n).map(id => pair(id, instrumentThing(id).draw(), 'i_' + id)) },
    { id: 'dinge', icon: thing('ball', 100), items: fromThings(CATEGORIES.dinge) },
    { id: 'klaenge', icon: earIcon(), sound: true, min: 0, items: n => shuffle(SOUND_INST).slice(0, n).map(s => ({ key: s.id, a: earIcon(), b: earIcon(), voice: 'i_' + s.id, sound: s, reveal: instrumentThing(s.id).draw() })) },
    {
      id: 'buchstaben', icon: glyphText('A', { size: 70, color: '#E8574A', weight: 14, extra: 'transform="translate(0 35)"' }).replace('class=""', ''), min: 1,
      items: n => shuffle(UPPER.filter(c => !'QXYCV'.includes(c))).slice(0, n).map(c => pair(c, letterArt(c), 'ln_' + c.toLowerCase(), stg >= 2 ? letterArt(lower(c), true) : null)),
    },
    {
      id: 'zahlen', icon: `<g transform="translate(0 34)">${glyphText('3', { size: 68, color: '#5AA6E0', weight: 14 })}</g>`, min: 1,
      items: n => shuffle([1, 2, 3, 4, 5, 6]).slice(0, n).map(k => pair('z' + k, numArt(k), 'n_' + k, stg >= 2 ? `<g>${dots(k)}</g>` : null)),
    },
  ].filter(t => (t.min || 0) <= stg);
}

function letterArt(c, small = false) {
  return `<g transform="translate(0 ${small ? 26 : 36})">${glyphText(c, { size: small ? 52 : 72, color: '#9B7FD1', weight: small ? 12 : 14 })}</g>`;
}
function numArt(k) {
  return `<g transform="translate(0 36)">${glyphText(String(k), { size: 72, color: '#5AA6E0', weight: 14 })}</g>`;
}
function earIcon() {
  return `<path d="M-8 -36C14 -40 30 -24 28 -4C26 12 12 14 10 26C8 38 -6 42 -14 34" stroke="#E39150" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M-2 -16C8 -18 14 -10 10 0" stroke="#E39150" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M-34 -14Q-42 0 -34 14M-44 -22Q-56 0 -44 22" stroke="#9B7FD1" stroke-width="5" fill="none" stroke-linecap="round"/>`;
}

function cardBack(w, h) {
  return `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${w * 0.14}" fill="#9CC5A1"/>
    <rect x="${-w / 2 + 8}" y="${-h / 2 + 8}" width="${w - 16}" height="${h - 16}" rx="${w * 0.11}" fill="none" stroke="#FFF6E6" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>
    <g transform="scale(${(Math.min(w, h) / 130).toFixed(3)})"><path d="M0 -6C-2 -16 -1 -24 3 -30" stroke="#FFF6E6" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M2 -28C-14 -48 -44 -48 -52 -30C-36 -20 -14 -18 2 -28Z" fill="#FFF6E6" opacity=".9"/><path d="M4 -28C14 -46 38 -48 44 -34C32 -24 16 -22 4 -28Z" fill="#FFF6E6" opacity=".75"/>
      <circle cx="0" cy="24" r="22" fill="#FFF6E6" opacity=".55"/></g>`;
}
function cardFront(w, h, art, k) {
  return `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${w * 0.14}" fill="#FFFDF8"/>
    <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${w * 0.14}" fill="none" stroke="#F0E2D0" stroke-width="4"/>
    <g class="art" transform="scale(${k.toFixed(3)})">${art}</g>`;
}

export default {
  theme: () => 'atelier',
  amb: 'home',
  indoor: true,
  preload: ['memory_intro', 'memory_gleich', 'alle_gefunden', 'memory_hoer'],
  mount(root, api) {
    let W, H;
    const { svg } = makeStage(root, (w, h) => {
      W = w; H = h;
      return `
        <rect x="-50" y="-50" width="${w + 100}" height="${h + 100}" fill="#F6E3F0"/>
        <rect x="-50" y="-50" width="${w + 100}" height="${h + 100}" fill="url(#p-dots)" opacity=".8"/>
        <path d="M-50 0L${w / 2} ${h * 0.12}L${w + 50} 0V-50H-50Z" fill="#B9A6D9" opacity=".5"/>
        ${Array.from({ length: Math.ceil(w / 160) + 1 }, (_, i) => `<path d="M${i * 160 - 60} -10L${w / 2} ${h * 0.12}" stroke="#fff" stroke-width="6" opacity=".35"/>`).join('')}
        <path d="M-50 ${h * 0.9}H${w + 50}V${h + 50}H-50Z" fill="#E6CFE3"/>
        <g class="board"></g>
        <g class="tupf-pos"><g class="tupf-g">${tupf({ mood: 'happy' })}</g></g>`;
    });
    const portrait = W < H;
    const board = svg.querySelector('.board');
    const tupfPos = svg.querySelector('.tupf-pos');
    const tupfEl = svg.querySelector('.tupf-g');
    origin(tupfEl, '50%', '100%');
    const placeTupf = (x, y, s) => tupfPos.setAttribute('transform', `translate(${x} ${y}) scale(${s})`);
    let alive = true;
    let busy = false;
    let topic = null;
    const stg = stageIndex('memory');

    tupfEl.addEventListener('pointerdown', e => { e.stopPropagation(); squash(tupfEl, 1); api.say('tupf_kichern'); });

    /* ------------------------------------------------------------ Themenwahl */

    function showTopics() {
      api.setBack(null);
      topic = null;
      const list = topics(stg);
      const cols = portrait ? 3 : Math.min(5, list.length);
      const rows = Math.ceil(list.length / cols);
      const top = 150, bottom = H * 0.86;
      const cw = (W - 120) / cols, ch = (bottom - top) / rows;
      const s = Math.min(cw, ch) * 0.8;
      board.innerHTML = list.map((t, i) => {
        const x = 60 + cw * (i % cols + 0.5), y = top + ch * (Math.floor(i / cols) + 0.5);
        return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><g class="topic" data-t="${t.id}">
          <rect x="${(-s / 2 - 10).toFixed(0)}" y="${(-s / 2 - 4).toFixed(0)}" width="${(s + 20).toFixed(0)}" height="${(s + 8).toFixed(0)}" rx="${(s * 0.16).toFixed(0)}" fill="#9CC5A1" transform="rotate(-6)"/>
          <rect x="${(-s / 2).toFixed(0)}" y="${(-s / 2).toFixed(0)}" width="${s.toFixed(0)}" height="${s.toFixed(0)}" rx="${(s * 0.16).toFixed(0)}" fill="#FFFDF8"/>
          <g transform="scale(${(s / 150).toFixed(3)})">${t.icon}</g></g></g>`;
      }).join('');
      placeTupf(portrait ? W - 90 : W - 110, H * 0.97, portrait ? 0.6 : 0.75);
      board.querySelectorAll('.topic').forEach((el, i) => {
        origin(el, '50%', '50%');
        anim(el, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 480, delay: i * 40, fill: 'backwards' });
        el.addEventListener('pointerdown', e => {
          e.stopPropagation();
          pop(el, 1.1);
          sfx('pop');
          const t = list.find(x => x.id === el.dataset.t);
          setTimeout(() => alive && start(t), 260);
        });
      });
    }

    /* ------------------------------------------------------------ Spiel */

    function mode() {
      const m = api.settings().memoryMode;
      if (m === 'zuordnen' || m === 'memory') return m;
      const p = api.settings().progress?.memory;
      return stg === 0 && (!p || (p.done || 0) < 3) ? 'zuordnen' : 'memory';
    }

    function start(t) {
      topic = t;
      api.setBack(() => { sfx('pop'); showTopics(); });
      if (t.sound) {
        SOUND_INST.forEach(s => loadInstrument(s.hit ? 'schlagwerk' : (s.sample || s.id)));
      }
      if (mode() === 'zuordnen' && !t.sound) startMatch(t);
      else startMemory(t);
    }

    function speak(item) {
      if (item.sound) playSound(item.sound);
      else api.say(item.voice);
    }

    function playSound(s) {
      if (s.hit) { if (isLoaded('schlagwerk')) playHit(s.hit, { v: 0.8 }); else sfx('pop'); return; }
      const id = s.sample || s.id;
      if (isLoaded(id)) {
        const h = playNote(id, s.m, { v: 0.75, hold: ['floete', 'geige'].includes(id) });
        if (h && ['floete', 'geige'].includes(id)) setTimeout(() => h.stop(0.3), 900);
      } else note(440 * Math.pow(2, (s.m - 69) / 12), { inst: 'mallet', v: 0.6 });
    }

    function flip(el, toFront) {
      const f = el.querySelector('.flip');
      el.dataset.open = toFront ? '1' : '';
      const a = anim(f, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.02)' }], { duration: 160, easing: 'ease-in', fill: 'forwards' });
      setTimeout(() => {
        f.querySelector('.front').setAttribute('opacity', toFront ? 1 : 0);
        f.querySelector('.back').setAttribute('opacity', toFront ? 0 : 1);
        a?.cancel();
        anim(f, [{ transform: 'scaleX(0.02)' }, { transform: 'scaleX(1.06)', offset: 0.7 }, { transform: 'scaleX(1)' }], { duration: 260, easing: 'ease-out' });
      }, 160);
    }

    /** Raster für n Karten im Bereich (x0,y0,w,h) mit möglichst großen Karten (Seitenverhältnis 0.8). */
    function grid(n, x0, y0, w, h) {
      let best = null;
      for (let cols = 1; cols <= n; cols++) {
        const rows = Math.ceil(n / cols);
        const cw = Math.min(w / cols, (h / rows) * 0.8);
        if (!best || cw > best.cw) best = { cols, rows, cw };
      }
      const cw = best.cw * 0.88, chh = cw / 0.8;
      const gx = w / best.cols, gy = h / best.rows;
      return {
        w: cw, h: chh,
        pos: Array.from({ length: n }, (_, i) => {
          const r = Math.floor(i / best.cols), c = i % best.cols;
          const inRow = Math.min(best.cols, n - r * best.cols);
          const off = (best.cols - inRow) * gx / 2;
          return [x0 + off + gx * (c + 0.5), y0 + gy * (r + 0.5)];
        }),
      };
    }

    function startMemory(t) {
      const pairs = Math.max(2, Number(level('memory')) || 2);
      const items = t.items(pairs);
      const cards = shuffle(items.flatMap((it, k) => [{ it, k, art: it.a }, { it, k, art: it.b }]));
      const area = portrait ? { x: 30, y: 140, w: W - 60, h: H - 330 } : { x: 150, y: 130, w: W - 300, h: H - 170 };
      const g = grid(cards.length, area.x, area.y, area.w, area.h);
      const k = Math.min(g.w, g.h) / 135;
      board.innerHTML = cards.map((c, i) => `<g transform="translate(${g.pos[i][0].toFixed(0)} ${g.pos[i][1].toFixed(0)})"><g class="card" data-i="${i}">
        <g class="flip"><g class="back">${cardBack(g.w, g.h)}</g><g class="front" opacity="0">${cardFront(g.w, g.h, c.art, k)}</g></g></g></g>`).join('');
      placeTupf(portrait ? W / 2 : 75, portrait ? H * 0.97 : H * 0.96, portrait ? 0.7 : 0.62);
      const els = [...board.querySelectorAll('.card')];
      els.forEach((el, i) => {
        origin(el, '50%', '50%');
        origin(el.querySelector('.flip'), '50%', '50%');
        anim(el, [{ transform: 'translateY(-60px) rotate(-8deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: i * 50, fill: 'backwards' });
      });
      let open = [];
      let found = 0;
      busy = false;
      api.say(t.sound ? 'memory_hoer' : 'memory_intro', { delay: 0.3 });
      board.onpointerdown = async e => {
        const el = e.target.closest('.card');
        if (!el || busy || el.dataset.open || el.dataset.done) return;
        e.stopPropagation();
        const c = cards[Number(el.dataset.i)];
        flip(el, true);
        sfx('page', { wet: 0.1 });
        if (c.it.sound) setTimeout(() => playSound(c.it.sound), 150);
        open.push({ el, c });
        if (open.length < 2) return;
        busy = true;
        const [a, b] = open;
        open = [];
        if (a.c.k === b.c.k) {
          await wait(c.it.sound ? 900 : 450);
          for (const x of [a, b]) {
            x.el.dataset.done = '1';
            if (x.c.it.reveal) x.el.querySelector('.art').innerHTML = x.c.it.reveal;
            pop(x.el, 1.12);
            const r = x.el.getBoundingClientRect();
            burst(r.left + r.width / 2, r.top + r.height / 2, { kind: 'star', n: 10 });
          }
          sfx('chime');
          squash(tupfEl, 0.6);
          if (!c.it.sound) api.say(c.it.voice); else api.say(c.it.voice, { delay: 0.2 });
          found++;
          busy = false;
          if (found === items.length) finish();
        } else {
          await wait(c.it.sound ? 1500 : 1300);
          flip(a.el, false); flip(b.el, false);
          await wait(420);
          busy = false;
        }
      };
    }

    function startMatch(t) {
      const opts = Math.max(2, Math.min(3, Number(level('memory')) || 2));
      const rounds = 4;
      let round = 0;
      const pool = t.items(Math.min(8, rounds + opts));
      const next = () => {
        if (!alive || topic !== t) return;
        if (round >= rounds) { finish(); return; }
        const choices = shuffle(pool).slice(0, opts);
        const target = pick(choices);
        round++;
        const cw = portrait ? Math.min(240, (W - 80) / opts * 0.8) : Math.min(260, (W - 300) / opts * 0.8);
        const chh = cw / 0.8, k = cw / 135;
        const ty = portrait ? 330 : 300;
        const oy = portrait ? H * 0.68 : H * 0.72;
        const tw = cw, th = tw / 0.8;
        board.innerHTML = `
          <g transform="translate(${W / 2} ${ty})"><g class="target">${cardFront(tw, th, target.a, tw / 135)}</g></g>
          ${choices.map((c, i) => `<g transform="translate(${(W / 2 + (i - (opts - 1) / 2) * (cw * 1.25)).toFixed(0)} ${oy.toFixed(0)})"><g class="opt" data-i="${i}">${cardFront(cw, chh, c.a, k)}</g></g>`).join('')}`;
        placeTupf(portrait ? W * 0.18 : W / 2 - tw * 0.95, portrait ? ty + 130 : ty + 120, portrait ? 0.62 : 0.72);
        const tgt = board.querySelector('.target');
        origin(tgt, '50%', '50%');
        anim(tgt, [{ transform: 'scale(.4) rotate(-12deg)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 520 });
        board.querySelectorAll('.opt').forEach((el, i) => {
          origin(el, '50%', '50%');
          anim(el, [{ transform: 'translateY(80px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: 200 + i * 80, fill: 'backwards' });
        });
        if (round === 1) api.say('memory_gleich', { delay: 0.3 });
        else speak(target);
        busy = false;
        board.onpointerdown = async e => {
          const el = e.target.closest('.opt');
          if (!el || busy) return;
          e.stopPropagation();
          const c = choices[Number(el.dataset.i)];
          if (c.key !== target.key) {
            // Kein Fehler – das Bild sagt nur, was es ist
            wiggle(el, 5, 500);
            speak(c);
            return;
          }
          busy = true;
          const a = el.getBoundingClientRect(), b = tgt.getBoundingClientRect();
          sfx('chime');
          pop(el, 1.15); pop(tgt, 1.12);
          burst((a.left + a.right) / 2, (a.top + a.bottom) / 2, { kind: 'star', n: 12 });
          burst((b.left + b.right) / 2, (b.top + b.bottom) / 2, { kind: 'star', n: 10 });
          squash(tupfEl, 0.8);
          speak(c);
          await wait(1700);
          next();
        };
      };
      next();
    }

    async function finish() {
      busy = true;
      report('memory', 'done');
      await wait(600);
      if (!alive) return;
      sfx('joy');
      api.say('alle_gefunden');
      const r = tupfEl.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top, { n: 26, spread: 1.5 });
      squash(tupfEl, 1.3);
      setTimeout(() => alive && wiggle(tupfEl, 10, 700), 800);
      board.querySelectorAll('.card, .opt, .target').forEach((el, i) => anim(el, [{ transform: 'translateY(0)' }, { transform: 'translateY(-26px)' }, { transform: 'translateY(0)' }], { duration: 500, delay: i * 60 }));
      await wait(3200);
      if (alive && topic) start(topic);   // gleich noch eine Runde mit neuen Bildern
    }

    showTopics();
    const t0 = setTimeout(() => api.say('memory_intro'), 600);
    const stopIdle = api.idle(() => {
      const els = [...board.querySelectorAll('.topic, .card:not([data-done]), .opt')];
      if (els.length) wiggle(pick(els), 5, 600);
    }, 11000);

    return {
      unmount() { alive = false; clearTimeout(t0); stopIdle(); },
      showTopics, start: id => start(topics(stg).find(t => t.id === id)),
    };
  },
};
