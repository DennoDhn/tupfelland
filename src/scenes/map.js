// Die Karte von Tupfelland – ein Panorama zum Wischen.
// Drei Landschaften liegen nebeneinander: links das Wiesental (Natur), in der Mitte Tupfs Dorf,
// rechts der Spielhügel. Der Tupfenweg verbindet alle Orte. Der Himmel bleibt stehen, die fernen
// Hügel wandern langsamer als der Vordergrund (Tiefe). Mit dem Finger wischen, mit Schwung
// gleiten lassen, oder die großen Pfeile an den Rändern antippen.
// Antippen wird beim Loslassen ausgelöst (sonst würde jedes Wischen einen Ort öffnen);
// die sichtbare Rückmeldung kommt aber sofort beim Berühren.
import { squash, wiggle, pop, wait, pick, origin, anim } from '../core/scene.js';
import { sky, hills, cloud, grassTufts, tree, balloon, snowman, flowers, bush } from '../art/scenery.js';
import { landmarkGarten, landmarkWiese, landmarkTeich, landmarkMalhaus, landmarkBuch, landmarkHaus } from '../art/places.js';
import { landmarkMusik, landmarkPuzzle, landmarkMemory, landmarkAbc, landmarkZahlen, lampPost, kite, bunting, signpost } from '../art/landmarks.js';
import { tupf } from '../art/characters.js';
import { smoothOpen, hillPath, svgEl } from '../art/kit.js';
import { groundColors } from '../core/world.js';
import { burst, rain } from '../core/fx.js';
import { sfx, note, panFor } from '../core/audio.js';
import { settings } from '../core/settings.js';
import { PLACES } from '../core/registry.js';

const H = 1000;
// Position (x in Welt-Einheiten, y = Fußlinie, Maßstab). Hinten liegt die Fußlinie höher.
const SPOT = {
  garten: [260, 640, 0.9], wiese: [540, 885, 0.9], teich: [960, 905, 0.95],
  buch: [1290, 615, 0.84], musik: [1530, 890, 0.84], haus: [1770, 645, 0.9], malhaus: [2110, 890, 0.9],
  puzzle: [2470, 650, 0.88], memory: [2780, 890, 0.88], abc: [3150, 650, 0.92], zahlen: [3590, 905, 0.86],
};
const TUPF = [1880, 925, 0.95];
const WORLD = 3980;
const PENTA = ['F4', 'G4', 'A4', 'C5', 'D5', 'F5', 'G5', 'A5'];

let lastPan = null; // Merkt sich die Position zwischen zwei Besuchen

