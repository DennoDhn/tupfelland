// Tupfs Häuschen – ein ruhiger Ort.
// Sterne im Fenster zählen (1–5), Lampe an und aus, und das Gute-Nacht-Ritual:
// Tupf gähnt, kuschelt sich ins Bett, das Licht wird warm und gedämpft, ein Wiegenlied läuft.
// Ist die Spielzeit (Elternbereich) abgelaufen, startet das Ritual von selbst –
// ein sanftes Ende statt eines harten Sperrbildschirms.
import { makeStage, onTap, squash, wiggle, wait, origin, anim, pop } from '../core/scene.js';
import { tupf } from '../art/characters.js';
import { INK, darken, groundShadow, shine, blob } from '../art/kit.js';
import { sky } from '../art/scenery.js';
import { burst } from '../core/fx.js';
import { sfx, note } from '../core/audio.js';
import { playTheme } from '../core/music.js';

const COUNT = ['z_1', 'z_2', 'z_3', 'z_4', 'z_5'];
const STAR_NOTES = ['C5', 'D5', 'E5', 'G5', 'A5'];

function bedBack() {
  return `${groundShadow(0, 4, 250, 0.14)}
    <path d="M-230 -40V-250Q-230 -300 -180 -300H-120Q-90 -300 -90 -270V-150H-230Z" fill="#C98E60"/>
    <circle cx="-160" cy="-250" r="22" fill="#F7D774"/>
    <rect x="-240" y="-150" width="480" height="110" rx="30" fill="#FFF6E6"/>
    <ellipse cx="-150" cy="-150" rx="74" ry="34" fill="#FFFFFF"/>
    <ellipse cx="-150" cy="-152" rx="74" ry="34" fill="url(#p-dots-dark)"/>
    <rect x="-240" y="-40" width="24" height="44" rx="8" fill="#B07A52"/><rect x="216" y="-40" width="24" height="44" rx="8" fill="#B07A52"/>`;
}
function bedFront() {
  return `<path d="M-120 -128C-40 -150 140 -150 236 -124L236 -48Q236 -26 214 -26H-100Q-128 -26 -124 -54Z" fill="#9CC5A1"/>
    <path d="M-120 -128C-40 -150 140 -150 236 -124L236 -108C140 -132 -40 -132 -122 -110Z" fill="#B8D8B5"/>
    <circle cx="-40" cy="-90" r="10" fill="#FFF6E6" opacity=".8"/><circle cx="40" cy="-70" r="13" fill="#FFF6E6" opacity=".8"/>
    <circle cx="120" cy="-96" r="9" fill="#FFF6E6" opacity=".8"/><circle cx="180" cy="-60" r="12" fill="#FFF6E6" opacity=".8"/>
    <circle cx="80" cy="-110" r="6" fill="#FFF6E6" opacity=".8"/><circle cx="-80" cy="-56" r="7" fill="#FFF6E6" opacity=".8"/>`;
}
function lamp() {
  return `${groundShadow(0, 2, 70, 0.14)}
    <circle class="lamp-glow" cx="0" cy="-200" r="200" fill="url(#g-glow)" opacity=".9"/>
    <rect x="-46" y="-90" width="92" height="90" rx="14" fill="#B07A52"/>
    <rect x="-6" y="-170" width="12" height="90" fill="#8A5A44"/>
    <path d="M-60 -150L-38 -240H38L60 -150Z" fill="#F7D774"/>
    <path d="M-60 -150L-38 -240H38L60 -150Z" fill="url(#p-dots)"/>`;
}

