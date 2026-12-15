// Froschteich – Musik zum Anfassen.
// Fünf Frösche, von groß (tief) bis klein (hoch), gestimmt in F-Dur-Pentatonik:
// Jede Kombination klingt schön – es gibt keine falschen Töne.
// Pädagogik: Tonhöhe ↔ Größe, Ursache-Wirkung, Rhythmus, „Vorsingen & Nachsingen“.
import { makeStage, onTap, squash, wait, pick, origin, anim, toSvg } from '../core/scene.js';
import { sky, hills, tree, grassTufts, cloud, flowers } from '../art/scenery.js';
import { frog, ANIMALS } from '../art/characters.js';
import { smoothClosed, groundShadow } from '../art/kit.js';
import { groundColors } from '../core/world.js';
import { burst } from '../core/fx.js';
import { sfx, note, panFor } from '../core/audio.js';

const FROGS = [
  { n: 'F3', size: 1.3, color: '#6FAE6C' },
  { n: 'A3', size: 1.12, color: '#5FB3A6' },
  { n: 'C4', size: 0.98, color: '#E9B949' },
  { n: 'D4', size: 0.86, color: '#EE9AAE' },
  { n: 'F4', size: 0.74, color: '#A493D2' },
];
// Melodien zum Vorsingen (Indizes der Frösche)
const CALLS = [[0, 2, 4], [4, 2, 0], [0, 0, 2], [2, 3, 4, 2], [0, 4], [1, 2, 3]];
const WATER_NOTES = ['F5', 'G5', 'A5', 'C6', 'D6'];

