// Puzzlehaus – Bilderpuzzle (2 bis 12 Teile), Schattenpuzzle und Formenpuzzle.
// Teile werden gezogen und rasten großzügig ein. Wer (noch) nicht ziehen kann, tippt ein Teil an –
// es hüpft von selbst an seinen Platz. Es gibt keine falschen Züge: ein Teil bleibt einfach liegen.
// Fertige Bilder werden lebendig (Bewegung und Klang).
import { makeStage, wait, origin, anim, pop, squash, wiggle, shuffle, pick } from '../core/scene.js';
import { tupf } from '../art/characters.js';
import { INK } from '../art/kit.js';
import { jigsawPath } from '../art/landmarks.js';
import { PUZZLES, SHADOW_SETS } from '../art/puzzlepics.js';
import { thing, THINGS, SHAPES, COLORS } from '../art/things.js';
import { burst } from '../core/fx.js';
import { sfx, note } from '../core/audio.js';
import { level, report, stageIndex } from '../core/stages.js';

const PW = 600, PH = 450;
const GRIDS = { 2: [2, 1], 4: [2, 2], 6: [3, 2], 9: [3, 3], 12: [4, 3] };
const SHADOW_COUNT = { 2: 2, 4: 3, 6: 4, 9: 5, 12: 6 };
const SNAP_NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5];

const tween = (dur, fn, ease = t => 1 - Math.pow(1 - t, 3)) => new Promise(ok => {
  const t0 = performance.now();
  const step = t => {
    const k = Math.min(1, (t - t0) / dur);
    fn(ease(k));
    if (k < 1) requestAnimationFrame(step); else ok();
  };
  requestAnimationFrame(step);
});

