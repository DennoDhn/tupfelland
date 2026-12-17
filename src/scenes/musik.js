// Musikpavillon – zwölf Instrumente zum freien Ausprobieren.
// Jedes Instrument wird so gespielt wie in echt: Tasten drücken, über Stäbe und Saiten wischen,
// auf Trommeln klopfen, Flötenlöcher und Orgelpfeifen halten, mit dem Finger die Geige streichen.
// Alle Instrumente sind in C-Dur gestimmt (Handpan in d-Moll) – es klingt immer harmonisch.
// Zaubermusik: Jeder Anschlag spielt den nächsten Ton eines Kinderlieds.
// Mit Tupf: Tupf spielt etwas vor, ein hüpfender Stern zeigt, wo es weitergeht – es gibt kein „falsch“.
import { makeStage, onTap, squash, wiggle, wait, origin, anim, pop, toScreen, toSvg, pick } from '../core/scene.js';
import { tupf } from '../art/characters.js';
import { INK, darken, groundShadow, shine } from '../art/kit.js';
import {
  drawKlavier, drawOrgel, drawBars, drawKalimba, drawHarfe, drawGitarre, chordButtons,
  drawTrommeln, drawHandpan, drawFloete, drawGeige, instrumentIcon,
} from '../art/instruments.js';
import { burst } from '../core/fx.js';
import { audio, note, sfx } from '../core/audio.js';
import { loadInstrument, isLoaded, playNote, playHit, playHandpan } from '../core/samples.js';
import { songOrder, noteColor } from '../core/songs.js';
import { INSTRUMENTS } from '../core/settings.js';
import { level, report } from '../core/stages.js';

const range = (a, b) => { const r = []; for (let m = a; m <= b; m++) if ([0, 2, 4, 5, 7, 9, 11].includes(m % 12)) r.push(m); return r; };
const hzOf = m => 440 * Math.pow(2, (m - 69) / 12);

/** Instrumente: Spielweise, Aufnahme, Töne, Liedlage. */
const DEF = {
  klavier: { play: 'tap', sample: 'klavier', notes: range(60, 72), black: [61, 63, 66, 68, 70], base: 60, release: 0.9, fb: 'mallet' },
  xylophon: { play: 'tap', sample: 'xylophon', notes: range(72, 84), base: 72, fb: 'mallet' },
  glockenspiel: { play: 'tap', sample: 'glockenspiel', notes: range(84, 96), base: 84, fb: 'glock' },
  kalimba: { play: 'tap', sample: 'kalimba', notes: range(72, 86), base: 72, fb: 'glock' },
  harfe: { play: 'tap', sample: 'harfe', notes: range(60, 81), base: 60, fb: 'pluck', glide: 0.62 },
  gitarre: { play: 'strum', sample: 'gitarre', fb: 'pluck' },
  trommeln: { play: 'pad', sample: 'schlagwerk' },
  bongos: { play: 'pad', sample: 'schlagwerk' },
  handpan: { play: 'pan', notes: [50, 57, 58, 60, 62, 64, 65, 67, 69], base: 62 },
  floete: { play: 'hold', sample: 'floete', notes: range(84, 96), base: 84, fb: 'flute', legato: true },
  orgel: { play: 'hold', sample: 'orgel', notes: range(60, 72), base: 60, fb: 'pad' },
  geige: { play: 'bow', sample: 'geige', notes: [55, 62, 69, 76], base: 67, fb: 'flute' },
};

const PADS = {
  trommeln: [
    { kind: 'pauke', x: 0.5, y: 0.64, r: 0.2 }, { kind: 'snare', x: 0.23, y: 0.62, r: 0.14 },
    { kind: 'tom', x: 0.77, y: 0.62, r: 0.14 }, { kind: 'becken', x: 0.11, y: 0.2, r: 0.13 },
    { kind: 'tamburin', x: 0.33, y: 0.2, r: 0.11 }, { kind: 'holzblock', x: 0.53, y: 0.15, r: 0.1 },
    { kind: 'rassel', x: 0.71, y: 0.2, r: 0.1 }, { kind: 'triangel', x: 0.9, y: 0.24, r: 0.11 },
  ],
  bongos: [
    { kind: 'bongo_tief', x: 0.3, y: 0.52, r: 0.28 }, { kind: 'bongo_hoch', x: 0.72, y: 0.56, r: 0.23 },
    { kind: 'rassel', x: 0.9, y: 0.14, r: 0.09 },
  ],
};