export default {
  theme: () => 'night',
  amb: 'night',
  indoor: true,
  preload: ['nacht_1', 'nacht_2', 'nacht_3', 'nacht_4', 'sterne_intro', ...COUNT, 'tupf_kichern'],
  mount(root, api) {
    const bedtime = !!api.data.bedtime;
    let L;
    const { svg, W, H } = makeStage(root, (W, H) => {
      const portrait = W < H;
      L = portrait
        ? { win: [W * 0.5, H * 0.27, 0.9], bed: [W * 0.55, H * 0.9, 0.95], lamp: [W * 0.12, H * 0.82, 0.8], tupf: [W * 0.3, H * 0.92, 0.95], frame: [W * 0.84, H * 0.5] }
        : { win: [W * 0.3, H * 0.33, 1], bed: [W * 0.64, H * 0.9, 1.05], lamp: [W * 0.9, H * 0.82, 0.95], tupf: [W * 0.3, H * 0.92, 1.05], frame: [W * 0.66, H * 0.3] };
      const [wx, wy, ws] = L.win;
      // Fenster mit Nachthimmel und fünf Sternen
      const starPos = [[-90, -60], [-20, -110], [70, -70], [100, 20], [-60, 50]];
      const stars = starPos.map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="wstar" data-i="${i}">
          <circle r="44" fill="transparent"/><circle class="wglow" r="44" fill="url(#g-glow)" opacity="0"/>
          <path d="M0 -22l6 13 15 2 -11 10 3 15 -13 -7 -13 7 3 -15 -11 -10 15 -2z" fill="#FFF3C2" stroke="#FFF3C2" stroke-width="5" stroke-linejoin="round"/></g></g>`).join('');
      return `
        <rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="#F4D7BC"/>
        <rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="url(#p-dots)"/>
        <rect x="-50" y="${H * 0.78}" width="${W + 100}" height="${H}" fill="#D9A97E"/>
        <path d="M-50 ${H * 0.78}H${W + 50}" stroke="#C98E60" stroke-width="12"/>
        <ellipse cx="${W * 0.45}" cy="${H * 0.93}" rx="${W * 0.28}" ry="${H * 0.06}" fill="#EE9B8A" opacity=".55"/>
        <ellipse cx="${W * 0.45}" cy="${H * 0.93}" rx="${W * 0.22}" ry="${H * 0.042}" fill="none" stroke="#FFF6E6" stroke-width="6" stroke-dasharray="4 18" stroke-linecap="round" opacity=".8"/>
        <g transform="translate(${wx} ${wy}) scale(${ws})">
          <circle r="200" fill="#C98E60"/>
          <clipPath id="win-clip"><circle r="178"/></clipPath>
          <g clip-path="url(#win-clip)">
            <svg x="-180" y="-180" width="360" height="360" viewBox="0 0 360 360" preserveAspectRatio="xMidYMid slice">${sky(360, 360, 'night', { sunX: 0.78, sunY: 0.24 })}</svg>
            <g>${stars}</g>
          </g>
          <path d="M0 -178V178M-178 0H178" stroke="#C98E60" stroke-width="12"/>
          <path d="M-210 -10Q-200 -230 0 -232Q200 -230 210 -10L190 -20Q170 -200 0 -206Q-170 -200 -190 -20Z" fill="#EE7B6A"/>
        </g>
        <g transform="translate(${L.frame[0]} ${L.frame[1]})">
          <rect x="-70" y="-56" width="140" height="112" rx="14" fill="#B07A52"/><rect x="-58" y="-44" width="116" height="88" rx="8" fill="#FFF6E6"/>
          <g transform="translate(0 36) scale(.5)">${tupf({ mood: 'happy' })}</g>
        </g>
        <g transform="translate(${L.lamp[0]} ${L.lamp[1]}) scale(${L.lamp[2]})"><g class="lamp" data-hit="lamp">${lamp()}</g></g>
        <g transform="translate(${L.bed[0]} ${L.bed[1]}) scale(${L.bed[2]})">
          ${bedBack()}
          <g class="sleeper" transform="translate(-150 -112) scale(.95)" opacity="0"><g class="breathe">${tupf({ mood: 'sleep' })}</g></g>
          <g class="bed-front">${bedFront()}</g>
          <g class="zzz" opacity="0" font-family="ui-rounded, system-ui" font-weight="800" fill="#FFFFFF">
            <text class="float" x="-110" y="-290" font-size="44">z</text><text class="float" style="animation-delay:-1.3s" x="-74" y="-340" font-size="32">z</text>
          </g>
        </g>
        <g class="tupf-wrap" transform="translate(${L.tupf[0]} ${L.tupf[1]}) scale(${L.tupf[2]})"><g class="tupf-hit"><g class="tupf-anim">${tupf({ mood: 'happy' })}</g></g></g>
        <rect class="dim" x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="#1E1A3A" opacity="0" pointer-events="none"/>`;
    });

    const dim = svg.querySelector('.dim');
    const lampEl = svg.querySelector('.lamp');
    const glow = svg.querySelector('.lamp-glow');
    const tupfWrap = svg.querySelector('.tupf-wrap');
    const tupfEl = svg.querySelector('.tupf-anim');
    const sleeper = svg.querySelector('.sleeper');
    const zzz = svg.querySelector('.zzz');
    origin(tupfEl, '50%', '100%');
    origin(lampEl, '50%', '100%');
    let lightOn = true;
    let asleep = false;
    let lit = 0;

    const setDim = (v, dur = 1200) => {
      const from = +dim.getAttribute('opacity');
      anim(dim, [{ opacity: from }, { opacity: v }], { duration: dur, easing: 'ease-in-out', fill: 'forwards' });
      dim.setAttribute('opacity', v);
    };

    function toggleLamp() {
      lightOn = !lightOn;
      sfx('pop', { f: lightOn ? 700 : 400 });
      glow.setAttribute('opacity', lightOn ? '.9' : '0');
      setDim(asleep ? (lightOn ? 0.35 : 0.55) : (lightOn ? 0 : 0.42), 400);
      squash(lampEl, 0.3);
    }

    // Sterne zählen: jeder Stern leuchtet auf, Tupf zählt mit
    const stars = [...svg.querySelectorAll('.wstar')];
    stars.forEach(s => origin(s, '50%', '50%'));
    function lightStar(s, x, y) {
      if (s.dataset.on) { pop(s, 1.3); note(STAR_NOTES[+s.dataset.i], { inst: 'glock', v: 0.35 }); return; }
      s.dataset.on = '1';
      lit++;
      s.querySelector('.wglow').setAttribute('opacity', '1');
      s.querySelector('path').setAttribute('fill', '#FFE07A');
      pop(s, 1.4);
      note(STAR_NOTES[Math.min(lit - 1, 4)], { inst: 'glock', v: 0.4 });
      burst(x, y, { n: 10 });
      api.say(COUNT[Math.min(lit - 1, 4)]);
      if (lit === stars.length) {
        setTimeout(() => { sfx('chime'); }, 900);
        // nach einer Weile erlöschen sie wieder – man kann neu zählen
        setTimeout(() => { stars.forEach(t => { delete t.dataset.on; t.querySelector('.wglow').setAttribute('opacity', '0'); t.querySelector('path').setAttribute('fill', '#FFF3C2'); }); lit = 0; }, 9000);
      }
    }

    async function goodNight() {
      if (asleep) return;
      asleep = true;
      playTheme('night');
      await api.say('nacht_1');
      setDim(0.2, 2500);
      squash(tupfEl, 0.4);
      await wait(300);
      await api.say('nacht_2');
      // Tupf gähnt und geht ins Bett
      tupfEl.innerHTML = tupf({ mood: 'wow' });
      await wait(700);
      tupfEl.innerHTML = tupf({ mood: 'sleep' });
      anim(tupfWrap.firstElementChild, [{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' });
      await wait(700);
      anim(sleeper, [{ opacity: 0 }, { opacity: 1 }], { duration: 900, fill: 'forwards' });
      sleeper.setAttribute('opacity', '1');
      await api.say('nacht_3');
      setDim(0.38, 3000);
      anim(zzz, [{ opacity: 0 }, { opacity: 0.9 }], { duration: 1200, fill: 'forwards' });
      await wait(500);
      await api.say('nacht_4');
    }

    const offs = [];
    offs.push(onTap(lampEl, toggleLamp, 500));
    stars.forEach(s => offs.push(onTap(s, (e, x, y) => lightStar(s, x, y), 300)));
    offs.push(onTap(svg.querySelector('.tupf-hit'), () => goodNight(), 1000));
    offs.push(onTap(svg.querySelector('.bed-front'), (e, x, y) => {
      if (asleep) { wiggle(sleeper.firstElementChild, 2, 800); note('F4', { inst: 'pad', v: 0.6, dur: 1.2 }); }
      else goodNight();
    }, 1200));

    let t0;
    if (bedtime) t0 = setTimeout(goodNight, 900);
    else t0 = setTimeout(() => api.say('sterne_intro'), 800);

    const stopIdle = api.idle(() => {
      if (asleep) return;
      const off = stars.filter(s => !s.dataset.on);
      if (off.length) { const s = off[0]; pop(s, 1.3); note('G5', { inst: 'glock', v: 0.18 }); }
    }, 9000);

    return { unmount() { offs.forEach(f => f()); stopIdle(); clearTimeout(t0); } };
  },
};
