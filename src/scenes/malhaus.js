// Malhaus – Farben entdecken.
// Ausmalbilder: Farbe antippen, dann eine Fläche antippen – sie füllt sich mit einer
// weichen Welle vom Finger aus. Freies Blatt: mit einem oder mehreren Fingern malen.
// Pädagogik: Farbwahrnehmung und Farbnamen (mit Weltbezug: „Rot, wie eine Erdbeere“),
// Feinmotorik, Selbstwirksamkeit. Es gibt keine „falschen“ Farben.
import { makeStage, onTap, wait, origin, anim, pop, toSvg } from '../core/scene.js';
import { PICTURES, PAINTS } from '../art/pictures.js';
import { INK, darken } from '../art/kit.js';
import { burst } from '../core/fx.js';
import { sfx, note, panFor } from '../core/audio.js';

const PENTA = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6'];
const PAPER = 800;

function paintDrop(c, sel) {
  return `<g class="drop-in">
    <ellipse cx="0" cy="40" rx="40" ry="9" fill="${INK}" opacity=".12"/>
    <path d="M0 -44C26 -14 40 4 40 18C40 40 22 52 0 52C-22 52 -40 40 -40 18C-40 4 -26 -14 0 -44Z" fill="${c}" stroke="${c === '#FFFFFF' ? '#E2D6C8' : darken(c, 0.12)}" stroke-width="4"/>
    <ellipse cx="-14" cy="10" rx="8" ry="13" fill="#fff" opacity=".5" transform="rotate(20 -14 10)"/>
  </g>`;
}

