// Die Karte von Tupfelland: sechs Orte entlang eines Tupfenwegs.
// Jeder Ort ist ein großes, antippbares Bild. Dazu kleine Überraschungen:
// Sonne/Mond, Regenwolken, ein Heißluftballon, ein Schneemann im Winter – und Tupf selbst.
import { makeStage, onTap, squash, wiggle, pop, wait, pick, origin } from '../core/scene.js';
import { sky, hills, cloud, grassTufts, tree, balloon, snowman, flowers } from '../art/scenery.js';
import { landmarkGarten, landmarkWiese, landmarkTeich, landmarkMalhaus, landmarkBuch, landmarkHaus } from '../art/places.js';
import { tupf } from '../art/characters.js';
import { smoothOpen } from '../art/kit.js';
import { groundColors } from '../core/world.js';
import { burst, rain } from '../core/fx.js';
import { sfx, note, panFor } from '../core/audio.js';
import { settings } from '../core/settings.js';

// Positionen als Anteil von Breite (x) und Höhe (y). Quer- und Hochformat getrennt.
const LAYOUT = {
  landscape: {
    buch: [0.5, 0.5, 0.82], haus: [0.86, 0.55, 0.85], garten: [0.15, 0.62, 0.85],
    malhaus: [0.75, 0.8, 0.82], wiese: [0.29, 0.86, 0.8], teich: [0.53, 0.9, 0.85],
    tupf: [0.43, 0.68, 0.9],
  },
  portrait: {
    buch: [0.3, 0.42, 0.72], haus: [0.76, 0.44, 0.7], garten: [0.24, 0.63, 0.7],
    malhaus: [0.76, 0.66, 0.7], wiese: [0.27, 0.88, 0.7], teich: [0.73, 0.9, 0.7],
    tupf: [0.5, 0.77, 0.85],
  },
};

const VOICE = { wiese: 'ort_wiese', teich: 'ort_teich', malhaus: 'ort_malhaus', garten: 'ort_garten', buch: 'ort_buch', haus: 'ort_haus' };
const ORDER = ['buch', 'haus', 'garten', 'malhaus', 'wiese', 'teich'];
const PENTA = ['F4', 'G4', 'A4', 'C5', 'D5', 'F5', 'G5', 'A5'];

