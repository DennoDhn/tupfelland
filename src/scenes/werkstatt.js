// Kreativwerkstatt – frei malen, ausmalen, stempeln.
// Werkzeuge wie im echten Atelier: Fingerfarbe, Wachsmalstift, Buntstift, Wasserfarbe,
// Regenbogenpinsel, Glitzerstab, Stempel, Farbeimer, Radiergummi. Rückgängig und Wiederholen.
// Jedes Bild wird automatisch auf dem Gerät gespeichert und erscheint in der eigenen Galerie.
// Pädagogik: Farben und Formen erleben, Feinmotorik, Selbstwirksamkeit – es gibt kein „falsch“.
import { makeStage, onTap, wait, origin, anim, pop, toSvg } from '../core/scene.js';
import { PICTURES, PAINTS } from '../art/pictures.js';
import { INK, darken } from '../art/kit.js';
import { STAMPS, stampImage, toolIcon, ctrlIcon } from '../art/stamps.js';
import { Painter } from '../core/paint.js';
import { burst } from '../core/fx.js';
import { sfx, note, panFor } from '../core/audio.js';
import { level } from '../core/stages.js';
import { savePicture, listPictures, getPicture } from '../core/store.js';

const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
const COLORS = [...PAINTS, { id: 'schwarz', c: '#4A3B5C', v: 'c_schwarz' }];

const TOOLSETS = {
  einfach: ['finger', 'wachs', 'regenbogen', 'stempel', 'eimer', 'radierer'],
  mehr: ['finger', 'wachs', 'aquarell', 'regenbogen', 'glitzer', 'stempel', 'eimer', 'radierer'],
  alle: ['finger', 'wachs', 'stift', 'aquarell', 'regenbogen', 'glitzer', 'stempel', 'eimer', 'radierer'],
};

/** Hintergründe für freie Bilder (Koordinaten 0–800). rgb = Grundfarbe für den Farbeimer. */
export const BACKGROUNDS = [
  { id: 'weiss', rgb: [255, 253, 248], svg: '<rect width="800" height="800" fill="#FFFDF8"/>' },
  { id: 'kraft', rgb: [236, 214, 182], svg: `<rect width="800" height="800" fill="#ECD6B6"/>${Array.from({ length: 40 }, (_, i) => `<path d="M${(i * 97) % 800} ${(i * 53) % 800}q30 6 60 0" stroke="#D9BE98" stroke-width="3" fill="none" opacity=".6"/>`).join('')}` },
  { id: 'himmel', rgb: [207, 231, 247], svg: `<defs><linearGradient id="bg-h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9D4F2"/><stop offset="1" stop-color="#EAF5FC"/></linearGradient></defs><rect width="800" height="800" fill="url(#bg-h)"/><circle cx="680" cy="120" r="70" fill="#FFE27A" opacity=".9"/>` },
  { id: 'wiese', rgb: [214, 236, 250], svg: `<defs><linearGradient id="bg-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE0F5"/><stop offset="1" stop-color="#EEF7FC"/></linearGradient></defs><rect width="800" height="800" fill="url(#bg-w)"/><path d="M0 600Q200 540 420 590T800 570V800H0Z" fill="#A6D08C"/><path d="M0 680Q260 630 520 680T800 660V800H0Z" fill="#8EC27A"/>` },
  { id: 'nacht', rgb: [52, 58, 102], svg: `<defs><linearGradient id="bg-n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B2F5C"/><stop offset="1" stop-color="#4A4F8A"/></linearGradient></defs><rect width="800" height="800" fill="url(#bg-n)"/>${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 137) % 790 + 5}" cy="${(i * 211) % 560 + 10}" r="${2 + (i % 3)}" fill="#FFF3C2" opacity=".8"/>`).join('')}<path d="M690 70C660 74 640 100 640 128C640 156 664 176 692 172C672 162 662 142 664 122C666 100 676 82 690 70Z" fill="#FFE9A8"/>` },
  { id: 'tafel', rgb: [62, 96, 82], svg: '<rect width="800" height="800" fill="#3E6052"/><rect width="800" height="800" fill="none" stroke="#B07A52" stroke-width="36"/><path d="M60 200q120 -20 260 10" stroke="#fff" stroke-width="6" opacity=".08" fill="none"/>' },
];

const PAPER = 800;
const ROUND = 36;

function lineArt(pic, { stroke = 7 } = {}) {
  const regions = pic.regions.filter(([id]) => id !== 'bg').map(([, m]) => m.replace(/^<(\w+)/, `<$1 fill="none" stroke="${INK}" stroke-width="${stroke}" stroke-linejoin="round"`)).join('');
  return `${regions}${pic.ink}`;
}
function regionFills(pic, colors) {
  return pic.regions.map(([id, m]) => colors[id] ? m.replace(/^<(\w+)/, `<$1 fill="${colors[id]}"`) : '').join('');
}
const svgDoc = (inner, px) => `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${PAPER} ${PAPER}">${inner}</svg>`;
function svgImage(inner, px) {
  return new Promise(ok => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => ok(null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgDoc(inner, px));
  });
}
const canvasBlob = (c, type, q) => new Promise(ok => {
  try { c.toBlob(b => ok(b), type, q); } catch (_) { ok(null); }
});
function blobImage(blob) {
  return new Promise(ok => {
    if (!blob) return ok(null);
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => { ok(img); setTimeout(() => URL.revokeObjectURL(url), 1000); };
    img.onerror = () => { ok(null); URL.revokeObjectURL(url); };
    img.src = url;
  });
}