export default {
  theme: () => 'atelier',
  amb: 'atelier',
  indoor: true,
  preload: ['mal_intro', 'mal_schoen', 'mal_neu', ...PAINTS.map(p => p.v)],
  mount(root, api) {
    let color = PAINTS[0];
    let picIndex = 0; // 0..n-1 Bilder, n = freies Blatt
    let lay;
    const saved = () => api.settings().drawings;

    const { svg, W, H } = makeStage(root, (W, H) => {
      const portrait = W < H * 0.95;
      if (portrait) {
        const size = Math.min(W - 60, 640);
        lay = {
          paper: { x: (W - size) / 2, y: 125, s: size / PAPER },
          drops: PAINTS.map((p, i) => [W / 2 + (i - 4) * Math.min(82, (W - 40) / 9), 125 + size + 70]),
          dropScale: Math.min(0.8, ((W - 40) / 9) / 100),
          thumbs: [...PICTURES, null].map((p, i) => [W / 2 + (i - 3) * Math.min(98, (W - 30) / 7), 125 + size + 170]),
          thumbSize: Math.min(84, (W - 60) / 7.5),
        };
      } else {
        const size = Math.min(800, W - 380);
        lay = {
          paper: { x: Math.max(170, (W - size) / 2), y: (H - size) / 2 + 10, s: size / PAPER },
          drops: PAINTS.map((p, i) => [96, 150 + i * 92]),
          dropScale: 0.85,
          thumbs: [...PICTURES, null].map((p, i) => [W - 92, 110 + i * 122]),
          thumbSize: 100,
        };
      }
      const P = lay.paper;
      const drops = PAINTS.map((p, i) => `<g transform="translate(${lay.drops[i][0].toFixed(0)} ${lay.drops[i][1].toFixed(0)}) scale(${lay.dropScale})">
        <circle class="sel-ring" r="66" fill="none" stroke="#fff" stroke-width="10" opacity="0"/>
        <g class="drop" data-i="${i}">${paintDrop(p.c)}</g></g>`).join('');
      const thumbs = lay.thumbs.map(([x, y], i) => `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})">
        <g class="thumb" data-i="${i}"><rect x="${-lay.thumbSize / 2 - 6}" y="${-lay.thumbSize / 2 - 6}" width="${lay.thumbSize + 12}" height="${lay.thumbSize + 12}" rx="20" fill="#fff" class="thumb-bg"/>
        <g class="thumb-art" transform="translate(${-lay.thumbSize / 2} ${-lay.thumbSize / 2}) scale(${lay.thumbSize / PAPER})"></g></g></g>`).join('');
      return `
        <rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="#FCE9D2"/>
        <rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="url(#p-dots)" opacity=".9"/>
        <path d="M-50 ${H * 0.86}H${W + 50}V${H + 50}H-50Z" fill="#E8C7A2"/>
        <path d="M-50 ${H * 0.86}H${W + 50}" stroke="#D9AF86" stroke-width="10"/>
        <g transform="translate(${P.x} ${P.y}) scale(${P.s})">
          <rect x="10" y="22" width="${PAPER}" height="${PAPER}" rx="40" fill="${INK}" opacity=".12"/>
          <g class="paper"></g>
        </g>
        ${drops}
        ${thumbs}`;
    });

    const paper = svg.querySelector('.paper');
    const drops = [...svg.querySelectorAll('.drop')];
    const rings = [...svg.querySelectorAll('.sel-ring')];
    const thumbs = [...svg.querySelectorAll('.thumb')];
    drops.forEach(d => origin(d, '50%', '50%'));
    thumbs.forEach(t => origin(t, '50%', '50%'));
    let canvas = null;
    let celebrated = false;

    function pictureMarkup(pic, colors, interactive) {
      const regions = pic.regions.map(([id, m]) => {
        const fill = colors[id] || '#FFFFFF';
        return m.replace(/^<(\w+)/, `<$1 ${interactive ? `data-r="${id}"` : ''} fill="${fill}" stroke="${INK}" stroke-width="${interactive ? 7 : 2.2}" stroke-linejoin="round" vector-effect="non-scaling-stroke"`);
      }).join('');
      return `${regions}<g pointer-events="none"${interactive ? '' : ' opacity=".85"'}>${pic.ink}</g>`;
    }

    function renderThumbs() {
      thumbs.forEach((t, i) => {
        const art = t.querySelector('.thumb-art');
        const pic = PICTURES[i];
        if (pic) art.innerHTML = pictureMarkup(pic, saved()[pic.id] || {}, false);
        else art.innerHTML = `<rect width="800" height="800" rx="60" fill="#FFFDF8" stroke="#E2D6C8" stroke-width="20"/>
          <path d="M200 560C260 420 340 600 420 440C470 340 560 420 600 300" stroke="#EE7B6A" stroke-width="60" fill="none" stroke-linecap="round"/>
          <circle cx="600" cy="300" r="44" fill="#F7D04A"/>`;
        t.querySelector('.thumb-bg').setAttribute('stroke', i === picIndex ? '#EE7B6A' : 'none');
        t.querySelector('.thumb-bg').setAttribute('stroke-width', '8');
      });
    }

    function showPicture(i) {
      picIndex = i;
      celebrated = false;
      canvas?.remove();
      canvas = null;
      const pic = PICTURES[i];
      if (pic) {
        paper.innerHTML = pictureMarkup(pic, saved()[pic.id] || {}, true);
      } else {
        paper.innerHTML = `<rect x="0" y="0" width="${PAPER}" height="${PAPER}" rx="36" fill="#FFFDF8" stroke="${INK}" stroke-width="7" vector-effect="non-scaling-stroke"/>`;
        startFreePaint();
      }
      renderThumbs();
    }

    function selectColor(i, speak = true) {
      color = PAINTS[i];
      rings.forEach((r, k) => r.setAttribute('opacity', k === i ? '1' : '0'));
      drops.forEach((d, k) => d.style.transform = k === i ? 'scale(1.18)' : 'scale(1)');
      if (canvas) canvas.dataset.color = color.c;
      if (speak) api.say(color.v);
    }

    /* ---- Ausmalen mit Welle ---- */
    let fillToken = 0;
    function fillRegion(el, x, y) {
      const pic = PICTURES[picIndex];
      const id = el.dataset.r;
      const prev = el.getAttribute('fill');
      if (prev.toLowerCase() === color.c.toLowerCase()) { pop(el, 1.02); sfx('pop', { f: 500 }); return; }
      const local = toSvg(svg, x, y);
      const P = lay.paper;
      const lx = (local.x - P.x) / P.s, ly = (local.y - P.y) / P.s;
      const clipId = `fill-clip-${++fillToken}`;
      const ns = 'http://www.w3.org/2000/svg';
      const defs = document.createElementNS(ns, 'clipPath');
      defs.setAttribute('id', clipId);
      const circ = document.createElementNS(ns, 'circle');
      circ.setAttribute('cx', lx); circ.setAttribute('cy', ly); circ.setAttribute('r', '0');
      defs.appendChild(circ);
      paper.appendChild(defs);
      const clone = el.cloneNode(false);
      clone.removeAttribute('data-r');
      clone.setAttribute('fill', color.c);
      clone.setAttribute('clip-path', `url(#${clipId})`);
      clone.setAttribute('pointer-events', 'none');
      el.after(clone);
      const t0 = performance.now(), dur = 520;
      const step = t => {
        const k = Math.min(1, (t - t0) / dur);
        circ.setAttribute('r', (900 * (1 - Math.pow(1 - k, 3))).toFixed(0));
        if (k < 1) requestAnimationFrame(step);
        else { el.setAttribute('fill', color.c); clone.remove(); defs.remove(); }
      };
      requestAnimationFrame(step);
      sfx('paint', { pan: panFor(x / innerWidth) });
      burst(x, y, { kind: 'dots', n: 7, colors: [color.c, color.c, '#FFF6E6'] });
      api.update(s => { s.drawings[pic.id] = { ...(s.drawings[pic.id] || {}), [id]: color.c }; });
      renderThumbs();
      const cols = api.settings().drawings[pic.id] || {};
      const done = pic.regions.filter(([rid]) => rid !== 'bg').every(([rid]) => cols[rid] && cols[rid] !== '#FFFFFF');
      if (done && !celebrated) {
        celebrated = true;
        setTimeout(() => {
          sfx('joy');
          const r = paper.getBoundingClientRect();
          burst(r.left + r.width / 2, r.top + r.height / 2, { n: 30, spread: 1.6 });
          api.say('mal_schoen');
        }, 700);
      }
    }

    /* ---- Freies Malen (Canvas, mehrere Finger gleichzeitig) ---- */
    function startFreePaint() {
      const r = paper.getBoundingClientRect();
      canvas = document.createElement('canvas');
      canvas.className = 'paint-canvas';
      const dpr = Math.min(2, devicePixelRatio || 1);
      const inset = 6;
      Object.assign(canvas.style, { left: `${r.left + inset}px`, top: `${r.top + inset}px`, width: `${r.width - inset * 2}px`, height: `${r.height - inset * 2}px` });
      canvas.width = Math.round((r.width - inset * 2) * dpr);
      canvas.height = Math.round((r.height - inset * 2) * dpr);
      canvas.dataset.color = color.c;
      root.appendChild(canvas);
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const pointers = new Map();
      const width = Math.max(14, r.width / 26);
      let travel = 0;
      const dot = (x, y) => { ctx.fillStyle = canvas.dataset.color; ctx.beginPath(); ctx.arc(x, y, width / 2, 0, Math.PI * 2); ctx.fill(); };
      canvas.addEventListener('pointerdown', e => {
        e.stopPropagation();
        canvas.setPointerCapture?.(e.pointerId);
        const x = e.offsetX, y = e.offsetY;
        pointers.set(e.pointerId, { x, y });
        dot(x, y);
        note(PENTA[(Math.random() * PENTA.length) | 0], { inst: 'glock', v: 0.22, pan: panFor(e.clientX / innerWidth), wet: 0.4 });
      });
      canvas.addEventListener('pointermove', e => {
        const p = pointers.get(e.pointerId);
        if (!p) return;
        const x = e.offsetX, y = e.offsetY;
        ctx.strokeStyle = canvas.dataset.color;
        ctx.lineWidth = width;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(x, y); ctx.stroke();
        travel += Math.hypot(x - p.x, y - p.y);
        if (travel > 180) {
          travel = 0;
          note(PENTA[(Math.random() * PENTA.length) | 0], { inst: 'glock', v: 0.12, pan: panFor(e.clientX / innerWidth), wet: 0.5 });
          if (Math.random() < 0.5) burst(e.clientX, e.clientY, { n: 3, spread: 0.4 });
        }
        p.x = x; p.y = y;
      });
      const end = e => pointers.delete(e.pointerId);
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => canvas.addEventListener(ev, end));
    }

    /* ---- Eingaben ---- */
    const offs = [];
    drops.forEach((d, i) => offs.push(onTap(d, (e, x, y) => {
      selectColor(i);
      sfx('bubble', { f: 380 + i * 40, pan: panFor(x / innerWidth) });
      burst(x, y, { kind: 'dots', n: 5, colors: [PAINTS[i].c] });
    }, 250)));
    thumbs.forEach((t, i) => offs.push(onTap(t, () => {
      pop(t, 1.15);
      sfx('page');
      if (i === picIndex && !PICTURES[i]) { showPicture(i); api.say('mal_neu'); return; }
      showPicture(i);
    }, 400)));
    const onPaper = e => {
      const r = e.target.closest('[data-r]');
      if (!r) return;
      e.stopPropagation();
      fillRegion(r, e.clientX, e.clientY);
    };
    paper.addEventListener('pointerdown', onPaper);

    selectColor(0, false);
    showPicture(0);
    const t0 = setTimeout(() => api.say('mal_intro'), 700);

    // Leerlauf: der gewählte Farbtropfen wippt einladend
    const stopIdle = api.idle(() => {
      const i = PAINTS.indexOf(color);
      anim(drops[i], [{ transform: 'scale(1.18)' }, { transform: 'scale(1.32)' }, { transform: 'scale(1.18)' }], { duration: 700 });
    }, 9000);

    return {
      unmount() {
        offs.forEach(f => f());
        paper.removeEventListener('pointerdown', onPaper);
        canvas?.remove();
        stopIdle();
        clearTimeout(t0);
      },
    };
  },
};
