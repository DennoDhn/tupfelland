// Bilderbuch – „Tupf und der kleine Stern“.
// Acht ruhige Seiten, vorgelesen. Auf jeder Seite gibt es eine Sache zum Antippen.
// Das Kind blättert selbst (großer Pfeil). Themen: Gefühle benennen („traurig“),
// gemeinsam helfen, ein guter Abschluss am Abend.
import { makeStage, onTap, squash, wiggle, wait, origin, anim, pop } from '../core/scene.js';
import { sky, hills, tree, cloud, balloon, grassTufts, flowers } from '../art/scenery.js';
import { tupf, ANIMALS } from '../art/characters.js';
import { INK, groundShadow } from '../art/kit.js';
import { groundColors } from '../core/world.js';
import { landmarkHaus } from '../art/places.js';
import { burst } from '../core/fx.js';
import { sfx, note } from '../core/audio.js';

function star(mood = 'happy', s = 1) {
  const face = mood === 'sad'
    ? `<path d="M-14 -4q4 -5 8 0M6 -4q4 -5 8 0" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M-7 14q7 -6 14 0" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M-16 4q-3 8 0 10q3 -2 0 -10Z" fill="#8EC5E8"/>`
    : `<ellipse cx="-9" cy="-3" rx="4" ry="5" fill="${INK}"/><ellipse cx="9" cy="-3" rx="4" ry="5" fill="${INK}"/><path d="M-7 8q7 7 14 0" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="-17" cy="6" rx="5" ry="3" fill="#F28C8C" opacity=".6"/><ellipse cx="17" cy="6" rx="5" ry="3" fill="#F28C8C" opacity=".6"/>`;
  return `<g transform="scale(${s})"><circle r="90" fill="url(#g-glow)"/><path d="M0 -50l14 30 33 4 -24 22 7 33 -30 -17 -30 17 7 -33 -24 -22 33 -4z" fill="#F7D774" stroke="#F7D774" stroke-width="12" stroke-linejoin="round"/>${face}</g>`;
}