// Bleibt beim Drehen des iPads erhalten (die Szene wird dann neu aufgebaut)
let currentId = null;

/** Einmalig: Ausmalbilder aus Version 1 in die Galerie übernehmen (die alten Daten bleiben erhalten). */
async function migrate(api) {
  const s = api.settings();
  if (s.galleryMigrated) return;
  const drawings = s.drawings || {};
  for (const pic of PICTURES) {
    const cols = drawings[pic.id];
    if (!cols || !Object.keys(cols).length) continue;
    try {
      const N = 1024;
      const c = document.createElement('canvas');
      c.width = c.height = N;
      const img = await svgImage(regionFills(pic, cols), N);
      if (img) c.getContext('2d').drawImage(img, 0, 0, N, N);
      const paint = await canvasBlob(c, 'image/png');
      const t = document.createElement('canvas');
      t.width = t.height = 320;
      const tg = t.getContext('2d');
      tg.fillStyle = '#FFFDF8'; tg.fillRect(0, 0, 320, 320);
      tg.drawImage(c, 0, 0, 320, 320);
      const la = await svgImage(lineArt(pic, { stroke: 9 }), 320);
      if (la) tg.drawImage(la, 0, 0);
      await savePicture({ id: 'v1-' + pic.id, kind: 'page', page: pic.id, bg: 'weiss', paint, thumb: await canvasBlob(t, 'image/jpeg', 0.85) });
    } catch (e) { console.warn('Übernahme', pic.id, e); }
  }
  api.update(st => { st.galleryMigrated = true; });
}

