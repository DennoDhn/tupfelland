// Zahlenzug – Mengen erleben, zählen, Zahlen erkennen.
// Der Zug bringt Fahrgäste. Jeder angetippte Fahrgast wird gezählt („eins, zwei, drei“), am Ende
// steht die Menge als Ganzes: „Das sind drei!“ – so wird erlebbar, dass die letzte Zahl die ganze
// Menge benennt (Kardinalprinzip). Weitere Spiele je nach Stufe:
//  * Einladen: genau so viele Äpfel einladen, wie Plätze leuchten (Eins-zu-eins-Zuordnung),
//  * Zuordnen: Welcher Wagen hat so viele, wie die Zahl zeigt?
//  * Vergleichen: Wo sind mehr?
//  * Nachzeichnen der Ziffer.
// Kein „falsch“: Wer einen anderen Wagen antippt, hört, wie viele darin sitzen.
import { makeStage, wait, origin, anim, pop, squash, wiggle, shuffle, pick } from '../core/scene.js';
import { tupf, ANIMALS } from '../art/characters.js';
import { darken, groundShadow, shine, INK } from '../art/kit.js';
import { glyphText } from '../art/glyphs.js';
import { thing } from '../art/things.js';
import { createTracer } from '../core/tracer.js';
import { burst } from '../core/fx.js';
import { sfx, note, now } from '../core/audio.js';
import { sayChain } from '../core/voice.js';
import { level, report, stageIndex } from '../core/stages.js';

const RIDERS = ['ente', 'maus', 'hase', 'schaf', 'katze', 'igel', 'apfel', 'birne', 'erdbeere', 'ball'];
const WAGON_COLORS = ['#F7D04A', '#8EC5E8', '#9CC5A1', '#F4A0BE', '#B9A6D9'];
const COUNT_NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5, 1174.66, 1318.51];

function rider(id, s) {
  return thing(id, s);
}