export default {
  theme: ph => (ph === 'night' ? 'night' : 'home'),
  amb: 'home',
  preload: [...PLACES.map(p => p.voice), 'tupf_kichern', 'tupf_hallo', 'sonne', 'mond', 'wolke', 'ballon', 'schneemann'],
  mount(root, api) {
    const se = api.season, ph = api.phase, night = api.night;
    const g = groundColors(se, ph);
    const enabled = k => PLACES.find(p => p.id === k)?.always || settings().places[k] !== false;
    const visible = PLACES.map(p => p.id).filter(enabled);

    const vw = innerWidth, vh = innerHeight;
    const portrait = vh > vw;
    const W = Math.round((portrait ? H - 150 : H) * vw / vh); // sichtbare Breite in Welt-Einheiten
    const maxX = Math.max(...visible.map(k => SPOT[k][0]), TUPF[0]);
    const WW = Math.max(W, Math.min(WORLD, maxX + 340));
    const FW = W + (WW - W) * 0.4;              // ferne Hügel
    const CW = W + (WW - W) * 0.12;             // Wolken
    const Y0 = portrait ? 150 : 0;              // Hochformat: etwas weniger Himmel
    const px = vh / (H - Y0);                   // Pixel je Einheit

    /* ------------------------------------------------------------ Ebenen */

    const pano = document.createElement('div');
    pano.className = 'pano';
    root.appendChild(pano);
    const layer = (w, markup, cls) => {
      const svg = svgEl(markup, `0 ${Y0} ${w} ${H - Y0}`, 'pano-layer scene ' + cls);
      svg.style.width = `${(w * px).toFixed(1)}px`;
      svg.setAttribute('preserveAspectRatio', 'none');
      pano.appendChild(svg);
      return svg;
    };

    const skySvg = layer(W, sky(W, H, ph, { sunX: portrait ? 0.24 : 0.1, sunY: portrait ? 0.27 : 0.13 }) + `<g class="balloon-lane"></g>`, 'l-sky');

    const cloudSpots = [[0.3, 0.12, 0.8], [0.62, 0.08, 0.55], [0.95, 0.15, 0.7], [1.3, 0.1, 0.6], [1.7, 0.13, 0.75], [2.1, 0.09, 0.6]];
    const clouds = cloudSpots.filter(([fx]) => fx * W < CW + 100).map(([fx, fy, s], i) =>
      `<g data-tap="wolke" transform="translate(${(fx * W).toFixed(0)} ${(fy * H + Y0).toFixed(0)})"><g class="float" style="animation-delay:${-i * 1.7}s">${cloud(s, night ? '#8C8FC0' : '#fff', 0.92)}</g></g>`).join('');
    const cloudSvg = layer(CW, clouds, 'l-cloud');

    // Ferne Ebene: Hügelkette und kleine Bäume
    let farTrees = '';
    for (let x = 120; x < FW; x += 260 + ((x * 7) % 90)) {
      farTrees += `<g transform="translate(${x} ${H * 0.5 + ((x * 13) % 30)}) scale(.36)">${tree(se, g, { kind: (x / 260 | 0) % 3 ? 'round' : 'pine', seed: 60 + x })}</g>`;
    }
    const farSvg = layer(FW, `<path d="${hillPath(FW, H, H * 0.47, H * 0.12, 5, Math.ceil(FW / 330))}" fill="${g.far}"/>${farTrees}`, 'l-far');

    // Vordere Ebene: Hügel, Weg, Orte, Tupf
    const P = k => SPOT[k];
    const pathKeys = visible.slice().sort((a, b) => P(a)[0] - P(b)[0]);
    let dots = '';
    const pts = pathKeys.map(k => [P(k)[0], P(k)[1] + 14]);
    if (pts.length > 1) {
      pts.unshift([pts[0][0] - 200, pts[0][1] + 60]);
      pts.push([pts[pts.length - 1][0] + 220, pts[pts.length - 1][1] + 20]);
      const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      tmp.setAttribute('d', smoothOpen(pts));
      const len = tmp.getTotalLength();
      for (let s = 0; s < len; s += 36) {
        const p = tmp.getPointAtLength(s);
        dots += `<circle cx="${p.x.toFixed(0)}" cy="${p.y.toFixed(0)}" r="${(7 + 2 * Math.sin(s / 50)).toFixed(1)}" fill="${se === 'winter' ? '#F6D5B8' : '#FFF4E2'}" opacity="${night ? 0.55 : 0.85}"/>`;
      }
    }

    const landmark = {
      garten: () => landmarkGarten(se, g), wiese: () => landmarkWiese(se, g), teich: () => landmarkTeich(se, night),
      malhaus: () => landmarkMalhaus(se), buch: () => landmarkBuch(night), haus: () => landmarkHaus(se, night),
      musik: () => landmarkMusik(se, night), puzzle: () => landmarkPuzzle(se, night), memory: () => landmarkMemory(se, night),
      abc: () => landmarkAbc(se, g, night), zahlen: () => landmarkZahlen(se, night),
    };

    const places = visible.map(k => ({ k, p: P(k) })).sort((a, b) => a.p[1] - b.p[1]).map(({ k, p }) =>
      `<g transform="translate(${p[0]} ${p[1]}) scale(${p[2]})">
        <ellipse class="glow-${k}" cx="0" cy="-130" rx="210" ry="180" fill="url(#g-glow)" opacity="0"/>
        <g class="place" data-tap="place" data-place="${k}">
          <rect x="-180" y="-330" width="360" height="350" fill="transparent"/>
          ${landmark[k]()}
        </g>
      </g>`).join('');

    // Dekor je Landschaft (hinter den Orten)
    const deco = [];
    const T = (x, y, s, kind, seed) => deco.push([y, `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway" style="animation-delay:${-seed % 5}s">${tree(se, g, { kind, seed })}</g></g>`]);
    T(45, 600, 0.55, 'round', 3); T(459, 600, 0.5, 'pine', 4); T(717, 620, 0.6, 'round', 7); T(1120, 610, 0.5, 'pine', 9);
    T(1490, 600, 0.42, 'round', 12); T(1971, 610, 0.45, 'pine', 14); T(2274, 620, 0.5, 'round', 15);
    T(2867, 610, 0.42, 'pine', 17); T(3382, 620, 0.5, 'round', 19); T(3808, 640, 0.55, 'pine', 21);
    deco.push([700, `<g transform="translate(78 905) scale(.75)">${bush(g, se, 3, 160)}</g>`]);
    deco.push([880, `<g transform="translate(1187 905) scale(.7)">${signpost(['#9CC5A1', '#EE7B6A'])}</g>`]);
    deco.push([880, `<g transform="translate(2318 905) scale(.7)">${signpost(['#EE7B6A', '#8EC5E8'])}</g>`]);
    [1400, 1930, 2240].forEach((x, i) => deco.push([650, `<g transform="translate(${x} ${640 + i * 6}) scale(.62)">${lampPost(night)}</g>`]));
    deco.push([640, `<g transform="translate(2565 420)">${bunting(330)}</g>`]);
    if (!night) {
      deco.push([200, `<g transform="translate(2968 260)"><g class="sway" style="animation-duration:5s">${kite()}</g></g>`]);
      deco.push([200, `<g transform="translate(3730 330) scale(.7)"><g class="sway" style="animation-duration:6s;animation-delay:-2s">${kite('#8EC5E8', '#FFF6E6')}</g></g>`]);
    }
    if (se === 'winter') deco.push([900, `<g transform="translate(1680 940) scale(.55)"><g data-tap="schneemann" class="snowman">${snowman()}</g></g>`]);
    else {
      deco.push([900, `<g transform="translate(1658 945) scale(.55)">${flowers(se, 200, 3)}</g>`]);
      deco.push([900, `<g transform="translate(2979 950) scale(.5)">${flowers(se, 200, 6)}</g>`]);
      deco.push([900, `<g transform="translate(739 960) scale(.5)">${flowers(se, 200, 8)}</g>`]);
    }

    const main = `
      <path d="${hillPath(WW, H, H * 0.6, H * 0.1, 12, Math.ceil(WW / 280))}" fill="${g.mid}"/>
      ${deco.filter(d => d[0] < 700).map(d => d[1]).join('')}
      <path d="${hillPath(WW, H, H * 0.74, H * 0.08, 18, Math.ceil(WW / 260))}" fill="${g.near}"/>
      <path d="${hillPath(WW, H, H * 0.74, H * 0.08, 18, Math.ceil(WW / 260))}" fill="url(#p-dots)"/>
      <g class="path-dots">${dots}</g>
      ${deco.filter(d => d[0] >= 700).map(d => d[1]).join('')}
      ${places}
      <g transform="translate(${TUPF[0]} ${TUPF[1]}) scale(${TUPF[2]})"><g data-tap="tupf"><rect x="-80" y="-200" width="160" height="210" fill="transparent"/><g class="tupf-anim">${tupf({ scarf: se === 'winter' })}</g></g></g>
      ${grassTufts(WW, H + 6, g.front, 3, 70)}`;
    const mainSvg = layer(WW, main, 'l-main');

    // Pfeile
    const arrow = dir => {
      const b = document.createElement('button');
      b.className = `pano-arrow ${dir}`;
      b.setAttribute('aria-label', dir === 'left' ? 'Nach links' : 'Nach rechts');
      b.innerHTML = `<svg viewBox="-50 -50 100 100"><path d="${dir === 'left' ? 'M12 -26L-16 0L12 26' : 'M-12 -26L16 0L-12 26'}" stroke="#EE7B6A" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;
      pano.appendChild(b);
      return b;
    };
    const left = arrow('left'), right = arrow('right');

    /* -------------------------------------------------------------- Wischen */

    const MAXP = WW - W;
    let pan = lastPan != null ? Math.min(lastPan, MAXP) : Math.max(0, Math.min(MAXP, TUPF[0] - W * 0.5));
    let vel = 0, raf = 0, tween = null;

    const render = () => {
      const p = pan;
      const k = MAXP > 0 ? p / MAXP : 0;
      mainSvg.style.transform = `translate3d(${(-p * px).toFixed(1)}px,0,0)`;
      farSvg.style.transform = `translate3d(${(-(FW - W) * k * px).toFixed(1)}px,0,0)`;
      cloudSvg.style.transform = `translate3d(${(-(CW - W) * k * px).toFixed(1)}px,0,0)`;
      left.classList.toggle('off', p < 8);
      right.classList.toggle('off', p > MAXP - 8);
    };
    render();

    const clampSoft = p => (p < 0 ? p * 0.35 : p > MAXP ? MAXP + (p - MAXP) * 0.35 : p);
    const loop = () => {
      raf = 0;
      if (tween) {
        const t = Math.min(1, (performance.now() - tween.t0) / tween.d);
        const e = 1 - Math.pow(1 - t, 3);
        pan = tween.from + (tween.to - tween.from) * e;
        if (t >= 1) tween = null;
      } else if (Math.abs(vel) > 0.02 || pan < 0 || pan > MAXP) {
        pan += vel * 16;
        vel *= 0.94;
        if (pan < 0) { vel *= 0.6; pan += (0 - pan) * 0.18; }
        if (pan > MAXP) { vel *= 0.6; pan += (MAXP - pan) * 0.18; }
        if (Math.abs(vel) <= 0.02 && pan > -0.5 && pan < MAXP + 0.5) { pan = Math.max(0, Math.min(MAXP, pan)); vel = 0; }
      } else { render(); return; }
      render();
      raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const glide = to => { tween = { from: pan, to: Math.max(0, Math.min(MAXP, to)), t0: performance.now(), d: 700 }; vel = 0; kick(); };

    // Berührungen
    const handlers = new Map();
    let drag = null;
    const onDown = e => {
      if (drag || e.button > 0) return;
      if (e.target.closest('.pano-arrow')) return;
      const tapEl = e.target.closest('[data-tap]');
      drag = { id: e.pointerId, x0: e.clientX, p0: pan, moved: false, t: performance.now(), tapEl, hist: [[performance.now(), e.clientX]] };
      tween = null; vel = 0;
      if (tapEl && tapEl.dataset.tap === 'place') press(tapEl, true);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    };
    const onMove = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0;
      if (!drag.moved && Math.abs(dx) > 12) {
        drag.moved = true;
        if (drag.tapEl?.dataset.tap === 'place') press(drag.tapEl, false);
      }
      if (drag.moved) {
        pan = clampSoft(drag.p0 - dx / px);
        drag.hist.push([performance.now(), e.clientX]);
        if (drag.hist.length > 6) drag.hist.shift();
        render();
      }
    };
    const onUp = e => {
      if (!drag || e.pointerId !== drag.id) return;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      const d = drag;
      drag = null;
      if (d.moved) {
        const h = d.hist, a = h[0], b = h[h.length - 1];
        const dt = Math.max(16, b[0] - a[0]);
        vel = b[0] - a[0] > 0 && performance.now() - b[0] < 80 ? -((b[1] - a[1]) / dt) / px : 0;
        vel = Math.max(-4, Math.min(4, vel));
        kick();
      } else if (d.tapEl && e.type === 'pointerup') {
        if (d.tapEl.dataset.tap === 'place') press(d.tapEl, false);
        const fn = handlers.get(d.tapEl.dataset.tap);
        if (fn) fn(d.tapEl, e.clientX, e.clientY);
      } else kick();
    };
    pano.addEventListener('pointerdown', onDown);

    const press = (el, on) => {
      el.style.transition = 'transform .12s';
      el.style.transformBox = 'fill-box';
      el.style.transformOrigin = '50% 100%';
      el.style.transform = on ? 'scale(.95)' : '';
    };

    const arrowTap = dir => e => {
      e.stopPropagation();
      sfx('whoosh', { wet: 0.2 });
      glide(pan + dir * W * 0.72);
    };
    left.addEventListener('pointerdown', arrowTap(-1));
    right.addEventListener('pointerdown', arrowTap(1));

    /* ------------------------------------------------------------ Orte & Co. */

    let leaving = false;
    handlers.set('place', async (el, x, y) => {
      if (leaving) return;
      leaving = true;
      const k = el.dataset.place;
      squash(el, 0.6);
      sfx('sparkle', { pan: panFor(x / innerWidth) });
      burst(x, y, { kind: 'dots', n: 16 });
      lastPan = pan;
      const spoken = api.say(PLACES.find(p => p.id === k).voice);
      await Promise.race([spoken, wait(2400)]);
      api.go(k, { x, y });
    });

    const tupfEl = mainSvg.querySelector('.tupf-anim');
    origin(tupfEl, '50%', '100%');
    let tickles = 0;
    handlers.set('tupf', (el, x, y) => {
      tickles++;
      squash(tupfEl, 1);
      sfx('boing');
      burst(x, y - 40, { n: 10 });
      api.say(tickles === 1 ? 'tupf_hallo' : 'tupf_kichern');
    });

    const body = skySvg.querySelector('.sky-body');
    if (body) {
      body.dataset.tap = 'sky';
      const inner = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      while (body.firstChild) inner.appendChild(body.firstChild);
      body.appendChild(inner);
      origin(inner, '50%', '50%');
      let lastSky = 0;
      handlers.set('sky', (el, x, y) => {
        if (performance.now() - lastSky < 900) return;
        lastSky = performance.now();
        pop(inner, 1.15);
        sfx('chime');
        burst(x, y, { n: 18, spread: 1.3 });
        api.say(night ? 'mond' : 'sonne');
      });
    }

    let rainedOnce = false;
    handlers.set('wolke', el => {
      const inner = el.firstElementChild;
      wiggle(inner, 3);
      const r = inner.getBoundingClientRect();
      rain(r.left + r.width / 2, r.bottom - r.height * 0.2, r.width * 0.7, 18, night ? 'rgba(200,210,255,.9)' : undefined);
      PENTA.slice(0, 6).forEach((n, i) => setTimeout(() => note(pick(PENTA), { inst: 'glock', v: 0.22, pan: (Math.random() - 0.5) * 0.8, wet: 0.45 }), 120 + i * 140));
      if (!rainedOnce) { rainedOnce = true; api.say('wolke'); }
    });

    const sm = mainSvg.querySelector('.snowman');
    if (sm) {
      origin(sm, '50%', '100%');
      handlers.set('schneemann', (el, x, y) => { wiggle(sm, 5); sfx('sparkle'); burst(x, y, { colors: ['#fff', '#E4F3F8'], n: 16 }); api.say('schneemann'); });
    }

    // Heißluftballon schwebt ab und zu über den (feststehenden) Himmel
    const lane = skySvg.querySelector('.balloon-lane');
    let balloonTimer = 0;
    handlers.set('ballon', (el, x, y) => { sfx('pop', { f: 700 }); burst(x, y, { kind: 'dots', n: 12 }); api.say('ballon'); });
    const launchBalloon = () => {
      if (settings().calm) return;
      const y = H * (0.18 + Math.random() * 0.1);
      const dir = Math.random() < 0.5 ? 1 : -1;
      const g1 = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g1.innerHTML = `<g class="bal" data-tap="ballon"><g transform="scale(.55)">${balloon(pick(['#EE7B6A', '#B9A6D9', '#8EC5E8']), pick(['#F7D774', '#FFF6E6']))}</g></g>`;
      lane.appendChild(g1);
      const balEl = g1.firstElementChild;
      const from = dir > 0 ? -150 : W + 150, to = dir > 0 ? W + 150 : -150;
      const a = balEl.animate([{ transform: `translate(${from}px, ${y}px)` }, { transform: `translate(${(from + to) / 2}px, ${y - 40}px)` }, { transform: `translate(${to}px, ${y}px)` }], { duration: 38000, easing: 'linear' });
      a.onfinish = () => g1.remove();
    };
    const scheduleBalloon = () => { balloonTimer = setTimeout(() => { launchBalloon(); scheduleBalloon(); }, 25000 + Math.random() * 35000); };
    balloonTimer = setTimeout(() => { launchBalloon(); scheduleBalloon(); }, 6000);

    // Leerlauf: ein sichtbarer Ort leuchtet sanft – oder ein Pfeil lädt zum Weiterwischen ein
    const stopIdle = api.idle(() => {
      const inView = visible.filter(k => P(k)[0] > pan + 60 && P(k)[0] < pan + W - 60);
      if (inView.length && Math.random() < 0.75) {
        const glow = mainSvg.querySelector(`.glow-${pick(inView)}`);
        glow?.animate([{ opacity: 0 }, { opacity: 0.9 }, { opacity: 0 }, { opacity: 0.9 }, { opacity: 0 }], { duration: 3200, easing: 'ease-in-out' });
      } else {
        const a = !right.classList.contains('off') ? right : left;
        anim(a, [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 1600, easing: 'ease-in-out' });
      }
      squash(tupfEl, 0.5);
      sfx('pop', { f: 440, wet: 0.3 });
    }, 10000);

    return {
      unmount() {
        lastPan = pan;
        cancelAnimationFrame(raf);
        pano.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        stopIdle();
        clearTimeout(balloonTimer);
      },
      // Für Tests: Kartenposition setzen
      panTo(x) { pan = Math.max(0, Math.min(MAXP, x)); render(); },
      get pan() { return pan; },
    };
  },
};
