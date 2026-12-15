// Obstgarten – sortieren und zählen.
// Obst vom Baum in den passenden Korb bringen: ziehen ODER antippen und dann den Korb antippen.
// Jeder Korb zählt mit („Eins. Und zwei.“). Passt etwas nicht, hüpft es sanft heraus –
// kein Fehlerton, keine Punkte, kein Zeitdruck. Die Zahl der Obstsorten wächst behutsam.
import { makeStage, onTap, squash, wiggle, wait, pick, shuffle, origin, anim, toSvg } from '../core/scene.js';
import { sky, hills, tree, grassTufts, cloud, flowers } from '../art/scenery.js';
import { tupf } from '../art/characters.js';
import { INK, darken, lighten, blob, groundShadow, shine } from '../art/kit.js';
import { groundColors } from '../core/world.js';
import { burst } from '../core/fx.js';
import { sfx, note, panFor } from '../core/audio.js';
import { level, report } from '../core/stages.js';

const FRUITS = {
  apfel: { color: '#E8574A', voice: 'f_apfel' },
  birne: { color: '#F2C94C', voice: 'f_birne' },
  pflaume: { color: '#6E6BC4', voice: 'f_pflaume' },
  orange: { color: '#F39A4C', voice: 'f_orange' },
};
const ORDER = ['apfel', 'birne', 'pflaume', 'orange'];
const COUNT = ['z_1', 'z_2', 'z_3', 'z_4', 'z_5'];
const YES = ['garten_ja_1', 'garten_ja_2', 'garten_ja_3'];
const NOTES = ['C5', 'D5', 'E5', 'G5', 'A5'];

function fruit(kind) {
  const c = FRUITS[kind].color;
  const leaf = `<path d="M4 -40C14 -58 34 -56 40 -48C30 -38 16 -36 4 -40Z" fill="#6FAE6C"/><path d="M0 -36C0 -44 2 -50 6 -54" stroke="#7D5240" stroke-width="6" stroke-linecap="round"/>`;
  switch (kind) {
    case 'birne':
      return `<path d="M0 -44C14 -44 16 -24 20 -12C36 4 40 22 34 34C26 50 -26 50 -34 34C-40 22 -36 4 -20 -12C-16 -24 -14 -44 0 -44Z" fill="${c}"/>${leaf}${shine(-12, -6, 7, 14, -20, 0.5)}<circle cx="8" cy="22" r="3" fill="${darken(c, 0.25)}" opacity=".4"/>`;
    case 'pflaume':
      return `<ellipse cx="0" cy="4" rx="34" ry="40" fill="${c}"/><path d="M4 -34Q-2 4 6 42" stroke="${darken(c, 0.2)}" stroke-width="3" fill="none" opacity=".5"/>${leaf}${shine(-14, -8, 8, 14, -15, 0.45)}`;
    case 'orange':
      return `<circle cx="0" cy="4" r="38" fill="${c}"/><circle cx="12" cy="18" r="2.5" fill="${darken(c, 0.2)}" opacity=".5"/><circle cx="-8" cy="24" r="2.5" fill="${darken(c, 0.2)}" opacity=".5"/><circle cx="18" cy="-2" r="2.5" fill="${darken(c, 0.2)}" opacity=".5"/>${leaf}${shine(-14, -10, 9, 14, -20, 0.45)}`;
    default:
      return `<path d="M0 -30C20 -44 44 -30 42 0C40 30 20 44 0 38C-20 44 -40 30 -42 0C-44 -30 -20 -44 0 -30Z" fill="${c}"/>${leaf}${shine(-18, -10, 8, 14, -20, 0.5)}`;
  }
}

function basketArt(kind) {
  const c = FRUITS[kind].color;
  let weave = '';
  for (let i = 0; i < 6; i++) weave += `<path d="M${-108 + i * 40} -86V-4" stroke="#B07A52" stroke-width="5" opacity=".5"/>`;
  return `${groundShadow(0, 4, 120, 0.14)}
    <path d="M-104 -92C-104 -150 104 -150 104 -92" stroke="#B07A52" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path d="M-124 -96H124L106 0H-106Z" fill="#D9A066"/>
    ${weave}
    <path d="M-120 -66H120L116 -40H-116Z" fill="${c}"/>
    <path d="M-120 -66H120L119 -58H-119Z" fill="${lighten(c, 0.3)}"/>
    <rect x="-128" y="-106" width="256" height="20" rx="10" fill="#C98E60"/>
    <g transform="translate(0 -52) scale(.55)">${fruit(kind)}</g>`;
}