const PAGES = [
  // 1 – Tupf vor seinem Haus
  (W, H, c) => ({
    bg: c.dayBg(W, H),
    art: `<g transform="translate(${W * 0.68} ${H * 0.78}) scale(1.1)">${landmarkHaus(c.se, false)}</g>
      <g transform="translate(${W * 0.34} ${H * 0.86}) scale(1.6)"><g class="hit"><g class="act">${tupf({ scarf: c.se === 'winter' })}</g></g></g>`,
    act: (el, api) => { squash(el, 1); sfx('boing'); api.say('tupf_kichern'); },
  }),
  // 2 – Ein Stern fällt
  (W, H, c) => ({
    bg: c.eveBg(W, H),
    art: `<path d="M${W * 0.2} ${H * 0.12}Q${W * 0.45} ${H * 0.2} ${W * 0.6} ${H * 0.62}" stroke="#FFF3B0" stroke-width="10" stroke-dasharray="2 26" stroke-linecap="round" fill="none" opacity=".8"/>
      <g transform="translate(${W * 0.62} ${H * 0.68})"><g class="hit"><g class="act">${star('happy', 1.3)}</g></g></g>
      <g transform="translate(${W * 0.28} ${H * 0.88}) scale(1.3)">${tupf({ mood: 'wow', scarf: c.se === 'winter' })}</g>`,
    enter: el => anim(el, [{ transform: 'translate(-500px,-600px) scale(.5)' }, { transform: 'translate(0,0) scale(1)' }], { duration: 1400, easing: 'cubic-bezier(.5,0,.6,1.3)' }),
    act: (el, api) => { pop(el, 1.2); sfx('sparkle'); },
  }),
  // 3 – Der Stern ist traurig
  (W, H, c) => ({
    bg: c.eveBg(W, H),
    art: `<g transform="translate(${W * 0.58} ${H * 0.8})"><g class="hit"><g class="act">${star('sad', 1.35)}</g></g></g>
      <g transform="translate(${W * 0.32} ${H * 0.88}) scale(1.3)">${tupf({ scarf: c.se === 'winter' })}</g>`,
    act: (el, api) => { wiggle(el, 4); note('A4', { inst: 'glock', v: 0.3 }); note('F4', { inst: 'glock', v: 0.25, t: 0 }); },
  }),
  // 4 – Der Hase springt
  (W, H, c) => ({
    bg: c.dayBg(W, H),
    art: `<g transform="translate(${W * 0.82} ${H * 0.66})">${star('sad', 0.9)}</g>
      <g transform="translate(${W * 0.5} ${H * 0.9}) scale(1.5)"><g class="hit"><g class="act">${ANIMALS.hase.draw()}</g></g></g>
      <g transform="translate(${W * 0.2} ${H * 0.9}) scale(1.1)">${tupf({ scarf: c.se === 'winter' })}</g>`,
    act: el => { anim(el, [{ transform: 'translateY(0)' }, { transform: 'translateY(-260px)' }, { transform: 'translateY(0)' }], { duration: 900, easing: 'cubic-bezier(.3,.8,.5,1)' }); sfx('boing'); },
  }),
  // 5 – Die Eule hat eine Idee
  (W, H, c) => ({
    bg: c.eveBg(W, H),
    art: `<g transform="translate(${W * 0.6} ${H * 1.02}) scale(1.9)">${tree(c.se, c.g, { kind: 'round', seed: 44 })}</g>
      <g transform="translate(${W * 0.62} ${H * 0.56}) scale(1.3)"><g class="hit"><g class="act">${ANIMALS.eule.draw()}</g></g></g>
      <g transform="translate(${W * 0.64} ${H * 0.18})"><g class="idea" opacity="0">${balloon('#EE7B6A', '#F7D774').replace('<g>', '<g transform="scale(.5)">')}</g></g>
      <g transform="translate(${W * 0.24} ${H * 0.9}) scale(1.2)">${tupf({ mood: 'wow', scarf: c.se === 'winter' })}</g>`,
    act: (el, api, svg) => { squash(el, 0.6); sfx('chime'); const i = svg.querySelector('.idea'); anim(i, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'forwards' }); },
  }),
  // 6 – Alle pusten
  (W, H, c) => ({
    bg: c.dayBg(W, H),
    art: `<g transform="translate(${W * 0.5} ${H * 0.86})"><g class="hit"><g class="act grow" data-s="0.75" style="transform:scale(.75)">${balloon('#EE7B6A', '#F7D774')}</g></g></g>
      <g transform="translate(${W * 0.2} ${H * 0.92}) scale(1.1)">${tupf({ mood: 'wow', scarf: c.se === 'winter' })}</g>
      <g transform="translate(${W * 0.8} ${H * 0.92}) scale(1)">${ANIMALS.hase.draw()}</g>
      <g transform="translate(${W * 0.66} ${H * 0.9}) scale(.6)">${star('happy', 1)}</g>`,
    act: (el, api) => {
      const s = Math.min(1.7, (parseFloat(el.dataset.s || '0.75') + 0.3));
      const from = el.dataset.s || '0.75';
      el.dataset.s = String(s);
      anim(el, [{ transform: `scale(${from})` }, { transform: `scale(${s + 0.06})` }, { transform: `scale(${s})` }], { duration: 600, fill: 'forwards' });
      el.style.transform = `scale(${s})`;
      sfx('whoosh', { dur: 0.5 });
    },
  }),
  // 7 – Hinauf!
  (W, H, c) => ({
    bg: c.eveBg(W, H),
    art: `<g transform="translate(${W * 0.55} ${H * 0.62}) scale(1.3)"><g class="hit"><g class="act">${balloon('#EE7B6A', '#F7D774')}<g transform="translate(0 30) scale(.4)">${star('happy', 1)}</g></g></g></g>
      <g transform="translate(${W * 0.2} ${H * 0.92}) scale(1)">${tupf({ scarf: c.se === 'winter' })}</g>`,
    enter: el => anim(el, [{ transform: 'translateY(300px)' }, { transform: 'translateY(0)' }], { duration: 2500, easing: 'ease-out' }),
    act: el => { anim(el, [{ transform: 'translateY(0)' }, { transform: 'translateY(-120px)' }, { transform: 'translateY(0)' }], { duration: 1600, easing: 'ease-in-out' }); sfx('sparkle'); },
  }),
  // 8 – Gute Nacht
  (W, H, c) => ({
    bg: c.nightBg(W, H),
    art: `<g transform="translate(${W * 0.62} ${H * 0.22})"><g class="hit"><g class="act">${star('happy', 1.2)}</g></g></g>
      <g transform="translate(${W * 0.7} ${H * 0.84}) scale(.9)">${landmarkHaus(c.se, true)}</g>
      <g transform="translate(${W * 0.3} ${H * 0.9}) scale(1.3)">${tupf({ mood: 'sleep', scarf: c.se === 'winter' })}</g>`,
    act: (el) => { pop(el, 1.25); sfx('chime'); },
  }),
];

const ARROW = dir => `<circle r="62" fill="#FFF6E6"/><circle r="62" fill="none" stroke="#F6B58E" stroke-width="8"/>
  <path d="${dir > 0 ? 'M-14 -26L14 0L-14 26' : 'M14 -26L-14 0L14 26'}" stroke="#EE7B6A" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
const AGAIN = `<circle r="62" fill="#FFF6E6"/><circle r="62" fill="none" stroke="#9CC5A1" stroke-width="8"/>
  <path d="M-22 -14A28 28 0 1 1 -26 12" stroke="#6FAE6C" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M-36 -26L-22 -14L-36 0" stroke="#6FAE6C" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;

