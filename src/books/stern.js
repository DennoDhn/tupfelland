// Bilderbuch 1 – „Tupf und der kleine Stern“ (seit Version 1).
// Acht ruhige Seiten. Themen: Gefühle benennen („traurig“), gemeinsam helfen, ein guter Abschluss am Abend.
// Inhalt, Bilder und Sprachaufnahmen sind unverändert; nur das Seitenformat ist das neue, gemeinsame.
import { squash, wiggle, pop, anim } from '../core/scene.js';
import { sky, tree, cloud, balloon, grassTufts, flowers } from '../art/scenery.js';
import { tupf, ANIMALS } from '../art/characters.js';
import { INK } from '../art/kit.js';
import { landmarkHaus } from '../art/places.js';
import { T, at } from './kit.js';

function star(mood = 'happy', s = 1) {
  const face = mood === 'sad'
    ? `<path d="M-14 -4q4 -5 8 0M6 -4q4 -5 8 0" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M-7 14q7 -6 14 0" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M-16 4q-3 8 0 10q3 -2 0 -10Z" fill="#8EC5E8"/>`
    : `<ellipse cx="-9" cy="-3" rx="4" ry="5" fill="${INK}"/><ellipse cx="9" cy="-3" rx="4" ry="5" fill="${INK}"/><path d="M-7 8q7 7 14 0" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="-17" cy="6" rx="5" ry="3" fill="#F28C8C" opacity=".6"/><ellipse cx="17" cy="6" rx="5" ry="3" fill="#F28C8C" opacity=".6"/>`;
  return `<g transform="scale(${s})"><circle r="90" fill="url(#g-glow)"/><path d="M0 -50l14 30 33 4 -24 22 7 33 -30 -17 -30 17 7 -33 -24 -22 33 -4z" fill="#F7D774" stroke="#F7D774" stroke-width="12" stroke-linejoin="round"/>${face}</g>`;
}
export { star as littleStar };

function hillsLite(W, H, gg) {
  return `<path d="M-100 ${H * 0.62}Q${W * 0.3} ${H * 0.52} ${W * 0.6} ${H * 0.62}T${W + 100} ${H * 0.6}V${H + 50}H-100Z" fill="${gg.far}"/>
    <path d="M-100 ${H * 0.74}Q${W * 0.4} ${H * 0.66} ${W * 0.7} ${H * 0.74}T${W + 100} ${H * 0.72}V${H + 50}H-100Z" fill="${gg.near}"/>
    <path d="M-100 ${H * 0.74}Q${W * 0.4} ${H * 0.66} ${W * 0.7} ${H * 0.74}T${W + 100} ${H * 0.72}V${H + 50}H-100Z" fill="url(#p-dots)"/>
    ${grassTufts(W, H + 4, gg.front, 3, 80)}`;
}
const dayBg = c => sky(c.W, c.H, 'day', { sunX: 0.86, sunY: 0.14 }) + at(c.W * 0.3, c.H * 0.14, 0.7, cloud(1)) + hillsLite(c.W, c.H, c.g) + at(c.W * 0.12, c.H * 0.86, 0.6, flowers(c.se, 200, 3));
const eveBg = c => sky(c.W, c.H, 'evening', { body: false }) + hillsLite(c.W, c.H, c.ge);
const nightBg = c => sky(c.W, c.H, 'night', { sunX: 0.2, sunY: 0.16 }) + hillsLite(c.W, c.H, c.gn);
const scarf = c => c.se === 'winter';

const DAY = { theme: 'book', amb: 'book' };
const EVE = { theme: 'book', amb: 'book', fx: ['fireflies'] };