export default {
  theme: ph => (ph === 'night' ? 'night' : 'orchard'),
  amb: 'orchard',
  preload: ['garten_intro', 'garten_wohin', 'garten_fertig', ...YES, ...COUNT, ...Object.values(FRUITS).map(f => f.voice)],
  mount(root, api) {
    const se = api.season, ph = api.phase;
    const g = groundColors(se, ph);
    const treeColors = se === 'winter' ? { ...g, tree: '#6C9A7E', tree2: '#86B095' } : g;
    let round = 0;
    let L;

    // Anzahl der Obstsorten: Elternvorgabe oder mitwachsend innerhalb der Stufe (stages.js).
    const levelFor = () => level('garten');

    const { svg, W, H } = makeStage(root, (W, H) => {
      const portrait = W < H;
      L = {
        tree: portrait ? [W * 0.5, H * 0.62, 1.55] : [W * 0.5, H * 0.66, 1.75],
        ground: portrait ? H * 0.72 : H * 0.74,
        basketY: portrait ? H * 0.95 : H * 0.95,
        basketScale: portrait ? Math.min(0.72, W / 4 / 260) : 0.95,
      };
      const [tx, ty, ts] = L.tree;
      return `
        ${sky(W, H, ph, { sunX: 0.88, sunY: 0.13 })}
        <g transform="translate(${W * 0.18} ${H * 0.12})"><g class="float">${cloud(0.7, api.night ? '#8C8FC0' : '#fff')}</g></g>
        ${hills(W, H, g, se, { far: 0.42, mid: 0.52, near: 0.64, seed: 41 })}
        <g transform="translate(${W * 0.08} ${H * 0.58}) scale(.5)">${tree(se, treeColors, { kind: 'round', seed: 8 })}</g>
        <g transform="translate(${W * 0.93} ${H * 0.6}) scale(.45)">${tree(se, g, { kind: 'pine', seed: 4 })}</g>
        <g transform="translate(${tx} ${ty}) scale(${ts})">${tree(se === 'winter' ? 'summer' : se, treeColors, { kind: 'round', seed: 33 })}
          ${se === 'winter' ? `<path d="${blob(-10, -292, 90, 22, 4, 0.15, 9)}" fill="#fff"/>` : ''}</g>
        <g transform="translate(${W * 0.15} ${H * 0.8}) scale(.7)">${flowers(se, 180, 9)}</g>
        <g transform="translate(${W * 0.85} ${H * 0.8}) scale(.7)">${flowers(se, 180, 12)}</g>
        <g class="tupf-g" transform="translate(${portrait ? W * 0.84 : W * 0.78} ${portrait ? H * 0.78 : H * 0.8}) scale(.7)"><g class="tupf-anim">${tupf({ scarf: se === 'winter' })}</g></g>
        <g class="baskets"></g>
        <g class="fruits"></g>
        ${grassTufts(W, H + 6, g.front, 19, 90)}`;
    });

    const basketLayer = svg.querySelector('.baskets');
    const fruitLayer = svg.querySelector('.fruits');
    const tupfEl = svg.querySelector('.tupf-anim');
    origin(tupfEl, '50%', '100%');
    let baskets = [];   // { kind, x, y, el, inner, count }
    let fruits = [];    // { kind, x, y, el, inner, home:[x,y], done }
    let selected = null;
    let busy = false;
    let wrongCount = 0;

    function crownSlots(n) {
      const [tx, ty, ts] = L.tree;
      const slots = [];
      // Ringe in der Baumkrone
      const cx = tx, cy = ty - 205 * ts, rx = 100 * ts, ry = 70 * ts;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + 0.4;
        const rr = i % 2 ? 1 : 0.55;
        slots.push([cx + Math.cos(a) * rx * rr * 1.1, cy + Math.sin(a) * ry * rr]);
      }
      return shuffle(slots);
    }

    function setPos(f, x, y) {
      f.x = x; f.y = y;
      f.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    }

    function newRound() {
      busy = false;
      selected = null;
      const level = levelFor();
      const kinds = ORDER.slice(0, level);
      const perKind = level <= 2 ? 2 : level === 3 ? 2 : 2;
      basketLayer.innerHTML = '';
      fruitLayer.innerHTML = '';
      const bk = shuffle(kinds);
      baskets = bk.map((kind, i) => {
        const x = W * (i + 1) / (bk.length + 1), y = L.basketY;
        const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        el.setAttribute('transform', `translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${L.basketScale})`);
        el.innerHTML = `<g class="basket" data-kind="${kind}">${basketArt(kind)}<g class="in"></g></g>`;
        basketLayer.appendChild(el);
        const inner = el.firstElementChild;
        origin(inner, '50%', '100%');
        return { kind, x, y, el, inner, count: 0 };
      });
      const list = shuffle(kinds.flatMap(k => Array(perKind).fill(k)));
      const slots = crownSlots(list.length);
      fruits = list.map((kind, i) => {
        const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        el.innerHTML = `<g class="fruit-in"><circle r="62" fill="transparent"/>${fruit(kind)}</g>`;
        fruitLayer.appendChild(el);
        const f = { kind, el, inner: el.firstElementChild, home: slots[i], done: false };
        origin(f.inner, '50%', '50%');
        setPos(f, slots[i][0], slots[i][1]);
        anim(f.inner, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 500, delay: 120 * i, fill: 'backwards' });
        bindFruit(f);
        return f;
      });
      baskets.forEach(b => offs.push(onTap(b.inner, () => { if (selected) deliver(selected, b); else { squash(b.inner, 0.3); sfx('pop', { f: 300 }); } }, 300)));
    }

    function basketAt(x, y) {
      // großzügige Trefferzone
      let best = null, bd = Infinity;
      for (const b of baskets) {
        const dx = x - b.x, dy = y - (b.y - 60 * L.basketScale);
        const d = Math.hypot(dx * 0.8, dy);
        if (d < 190 * L.basketScale + 40 && d < bd) { best = b; bd = d; }
      }
      return best;
    }

    function bindFruit(f) {
      let drag = null;
      const down = e => {
        if (f.done || busy || drag) return;
        e.stopPropagation();
        const p = toSvg(svg, e.clientX, e.clientY);
        drag = { id: e.pointerId, ox: f.x - p.x, oy: f.y - p.y, sx: e.clientX, sy: e.clientY, moved: false };
        fruitLayer.appendChild(f.el); // nach vorne
        anim(f.inner, [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }], { duration: 180, fill: 'forwards' });
        sfx('pop', { f: 600 });
        // Am Fenster lauschen: der Finger darf das Obst beim Ziehen „verlieren“
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
      };
      const move = e => {
        if (!drag || e.pointerId !== drag.id) return;
        if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 12) drag.moved = true;
        if (!drag.moved) return;
        const p = toSvg(svg, e.clientX, e.clientY);
        setPos(f, p.x + drag.ox, p.y + drag.oy);
      };
      const up = e => {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag;
        drag = null;
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        anim(f.inner, [{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 200, fill: 'forwards' });
        if (!d.moved) {
          // Antippen: auswählen (danach Korb antippen)
          select(f);
          return;
        }
        const b = basketAt(f.x, f.y);
        if (b) deliver(f, b);
        else fallToGround(f);
      };
      f.el.addEventListener('pointerdown', down);
    }

    function select(f) {
      if (selected && selected !== f) selected.inner.classList.remove('pulse');
      selected = f;
      squash(f.inner, 0.4);
      api.say(FRUITS[f.kind].voice);
      // sanft auf den passenden Weg hinweisen: alle Körbe wackeln kurz
      baskets.forEach((b, i) => setTimeout(() => wiggle(b.inner, 2, 400), i * 90));
    }

    function tween(f, tx, ty, dur = 450, arc = -120) {
      const sx = f.x, sy = f.y, t0 = performance.now();
      return new Promise(res => {
        const step = t => {
          const k = Math.min(1, (t - t0) / dur);
          const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          setPos(f, sx + (tx - sx) * e, sy + (ty - sy) * e + arc * Math.sin(Math.PI * k));
          if (k < 1) requestAnimationFrame(step); else res();
        };
        requestAnimationFrame(step);
      });
    }

    function fallToGround(f) {
      const gy = L.ground + 40 + Math.random() * 60;
      tween(f, f.x, Math.max(f.y, gy), 420, 0).then(() => { sfx('plop', { f: 300 }); squash(f.inner, 0.3); });
    }

    async function deliver(f, b) {
      if (f.done) return;
      selected = null;
      if (b.kind !== f.kind) {
        // passt nicht – hüpft freundlich wieder heraus
        await tween(f, b.x, b.y - 150 * L.basketScale, 350, -60);
        sfx('hmm');
        wiggle(b.inner, 3, 500);
        wrongCount++;
        if (wrongCount % 2 === 1) api.say('garten_wohin', { delay: 0.2 });
        await tween(f, b.x + (Math.random() < 0.5 ? -1 : 1) * 150 * L.basketScale, L.ground + 70, 520, -140);
        sfx('plop', { f: 320 });
        // Der passende Korb hüpft einladend
        const right = baskets.find(x => x.kind === f.kind);
        if (right) setTimeout(() => squash(right.inner, 0.35), 500);
        return;
      }
      f.done = true;
      const slot = b.count;
      b.count++;
      const tx = b.x + (slot - 0.5) * 50 * L.basketScale, ty = b.y - 112 * L.basketScale;
      await tween(f, tx, ty, 420, -90);
      // ins Körbchen einsortieren
      f.el.remove();
      const g1 = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g1.setAttribute('transform', `translate(${(slot - 0.5) * 56} -112) scale(.8)`);
      g1.innerHTML = fruit(f.kind);
      b.inner.querySelector('.in').appendChild(g1);
      sfx('plop', { f: 420 });
      note(NOTES[Math.min(b.count - 1, NOTES.length - 1)], { inst: 'mallet', v: 0.5, pan: panFor(b.x / W) });
      squash(b.inner, 0.4);
      const r = b.inner.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height * 0.3, { kind: 'dots', n: 8, colors: [FRUITS[f.kind].color, '#FFF6E6'] });
      api.say(COUNT[Math.min(b.count - 1, COUNT.length - 1)]);
      if (fruits.every(x => x.done)) finish();
    }

    async function finish() {
      busy = true;
      round++;
      api.update(s => { s.orchardRounds = (s.orchardRounds || 0) + 1; });
      report('garten', 'done');
      await wait(900);
      sfx('joy');
      squash(tupfEl, 1.2);
      baskets.forEach((b, i) => setTimeout(() => squash(b.inner, 0.6), 150 * i));
      const r = svg.getBoundingClientRect();
      burst(r.width / 2, r.height * 0.4, { n: 26, spread: 1.6 });
      await api.say('garten_fertig');
      await wait(1800);
      sfx('whoosh');
      newRound();
    }

    const offs = [];
    offs.push(onTap(svg.querySelector('.tupf-g'), (e, x, y) => { squash(tupfEl, 1); sfx('boing'); api.say('tupf_kichern'); }));

    newRound();
    const t0 = setTimeout(() => api.say('garten_intro'), 700);

    // Leerlauf: ein Obst am Baum wackelt, der passende Korb hüpft
    const stopIdle = api.idle(() => {
      const open = fruits.filter(f => !f.done);
      if (!open.length) return;
      const f = pick(open);
      wiggle(f.inner, 10, 800);
      sfx('rustle');
      const b = baskets.find(x => x.kind === f.kind);
      if (b) setTimeout(() => squash(b.inner, 0.3), 700);
    }, 9000);

    return { unmount() { offs.forEach(f => f()); stopIdle(); clearTimeout(t0); } };
  },
};