export default {
  theme: () => 'book',
  amb: 'book',
  preload: ['buch_1', 'buch_2', 'buch_3', 'buch_4', 'buch_5', 'buch_6', 'buch_7', 'buch_8', 'buch_ende', 'tupf_kichern'],
  mount(root, api) {
    const se = api.season;
    const g = groundColors(se, 'day');
    const gn = groundColors(se, 'night');
    const ge = groundColors(se, 'evening');
    const ctx = {
      se, g,
      dayBg: (W, H) => sky(W, H, 'day', { sunX: 0.86, sunY: 0.14 }) + `<g transform="translate(${W * 0.3} ${H * 0.14})">${cloud(0.7)}</g>` + hillsFor(W, H, g) + `<g transform="translate(${W * 0.12} ${H * 0.86}) scale(.6)">${flowers(se, 200, 3)}</g>`,
      eveBg: (W, H) => sky(W, H, 'evening', { body: false }) + hillsFor(W, H, ge),
      nightBg: (W, H) => sky(W, H, 'night', { sunX: 0.2, sunY: 0.16 }) + hillsFor(W, H, gn),
    };
    function hillsFor(W, H, gg) {
      return `${hillsLite(W, H, gg)}${grassTufts(W, H + 4, gg.front, 3, 80)}`;
    }
    function hillsLite(W, H, gg) {
      return `<path d="M-100 ${H * 0.62}Q${W * 0.3} ${H * 0.52} ${W * 0.6} ${H * 0.62}T${W + 100} ${H * 0.6}V${H + 50}H-100Z" fill="${gg.far}"/>
        <path d="M-100 ${H * 0.74}Q${W * 0.4} ${H * 0.66} ${W * 0.7} ${H * 0.74}T${W + 100} ${H * 0.72}V${H + 50}H-100Z" fill="${gg.near}"/>
        <path d="M-100 ${H * 0.74}Q${W * 0.4} ${H * 0.66} ${W * 0.7} ${H * 0.74}T${W + 100} ${H * 0.72}V${H + 50}H-100Z" fill="url(#p-dots)"/>`;
    }

    let page = 0;
    let dims;
    const { svg, W, H } = makeStage(root, (W, H) => {
      dims = { W, H };
      return `<g class="page"></g>
        <g class="nav">
          <g transform="translate(${W - 100} ${H - 100})"><g class="next">${ARROW(1)}</g></g>
          <g transform="translate(100 ${H - 100})"><g class="prev">${ARROW(-1)}</g></g>
          <g class="dots" transform="translate(${W / 2} ${H - 40})"></g>
        </g>`;
    });

    const pageEl = svg.querySelector('.page');
    const next = svg.querySelector('.next');
    const prev = svg.querySelector('.prev');
    const dotsEl = svg.querySelector('.dots');
    [next, prev].forEach(b => origin(b, '50%', '50%'));
    let nextPulse = null;
    let pageToken = 0;

    function renderDots() {
      dotsEl.innerHTML = PAGES.map((_, i) => `<circle cx="${(i - (PAGES.length - 1) / 2) * 30}" cy="0" r="${i === page ? 10 : 7}" fill="${i === page ? '#EE7B6A' : '#FFF6E6'}" opacity="${i === page ? 1 : 0.8}"/>`).join('');
    }

    async function show(i, dir = 1) {
      const token = ++pageToken;
      page = i;
      const { W, H } = dims;
      const p = PAGES[i](W, H, ctx);
      const old = pageEl.firstElementChild;
      const neu = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      neu.innerHTML = `<g>${p.bg}</g><g>${p.art}</g>`;
      pageEl.appendChild(neu);
      sfx('page');
      if (old) {
        anim(old, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: 'ease-in', fill: 'forwards' });
        anim(neu, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' });
        setTimeout(() => old.remove(), 520);
      }
      const act = neu.querySelector('.act');
      const hit = neu.querySelector('.hit');
      if (act) origin(act, '50%', act.classList.contains('grow') ? '100%' : '100%');
      if (p.enter && act) p.enter(act);
      if (hit) {
        // großzügige, unsichtbare Trefferfläche für kleine Finger
        try {
          const bb = hit.getBBox();
          const pad = 50;
          const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          r.setAttribute('x', bb.x - pad); r.setAttribute('y', bb.y - pad);
          r.setAttribute('width', bb.width + pad * 2); r.setAttribute('height', bb.height + pad * 2);
          r.setAttribute('fill', 'transparent');
          hit.prepend(r);
        } catch (_) {}
      }
      if (hit && p.act) {
        onTap(hit, (e, x, y) => { burst(x, y, { n: 10 }); p.act(act, api, svg); }, 500);
      }
      renderDots();
      prev.style.opacity = i === 0 ? '0.0' : '1';
      next.innerHTML = i === PAGES.length - 1 ? AGAIN : ARROW(1);
      nextPulse?.cancel();
      // Vorlesen
      await wait(450);
      if (token !== pageToken) return;
      await api.say(`buch_${i + 1}`);
      if (token !== pageToken) return;
      if (i === PAGES.length - 1) { await wait(400); await api.say('buch_ende'); }
      // Weiterblättern einladen
      nextPulse = anim(next, [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 1400, iterations: Infinity, easing: 'ease-in-out' });
    }

    const offs = [];
    offs.push(onTap(next, () => { pop(next); show(page === PAGES.length - 1 ? 0 : page + 1, 1); }, 700));
    offs.push(onTap(prev, () => { if (page > 0) { pop(prev); show(page - 1, -1); } }, 700));

    show(0);

    return { unmount() { offs.forEach(f => f()); pageToken++; nextPulse?.cancel(); } };
  },
};