export default {
  theme: () => 'orchard',
  amb: 'meadow',
  indoor: false,
  preload: ['zahl_intro', 'zahl_zaehl', 'zahl_mehr', 'zahl_toll'],
  mount(root, api) {
    const stg = stageIndex('zahlen');
    const max = Math.max(3, Number(level('zahlen')) || 3);
    const acts = ['zaehlen', 'geben', 'zuordnen', 'vergleichen'].slice(0, stg + 1);
    let W, H, GY;
    const { svg } = makeStage(root, (w, h) => {
      W = w; H = h; GY = h * 0.84;
      return `
        <rect x="-50" y="-50" width="${w + 100}" height="${h + 100}" fill="#DDEFF8"/>
        <path d="M-50 ${h * 0.62}Q${w * 0.3} ${h * 0.52} ${w * 0.6} ${h * 0.6}T${w + 50} ${h * 0.58}V${h + 50}H-50Z" fill="#C4E1AE"/>
        <path d="M-50 ${GY - 30}H${w + 50}V${h + 50}H-50Z" fill="#A6D08C"/>
        <path d="M-50 ${GY + 6}H${w + 50}" stroke="#9A7A62" stroke-width="9"/>
        ${Array.from({ length: Math.ceil(w / 46) + 2 }, (_, i) => `<rect x="${i * 46 - 30}" y="${GY}" width="22" height="16" rx="4" fill="#B08A6E"/>`).join('')}
        <g class="train-pos"></g>
        <g class="extra"></g>
        <g class="tupf-pos"><g class="tupf-g">${tupf({ mood: 'happy' })}</g></g>`;
    });
    const portrait = W < H;
    const trainG = svg.querySelector('.train-pos');
    const extraG = svg.querySelector('.extra');
    const tupfEl = svg.querySelector('.tupf-g');
    origin(tupfEl, '50%', '100%');
    svg.querySelector('.tupf-pos').setAttribute('transform', `translate(${portrait ? W * 0.8 : W * 0.92} ${portrait ? H * 0.56 : GY - 40}) scale(${portrait ? 0.7 : 0.75})`);
    tupfEl.addEventListener('pointerdown', e => {
      e.stopPropagation();
      squash(tupfEl, 1);
      api.say('tupf_kichern');
      // Nachzeichnen ist ein Angebot, keine Pflicht: Tupf fährt auf Wunsch weiter
      if (tracer && !tracer.done) { tracer.destroy(); tracer = null; extraG.innerHTML = ''; done(0); }
    });
    let alive = true;
    let round = 0;
    let tracer = null;

    /* ------------------------------------------------------------ Zeichnen */

    const wheel = (x, y, r = 22) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#5A4350"/><circle r="${r * 0.42}" fill="#B9A6D9"/></g>`;

    function loco(h) {
      return `<g>
        <rect x="-150" y="${-h - 40}" width="110" height="${h + 20}" rx="18" fill="#EE7B6A"/>
        <rect x="-136" y="${-h - 26}" width="80" height="60" rx="12" fill="#DFF1FA"/>
        <rect x="-50" y="-110" width="130" height="90" rx="30" fill="#F08A6E"/>
        <rect x="30" y="-170" width="30" height="64" rx="10" fill="#8A5A44"/>
        <circle cx="86" cy="-70" r="12" fill="#F7D04A"/>
        ${wheel(-110, -10, 30)}${wheel(-20, -10)}${wheel(40, -10)}
        <g class="steam"><circle class="puff p1" cx="46" cy="-196" r="20" fill="#fff" opacity=".85"/><circle class="puff p2" cx="70" cy="-230" r="15" fill="#fff" opacity=".7"/></g>
      </g>`;
    }

    /** Wagen mit n Plätzen; riders: Liste von Motiv-IDs (oder null = leerer Platz). */
    function dims(n, many = 1) {
      const cols = n > 5 ? Math.ceil(n / 2) : Math.max(n, 1);
      const rows = n > 5 ? 2 : 1;
      const room = (portrait ? W * 0.86 : W * (many > 1 ? 0.4 : 0.6)) - 40;
      const cell = Math.min(portrait ? 130 : 160, room / Math.max(cols, 2));
      return { cols, rows, cell, w: cols * cell + 40, h: rows * cell * 0.9 + 50 };
    }

    function wagon(x, riders, color, { sign = null, slots = 0, many = 1 } = {}) {
      const n = Math.max(riders.length, slots);
      const { cols, rows, cell, w, h } = dims(n, many);
      const s = cell * 0.9;
      let seats = '';
      for (let i = 0; i < n; i++) {
        const r = Math.floor(i / cols), c = i % cols;
        const sx = -w / 2 + 20 + cell * (c + 0.5), sy = -h + 20 + cell * 0.9 * (r + 0.5) + 10;
        const id = riders[i];
        seats += `<g transform="translate(${sx.toFixed(0)} ${sy.toFixed(0)})"><g class="seat" data-i="${i}">
          <circle r="${(cell * 0.48).toFixed(0)}" fill="transparent"/>
          ${id ? `<g class="rider">${rider(id, s)}</g>` : `<circle class="slot" r="${(cell * 0.32).toFixed(0)}" fill="#FFF6E6" opacity=".7" stroke="${darken(color, 0.2)}" stroke-width="4" stroke-dasharray="6 8"/>`}
          <g class="badge" opacity="0"></g></g></g>`;
      }
      return `<g transform="translate(${x.toFixed(0)} 0)"><g class="wagon" data-w="${riders.length}">
        <rect x="${-w / 2}" y="${-h}" width="${w}" height="${h - 10}" rx="20" fill="${color}" opacity=".45"/>
        ${seats}
        <rect x="${-w / 2}" y="-52" width="${w}" height="44" rx="14" fill="${color}"/>
        <rect x="${-w / 2}" y="-22" width="${w}" height="14" rx="7" fill="${darken(color, 0.12)}"/>
        ${wheel(-w / 2 + 40, -6)}${wheel(w / 2 - 40, -6)}
        ${sign !== null ? `<g transform="translate(0 ${-h - 44})"><g class="sign"><circle r="42" fill="#FFF6E6" stroke="${darken(color, 0.15)}" stroke-width="6"/>
          <g transform="translate(0 20)">${glyphText(String(sign), { size: 40, color: INK, weight: 14 })}</g></g></g>` : ''}
      </g></g>`;
    }

    async function arrive(markup) {
      trainG.innerHTML = `<g transform="translate(0 ${GY})"><g class="train">${markup}</g></g>`;
      const t = trainG.querySelector('.train');
      sfx('whoosh');
      note(392, { inst: 'flute', v: 0.35, dur: 0.3 }); note(330, { inst: 'flute', v: 0.35, t: now() + 0.32, dur: 0.45 });
      await anim(t, [{ transform: `translateX(${W + 200}px)` }, { transform: 'translateX(0)' }], { duration: 1600, easing: 'cubic-bezier(.2,.8,.3,1)' })?.finished.catch(() => {});
    }
    async function leave() {
      const t = trainG.querySelector('.train');
      if (!t) return;
      sfx('whoosh');
      await anim(t, [{ transform: 'translateX(0)' }, { transform: `translateX(${-W - 600}px)` }], { duration: 1400, easing: 'cubic-bezier(.6,0,.8,.4)', fill: 'forwards' })?.finished.catch(() => {});
    }

    /* ------------------------------------------------------------ Runden */

    async function next() {
      if (!alive) return;
      tracer?.destroy(); tracer = null;
      extraG.innerHTML = '';
      const act = acts[round % acts.length];
      round++;
      if (act === 'zaehlen') await zaehlen();
      else if (act === 'geben') await geben();
      else if (act === 'zuordnen') await zuordnen();
      else await vergleichen();
    }

    async function done(n) {
      report('zahlen', 'done');
      sfx('joy');
      squash(tupfEl, 1.2);
      const r = trainG.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 3, { n: 24, spread: 1.4 });
      await wait(2600);
      if (!alive) return;
      await leave();
      next();
    }

    function badge(seat, k) {
      const b = seat.querySelector('.badge');
      b.innerHTML = `<g transform="translate(0 -58)"><circle r="24" fill="#FFF6E6" stroke="#F2B53D" stroke-width="4"/><g transform="translate(0 11)">${glyphText(String(k), { size: 22, color: INK, weight: 14 })}</g></g>`;
      b.setAttribute('opacity', 1);
      origin(b, '50%', '100%');
      anim(b, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 320 });
    }

    function wagonX(count, i) {
      if (count === 1) return portrait ? W * 0.5 : W * 0.58;
      return portrait ? W * (0.27 + i * 0.46) : W * (0.3 + i * 0.44);
    }

    async function zaehlen() {
      const n = 1 + Math.floor(Math.random() * max);
      const id = pick(RIDERS);
      const x = wagonX(1, 0);
      await arrive(`${portrait ? '' : `<g transform="translate(${x - dims(n).w / 2 - 100} 0)">${loco(150)}</g>`}${wagon(x, Array(n).fill(id), pick(WAGON_COLORS))}`);
      if (!alive) return;
      api.say('zahl_zaehl');
      let count = 0;
      const seats = [...trainG.querySelectorAll('.seat')];
      seats.forEach(s => { origin(s, '50%', '100%'); s.addEventListener('pointerdown', async e => {
        e.stopPropagation();
        if (s.dataset.counted) { squash(s, 0.4); return; }
        s.dataset.counted = '1';
        count++;
        squash(s, 0.7);
        badge(s, count);
        note(COUNT_NOTES[count - 1], { inst: 'glock', v: 0.45 });
        sayChain(['n_' + count]);
        if (count === n) {
          await wait(900);
          if (!alive) return;
          seats.forEach((q, i) => anim(q, [{ transform: 'translateY(0)' }, { transform: 'translateY(-18px)' }, { transform: 'translateY(0)' }], { duration: 420, delay: i * 70 }));
          await sayChain(['sind_' + n]);
          if (stg >= 2) traceNumber(n); else done(n);
        }
      }); });
    }

    function traceNumber(n) {
      if (n > 9) { done(n); return; }
      const x = portrait ? W * 0.5 : W * 0.14, y = portrait ? H * 0.3 : H * 0.36;
      extraG.innerHTML = `<g transform="translate(${x} ${y})"><circle r="150" fill="#FFFDF8" opacity=".8"/><g class="tr"></g></g>`;
      tracer = createTracer(extraG.querySelector('.tr'), String(n), { size: 200, color: '#5AA6E0', onDone: async () => {
        sfx('chime');
        await sayChain(['n_' + n]);
        done(n);
      } });
    }

    async function geben() {
      const n = 1 + Math.floor(Math.random() * max);
      const x = wagonX(1, 0);
      await arrive(`${portrait ? '' : `<g transform="translate(${x - dims(n).w / 2 - 100} 0)">${loco(150)}</g>`}${wagon(x, [], '#9CC5A1', { sign: stg >= 2 ? n : null, slots: n })}`);
      if (!alive) return;
      // Apfelkorb mit Äpfeln
      const bx = portrait ? W * 0.5 : W * 0.14, by = portrait ? H * 0.36 : H * 0.42;
      const apples = Array.from({ length: Math.min(10, n + 3) }, (_, i) => i);
      extraG.innerHTML = `<g transform="translate(${bx} ${by})">
        <path d="M-150 10H150L120 120H-120Z" fill="#C98E60"/><path d="M-150 10H150" stroke="#A86E50" stroke-width="12" stroke-linecap="round"/>
        ${apples.map(i => `<g transform="translate(${-110 + (i % 5) * 55} ${-10 - Math.floor(i / 5) * 50})"><g class="apple">${thing('apfel', 62)}</g></g>`).join('')}</g>`;
      await sayChain(['gib_' + n]);
      let filled = 0;
      const slots = [...trainG.querySelectorAll('.seat')];
      extraG.querySelectorAll('.apple').forEach(a => { origin(a, '50%', '50%'); a.addEventListener('pointerdown', async e => {
        e.stopPropagation();
        if (a.dataset.used || filled >= n) { wiggle(a, 5, 400); return; }
        a.dataset.used = '1';
        const seat = slots[filled];
        filled++;
        const k = filled;
        // Apfel fliegt in den Wagen
        const ra = a.getBoundingClientRect(), rs = seat.getBoundingClientRect();
        await anim(a, [{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${(rs.left - ra.left) * (1000 / innerHeight)}px, ${(rs.top - ra.top) * (1000 / innerHeight)}px) scale(.6)`, opacity: 0 }], { duration: 450, easing: 'ease-in', fill: 'forwards' })?.finished.catch(() => {});
        seat.querySelector('.slot')?.remove();
        seat.insertAdjacentHTML('beforeend', `<g class="rider">${rider('apfel', 80)}</g>`);
        badge(seat, k);
        squash(seat, 0.6);
        note(COUNT_NOTES[k - 1], { inst: 'glock', v: 0.45 });
        sayChain(['n_' + k]);
        if (k === n) {
          await wait(900);
          await sayChain(['sind_' + n]);
          done(n);
        }
      }); });
    }

    async function zuordnen() {
      const n = 1 + Math.floor(Math.random() * max);
      let m = n;
      while (m === n) m = 1 + Math.floor(Math.random() * max);
      const counts = shuffle([n, m]);
      const id = pick(RIDERS);
      await arrive(counts.map((c, i) => wagon(wagonX(2, i), Array(c).fill(id), WAGON_COLORS[i], { many: 2 })).join(''));
      if (!alive) return;
      const sx = W * 0.5, sy = portrait ? H * 0.22 : H * 0.2;
      extraG.innerHTML = `<g transform="translate(${sx} ${sy})"><g class="bigsign"><circle r="80" fill="#FFF6E6" stroke="#F2B53D" stroke-width="8"/><g transform="translate(0 38)">${glyphText(String(n), { size: 76, color: INK, weight: 16 })}</g></g></g>`;
      await sayChain(['wo_' + n]);
      pickWagon(c => c === n, counts);
    }

    async function vergleichen() {
      const a = 1 + Math.floor(Math.random() * max);
      let b = a;
      while (b === a) b = 1 + Math.floor(Math.random() * max);
      const counts = [a, b];
      const id = pick(RIDERS);
      await arrive(counts.map((c, i) => wagon(wagonX(2, i), Array(c).fill(id), WAGON_COLORS[i + 2], { many: 2 })).join(''));
      if (!alive) return;
      await sayChain(['zahl_mehr']);
      pickWagon(c => c === Math.max(a, b), counts);
    }

    function pickWagon(ok, counts) {
      const wagons = [...trainG.querySelectorAll('.wagon')];
      let finished = false;
      wagons.forEach((w, i) => { origin(w, '50%', '100%'); w.addEventListener('pointerdown', async e => {
        e.stopPropagation();
        if (finished) return;
        const c = counts[i];
        if (ok(c)) {
          finished = true;
          pop(w, 1.06);
          // Gemeinsam nachzählen
          const seats = [...w.querySelectorAll('.seat')];
          for (let k = 0; k < seats.length; k++) {
            badge(seats[k], k + 1);
            squash(seats[k], 0.5);
            note(COUNT_NOTES[k], { inst: 'glock', v: 0.4 });
            await wait(380);
          }
          await sayChain(['sind_' + c]);
          done(c);
        } else {
          // Kein Fehler – nur beschreiben, was da ist
          wiggle(w, 3, 500);
          sayChain(['sind_' + c]);
        }
      }); });
    }

    const t0 = setTimeout(async () => { await api.say('zahl_intro'); }, 500);
    setTimeout(() => alive && next(), 900);
    const stopIdle = api.idle(() => {
      if (tracer && !tracer.done) { tracer.demo(); return; }
      const free = [...trainG.querySelectorAll('.seat:not([data-counted]), .wagon'), ...extraG.querySelectorAll('.apple:not([data-used])')];
      if (free.length) wiggle(pick(free), 6, 600);
    }, 10000);

    return {
      unmount() { alive = false; clearTimeout(t0); stopIdle(); tracer?.destroy(); },
      next, get round() { return round; },
    };
  },
};