export default {
  id: 'stern',
  title: 'Tupf und der kleine Stern',
  titleVoice: 'titel_stern',
  outro: 'buch_ende', // „Ende“ nach der letzten Seite
  seasonal: true, // die Bilder folgen der echten Jahreszeit
  cover(w, h) {
    return `<rect width="${w}" height="${h}" fill="#3E4A86"/>
      <rect width="${w}" height="${h}" fill="url(#p-dots)" opacity=".8"/>
      <g transform="translate(${w * 0.62} ${h * 0.34})">${star('happy', 0.95)}</g>
      <g transform="translate(${w * 0.3} ${h * 0.5}) scale(.5)">${balloon('#EE7B6A', '#F7D774')}</g>
      <path d="M0 ${h * 0.8}Q${w * 0.5} ${h * 0.7} ${w} ${h * 0.8}V${h}H0Z" fill="#5E7FA8"/>
      <g transform="translate(${w * 0.5} ${h * 0.86}) scale(.62)">${tupf({ mood: 'wow' })}</g>`;
  },
  pages: [
    {
      voice: 'buch_1', text: 'Das ist Tupf. Tupf wohnt in Tupfelland.', mood: DAY,
      draw: c => ({
        bg: dayBg(c),
        art: at(c.W * 0.68, c.H * 0.78, 1.1, landmarkHaus(c.se, false)) + T('main', tupf({ scarf: scarf(c) }), c.W * 0.34, c.H * 0.86, 1.6),
      }),
      taps: { main: (el, c) => { squash(el, 1); c.sfx('boing'); c.say('tupf_kichern'); } },
    },
    {
      voice: 'buch_2', text: 'Eines Abends fällt ein kleiner Stern vom Himmel. Plumps!', mood: EVE,
      draw: c => ({
        bg: eveBg(c),
        art: `<path d="M${c.W * 0.2} ${c.H * 0.12}Q${c.W * 0.45} ${c.H * 0.2} ${c.W * 0.6} ${c.H * 0.62}" stroke="#FFF3B0" stroke-width="10" stroke-dasharray="2 26" stroke-linecap="round" fill="none" opacity=".8"/>`
          + T('main', star('happy', 1.3), c.W * 0.62, c.H * 0.68) + at(c.W * 0.28, c.H * 0.88, 1.3, tupf({ mood: 'wow', scarf: scarf(c) })),
      }),
      enter: c => anim(c.el('main'), [{ transform: 'translate(-500px,-600px) scale(.5)' }, { transform: 'translate(0,0) scale(1)' }], { duration: 1400, easing: 'cubic-bezier(.5,0,.6,1.3)' }),
      taps: { main: (el, c) => { pop(el, 1.2); c.sfx('sparkle'); } },
    },
    {
      voice: 'buch_3', text: 'Oh. Der kleine Stern ist traurig. Er möchte wieder nach Hause, hoch in den Himmel.', mood: EVE,
      draw: c => ({
        bg: eveBg(c),
        art: T('main', star('sad', 1.35), c.W * 0.58, c.H * 0.8) + at(c.W * 0.32, c.H * 0.88, 1.3, tupf({ scarf: scarf(c) })),
      }),
      taps: { main: (el, c) => { wiggle(el, 4); c.note('A4', { inst: 'glock', v: 0.3 }); c.note('F4', { inst: 'glock', v: 0.25 }); } },
    },
    {
      voice: 'buch_4', text: 'Tupf fragt den Hasen. Der Hase springt ganz hoch. Hopp! Aber nicht hoch genug.', mood: DAY,
      draw: c => ({
        bg: dayBg(c),
        art: at(c.W * 0.82, c.H * 0.66, 1, star('sad', 0.9)) + T('main', ANIMALS.hase.draw(), c.W * 0.5, c.H * 0.9, 1.5) + at(c.W * 0.2, c.H * 0.9, 1.1, tupf({ scarf: scarf(c) })),
      }),
      taps: { main: (el, c) => { anim(el, [{ transform: 'translateY(0)' }, { transform: 'translateY(-260px)' }, { transform: 'translateY(0)' }], { duration: 900, easing: 'cubic-bezier(.3,.8,.5,1)' }); c.sfx('boing'); } },
    },
    {
      voice: 'buch_5', text: 'Da hat die Eule eine Idee. Ein Ballon!', mood: EVE,
      draw: c => ({
        bg: eveBg(c),
        art: at(c.W * 0.6, c.H * 1.02, 1.9, tree(c.se, c.g, { kind: 'round', seed: 44 })) + T('main', ANIMALS.eule.draw(), c.W * 0.62, c.H * 0.56, 1.3)
          + `<g transform="translate(${c.W * 0.64} ${c.H * 0.18})"><g class="idea" opacity="0"><g transform="scale(.5)">${balloon('#EE7B6A', '#F7D774')}</g></g></g>`
          + at(c.W * 0.24, c.H * 0.9, 1.2, tupf({ mood: 'wow', scarf: scarf(c) })),
      }),
      taps: { main: (el, c) => { squash(el, 0.6); c.sfx('chime'); anim(c.q('.idea'), [{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'forwards' }); } },
    },
    {
      voice: 'buch_6', text: 'Alle pusten zusammen. Der Ballon wird groß und rund.', mood: DAY,
      draw: c => ({
        bg: dayBg(c),
        art: `<g transform="translate(${c.W * 0.5} ${c.H * 0.86})"><g class="tap" data-tap="main"><g class="ta" data-s="0.75" style="transform:scale(.75)">${balloon('#EE7B6A', '#F7D774')}</g></g></g>`
          + at(c.W * 0.2, c.H * 0.92, 1.1, tupf({ mood: 'wow', scarf: scarf(c) })) + at(c.W * 0.8, c.H * 0.92, 1, ANIMALS.hase.draw()) + at(c.W * 0.66, c.H * 0.9, 0.6, star('happy', 1)),
      }),
      taps: {
        main: (el, c) => {
          const from = el.dataset.s || '0.75';
          const s = Math.min(1.7, parseFloat(from) + 0.3);
          el.dataset.s = String(s);
          anim(el, [{ transform: `scale(${from})` }, { transform: `scale(${s + 0.06})` }, { transform: `scale(${s})` }], { duration: 600, fill: 'forwards' });
          el.style.transform = `scale(${s})`;
          c.sfx('whoosh', { dur: 0.5 });
        },
      },
    },
    {
      voice: 'buch_7', text: 'Der kleine Stern fliegt mit dem Ballon hinauf. Höher und höher.', mood: EVE,
      draw: c => ({
        bg: eveBg(c),
        art: T('main', balloon('#EE7B6A', '#F7D774') + `<g transform="translate(0 30) scale(.4)">${star('happy', 1)}</g>`, c.W * 0.55, c.H * 0.62, 1.3) + at(c.W * 0.2, c.H * 0.92, 1, tupf({ scarf: scarf(c) })),
      }),
      enter: c => anim(c.el('main'), [{ transform: 'translateY(300px)' }, { transform: 'translateY(0)' }], { duration: 2500, easing: 'ease-out' }),
      taps: { main: (el, c) => { anim(el, [{ transform: 'translateY(0)' }, { transform: 'translateY(-120px)' }, { transform: 'translateY(0)' }], { duration: 1600, easing: 'ease-in-out' }); c.sfx('sparkle'); } },
    },
    {
      voice: 'buch_8', text: 'Jetzt leuchtet der kleine Stern wieder am Himmel. Danke, Tupf! Gute Nacht.', mood: { theme: 'night', amb: 'night', night: true, fx: ['fireflies'] },
      draw: c => ({
        bg: nightBg(c),
        art: T('main', star('happy', 1.2), c.W * 0.62, c.H * 0.22) + at(c.W * 0.7, c.H * 0.84, 0.9, landmarkHaus(c.se, true)) + at(c.W * 0.3, c.H * 0.9, 1.3, tupf({ mood: 'sleep', scarf: scarf(c) })),
      }),
      taps: { main: (el, c) => { pop(el, 1.25); c.sfx('chime'); } },
    },
  ],
};