export default {
  theme: () => 'atelier',
  amb: 'atelier',
  indoor: true,
  preload: ['mal_intro', 'mal_schoen', 'mal_neu', 'mal_galerie', ...COLORS.map(p => p.v), 'w_finger', 'w_wachs', 'w_stift', 'w_aquarell', 'w_regenbogen', 'w_glitzer', 'w_stempel', 'w_eimer', 'w_radierer'],
  mount(root, api) {
    const band = level('werkstatt');
    const TOOLS = TOOLSETS[band] || TOOLSETS.einfach;
    const colors = band === 'einfach' ? PAINTS : COLORS;
    const stamps = band === 'einfach' ? STAMPS.slice(0, 8) : STAMPS;
    let L;

    const { svg, W, H, portrait } = makeStage(root, (W, H) => {
      const pt = W < H * 0.95;
      if (pt) {
        const S = Math.min(W - 40, H - 360);
        const px = (W - S) / 2, py = 108;
        const ty = py + S + 72, cy = ty + 104;
        L = {
          pt, S, px, py,
          tools: TOOLS.map((t, i) => [W / 2 + (i - (TOOLS.length - 1) / 2) * Math.min(96, (W - 40) / TOOLS.length), ty]),
          toolScale: Math.min(0.78, (W - 40) / TOOLS.length / 104),
          pal: (n) => Array.from({ length: n }, (_, i) => [W / 2 + (i - (n - 1) / 2) * Math.min(84, (W - 30) / n), cy]),
          palScale: n => Math.min(0.72, (W - 30) / n / 96),
          top: 52,
        };
      } else {
        const S = Math.min(H - 126, W - 440);
        const px = (W - S) / 2, py = 108;
        const lx = px / 2, rx = W - px / 2;
        const n = TOOLS.length;
        L = {
          pt, S, px, py,
          tools: TOOLS.map((t, i) => [lx, py + 40 + (i + 0.5) * ((S - 40) / n)]),
          toolScale: Math.min(0.95, (S - 40) / n / 100),
          pal: (n) => {
            const rows = Math.ceil(n / 2);
            return Array.from({ length: n }, (_, i) => [rx + (i % 2 ? 52 : -52), py + 40 + (Math.floor(i / 2) + 0.5) * ((S - 40) / rows)]);
          },
          palScale: n => Math.min(0.9, (S - 40) / Math.ceil(n / 2) / 100),
          top: 54,
        };
      }
      return `
        <rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="#FCE9D2"/>
        <rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="url(#p-dots)" opacity=".9"/>
        <path d="M-50 ${H * 0.9}H${W + 50}V${H + 50}H-50Z" fill="#E8C7A2"/>
        <rect x="${L.px + 8}" y="${L.py + 16}" width="${L.S}" height="${L.S}" rx="${ROUND}" fill="${INK}" opacity=".13"/>
        <rect class="paper-slot" x="${L.px}" y="${L.py}" width="${L.S}" height="${L.S}" rx="${ROUND}" fill="#FFFDF8"/>
        <g class="tools"></g><g class="pal"></g><g class="ctrls"></g><g class="sheet"></g>`;
    });

    /* ------------------------------------------------------------ Papier (HTML-Ebenen) */

    const slot = svg.querySelector('.paper-slot').getBoundingClientRect();
    const css = Math.round(slot.width);
    const dpr = Math.min(2, window.devicePixelRatio || 1, 1800 / css);
    const stack = document.createElement('div');
    stack.className = 'paper-stack';
    Object.assign(stack.style, {
      position: 'absolute', left: `${slot.left}px`, top: `${slot.top}px`, width: `${css}px`, height: `${css}px`,
      borderRadius: `${(ROUND / L.S) * css}px`, overflow: 'hidden', touchAction: 'none',
    });
    const mk = (tag, cls) => { const e = document.createElement(tag); e.className = cls; Object.assign(e.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none' }); return e; };
    const bgEl = mk('div', 'pp-bg');
    const paintC = mk('canvas', 'pp-paint');
    const wetC = mk('canvas', 'pp-wet');
    wetC.style.opacity = '0.5';
    const lineEl = mk('div', 'pp-line');
    for (const c of [paintC, wetC]) { c.width = Math.round(css * dpr); c.height = Math.round(css * dpr); }
    stack.append(bgEl, paintC, wetC, lineEl);
    root.appendChild(stack);
    const P = new Painter(paintC, wetC, css, dpr);

    const art = { id: null, kind: 'free', bg: 'weiss', page: null, changed: false };
    let saveT = 0;

    /* ------------------------------------------------------------ Bedienleiste */

    const toolsG = svg.querySelector('.tools'), palG = svg.querySelector('.pal'), ctrlG = svg.querySelector('.ctrls');
    let tool = 'finger';
    let color = colors[0];
    let stampId = stamps[0].id;
    const said = new Set();

    function renderTools() {
      toolsG.innerHTML = TOOLS.map((t, i) => {
        const [x, y] = L.tools[i];
        return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${L.toolScale.toFixed(3)})"><g class="tool" data-t="${t}">
          <circle r="54" fill="${t === tool ? '#FFFDF8' : 'transparent'}" ${t === tool ? 'stroke="#EE7B6A" stroke-width="7"' : ''}/>
          <g style="pointer-events:none">${toolIcon(t, t === 'radierer' ? '#F4A0BE' : color.c)}</g></g></g>`;
      }).join('');
      toolsG.querySelectorAll('.tool').forEach(el => { origin(el, '50%', '50%'); });
    }

    function renderPalette() {
      if (tool === 'stempel') {
        const list = L.pt ? stamps.slice(0, 9) : stamps;
        const pos = L.pal(list.length), sc = L.palScale(list.length);
        palG.innerHTML = list.map((s, i) => `<g transform="translate(${pos[i][0].toFixed(0)} ${pos[i][1].toFixed(0)}) scale(${sc.toFixed(3)})"><g class="stamp" data-s="${s.id}">
          <circle r="50" fill="${s.id === stampId ? '#FFFDF8' : 'transparent'}" ${s.id === stampId ? 'stroke="#EE7B6A" stroke-width="6"' : ''}/>
          <g transform="scale(.82)" style="pointer-events:none">${s.svg}</g></g></g>`).join('');
      } else {
        const pos = L.pal(colors.length), sc = L.palScale(colors.length);
        const dim = tool === 'regenbogen' || tool === 'radierer';
        palG.innerHTML = colors.map((p, i) => `<g transform="translate(${pos[i][0].toFixed(0)} ${pos[i][1].toFixed(0)}) scale(${sc.toFixed(3)})"><g class="drop" data-i="${i}" opacity="${dim ? 0.45 : 1}">
          <circle r="54" fill="transparent"/>
          <circle r="${p === color ? 50 : 0}" fill="none" stroke="#fff" stroke-width="9"/>
          <ellipse cx="0" cy="40" rx="36" ry="8" fill="${INK}" opacity=".1"/>
          <path d="M0 -42C24 -14 38 2 38 16C38 37 21 48 0 48C-21 48 -38 37 -38 16C-38 2 -24 -14 0 -42Z" fill="${p.c}" stroke="${p.c === '#FFFFFF' ? '#E2D6C8' : darken(p.c, 0.12)}" stroke-width="4"/>
          <ellipse cx="-13" cy="10" rx="7" ry="12" fill="#fff" opacity=".45" transform="rotate(20 -13 10)"/></g></g>`).join('');
      }
      palG.querySelectorAll('.drop, .stamp').forEach(el => origin(el, '50%', '50%'));
    }

    function renderCtrls() {
      const items = ['undo', 'redo'];
      if (band !== 'einfach') items.push('size0', 'size1', 'size2');
      items.push('blatt', 'galerie');
      const gap = L.pt ? Math.min(92, (W - 260) / items.length) : 104;
      const x0 = W / 2 - ((items.length - 1) / 2) * gap;
      ctrlG.innerHTML = items.map((it, i) => {
        const x = x0 + i * gap;
        let inner;
        if (it.startsWith('size')) {
          const k = Number(it[4]);
          const r = [7, 13, 21][k];
          inner = `<circle r="38" fill="${k === P.sizeStep ? '#FFFDF8' : 'rgba(255,253,248,.5)'}" ${k === P.sizeStep ? 'stroke="#EE7B6A" stroke-width="5"' : ''}/><circle r="${r}" fill="${tool === 'regenbogen' ? '#9B7FD1' : color.c}" stroke="${darken(color.c, 0.15)}" stroke-width="2"/>`;
        } else {
          const off = (it === 'undo' && !P.canUndo()) || (it === 'redo' && !P.canRedo());
          inner = `<circle r="40" fill="#FFFDF8" opacity="${off ? 0.4 : 0.95}"/><g transform="scale(.9)" opacity="${off ? 0.3 : 1}">${ctrlIcon(it)}</g>`;
        }
        return `<g transform="translate(${x.toFixed(0)} ${L.top})"><g class="ctrl" data-c="${it}"><circle r="48" fill="transparent"/><g style="pointer-events:none">${inner}</g></g></g>`;
      }).join('');
      ctrlG.querySelectorAll('.ctrl').forEach(el => origin(el, '50%', '50%'));
    }

    function setTool(t, speak = true) {
      if (t === tool && speak) { pop(toolsG.querySelector(`[data-t="${t}"]`), 1.12); return; }
      P.cancelAll();
      tool = t;
      P.brush = t;
      renderTools(); renderPalette(); renderCtrls();
      if (speak) {
        pop(toolsG.querySelector(`[data-t="${t}"]`), 1.18);
        sfx('pop', { f: 420 });
        if (!said.has(t)) { said.add(t); api.say('w_' + t); }
      }
      if (t === 'stempel') loadStamp();
    }

    function setColor(i, speak = true) {
      color = colors[i];
      P.color = color.c;
      if (tool === 'radierer' || tool === 'stempel') { tool = 'finger'; P.brush = 'finger'; }
      renderTools(); renderPalette(); renderCtrls();
      if (speak) api.say(color.v);
    }

    async function loadStamp() {
      const img = await stampImage(stampId, 256);
      P.stamp = { img };
    }

    /* ------------------------------------------------------------ Blatt */

    async function showBackground(id) {
      const bg = BACKGROUNDS.find(b => b.id === id) || BACKGROUNDS[0];
      bgEl.innerHTML = svgDoc(bg.svg, css).replace('<svg ', '<svg style="width:100%;height:100%;display:block" ');
    }

    async function showLines(pic) {
      if (!pic) { lineEl.innerHTML = ''; P.setBarrier(null); return; }
      lineEl.innerHTML = svgDoc(lineArt(pic), css).replace('<svg ', '<svg style="width:100%;height:100%;display:block" ');
      const img = await svgImage(lineArt(pic), P.maskN);
      if (img) {
        const c = document.createElement('canvas');
        c.width = c.height = P.maskN;
        c.getContext('2d').drawImage(img, 0, 0);
        P.setBarrier(c);
      }
    }

    async function newSheet({ bg = 'weiss', page = null } = {}) {
      await flush();
      const pic = page ? PICTURES.find(p => p.id === page) : null;
      Object.assign(art, { id: null, kind: pic ? 'page' : 'free', bg: pic ? 'weiss' : bg, page: pic ? pic.id : null, changed: false });
      currentId = null;
      await showBackground(art.bg);
      await showLines(pic);
      P.replace(null, false);
      renderCtrls();
    }

    async function openArtwork(rec) {
      await flush();
      Object.assign(art, { id: rec.id, kind: rec.kind, bg: rec.bg || 'weiss', page: rec.page || null, changed: false });
      currentId = rec.id;
      await showBackground(art.bg);
      await showLines(rec.page ? PICTURES.find(p => p.id === rec.page) : null);
      const img = await blobImage(rec.paint);
      P.replace(ctx => { if (img) ctx.drawImage(img, 0, 0, css, css); }, false);
      renderCtrls();
    }

    /* ------------------------------------------------------------ Speichern */

    function changed() {
      art.changed = true;
      renderCtrls();
      clearTimeout(saveT);
      saveT = setTimeout(() => flush(), 1500);
    }
    P.onChange = changed;

    let saving = null;
    async function flush() {
      clearTimeout(saveT);
      if (saving) await saving;
      if (!art.changed) return;
      art.changed = false;
      if (!art.id) { art.id = 'b' + Date.now().toString(36); currentId = art.id; }
      const snap = { ...art };
      saving = (async () => {
        try {
          const paint = await canvasBlob(paintC, 'image/png');
          const T = 320;
          const t = document.createElement('canvas');
          t.width = t.height = T;
          const g = t.getContext('2d');
          const bg = await svgImage((BACKGROUNDS.find(b => b.id === snap.bg) || BACKGROUNDS[0]).svg, T);
          if (bg) g.drawImage(bg, 0, 0, T, T);
          g.drawImage(paintC, 0, 0, T, T);
          const pic = snap.page && PICTURES.find(p => p.id === snap.page);
          if (pic) { const la = await svgImage(lineArt(pic, { stroke: 9 }), T); if (la) g.drawImage(la, 0, 0, T, T); }
          const thumb = await canvasBlob(t, 'image/jpeg', 0.85);
          await savePicture({ id: snap.id, kind: snap.kind, bg: snap.bg, page: snap.page, paint, thumb });
        } catch (e) { console.warn('Speichern', e); }
      })();
      await saving;
      saving = null;
    }

    /* ------------------------------------------------------------ Malen */

    const local = e => {
      const r = stack.getBoundingClientRect();
      return [(e.clientX - r.left) * (css / r.width), (e.clientY - r.top) * (css / r.height)];
    };
    let travel = 0, noteIdx = 0;
    P.onStroke = (kind, x, y, d) => {
      travel += d;
      if (kind === 'stempel') {
        sfx('pop', { f: 500 + Math.random() * 300 });
        const r = stack.getBoundingClientRect();
        if (!api.settings().calm) burst(r.left + x * r.width / css, r.top + y * r.height / css, { kind: 'dots', n: 5, spread: 0.5 });
        return;
      }
      if (travel < 170) return;
      travel = 0;
      const pan = (x / css - 0.5) * 1.2;
      if (kind === 'radierer') return;
      if (kind === 'glitzer') { sfx('sparkle', { pan }); const r = stack.getBoundingClientRect(); if (!api.settings().calm) burst(r.left + x * r.width / css, r.top + y * r.height / css, { n: 3, spread: 0.4 }); return; }
      const f = kind === 'regenbogen' ? PENTA[noteIdx++ % PENTA.length] : PENTA[(Math.random() * PENTA.length) | 0];
      note(f, { inst: 'glock', v: kind === 'aquarell' ? 0.1 : 0.14, pan, wet: 0.45 });
    };

    function down(e) {
      if (e.button > 0) return;
      e.preventDefault();
      e.stopPropagation();
      const [x, y] = local(e);
      if (tool === 'eimer') { bucket(x, y, e); return; }
      stack.setPointerCapture?.(e.pointerId);
      P.begin(e.pointerId, x, y, e.pressure, e.pointerType === 'pen');
      if (tool !== 'stempel') note(PENTA[(Math.random() * PENTA.length) | 0], { inst: 'glock', v: 0.16, pan: (x / css - 0.5) * 1.2, wet: 0.4 });
    }
    function move(e) {
      if (!P.ptrs.has(e.pointerId)) return;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
      for (const ev of (evs && evs.length ? evs : [e])) {
        const [x, y] = local(ev);
        P.move(e.pointerId, x, y, ev.pressure);
      }
    }
    function up(e) { P.end(e.pointerId); }
    stack.addEventListener('pointerdown', down);
    stack.addEventListener('pointermove', move);
    stack.addEventListener('pointerup', up);
    stack.addEventListener('pointercancel', up);
    stack.addEventListener('lostpointercapture', up);

    let filling = false;
    function bucket(x, y, e) {
      if (filling) return;
      const bg = BACKGROUNDS.find(b => b.id === art.bg) || BACKGROUNDS[0];
      const f = P.fillAt(x, y, bg.rgb);
      if (!f) { sfx('pop', { f: 300 }); return; }
      filling = true;
      P.animateFill(f, x, y, () => { filling = false; checkDone(); });
      sfx('paint', { pan: panFor(e.clientX / innerWidth) });
      burst(e.clientX, e.clientY, { kind: 'dots', n: 7, colors: [color.c, color.c, '#FFF6E6'] });
    }

    // Ausmalbild fertig? (fast keine weißen Stellen mehr innerhalb der Linien) → kleine Freude
    let celebrated = false;
    function checkDone() {
      if (art.kind !== 'page' || celebrated) return;
      const N = 80;
      const t = document.createElement('canvas');
      t.width = t.height = N;
      const g = t.getContext('2d', { willReadFrequently: true });
      g.drawImage(paintC, 0, 0, N, N);
      const d = g.getImageData(0, 0, N, N).data;
      let empty = 0;
      for (let i = 0; i < N * N; i++) if (d[i * 4 + 3] < 40) empty++;
      if (empty / (N * N) < 0.04) {
        celebrated = true;
        setTimeout(() => {
          sfx('joy');
          const r = stack.getBoundingClientRect();
          burst(r.left + r.width / 2, r.top + r.height / 2, { n: 30, spread: 1.6 });
          api.say('mal_schoen');
        }, 500);
      }
    }

    /* ------------------------------------------------------------ Blätter & Galerie */

    const sheetG = svg.querySelector('.sheet');
    function closeSheet() {
      sheetG.innerHTML = '';
      stack.style.visibility = '';
      api.setBack(null);
      sheetUrls.forEach(u => URL.revokeObjectURL(u));
      sheetUrls = [];
    }
    let sheetUrls = [];
    function sheetFrame(items, cols) {
      const pad = 40;
      const top = 120, bottom = H - 30;
      const cw = (W - pad * 2) / cols;
      const rows = Math.ceil(items.length / cols);
      const ch = Math.min(cw, (bottom - top) / Math.max(rows, 1));
      const sz = Math.min(cw, ch) * 0.84;
      return items.map((it, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        const x = pad + cw * (c + 0.5), y = top + ch * (r + 0.5);
        return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><g class="pick" data-k="${it.key}">
          <rect x="${-sz / 2 - 8}" y="${-sz / 2 - 8}" width="${sz + 16}" height="${sz + 16}" rx="26" fill="#FFFDF8"/>
          <svg x="${-sz / 2}" y="${-sz / 2}" width="${sz}" height="${sz}" viewBox="0 0 800 800"><clipPath id="pc${i}"><rect width="800" height="800" rx="44"/></clipPath><g clip-path="url(#pc${i})">${it.art}</g></svg>
        </g></g>`;
      }).join('');
    }
    function openSheet(markup, onPick) {
      P.cancelAll();
      stack.style.visibility = 'hidden';
      sheetG.innerHTML = `<rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="#FCE9D2" opacity=".97"/>${markup}`;
      sheetG.querySelectorAll('.pick').forEach((el, i) => {
        origin(el, '50%', '50%');
        anim(el, [{ transform: 'scale(.7)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, delay: i * 25, fill: 'backwards' });
        el.addEventListener('pointerdown', ev => {
          ev.stopPropagation();
          pop(el, 1.1);
          sfx('page');
          setTimeout(() => { closeSheet(); onPick(el.dataset.k); }, 220);
        });
      });
      api.setBack(() => { closeSheet(); sfx('pop'); });
    }

    function openPicker() {
      const items = [
        ...BACKGROUNDS.map(b => ({ key: 'bg:' + b.id, art: b.svg.replace(/id="(bg-\w)"/g, 'id="$1p"').replace(/url\(#(bg-\w)\)/g, 'url(#$1p)') })),
        ...PICTURES.map(p => ({ key: 'page:' + p.id, art: `<rect width="800" height="800" fill="#FFFDF8"/>${lineArt(p, { stroke: 10 })}` })),
      ];
      openSheet(sheetFrame(items, L.pt ? 3 : 6), k => {
        const [kind, id] = k.split(':');
        celebrated = false;
        if (kind === 'bg') newSheet({ bg: id }); else newSheet({ page: id });
        api.say('mal_neu');
      });
    }

    async function openGallery() {
      await flush();
      const list = (await listPictures()).slice(0, L.pt ? 12 : 18);
      api.say('mal_galerie');
      if (!list.length) { openPicker(); return; }
      const items = list.map(rec => {
        const u = rec.thumb ? URL.createObjectURL(rec.thumb) : '';
        if (u) sheetUrls.push(u);
        return { key: rec.id, art: `<rect width="800" height="800" fill="#FFFDF8"/>${u ? `<image href="${u}" width="800" height="800"/>` : ''}` };
      });
      openSheet(sheetFrame(items, L.pt ? 3 : 6), async id => {
        const rec = await getPicture(id);
        if (rec) { celebrated = true; openArtwork(rec); }
      });
    }

    /* ------------------------------------------------------------ Eingaben */

    const offs = [];
    toolsG.addEventListener('pointerdown', e => {
      const t = e.target.closest('.tool');
      if (!t) return;
      e.stopPropagation();
      setTool(t.dataset.t);
    });
    palG.addEventListener('pointerdown', e => {
      const d = e.target.closest('.drop'), s = e.target.closest('.stamp');
      if (d) {
        e.stopPropagation();
        const i = Number(d.dataset.i);
        setColor(i);
        sfx('bubble', { f: 380 + i * 40, pan: panFor(e.clientX / innerWidth) });
        burst(e.clientX, e.clientY, { kind: 'dots', n: 5, colors: [colors[i].c] });
      } else if (s) {
        e.stopPropagation();
        stampId = s.dataset.s;
        loadStamp();
        renderPalette();
        sfx('pop', { f: 600 });
        pop(palG.querySelector(`[data-s="${stampId}"]`), 1.15);
      }
    });
    ctrlG.addEventListener('pointerdown', e => {
      const c = e.target.closest('.ctrl');
      if (!c) return;
      e.stopPropagation();
      const k = c.dataset.c;
      pop(c, 1.15);
      if (k === 'undo') { if (P.doUndo()) sfx('whoosh', { wet: 0.1 }); }
      else if (k === 'redo') { if (P.doRedo()) sfx('whoosh', { wet: 0.1 }); }
      else if (k.startsWith('size')) { P.sizeStep = Number(k[4]); sfx('pop', { f: [700, 520, 380][P.sizeStep] }); renderCtrls(); }
      else if (k === 'blatt') openPicker();
      else if (k === 'galerie') openGallery();
    });

    /* ------------------------------------------------------------ Start */

    P.color = color.c;
    renderTools(); renderPalette(); renderCtrls();
    const ready = (async () => {
      await migrate(api);
      let rec = currentId ? await getPicture(currentId) : null;
      if (!rec) {
        // Das zuletzt gemalte Bild von heute wird fortgesetzt, sonst ein neues Blatt
        const last = (await listPictures())[0];
        if (last && Date.now() - last.updated < 8 * 3600e3 && !last.id.startsWith('v1-')) rec = last;
      }
      if (rec) await openArtwork(rec);
      else await newSheet({ bg: 'weiss' });
    })();
    const t0 = setTimeout(() => api.say('mal_intro'), 700);
    const stopIdle = api.idle(() => {
      const d = palG.querySelector('.drop, .stamp');
      if (d) anim(d, [{ transform: 'scale(1)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }], { duration: 700 });
    }, 10000);

    return {
      unmount() {
        P.cancelAll();
        flush();
        stack.remove();
        closeSheet();
        stopIdle();
        clearTimeout(t0);
        offs.forEach(f => f());
      },
      // Für Tests
      painter: P, ready, setTool, setColor, newSheet, openGallery, openPicker, flush, art,
    };
  },
};
