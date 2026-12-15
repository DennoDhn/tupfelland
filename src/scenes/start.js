// Startbildschirm: Tupf schläft auf einer Wolke. Ein Tipp weckt ihn – und startet
// gleichzeitig die Audio-Engine (iPadOS erlaubt Klang erst nach einer Berührung).
import { makeStage, onTap, squash, wait, pick } from '../core/scene.js';
import { sky, hills, cloud, grassTufts } from '../art/scenery.js';
import { tupf } from '../art/characters.js';
import { groundColors } from '../core/world.js';
import { burst } from '../core/fx.js';
import { sfx } from '../core/audio.js';

export default {
  theme: () => null,
  amb: null,
  preload: ['hallo_1', 'hallo_2', 'hallo_3', 'abend_hallo'],
  mount(root, api) {
    const g = groundColors(api.season, api.phase);
    const { svg, W, H } = makeStage(root, (W, H) => {
      const cx = W / 2, cy = H * 0.62;
      return `
        ${sky(W, H, api.phase, { sunX: 0.84, sunY: 0.17 })}
        <g transform="translate(${W * 0.18} ${H * 0.2})"><g class="float">${cloud(0.9)}</g></g>
        <g transform="translate(${W * 0.62} ${H * 0.12})"><g class="float" style="animation-delay:-2s">${cloud(0.6, '#fff', 0.8)}</g></g>
        ${hills(W, H, g, api.season, { far: 0.66, mid: 0.76, near: 0.88, seed: 11 })}
        ${grassTufts(W, H * 0.97, g.front, 8)}
        <g transform="translate(${cx} ${cy + 120})">
          <ellipse class="halo pulse" cx="0" cy="-110" rx="230" ry="230" fill="url(#g-glow)"/>
          <g class="bob"><g transform="translate(0 30)">${cloud(1.5, '#FFFFFF', 1)}</g></g>
          <g class="tupf-wrap" transform="translate(0 6) scale(1.55)"><g class="tupf-anim breathe">${tupf({ mood: 'sleep' })}</g></g>
          <g class="zzz" font-family="ui-rounded, system-ui" font-weight="800" fill="#FFFFFF" opacity=".95">
            <text class="float" x="90" y="-250" font-size="46">z</text>
            <text class="float" style="animation-delay:-1.4s" x="130" y="-300" font-size="34">z</text>
            <text class="float" style="animation-delay:-2.6s" x="160" y="-340" font-size="24">z</text>
          </g>
        </g>`;
    });

    // Elternhinweis, falls noch nicht als App installiert
    let hint = null;
    const standalone = window.navigator.standalone || matchMedia('(display-mode: standalone)').matches;
    if (!standalone) {
      hint = document.createElement('div');
      hint.className = 'install-hint';
      hint.textContent = 'Für Eltern: In Safari „Teilen“ → „Zum Home-Bildschirm“ – dann läuft Tupfelland als App im Vollbild und offline.';
      document.body.appendChild(hint);
    }

    let woke = false;
    let alive = true;
    const off = onTap(svg, async (e, x, y) => {
      if (woke) return;
      woke = true;
      hint?.remove();
      const wrap = svg.querySelector('.tupf-anim');
      wrap.classList.remove('breathe');
      wrap.innerHTML = tupf({ mood: 'wow' });
      svg.querySelector('.zzz').remove();
      sfx('chime');
      const r = wrap.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height * 0.4, { n: 22 });
      await wait(250);
      wrap.innerHTML = tupf({ mood: 'happy' });
      squash(wrap, 1.2);
      const line = api.night ? 'abend_hallo' : pick(['hallo_1', 'hallo_2', 'hallo_3']);
      const spoken = api.say(line);
      await Promise.race([spoken, wait(3200)]);
      await wait(250);
      if (!alive) return;
      api.go('map', { x: r.left + r.width / 2, y: r.top + r.height / 2 });
    }, 800);

    return { unmount() { alive = false; off(); hint?.remove(); } };
  },
};