export default {
  theme: () => 'pond',
  amb: 'pond',
  preload: ['teich_intro', 'teich_gross', 'teich_klein', 'an_ente', 'an_frosch'],
  mount(root, api) {
    const se = api.season, ph = api.phase;
    const g = groundColors(se, ph);
    const water = api.night ? 'url(#g-water-night)' : 'url(#g-water)';
    let positions;

    const { svg, W, H } = makeStage(root, (W, H) => {
      const portrait = W < H;
      // Frösche im Bogen über den Teich
      positions = FROGS.map((f, i) => {
        const t = i / (FROGS.length - 1);
        if (portrait) return [W * (0.22 + 0.56 * (i % 2 ? 1 : 0) * 1) * 1, 0];
        return [W * (0.13 + 0.74 * t), H * (0.8 - Math.sin(t * Math.PI) * 0.16 + (t - 0.5) * 0.06)];
      });
      if (portrait) {
        positions = [[W * 0.27, H * 0.88], [W * 0.72, H * 0.83], [W * 0.3, H * 0.7], [W * 0.7, H * 0.64], [W * 0.42, H * 0.53]];
      }
      const pond = smoothClosed([[-60, H * 0.5], [W * 0.25, H * 0.45], [W * 0.6, H * 0.44], [W + 60, H * 0.48], [W + 80, H + 60], [-80, H + 60]]);
      const reeds = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway"><path d="M0 0V-160M18 0V-130M-16 0V-120" stroke="#6E8F5A" stroke-width="7" stroke-linecap="round"/><rect x="-6" y="-190" width="12" height="46" rx="6" fill="#8A5A44"/><rect x="12" y="-156" width="12" height="40" rx="6" fill="#8A5A44"/></g></g>`;
      const pads = positions.map(([x, y], i) => {
        const f = FROGS[i];
        const r = 95 * f.size;
        return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})">
          <ellipse class="ripple" data-i="${i}" cx="0" cy="0" rx="${r * 1.1}" ry="${r * 0.36}" fill="none" stroke="#fff" stroke-width="4" opacity="0"/>
          <ellipse cx="0" cy="6" rx="${r}" ry="${r * 0.34}" fill="#2E6E66" opacity=".22"/>
          <path d="M${-r} 0a${r} ${r * 0.34} 0 1 0 ${r * 2} 0a${r} ${r * 0.34} 0 1 0 ${-r * 2} 0Z" fill="#6FAE6C"/>
          <path d="M0 0L${r * 0.95} ${-r * 0.12}L${r * 0.9} ${r * 0.1}Z" fill="${api.night ? '#3A4A78' : '#7FBFCC'}"/>
          <path d="M${-r * 0.6} ${-r * 0.06}Q0 ${-r * 0.2} ${r * 0.5} ${-r * 0.04}" stroke="#8CC487" stroke-width="5" fill="none" stroke-linecap="round"/>
          <g class="frog-hit" data-i="${i}"><g class="frog" data-i="${i}">${frog(f.color, f.size)}</g></g>
        </g>`;
      }).join('');
      const sparkles = Array.from({ length: 10 }, (_, i) => `<circle class="twinkle" style="animation-delay:${-i * 0.37}s" cx="${(W * ((i * 0.137) % 1)).toFixed(0)}" cy="${(H * (0.52 + ((i * 0.29) % 0.42))).toFixed(0)}" r="4" fill="#fff" opacity=".6"/>`).join('');
      return `
        ${sky(W, H, ph, { sunX: 0.82, sunY: 0.13 })}
        <g transform="translate(${W * 0.28} ${H * 0.13})"><g class="float">${cloud(0.75, api.night ? '#8C8FC0' : '#fff')}</g></g>
        ${hills(W, H, g, se, { far: 0.34, mid: 0.41, near: 0.49, seed: 31 })}
        <g transform="translate(${W * 0.1} ${H * 0.47}) scale(.5)">${tree(se, g, { kind: 'round', seed: 14 })}</g>
        <g transform="translate(${W * 0.88} ${H * 0.46}) scale(.42)">${tree(se, g, { kind: 'pine', seed: 3 })}</g>
        <rect class="water-hit" x="-100" y="${H * 0.46}" width="${W + 200}" height="${H}" fill="transparent"/>
        <path class="water" d="${pond}" fill="${water}"/>
        <path d="${pond}" fill="url(#p-dots)" opacity=".6" pointer-events="none"/>
        <path d="M-60 ${H * 0.5}C${W * 0.25} ${H * 0.445} ${W * 0.6} ${H * 0.435} ${W + 60} ${H * 0.48}" stroke="${se === 'winter' ? '#fff' : g.near}" stroke-width="22" fill="none" stroke-linecap="round"/>
        <g pointer-events="none">${sparkles}</g>
        <g class="ripples" pointer-events="none"></g>
        <g class="duck-lane"></g>
        ${reeds(W * 0.04, H * 0.62, 1)}${reeds(W * 0.97, H * 0.7, 1.1)}
        ${pads}
        <g class="dragonfly" pointer-events="none" transform="translate(-100 ${H * 0.3})">
          <g class="df"><ellipse cx="0" cy="0" rx="26" ry="5" fill="#5FB3A6"/><circle cx="26" cy="0" r="7" fill="#5FB3A6"/>
          <g><ellipse cx="2" cy="-12" rx="12" ry="20" fill="#E8F6FA" opacity=".8" transform="rotate(-20 2 -12)"/><ellipse cx="-12" cy="-12" rx="10" ry="18" fill="#E8F6FA" opacity=".8" transform="rotate(20 -12 -12)"/></g></g>
        </g>
        ${grassTufts(W, H + 6, g.front, 17, 120)}`;
    });

    const frogs = [...svg.querySelectorAll('.frog')];
    frogs.forEach(f => origin(f, '50%', '100%'));
    const ripples = [...svg.querySelectorAll('.ripple')];
    const said = { big: false, small: false };

    function sing(i, { quiet = false } = {}) {
      const f = frogs[i];
      const x = positions[i][0] / W;
      note(FROGS[i].n, { inst: 'mallet', v: quiet ? 0.6 : 0.85, pan: panFor(x), wet: 0.3 });
      sfx('croak', { f: 196 * Math.pow(2, i * 0.18), pan: panFor(x), wet: 0.2 });
      squash(f, 0.55);
      const throat = f.querySelector('.throat');
      if (throat) { origin(throat, '50%', '50%'); anim(throat, [{ transform: 'scale(1)' }, { transform: 'scale(1.45,1.6)' }, { transform: 'scale(1)' }], { duration: 480, easing: 'ease-in-out' }); }
      const r = ripples[i];
      origin(r, '50%', '50%');
      anim(r, [{ transform: 'scale(.7)', opacity: 0.85 }, { transform: 'scale(1.7)', opacity: 0 }], { duration: 1100, easing: 'ease-out' });
    }

    const offs = [];
    svg.querySelectorAll('.frog-hit').forEach(el => {
      offs.push(onTap(el, (e, x, y) => {
        const i = +el.dataset.i;
        sing(i);
        burst(x, y - 30, { kind: 'dots', n: 6, colors: [FROGS[i].color, '#FFF6E6'] });
        if (i === 0 && !said.big) { said.big = true; api.say('teich_gross', { delay: 0.5 }); }
        else if (i === FROGS.length - 1 && !said.small) { said.small = true; api.say('teich_klein', { delay: 0.5 }); }
      }, 140));
    });

    // Ins Wasser tippen: Tropfen-Töne und Wellen
    const ripLayer = svg.querySelector('.ripples');
    const onWater = (e, x, y) => {
      const p = toSvg(svg, x, y);
      const n = pick(WATER_NOTES);
      note(n, { inst: 'glock', v: 0.35, pan: panFor(x / innerWidth), wet: 0.45 });
      sfx('bubble', { pan: panFor(x / innerWidth) });
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      el.setAttribute('transform', `translate(${p.x.toFixed(0)} ${p.y.toFixed(0)})`);
      el.innerHTML = '<ellipse rx="40" ry="13" fill="none" stroke="#fff" stroke-width="4"/><ellipse rx="22" ry="7" fill="none" stroke="#fff" stroke-width="3"/>';
      ripLayer.appendChild(el);
      [...el.children].forEach((c, k) => { origin(c, '50%', '50%'); anim(c, [{ transform: 'scale(.3)', opacity: 0.9 }, { transform: `scale(${2.4 - k * 0.6})`, opacity: 0 }], { duration: 1200 + k * 200, easing: 'ease-out', fill: 'forwards' }); });
      setTimeout(() => el.remove(), 1500);
    };
    offs.push(onTap(svg.querySelector('.water'), onWater, 120));
    offs.push(onTap(svg.querySelector('.water-hit'), onWater, 120));

    // Libelle fliegt ab und zu durchs Bild
    const df = svg.querySelector('.dragonfly');
    let dfTimer = 0;
    const flyBy = () => {
      const y = H * (0.25 + Math.random() * 0.15);
      df.setAttribute('transform', `translate(0 ${y})`);
      df.firstElementChild.animate([
        { transform: 'translate(-120px, 0)' }, { transform: `translate(${W * 0.3}px, -40px)` }, { transform: `translate(${W * 0.6}px, 30px)` }, { transform: `translate(${W + 140}px, -20px)` },
      ], { duration: 9000, easing: 'ease-in-out' });
    };
    const scheduleDf = () => { dfTimer = setTimeout(() => { if (!api.night) flyBy(); scheduleDf(); }, 14000 + Math.random() * 16000); };
    scheduleDf();

    // Entenfamilie schwimmt vorbei
    const lane = svg.querySelector('.duck-lane');
    let duckTimer = 0;
    const swim = () => {
      const y = H * 0.56;
      const grp = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      grp.innerHTML = `<g class="ducks">
        <g transform="translate(0 0) scale(.55)"><g class="bob">${ANIMALS.ente.draw()}</g></g>
        <g transform="translate(-80 8) scale(.32)"><g class="bob" style="animation-delay:-.6s">${ANIMALS.ente.draw()}</g></g>
        <g transform="translate(-140 10) scale(.3)"><g class="bob" style="animation-delay:-1.2s">${ANIMALS.ente.draw()}</g></g>
      </g>`;
      lane.appendChild(grp);
      const d = grp.firstElementChild;
      const a = d.animate([{ transform: `translate(${-200}px, ${y}px)` }, { transform: `translate(${W + 200}px, ${y}px)` }], { duration: 30000, easing: 'linear' });
      a.onfinish = () => grp.remove();
      offs.push(onTap(d, (e, x, yy) => { sfx('pop', { f: 800 }); burst(x, yy, { kind: 'dots', n: 8 }); api.say('an_ente'); }, 1500));
    };
    const scheduleDuck = () => { duckTimer = setTimeout(() => { if (!api.night && !document.hidden) swim(); scheduleDuck(); }, 22000 + Math.random() * 25000); };
    duckTimer = setTimeout(() => { if (!api.night) swim(); scheduleDuck(); }, 9000);

    const t0 = setTimeout(() => api.say('teich_intro'), 700);

    // Leerlauf: Die Frösche singen eine kleine Melodie vor
    const stopIdle = api.idle(async () => {
      const call = pick(CALLS);
      for (const i of call) { sing(i, { quiet: true }); await wait(420); }
    }, 8000);

    return { unmount() { offs.forEach(f => f()); stopIdle(); clearTimeout(t0); clearTimeout(dfTimer); clearTimeout(duckTimer); } };
  },
};