export default {
  theme: () => 'orchard',
  amb: 'meadow',
  indoor: false,
  preload: ['puzzle_intro', 'puzzle_fertig', 'puzzle_schatten', 'puzzle_formen'],
  mount(root, api) {
    let W, H;
    const { svg } = makeStage(root, (w, h) => {
      W = w; H = h;
      return `
        <defs>
          <filter id="pz-sil" x="-10%" y="-10%" width="120%" height="120%"><feFlood flood-color="#6E5A80" flood-opacity=".32"/><feComposite in2="SourceAlpha" operator="in"/></filter>
          <filter id="pz-lift" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="10" stdDeviation="8" flood-color="#4A3B5C" flood-opacity=".25"/></filter>
        </defs>
        <rect x="-50" y="-50" width="${w + 100}" height="${h + 100}" fill="#E9F3DC"/>
        <rect x="-50" y="-50" width="${w + 100}" height="${h + 100}" fill="url(#p-dots)" opacity=".7"/>
        <path d="M-50 ${h * 0.88}Q${w / 2} ${h * 0.82} ${w + 50} ${h * 0.88}V${h + 50}H-50Z" fill="#CFE6BC"/>
        <g class="board"></g>
        <g class="tupf-pos"><g class="tupf-g">${tupf({ mood: 'happy' })}</g></g>`;
    });
    const portrait = W < H;
    const boardG = svg.querySelector('.board');
    const tupfPos = svg.querySelector('.tupf-pos');
    const tupfEl = svg.querySelector('.tupf-g');
    origin(tupfEl, '50%', '100%');
    const placeTupf = (x, y, s) => tupfPos.setAttribute('transform', `translate(${x} ${y}) scale(${s})`);
    tupfEl.addEventListener('pointerdown', e => { e.stopPropagation(); squash(tupfEl, 1); api.say('tupf_kichern'); });
    let alive = true;
    let game = null;
    const stg = stageIndex('puzzle');

    /* ------------------------------------------------------------ Auswahl */

    function showPicker() {
      game = null;
      api.setBack(null);
      const items = [
        ...PUZZLES.map(p => ({ key: 'bild:' + p.id, art: `<svg x="-150" y="-112" width="300" height="225" viewBox="0 0 600 450"><clipPath id="th-${p.id}"><rect width="600" height="450" rx="40"/></clipPath><g clip-path="url(#th-${p.id})">${p.art(false)}</g>
          <path d="M300 0V450M0 225H600" stroke="#fff" stroke-width="6" opacity=".55" stroke-dasharray="20 14"/></svg>` })),
        { key: 'schatten:tiere', art: shadowIcon(['katze', 'hase']) },
        { key: 'schatten:dinge', art: shadowIcon(['apfel', 'auto']) },
        { key: 'formen', art: `<rect x="-150" y="-112" width="300" height="225" rx="30" fill="#C98E60"/>${['kreis', 'dreieck', 'stern'].map((k, i) => `<g transform="translate(${-90 + i * 90} 0) scale(.7)">${SHAPES[k]('#5A3B30')}</g>`).join('')}
          <g transform="translate(60 40) scale(.5)">${SHAPES.herz('#F07A8E')}</g>` },
      ];
      const cols = portrait ? 2 : 4;
      const rows = Math.ceil(items.length / cols);
      const top = 120, bottom = H * 0.86;
      const cw = (W - 120) / cols, ch = (bottom - top) / rows;
      const s = Math.min(cw / 330, ch / 260);
      boardG.innerHTML = items.map((it, i) => {
        const x = 60 + cw * (i % cols + 0.5), y = top + ch * (Math.floor(i / cols) + 0.5);
        return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(3)})"><g class="pick" data-k="${it.key}">
          <rect x="-160" y="-122" width="320" height="245" rx="40" fill="#FFFDF8"/>${it.art}</g></g>`;
      }).join('');
      placeTupf(portrait ? W - 80 : W - 100, H * 0.97, portrait ? 0.55 : 0.7);
      boardG.querySelectorAll('.pick').forEach((el, i) => {
        origin(el, '50%', '50%');
        anim(el, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 480, delay: i * 40, fill: 'backwards' });
        el.addEventListener('pointerdown', e => {
          e.stopPropagation();
          pop(el, 1.08);
          sfx('pop');
          const k = el.dataset.k;
          setTimeout(() => alive && startKey(k), 250);
        });
      });
    }

    function shadowIcon(ids) {
      return `<rect x="-150" y="-112" width="300" height="225" rx="30" fill="#F4EAD8"/>
        <g transform="translate(-60 0) scale(1.2)" filter="url(#pz-sil)">${thing(ids[0], 100)}</g>
        <g transform="translate(70 10) scale(1.1)">${thing(ids[1], 100)}</g>`;
    }

    function startKey(k) {
      const [kind, id] = k.split(':');
      if (kind === 'bild') startJigsaw(PUZZLES.find(p => p.id === id));
      else if (kind === 'schatten') startShadow(id);
      else startShadow('formen');
    }

    /* ------------------------------------------------------------ Gemeinsame Mechanik */

    /** Brett und gleich große Ablage daneben (quer) bzw. darunter (hoch) – so liegen alle Teile frei. */
    function frame() {
      let bw, bh, bx, by, tray;
      if (portrait) {
        bh = Math.min((W - 80) * PH / PW, (H - 140 - 110) / 2);
        bw = bh * PW / PH; bx = (W - bw) / 2; by = 140;
        tray = { x0: bx, y0: by + bh + 60, x1: bx + bw, y1: by + 2 * bh + 60 };
      } else {
        bw = Math.min((W - 220) / 2, (H - 240) * PW / PH);
        bh = bw * PH / PW; bx = (W - 2 * bw - 90) / 2; by = (H - bh) / 2 + 30;
        tray = { x0: bx + bw + 90, y0: by, x1: bx + 2 * bw + 90, y1: by + bh };
      }
      const k = bw / PW;
      const t = { x0: (tray.x0 - bx) / k, y0: (tray.y0 - by) / k, x1: (tray.x1 - bx) / k, y1: (tray.y1 - by) / k };
      return { bx, by, k, tray: t, trayPx: tray };
    }

    /** Ablageplätze: gleiches Raster wie das Brett, gemischt, leicht verrückt. */
    function scatter(n, tray, cols, rows) {
      const cw = (tray.x1 - tray.x0) / cols, ch = (tray.y1 - tray.y0) / rows;
      const cells = shuffle(Array.from({ length: cols * rows }, (_, i) => i)).slice(0, n);
      return cells.map(c => [
        tray.x0 + cw * (c % cols + 0.5) + (Math.random() - 0.5) * cw * 0.12,
        tray.y0 + ch * (Math.floor(c / cols) + 0.5) + (Math.random() - 0.5) * ch * 0.12,
      ]);
    }

    /**
     * Teile ziehbar machen. pieces: [{el, hx, hy, dx, dy}] – el ist <g> mit transform translate(dx dy),
     * die Zeichnung liegt an ihrer Zielposition (hx, hy). snap: Einrastabstand (Bildeinheiten).
     */
    function interact(pieces, snap, onPlaced) {
      const gEl = boardG.querySelector('.pz');
      const setPos = p => p.el.setAttribute('transform', `translate(${p.dx.toFixed(1)} ${p.dy.toFixed(1)})`);
      pieces.forEach(setPos);
      let placed = 0;
      const toLocal = (cx, cy) => {
        const m = gEl.getScreenCTM().inverse();
        return [m.a * cx + m.c * cy + m.e, m.b * cx + m.d * cy + m.f];
      };
      async function home(p) {
        p.done = true;
        p.el.classList.add('done');
        const x0 = p.dx, y0 = p.dy;
        await tween(260, t => { p.dx = x0 * (1 - t); p.dy = y0 * (1 - t); setPos(p); });
        p.el.querySelector('.lift')?.removeAttribute('filter');
        p.el.parentNode.insertBefore(p.el, p.el.parentNode.querySelector('.piece:not(.done)') || null);
        note(SNAP_NOTES[placed % SNAP_NOTES.length], { inst: 'glock', v: 0.45, wet: 0.3 });
        sfx('pop', { f: 650 });
        const r = p.el.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, { kind: 'star', n: 8, spread: 0.7 });
        placed++;
        if (placed >= pieces.length) onPlaced();
      }
      for (const p of pieces) {
        let drag = null;
        p.el.addEventListener('pointerdown', e => {
          if (p.done || drag || game?.over) return;
          e.stopPropagation();
          e.preventDefault();
          p.el.setPointerCapture?.(e.pointerId);
          const [lx, ly] = toLocal(e.clientX, e.clientY);
          drag = { id: e.pointerId, ox: lx - p.dx, oy: ly - p.dy, sx: e.clientX, sy: e.clientY, t: performance.now(), moved: 0 };
          p.el.parentNode.appendChild(p.el);
          p.el.querySelector('.lift')?.setAttribute('filter', 'url(#pz-lift)');
          sfx('pop', { f: 420, wet: 0.05 });
        });
        p.el.addEventListener('pointermove', e => {
          if (!drag || e.pointerId !== drag.id) return;
          const [lx, ly] = toLocal(e.clientX, e.clientY);
          p.dx = lx - drag.ox; p.dy = ly - drag.oy;
          drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy));
          setPos(p);
        });
        const end = e => {
          if (!drag || e.pointerId !== drag.id) return;
          const tap = drag.moved < 14 && performance.now() - drag.t < 600;
          drag = null;
          if (tap || Math.hypot(p.dx, p.dy) < snap) { home(p); return; }
          p.el.querySelector('.lift')?.removeAttribute('filter');
          // Nicht ganz am Platz: das Teil bleibt liegen, wo es ist (im sichtbaren Bereich)
          sfx('pop', { f: 330, wet: 0.05 });
        };
        p.el.addEventListener('pointerup', end);
        p.el.addEventListener('pointercancel', end);
      }
      return { pieces };
    }

    async function celebrate(voice) {
      game.over = true;
      report('puzzle', 'done');
      sfx('joy');
      const r = boardG.querySelector('.pz').getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, { n: 30, spread: 1.6 });
      squash(tupfEl, 1.2);
      setTimeout(() => alive && wiggle(tupfEl, 10, 700), 800);
      api.say('puzzle_fertig');
      if (voice) setTimeout(() => alive && api.say(voice, { interrupt: false }), 1900);
    }

    /* ------------------------------------------------------------ Bilderpuzzle */

    function startJigsaw(pic) {
      api.setBack(() => { sfx('pop'); showPicker(); });
      const n = Number(level('puzzle')) || 2;
      const [cols, rows] = GRIDS[n] || GRIDS[4];
      const pw = PW / cols, ph = PH / rows;
      // Kanten: zufällige Nasen, benachbarte Teile passen zueinander
      const hEdge = Array.from({ length: rows - 1 }, () => Array.from({ length: cols }, () => (Math.random() < 0.5 ? 1 : -1)));
      const vEdge = Array.from({ length: rows }, () => Array.from({ length: cols - 1 }, () => (Math.random() < 0.5 ? 1 : -1)));
      const F = frame();
      const ghost = stg <= 1 ? 0.3 : stg === 2 ? 0.14 : 0;
      const defs = [], slots = [], items = [];
      let i = 0;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const e = [r ? -hEdge[r - 1][c] : 0, c < cols - 1 ? vEdge[r][c] : 0, r < rows - 1 ? hEdge[r][c] : 0, c ? -vEdge[r][c - 1] : 0];
        const d = jigsawPath(c * pw, r * ph, pw, ph, e, 0.2);
        defs.push(`<clipPath id="pzc${i}"><path d="${d}"/></clipPath>`);
        slots.push(`<path d="${d}" fill="none" stroke="#D9C2A0" stroke-width="3" stroke-dasharray="10 10" opacity=".9"/>`);
        items.push({ i, d, hx: c * pw + pw / 2, hy: r * ph + ph / 2 });
        i++;
      }
      const pos = scatter(items.length, F.tray, cols, rows);
      boardG.innerHTML = `<g class="pz" transform="translate(${F.bx.toFixed(1)} ${F.by.toFixed(1)}) scale(${F.k.toFixed(4)})">
        <defs>${defs.join('')}<g id="pz-pic">${pic.art(false)}</g></defs>
        <rect x="-14" y="-14" width="${PW + 28}" height="${PH + 28}" rx="30" fill="#C98E60"/>
        <rect width="${PW}" height="${PH}" rx="8" fill="#FFFDF8"/>
        <use href="#pz-pic" opacity="${ghost}"/>
        ${slots.join('')}
        <rect x="${F.tray.x0 - 10}" y="${F.tray.y0 - 10}" width="${F.tray.x1 - F.tray.x0 + 20}" height="${F.tray.y1 - F.tray.y0 + 20}" rx="30" fill="#fff" opacity=".35"/>
        <g class="alive"></g>
        ${items.map((it, k) => `<g class="piece" data-i="${it.i}"><g class="lift"><g clip-path="url(#pzc${it.i})"><use href="#pz-pic"/></g>
          <path d="${it.d}" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/></g></g>`).join('')}
      </g>`;
      placeTupf(portrait ? W - 70 : W / 2, portrait ? 128 : H * 0.985, portrait ? 0.45 : 0.5);
      const els = [...boardG.querySelectorAll('.piece')];
      const pieces = items.map((it, k) => ({ el: els[k], hx: it.hx, hy: it.hy, dx: pos[k][0] - it.hx, dy: pos[k][1] - it.hy }));
      game = { over: false };
      interact(pieces, Math.min(pw, ph) * 0.42, async () => {
        await wait(300);
        // Das Bild wird lebendig
        const a = boardG.querySelector('.alive');
        a.innerHTML = pic.art(true);
        anim(a, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
        setTimeout(() => els.forEach(e => e.setAttribute('opacity', '0')), 500);
        sfx(pic.sound === 'bubble' ? 'bubble' : pic.sound === 'whoosh' ? 'whoosh' : 'boing');
        celebrate(pic.voice);
        await wait(7000);
        if (alive && game?.over) showPicker();
      });
      pieces.forEach((p, k) => anim(p.el.querySelector('.lift'), [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, delay: 200 + k * 60, fill: 'backwards' }));
      pieces.forEach(p => origin(p.el.querySelector('.lift'), '50%', '50%'));
      api.say('puzzle_intro', { delay: 0.2 });
    }

    /* ------------------------------------------------------------ Schatten & Formen */

    function startShadow(set) {
      api.setBack(() => { sfx('pop'); showPicker(); });
      const n = SHADOW_COUNT[Number(level('puzzle')) || 2] || 3;
      const F = frame();
      let list;
      if (set === 'formen') {
        const keys = shuffle(Object.keys(SHAPES)).slice(0, n);
        list = keys.map((k, i) => ({ art: SHAPES[k](COLORS[i % COLORS.length].c), hole: SHAPES[k]('#5A3B30'), voice: 'form_' + k, size: 1.0 }));
      } else {
        list = shuffle(SHADOW_SETS[set]).slice(0, n).map(id => ({ art: thing(id, 100), hole: null, voice: THINGS[id].voice, size: 1.0 }));
      }
      const cols = n <= 3 ? n : Math.ceil(n / 2), rows = Math.ceil(n / cols);
      const cw = PW / cols, ch = PH / rows;
      const s = Math.min(cw, ch) / 130;
      const homes = list.map((_, i) => [cw * (i % cols + 0.5), ch * (Math.floor(i / cols) + 0.5)]);
      const pos = scatter(n, F.tray, cols, rows);
      const wood = set === 'formen';
      boardG.innerHTML = `<g class="pz" transform="translate(${F.bx.toFixed(1)} ${F.by.toFixed(1)}) scale(${F.k.toFixed(4)})">
        <rect x="-14" y="-14" width="${PW + 28}" height="${PH + 28}" rx="34" fill="${wood ? '#B07A52' : '#E0CDB0'}"/>
        <rect width="${PW}" height="${PH}" rx="24" fill="${wood ? '#C98E60' : '#F4EAD8'}"/>
        <rect x="${F.tray.x0 - 10}" y="${F.tray.y0 - 10}" width="${F.tray.x1 - F.tray.x0 + 20}" height="${F.tray.y1 - F.tray.y0 + 20}" rx="30" fill="#fff" opacity=".35"/>
        ${list.map((it, i) => `<g transform="translate(${homes[i][0].toFixed(0)} ${homes[i][1].toFixed(0)}) scale(${(s * it.size).toFixed(3)})">${it.hole
          ? `<g opacity=".85">${it.hole}</g>`
          : `<g filter="url(#pz-sil)">${it.art}</g>`}</g>`).join('')}
        ${list.map((it, i) => `<g class="piece" data-i="${i}"><g transform="translate(${homes[i][0].toFixed(0)} ${homes[i][1].toFixed(0)}) scale(${(s * it.size).toFixed(3)})"><g class="lift">
          <circle r="62" fill="transparent"/>${it.art}</g></g></g>`).join('')}
      </g>`;
      placeTupf(portrait ? W - 70 : W / 2, portrait ? 128 : H * 0.985, portrait ? 0.45 : 0.5);
      const els = [...boardG.querySelectorAll('.piece')];
      const pieces = list.map((it, k) => ({ el: els[k], dx: pos[k][0] - homes[k][0], dy: pos[k][1] - homes[k][1], voice: it.voice }));
      game = { over: false };
      let said = 0;
      const ctl = interact(pieces, 75, async () => {
        await wait(400);
        celebrate(null);
        els.forEach((e, i) => anim(e, [{ transform: 'translateY(0)' }, { transform: 'translateY(-20px)' }, { transform: 'translateY(0)' }], { duration: 520, delay: i * 90 }));
        await wait(4500);
        if (alive && game?.over) startShadow(set);   // neue Runde mit anderen Motiven
      });
      // Beim Einrasten sagt das Motiv, was es ist
      pieces.forEach(p => p.el.addEventListener('pointerup', () => setTimeout(() => {
        if (p.done && !p.said) { p.said = true; api.say(p.voice); said++; }
      }, 320)));
      pieces.forEach((p, k) => { origin(p.el.querySelector('.lift'), '50%', '50%'); anim(p.el.querySelector('.lift'), [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, delay: 200 + k * 80, fill: 'backwards' }); });
      api.say(set === 'formen' ? 'puzzle_formen' : 'puzzle_schatten', { delay: 0.2 });
      return ctl;
    }

    showPicker();
    const t0 = setTimeout(() => api.say('puzzle_intro'), 600);
    const stopIdle = api.idle(() => {
      const els = [...boardG.querySelectorAll('.pick, .piece:not(.done)')];
      if (els.length) wiggle(pick(els).querySelector('.lift') || pick(els), 4, 600);
    }, 11000);

    return {
      unmount() { alive = false; clearTimeout(t0); stopIdle(); },
      showPicker, startKey,
    };
  },
};