const CHORDS = [
  { name: 'C', notes: [55, 60, 64, 67, 72], color: noteColor(60) },
  { name: 'F', notes: [57, 60, 65, 69, 72], color: noteColor(65) },
  { name: 'G', notes: [55, 59, 62, 67, 71], color: noteColor(67) },
  { name: 'a', notes: [57, 60, 64, 69, 72], color: noteColor(69) },
];
const STRUM_SONG = [0, 0, 1, 0, 2, 2, 0, 0, 3, 3, 1, 1, 2, 2, 0, 0];

const RHYTHMS = [[0, 1], [0, 1, 2], [0, 0.5, 1], [0, 1, 1.5, 2], [0, 0.5, 1, 2], [0, 0.5, 1, 1.5, 2]];

/* ------------------------------------------------------------------ Bühne */

function room(W, H) {
  let scallops = '';
  for (let x = -40; x < W + 80; x += 80) scallops += `<path d="M${x} 0V60Q${x + 40} 100 ${x + 80} 60V0Z" fill="${(x / 80) % 2 ? '#EE7B6A' : '#FFF6E6'}"/>`;
  let flags = '';
  const n = Math.ceil(W / 110);
  for (let i = 0; i < n; i++) {
    const x = 40 + i * (W - 80) / (n - 1);
    const y = 120 + Math.sin((i / (n - 1)) * Math.PI) * 40;
    flags += `<path d="M${(x - 22).toFixed(0)} ${y.toFixed(0)}l22 40l22 -40z" fill="${['#F7D04A', '#8EC5E8', '#9CC5A1', '#F4A0BE'][i % 4]}"/>`;
  }
  return `
    <defs><radialGradient id="g-spot" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF6D8" stop-opacity=".9"/><stop offset="1" stop-color="#FFF6D8" stop-opacity="0"/></radialGradient></defs>
    <rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="#FBE3C8"/>
    <rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="url(#p-dots)" opacity=".7"/>
    <ellipse cx="${W / 2}" cy="${H * 0.55}" rx="${W * 0.55}" ry="${H * 0.5}" fill="url(#g-spot)"/>
    <path d="M-50 ${H * 0.84}H${W + 50}V${H + 50}H-50Z" fill="#D9A97E"/>
    <path d="M-50 ${H * 0.84}H${W + 50}" stroke="#C98E60" stroke-width="12"/>
    ${[0.25, 0.5, 0.75].map(t => `<path d="M${W * t} ${H * 0.84}L${W * (t + (t - 0.5) * 0.6)} ${H + 50}" stroke="#C98E60" stroke-width="5" opacity=".5"/>`).join('')}
    <path d="M-50 112Q${W / 2} 192 ${W + 50} 112" stroke="#B07A52" stroke-width="5" fill="none"/>
    ${flags}
    ${scallops}`;
}

function magicButton() {
  return `<g class="magic-btn">
    <circle r="66" fill="transparent"/>
    <circle class="magic-glow" r="62" fill="url(#g-glow)" opacity="0"/>
    <circle r="48" fill="#FFF6E6" stroke="#E9D4BC" stroke-width="6"/>
    <path class="magic-star" d="M0 -30l9 18 20 3 -15 14 4 20 -18 -9 -18 9 4 -20 -15 -14 20 -3z" fill="#E0C9B0" stroke-linejoin="round" stroke-width="6" stroke="#E0C9B0"/>
  </g>`;
}

const guideStar = () => `<g class="guide" style="pointer-events:none" opacity="0"><g class="guide-b">
  <circle r="34" fill="url(#g-glow)"/>
  <path d="M0 -24l7 14 16 2 -12 11 3 16 -14 -7 -14 7 3 -16 -12 -11 16 -2z" fill="#FFE27A" stroke="#F2B53D" stroke-width="4" stroke-linejoin="round"/></g></g>`;

/* ------------------------------------------------------------------ Szene */