export default {
  theme: ph => (ph === 'night' ? 'night' : 'home'),
  amb: 'home',
  preload: [...Object.values(VOICE), 'tupf_kichern', 'tupf_hallo', 'sonne', 'mond', 'wolke', 'ballon', 'schneemann'],
  mount(root, api) {
    const se = api.season, ph = api.phase, night = api.night;
    const g = groundColors(se, ph);
    const enabled = settings().places;
    let L;

    const { svg, W, H, portrait } = makeStage(root, (W, H) => {
      L = portrait0(W, H) ? LAYOUT.portrait : LAYOUT.landscape;
      const P = k => [L[k][0] * W, L[k][1] * H, L[k][2]];
      const visible = ORDER.filter(k => enabled[k] !== false);

      // Tupfenweg durch alle Orte
      const pathPts = ['garten', 'wiese', 'teich', 'malhaus', 'haus', 'buch'].filter(k => visible.includes(k)).map(k => [P(k)[0], P(k)[1] + 10]);
      let dots = '';
      if (pathPts.length > 1) {
        const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        tmp.setAttribute('d', smoothOpen(pathPts));
        const len = tmp.getTotalLength();
        for (let s = 0; s < len; s += 34) {
          const p = tmp.getPointAtLength(s);
          dots += `<circle cx="${p.x.toFixed(0)}" cy="${p.y.toFixed(0)}" r="${7 + 2 * Math.sin(s / 50)}" fill="${se === 'winter' ? '#F6D5B8' : '#FFF4E2'}" opacity="${night ? 0.55 : 0.85}"/>`;
        }
      }

      const landmark = {
        garten: () => landmarkGarten(se, g),
        wiese: () => landmarkWiese(se, g),
        teich: () => landmarkTeich(se, night),
        malhaus: () => landmarkMalhaus(se),
        buch: () => landmarkBuch(night),
        haus: () => landmarkHaus(se, night),
      };

      // Von hinten nach vorne zeichnen (nach y sortiert)
      const placeMarkup = visible
        .map(k => ({ k, p: P(k) }))
        .sort((a, b) => a.p[1] - b.p[1])
        .map(({ k, p }) => `<g transform="translate(${p[0].toFixed(0)} ${p[1].toFixed(0)}) scale(${p[2]})">
            <ellipse class="glow-${k}" cx="0" cy="-120" rx="200" ry="170" fill="url(#g-glow)" opacity="0"/>
            <g class="place" data-place="${k}">${landmark[k]()}</g>
          </g>`).join('');

      const t = P('tupf');
      const bgTrees = [0.04, 0.33, 0.66, 0.97].map((fx, i) => `<g transform="translate(${W * fx} ${H * (portrait0(W, H) ? 0.3 : 0.47)}) scale(${0.45 + (i % 2) * 0.1})"><g class="sway" style="animation-delay:${-i * 1.3}s">${tree(se, g, { kind: i % 2 ? 'pine' : 'round', seed: 40 + i })}</g></g>`).join('');

      return `
        ${sky(W, H, ph, { sunX: portrait0(W, H) ? 0.16 : 0.09, sunY: portrait0(W, H) ? 0.1 : 0.13 })}
        <g class="clouds">
          <g class="cloud-a" data-hit="wolke" transform="translate(${W * 0.4} ${H * 0.13})"><g class="float">${cloud(0.8, night ? '#8C8FC0' : '#fff', 0.95)}</g></g>
          <g class="cloud-b" data-hit="wolke" transform="translate(${W * 0.74} ${H * 0.1})"><g class="float" style="animation-delay:-3s">${cloud(0.55, night ? '#8C8FC0' : '#fff', 0.85)}</g></g>
        </g>
        <g class="balloon-lane"></g>
        ${hills(W, H, g, se, { far: portrait0(W, H) ? 0.34 : 0.48, mid: portrait0(W, H) ? 0.5 : 0.6, near: portrait0(W, H) ? 0.68 : 0.74, seed: 5 })}
        ${bgTrees}
        <g class="path-dots">${dots}</g>
        ${se === 'winter' ? `<g transform="translate(${W * (portrait0(W, H) ? 0.52 : 0.64)} ${H * (portrait0(W, H) ? 0.56 : 0.64)}) scale(.6)"><g class="snowman" data-hit="schneemann">${snowman()}</g></g>` : `<g transform="translate(${W * 0.62} ${H * 0.67}) scale(.6)">${flowers(se, 200, 3)}</g>`}
        ${placeMarkup}
        <g transform="translate(${t[0]} ${t[1]}) scale(${t[2]})"><g class="tupf-hit" data-hit="tupf"><g class="tupf-anim">${tupf({ scarf: se === 'winter' })}</g></g></g>
        ${grassTufts(W, H + 6, g.front, 3, 70)}`;
    });

    function portrait0(W, H) { return W < H * 0.95; }

    // Augen blinzeln lassen

    const offs = [];
    let leaving = false;

    // Orte
    svg.querySelectorAll('.place').forEach(el => {
      origin(el, '50%', '100%');
      offs.push(onTap(el, async (e, x, y) => {
        if (leaving) return;
        leaving = true;
        const k = el.dataset.place;
        squash(el, 0.6);
        sfx('sparkle', { pan: panFor(x / innerWidth) });
        burst(x, y, { kind: 'dots', n: 16 });
        const spoken = api.say(VOICE[k]);
        await Promise.race([spoken, wait(2400)]);
        api.go(k, { x, y });
      }, 600));
    });

    // Tupf
    const tupfEl = svg.querySelector('.tupf-anim');
    origin(tupfEl, '50%', '100%');
    let tickles = 0;
    offs.push(onTap(svg.querySelector('.tupf-hit'), (e, x, y) => {
      tickles++;
      squash(tupfEl, 1);
      sfx('boing');
      burst(x, y - 40, { n: 10 });
      api.say(tickles === 1 ? 'tupf_hallo' : 'tupf_kichern');
    }));

    // Sonne / Mond
    const body = svg.querySelector('.sky-body');
    if (body) {
      const inner = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      while (body.firstChild) inner.appendChild(body.firstChild);
      body.appendChild(inner);
      origin(inner, '50%', '50%');
      offs.push(onTap(body, (e, x, y) => {
        pop(inner, 1.15);
        sfx('chime');
        burst(x, y, { n: 18, spread: 1.3 });
        api.say(night ? 'mond' : 'sonne');
      }, 900));
    }

    // Wolken: es regnet Töne
    let rainedOnce = false;
    svg.querySelectorAll('[data-hit="wolke"]').forEach(c => {
      const inner = c.firstElementChild;
      offs.push(onTap(c, (e, x, y) => {
        wiggle(inner, 3);
        const r = inner.getBoundingClientRect();
        rain(r.left + r.width / 2, r.bottom - r.height * 0.2, r.width * 0.7, 18, night ? 'rgba(200,210,255,.9)' : undefined);
        // Regentropfen klingen wie ein kleines Glockenspiel (pentatonisch – immer harmonisch)
        PENTA.slice(0, 6).forEach((n, i) => setTimeout(() => note(pick(PENTA), { inst: 'glock', v: 0.22, pan: (Math.random() - 0.5) * 0.8, wet: 0.45 }), 120 + i * 140));
        if (!rainedOnce) { rainedOnce = true; api.say('wolke'); }
      }, 1200));
    });

    // Schneemann
    const sm = svg.querySelector('.snowman');
    if (sm) {
      origin(sm, '50%', '100%');
      offs.push(onTap(sm, (e, x, y) => { wiggle(sm, 5); sfx('sparkle'); burst(x, y, { colors: ['#fff', '#E4F3F8'], n: 16 }); api.say('schneemann'); }, 900));
    }

    // Heißluftballon schwebt ab und zu vorbei
    const lane = svg.querySelector('.balloon-lane');
    let balloonTimer = 0;
    const launchBalloon = () => {
      if (settings().calm) return;
      const y = H * (0.18 + Math.random() * 0.1);
      const dir = Math.random() < 0.5 ? 1 : -1;
      const g1 = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g1.innerHTML = `<g class="bal" data-hit="ballon"><g class="bal-inner" transform="scale(.55)">${balloon(pick(['#EE7B6A', '#B9A6D9', '#8EC5E8']), pick(['#F7D774', '#FFF6E6']))}</g></g>`;
      lane.appendChild(g1);
      const balEl = g1.firstElementChild;
      const from = dir > 0 ? -150 : W + 150, to = dir > 0 ? W + 150 : -150;
      const a = balEl.animate([{ transform: `translate(${from}px, ${y}px)` }, { transform: `translate(${(from + to) / 2}px, ${y - 40}px)` }, { transform: `translate(${to}px, ${y}px)` }], { duration: 38000, easing: 'linear' });
      a.onfinish = () => g1.remove();
      offs.push(onTap(balEl, (e, x, yy) => { sfx('pop', { f: 700 }); burst(x, yy, { kind: 'dots', n: 12 }); api.say('ballon'); }, 1500));
    };
    const scheduleBalloon = () => { balloonTimer = setTimeout(() => { launchBalloon(); scheduleBalloon(); }, 25000 + Math.random() * 35000); };
    balloonTimer = setTimeout(() => { launchBalloon(); scheduleBalloon(); }, 6000);

    // Leerlauf: Tupf hüpft und ein Ort leuchtet sanft auf
    const stopIdle = api.idle(() => {
      const opts = ORDER.filter(k => enabled[k] !== false);
      const k = pick(opts);
      const glow = svg.querySelector(`.glow-${k}`);
      if (glow) {
        glow.animate([{ opacity: 0 }, { opacity: 0.9 }, { opacity: 0 }, { opacity: 0.9 }, { opacity: 0 }], { duration: 3200, easing: 'ease-in-out' });
      }
      squash(tupfEl, 0.5);
      sfx('pop', { f: 440, wet: 0.3 });
    }, 10000);

    return {
      unmount() {
        offs.forEach(f => f());
        stopIdle();
        clearTimeout(balloonTimer);
      },
    };
  },
};