export default {
  theme: () => 'stille',
  amb: 'atelier',
  indoor: true,
  preload: ['musik_intro', 'musik_nach', 'musik_schoen', 'musik_zauber', 'musik_trommel', 'tupf_kichern', ...INSTRUMENTS.map(i => 'i_' + i)],
  mount(root, api) {
    const S = () => api.settings();
    const enabled = INSTRUMENTS.filter(id => S().instruments?.[id] !== false);
    let W, H;
    const { svg } = makeStage(root, (w, h) => { W = w; H = h; return `${room(w, h)}<g class="view"></g>`; });
    const portrait = W < H;
    const view = svg.querySelector('.view');
    const offs = [];
    let cur = null;          // aktuelles Instrument { id, ... }
    let alive = true;

    // Instrumente schon im Pavillon vorladen, damit der erste Ton sofort kommt
    const warm = id => { const s = DEF[id]?.sample; if (s && audio.ctx) loadInstrument(s); };

    /* ------------------------------------------------------------ Übersicht */

    function showHub() {
      stopAll();
      cur = null;
      api.setBack(null);
      const cols = portrait ? 3 : 4;
      const rows = Math.ceil(enabled.length / cols);
      const top = 210, bottom = H - 40;
      const cw = (W - 60) / cols, ch = (bottom - top) / rows;
      const sc = Math.min(cw / 230, ch / 220, 1.35);
      view.innerHTML = enabled.map((id, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        const x = 30 + cw * (c + 0.5), y = top + ch * (r + 0.5);
        return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${sc.toFixed(3)})"><g class="inst" data-id="${id}">
          <rect x="-112" y="-104" width="224" height="208" rx="40" fill="transparent"/>
          <ellipse cx="0" cy="84" rx="98" ry="20" fill="${INK}" opacity=".08"/>
          <g style="pointer-events:none">${instrumentIcon(id)}</g></g></g>`;
      }).join('');
      const insts = [...view.querySelectorAll('.inst')];
      insts.forEach((el, i) => {
        origin(el, '50%', '50%');
        anim(el, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 520, delay: 40 * i, fill: 'backwards' });
        el.addEventListener('pointerdown', e => {
          e.stopPropagation();
          const id = el.dataset.id;
          warm(id);
          pop(el, 1.1);
          sfx('pop');
          setTimeout(() => alive && open(id), 260);
        });
      });
      if (audio.ctx) enabled.slice(0, 3).forEach(warm);
    }

    /* ------------------------------------------------------------ Instrument */

    function box(id) {
      const m = portrait ? 30 : 70;
      const top = 255, avail = H * 0.95 - top;
      // Hochformat: liegende Instrumente etwas höher zeichnen – größere Saitenabstände für kleine Finger
      const stretch = portrait && ['gitarre', 'geige', 'floete'].includes(id) ? 1.4 : 1;
      const fit = (w, h) => {
        const ww = Math.min(w, W - 2 * m);
        const hh = Math.min(h * (ww / w) * stretch, avail);
        return { x: (W - ww) / 2, y: top + (avail - hh) / 2, w: ww, h: hh };
      };
      switch (id) {
        case 'klavier': return fit(1100, 620);
        case 'orgel': return fit(900, 640);
        case 'xylophon': case 'glockenspiel': return fit(1150, 560);
        case 'kalimba': return fit(720, 640);
        case 'harfe': return fit(1100, 700);
        case 'gitarre': return fit(1320, 560);
        case 'geige': return fit(1320, 560);
        case 'trommeln': case 'bongos': return fit(1200, portrait ? 900 : 660);
        case 'handpan': { const s = Math.min(W - 2 * m, avail, 700); return { x: (W - s) / 2, y: top + (avail - s) / 2, w: s, h: s }; }
        case 'floete': return fit(1280, 420);
        default: return fit(1000, 600);
      }
    }

    function easy() {
      const m = S().musicMagic;
      return m === 'an' || (m !== 'aus' && level('musik') === 'zauber');
    }

    function open(id) {
      stopAll();
      const d = DEF[id];
      const B = box(id);
      const ez = easy();
      const keys = [];  // {i, m, kind}
      let art = '';
      if (d.play === 'tap' || d.play === 'hold') {
        let notes = d.notes.map((m, i) => ({ i, m }));
        if (id === 'klavier') {
          const whites = d.notes;
          notes = whites.map((m, i) => ({ i, m }));
          if (!ez) d.black.forEach(m => notes.push({ i: notes.length, m, black: true, pos: whites.filter(w => w < m).length }));
          art = drawKlavier(B, notes);
        } else if (id === 'orgel') art = drawOrgel(B, notes);
        else if (id === 'xylophon') art = drawBars(B, notes);
        else if (id === 'glockenspiel') art = `<rect x="${B.x - 40}" y="${B.y - 30}" width="${B.w + 80}" height="${B.h + 60}" rx="50" fill="#5A4350"/>` + drawBars(B, notes, { metal: true });
        else if (id === 'kalimba') art = drawKalimba(B, notes);
        else if (id === 'harfe') art = drawHarfe(B, notes);
        else if (id === 'floete') art = drawFloete(B, notes);
        keys.push(...notes);
      } else if (d.play === 'pan') {
        const notes = d.notes.map((m, i) => ({ i, m }));
        art = drawHandpan(B, notes);
        keys.push(...notes);
      } else if (d.play === 'bow') {
        const notes = d.notes.map((m, i) => ({ i, m }));
        art = drawGeige(B, notes);
        keys.push(...notes);
      } else if (d.play === 'strum') {
        art = drawGitarre(B, 5) + chordButtons(B, CHORDS, 0);
        for (let i = 0; i < 5; i++) keys.push({ i, s: i });
      } else if (d.play === 'pad') {
        const pads = PADS[id].map((p, i) => ({ ...p, i }));
        art = drawTrommeln(B, pads);
        const R = Math.min(B.w, B.h * 1.4);
        pads.forEach(p => keys.push({ i: p.i, kind: p.kind, cx: B.x + p.x * B.w, cy: B.y + p.y * B.h, r: p.r * R }));
      }
      const tx = W / 2 - (portrait ? 150 : 140), mx = W / 2 + (portrait ? 70 : 90);
      view.innerHTML = `
        <g class="inst-art">${art}</g>
        <g transform="translate(${tx} 232) scale(.74)"><g class="tupf-g">${tupf({ mood: 'happy' })}</g></g>
        <g transform="translate(${mx} 140)">${magicButton()}</g>
        ${guideStar()}`;
      cur = {
        id, d, B, keys, chord: 0, strums: 0,
        magic: ez, magicSong: 0, magicIdx: 0,
        els: new Map([...view.querySelectorAll('.key')].map(el => [Number(el.dataset.k), el])),
        tupf: view.querySelector('.tupf-g'),
        guide: view.querySelector('.guide'),
        game: null,
      };
      origin(cur.tupf, '50%', '100%');
      for (const el of cur.els.values()) origin(el.querySelector('.kv'), '50%', '50%');
      setMagic(cur.magic, false);
      api.setBack(() => showHub());
      api.say('i_' + id);
      if (d.sample && audio.ctx) {
        const art = view.querySelector('.inst-art');
        if (!isLoaded(d.sample)) art.style.opacity = '0.75';
        loadInstrument(d.sample).then(() => { art.style.transition = 'opacity .3s'; art.style.opacity = '1'; });
      }
      anim(view.querySelector('.inst-art'), [{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500 });

      // Akkordknöpfe der Gitarre
      view.querySelectorAll('.chord').forEach(el => el.addEventListener('pointerdown', e => {
        e.stopPropagation();
        setChord(Number(el.dataset.c));
        strum(0, 5, 0.55);
      }));
      // Zauberstern
      const mb = view.querySelector('.magic-btn');
      origin(mb, '50%', '50%');
      mb.addEventListener('pointerdown', e => {
        e.stopPropagation();
        setMagic(!cur.magic, true);
      });
      // Tupf: Vorspielen
      cur.tupf.addEventListener('pointerdown', e => { e.stopPropagation(); startGame(); });
    }

    function setMagic(on, announce) {
      if (!cur) return;
      cur.magic = on;
      const star = view.querySelector('.magic-star'), glow = view.querySelector('.magic-glow');
      star.setAttribute('fill', on ? '#FFD84A' : '#E0C9B0');
      star.setAttribute('stroke', on ? '#F2B53D' : '#E0C9B0');
      glow.setAttribute('opacity', on ? '1' : '0');
      if (announce) {
        pop(view.querySelector('.magic-btn'), 1.2);
        if (on) { sfx('sparkle'); api.say('musik_zauber'); cur.magicIdx = 0; }
        else sfx('pop');
        const b = view.querySelector('.magic-btn').getBoundingClientRect();
        if (on) burst(b.left + b.width / 2, b.top + b.height / 2, { kind: 'star', n: 14 });
      }
    }

    function setChord(c) {
      cur.chord = c;
      view.querySelectorAll('.chord .ring').forEach((r, i) => r.setAttribute('opacity', i === c ? 1 : 0));
    }

    /* ------------------------------------------------------------ Klang */

    function songNote() {
      const songs = songOrder();
      const song = songs[cur.magicSong % songs.length];
      const [deg, len] = song.notes[cur.magicIdx % song.notes.length];
      cur.magicIdx++;
      if (cur.magicIdx >= song.notes.length) {
        cur.magicIdx = 0;
        cur.magicSong++;
        setTimeout(() => { if (cur) cheer(false); }, 500);
      }
      return { m: cur.d.base + deg, len };
    }

    /** Spielt Ton m auf dem aktuellen Instrument; liefert Griff für gehaltene Töne. */
    function sound(m, { v = 0.78, hold = false, pan = 0 } = {}) {
      const d = cur.d;
      if (d.play === 'pan') { playHandpan(m, { v, pan }); return null; }
      const h = d.sample && playNote(d.sample, m, { v, pan, hold, wet: d.play === 'hold' ? 0.3 : 0.22 });
      if (h) return h;
      if (d.sample) loadInstrument(d.sample);
      // Ersatzklang, bis die Aufnahme geladen ist
      note(hzOf(m), { inst: d.fb || 'mallet', v: v * 0.8, pan, dur: hold ? 0.8 : undefined });
      return null;
    }

    function panFor(el) {
      const r = el.getBoundingClientRect();
      return ((r.left + r.width / 2) / window.innerWidth - 0.5) * 1.1;
    }

    function flash(el, m) {
      const kv = el.querySelector('.kv');
      const d = cur.d;
      if (d.play === 'pad' || d.play === 'pan') anim(kv, [{ transform: 'scale(1)' }, { transform: 'scale(.93)', offset: 0.2 }, { transform: 'scale(1.02)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 380 });
      else if (cur.id === 'harfe') anim(kv, [0, 3, -3, 2, -2, 1, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 420, easing: 'linear' });
      else if (d.play === 'strum' || d.play === 'bow') anim(kv, [0, 3, -3, 2, -2, 1, 0].map(y => ({ transform: `translateY(${y}px)` })), { duration: 420, easing: 'linear' });
      else if (d.play === 'hold') { /* sichtbar über hold-Zustand */ }
      else anim(kv, [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(6px) scale(.97)', offset: 0.2 }, { transform: 'translateY(0) scale(1)' }], { duration: 300 });
      if (!S().calm) {
        const r = el.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + Math.min(r.height / 2, 80), { kind: 'sparkle', n: 5, colors: [m ? noteColor(m) : '#FFE27A', '#FFF6E6'], spread: 0.6 });
      }
      bop();
    }

    let lastBop = 0;
    function bop() {
      const t = performance.now();
      if (t - lastBop < 420 || cur.game?.phase === 'demo') return;
      lastBop = t;
      squash(cur.tupf, 0.35);
    }

    function holdVisual(el, on) {
      if (cur.id === 'orgel') {
        const a = el.querySelector('.air');
        a.getAnimations?.().forEach(x => x.cancel());
        if (on) anim(a, [{ opacity: 0, transform: 'translateY(0)' }, { opacity: 0.7, transform: 'translateY(-14px)' }, { opacity: 0, transform: 'translateY(-34px)' }], { duration: 700, iterations: Infinity, easing: 'ease-out' });
      } else if (cur.id === 'floete') {
        const h = el.querySelector('.hole');
        h.setAttribute('fill', on ? '#FFF6E6' : '#5A3B30');
      }
    }

    function strum(from, to, v = 0.7) {
      const ch = CHORDS[cur.chord].notes;
      const step = from <= to ? 1 : -1;
      let k = 0;
      for (let s = from; s !== to; s += step, k++) {
        const t = (audio.ctx?.currentTime || 0) + k * 0.025;
        const el = cur.els.get(s);
        if (el) setTimeout(() => cur && flash(el), k * 25);
        if (cur.d.sample && isLoaded(cur.d.sample)) playNote(cur.d.sample, ch[s], { v: v * (0.85 + Math.random() * 0.15), t, pan: (s - 2) * 0.1 });
        else note(hzOf(ch[s]), { inst: 'pluck', v: v * 0.7, t });
      }
    }

    /* ------------------------------------------------------------ Berührung */

    const ptrs = new Map(); // pointerId → { k, h, x, y, t, speed, m }

    function keyAt(x, y) {
      const el = document.elementFromPoint(x, y);
      const k = el && el.closest && el.closest('.key');
      return k && view.contains(k) ? Number(k.dataset.k) : null;
    }

    function noteFor(k) { return cur.keys.find(q => q.i === k); }

    function press(p, k, e, first) {
      const el = cur.els.get(k);
      const kd = noteFor(k);
      if (!el || !kd) return;
      const d = cur.d;
      p.k = k;
      if (d.play === 'pad') {
        let key = kd.kind;
        if (key.startsWith('bongo')) {
          const q = toSvg(svg, e.clientX, e.clientY);
          if (Math.hypot(q.x - kd.cx, q.y - kd.cy) > kd.r * 0.62) key += '_dumpf';
        }
        if (!playHit(key, { v: 0.7 + Math.random() * 0.2, pan: panFor(el) })) { loadInstrument('schlagwerk'); sfx('pop'); }
        flash(el);
        gameInput(k);
        return;
      }
      if (d.play === 'strum') {
        if (first && cur.magic) {
          setChord(STRUM_SONG[cur.strums % STRUM_SONG.length]);
          cur.strums++;
        }
        const ch = CHORDS[cur.chord].notes;
        if (d.sample && isLoaded(d.sample)) playNote(d.sample, ch[k], { v: 0.72, pan: (k - 2) * 0.1 });
        else note(hzOf(ch[k]), { inst: 'pluck', v: 0.6 });
        flash(el);
        return;
      }
      let m = kd.m;
      if (cur.magic && (first || d.play === 'tap')) m = songNote().m;
      else if (cur.magic && !first) return; // gehaltene Instrumente: im Zaubermodus kein Wechsel beim Gleiten
      const v = first ? 0.8 : (d.glide || 0.7);
      if (d.play === 'hold' || d.play === 'bow') {
        if (p.h && d.legato && !first) { p.h.bend(m); }
        else {
          p.h?.stop(0.12);
          p.h = sound(m, { v: d.play === 'bow' ? 0.55 : 0.75, hold: true, pan: panFor(el) });
        }
        if (p.el && p.el !== el) holdVisual(p.el, false);
        p.el = el;
        holdVisual(el, true);
      } else {
        if (d.release && p.h) p.h.stop(d.release);
        p.h = sound(m, { v: v * (0.92 + Math.random() * 0.08), pan: panFor(el) });
      }
      p.m = m;
      flash(el, m);
      gameInput(k);
    }

    function release(p) {
      const d = cur?.d;
      if (!d) return;
      if (p.h) p.h.stop(d.play === 'tap' ? (d.release || 1.2) : 0.25);
      if (p.el) holdVisual(p.el, false);
      if (d.play === 'bow') hideBow();
    }

    function down(e) {
      if (!cur || e.button > 0) return;
      const k = keyAt(e.clientX, e.clientY);
      if (k === null) return;
      e.preventDefault();
      const p = { k: null, h: null, x: e.clientX, y: e.clientY, t: performance.now(), speed: 0 };
      ptrs.set(e.pointerId, p);
      press(p, k, e, true);
      if (cur.d.play === 'bow') moveBow(e);
    }

    function move(e) {
      const p = ptrs.get(e.pointerId);
      if (!p || !cur) return;
      const d = cur.d;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      const list = evs.length ? evs : [e];
      for (const ev of list) {
        const t = performance.now();
        const dist = Math.hypot(ev.clientX - p.x, ev.clientY - p.y);
        const dt = Math.max(8, t - p.t);
        p.speed = p.speed * 0.6 + (dist / dt) * 0.4;
        p.x = ev.clientX; p.y = ev.clientY; p.t = t;
        if (d.play === 'pad' || d.play === 'pan') continue;   // Trommeln: kein Auslösen beim Wischen
        const k = keyAt(ev.clientX, ev.clientY);
        if (d.play === 'strum') {
          if (k !== null && k !== p.k) {
            p.k = k;
            press(p, k, ev, false);
          }
          continue;
        }
        if (k !== null && k !== p.k) press(p, k, ev, false);
      }
      if (d.play === 'bow') {
        moveBow(e);
        // Streichen: Lautstärke folgt der Bogengeschwindigkeit
        p.h?.gain(Math.min(0.95, 0.35 + p.speed * 0.5), 0.12);
      }
    }

    function up(e) {
      const p = ptrs.get(e.pointerId);
      if (!p) return;
      ptrs.delete(e.pointerId);
      release(p);
    }

    // Geige: Bogen folgt dem Finger, ohne Bewegung klingt der Ton leise weiter
    function moveBow(e) {
      const bow = view.querySelector('.bow');
      if (!bow) return;
      const q = toSvg(svg, e.clientX, e.clientY);
      bow.setAttribute('transform', `translate(${(q.x - 260).toFixed(0)} ${q.y.toFixed(0)}) rotate(-4 260 0)`);
      bow.setAttribute('opacity', '1');
    }
    function hideBow() {
      if ([...ptrs.values()].length) return;
      view.querySelector('.bow')?.setAttribute('opacity', '0');
    }
    const bowTimer = setInterval(() => {
      if (!cur || cur.d.play !== 'bow') return;
      const t = performance.now();
      for (const p of ptrs.values()) if (t - p.t > 140) { p.speed *= 0.5; p.h?.gain(0.3, 0.3); }
    }, 120);

    svg.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);

    function stopAll() {
      for (const p of ptrs.values()) release(p);
      ptrs.clear();
      endGame();
    }

    /* ------------------------------------------------------------ Mit Tupf spielen */

    function placeGuide(k) {
      const g = cur?.guide;
      if (!g) return;
      if (k === null || k === undefined) { g.setAttribute('opacity', '0'); return; }
      const el = cur.els.get(k);
      const bb = el.querySelector('.kv').getBBox();
      const d = cur.d;
      let x = bb.x + bb.width / 2, y = bb.y - 50;
      if (d.play === 'pad' || d.play === 'pan' || cur.id === 'floete') y = bb.y + bb.height / 2;
      if (cur.id === 'klavier' && noteFor(k)?.black !== true) y = bb.y + bb.height * 0.55;
      g.setAttribute('transform', `translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(1.5)`);
      g.setAttribute('opacity', '1');
      const b = g.querySelector('.guide-b');
      b.getAnimations?.().forEach(a => a.cancel());
      anim(b, [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-14px) scale(1.12)' }, { transform: 'translateY(0) scale(1)' }], { duration: 900, iterations: Infinity, easing: 'ease-in-out' });
    }

    function keyForMidi(m) {
      for (const cand of [m, m + 12, m - 12, m + 24]) {
        const k = cur.keys.find(q => q.m === cand);
        if (k) return k;
      }
      return null;
    }

    async function startGame() {
      if (!cur || cur.game) return;
      const d = cur.d;
      const g = { phase: 'demo', seq: [], pos: 0, taps: 0 };
      cur.game = g;
      squash(cur.tupf, 1);
      if (d.play === 'pad') {
        const pattern = pick(RHYTHMS.slice(0, level('musik') === 'zauber' ? 3 : RHYTHMS.length));
        const k = 0;
        g.seq = pattern.map(() => k);
        api.say('musik_trommel');
        await wait(1500);
        for (let i = 0; i < pattern.length; i++) {
          if (cur?.game !== g) return;
          const dt = i ? (pattern[i] - pattern[i - 1]) * 460 : 0;
          await wait(dt);
          const el = cur.els.get(k);
          const kd = noteFor(k);
          if (isLoaded('schlagwerk')) playHit(kd.kind, { v: 0.75 });
          flash(el);
          squash(cur.tupf, 0.5);
        }
        await wait(500);
        if (cur?.game !== g) return;
        g.phase = 'echo';
        placeGuide(k);
        return;
      }
      if (d.play === 'strum' || d.play === 'bow' || d.play === 'pan') {
        // Tupf spielt eine kleine Melodie vor – zum Mitspielen, ohne Aufgabe
        api.say('tupf_kichern');
        const song = songOrder()[0];
        for (const [deg, len] of song.notes.slice(0, 7)) {
          if (cur?.game !== g) return;
          if (d.play === 'strum') { setChord([0, 0, 1, 0, 2, 2, 0][g.pos % 7]); strum(0, 5, 0.6); }
          else {
            const h = sound(d.base + deg, { v: 0.6, hold: d.play === 'bow' });
            if (h && d.play === 'bow') setTimeout(() => h.stop(0.2), len * 420);
          }
          g.pos++;
          squash(cur.tupf, 0.4);
          await wait(len * 480);
        }
        endGame();
        return;
      }
      // Melodie-Instrumente: Tupf spielt vor, ein Stern zeigt den nächsten Ton
      const songs = songOrder();
      const song = songs[(cur.gameSong || 0) % songs.length];
      const chunk = level('musik') === 'zauber' ? 3 : 5;
      const start = (cur.gamePos || 0);
      let seq = song.notes.slice(start, start + chunk).map(([deg, len]) => ({ k: keyForMidi(d.base + deg), len }));
      if (seq.some(s => !s.k) || !seq.length) { cur.gameSong = (cur.gameSong || 0) + 1; cur.gamePos = 0; endGame(); return; }
      g.seq = seq.map(s => s.k.i);
      api.say('musik_nach');
      await wait(1600);
      for (const s of seq) {
        if (cur?.game !== g) return;
        const el = cur.els.get(s.k.i);
        const h = sound(s.k.m, { v: 0.7, hold: d.play === 'hold' });
        if (h && d.play === 'hold') setTimeout(() => h.stop(0.15), s.len * 400);
        flash(el, s.k.m);
        squash(cur.tupf, 0.4);
        await wait(s.len * 520);
      }
      await wait(350);
      if (cur?.game !== g) return;
      g.phase = 'echo';
      placeGuide(g.seq[0]);
    }

    function gameInput(k) {
      const g = cur?.game;
      if (!g || g.phase !== 'echo') return;
      if (cur.d.play === 'pad') {
        g.taps++;
        if (g.taps >= g.seq.length) { g.phase = 'done'; placeGuide(null); setTimeout(() => cheer(true), 350); }
        return;
      }
      if (cur.magic) return;
      if (k === g.seq[g.pos]) {
        g.pos++;
        if (g.pos >= g.seq.length) {
          g.phase = 'done';
          placeGuide(null);
          cur.gamePos = (cur.gamePos || 0) + g.seq.length;
          const songs = songOrder();
          if (cur.gamePos >= songs[(cur.gameSong || 0) % songs.length].notes.length) { cur.gamePos = 0; cur.gameSong = (cur.gameSong || 0) + 1; }
          setTimeout(() => cheer(true), 500);
        } else placeGuide(g.seq[g.pos]);
      }
      // Andere Töne klingen einfach – kein Fehler, der Stern wartet geduldig.
    }

    async function cheer(fromGame) {
      if (!cur) return;
      const t = cur.tupf.getBoundingClientRect();
      sfx('joy');
      burst(t.left + t.width / 2, t.top + t.height / 3, { kind: 'star', n: 16 });
      squash(cur.tupf, 1.2);
      setTimeout(() => cur && wiggle(cur.tupf, 8, 600), 700);
      if (fromGame) {
        api.say('musik_schoen');
        report('musik', 'done');
        endGame();
      }
    }

    function endGame() {
      if (cur) { cur.game = null; placeGuide(null); }
    }

    /* ------------------------------------------------------------ Start */

    showHub();
    const t0 = setTimeout(() => api.say('musik_intro'), 600);
    const stopIdle = api.idle(() => {
      if (!cur) {
        const insts = [...view.querySelectorAll('.inst')];
        if (insts.length) wiggle(pick(insts), 6, 700);
      } else if (!cur.game) {
        squash(cur.tupf, 0.6);
      }
    }, 12000);

    return {
      unmount() {
        alive = false;
        stopAll();
        clearTimeout(t0);
        clearInterval(bowTimer);
        stopIdle();
        offs.forEach(f => f());
        svg.removeEventListener('pointerdown', down);
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
      },
      // Für Tests
      open, showHub, get current() { return cur && cur.id; },
    };
  },
};
