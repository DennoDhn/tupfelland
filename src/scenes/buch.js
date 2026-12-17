// Bilderbuch – Bücherregal und Vorlese-Leser.
//
// Beim Betreten steht ein Regal mit allen Geschichten aus src/books/index.js. Ein Cover antippen
// öffnet das Buch an der zuletzt gelesenen Seite. Jede Seite ist ein eigenes, animiertes SVG-Bild
// mit Dingen zum Antippen. Der Leser kümmert sich um alles Gemeinsame:
//   * Umblättern (3D-Seite, im ruhigen Modus weiches Überblenden), große Pfeile vor/zurück,
//   * Vorlesen mit der Erzählstimme (Stimme hat Vorrang: Geräusche werden leiser, Figuren
//     sprechen nicht dazwischen), Vorlese-Knopf zum Wiederholen,
//   * Musik, Atmosphäre und Partikel passend zur Stimmung jeder Seite,
//   * automatisches Vorlesen und (optional) automatisches Weiterblättern,
//   * gespeicherte Seite je Buch, „Von vorn“ am Regal.
// Die Geschichten selbst sind reine Daten- und Zeichenmodule (siehe src/books/kit.js).
import { makeStage, onTap, squash, pop, origin, anim, centerOf, wait } from '../core/scene.js';
import { svgEl, INK } from '../art/kit.js';
import { tupf } from '../art/characters.js';
import { garland, mushroom } from '../art/storyart.js';
import { burst, setAmbientFx } from '../core/fx.js';
import { sfx, note, setVolumes } from '../core/audio.js';
import { playTheme } from '../core/music.js';
import { setAmbience } from '../core/ambience.js';
import { say, stopVoice, preload } from '../core/voice.js';
import { settings, update } from '../core/settings.js';
import { season } from '../core/world.js';
import { groundColors } from '../core/world.js';
import { BOOKS } from '../books/index.js';

const SHELF_MOOD = { theme: 'book', amb: 'book', fx: ['motes'] };
const FLIP_MS = 900;
const AUTO_TURN_MS = 4500;   // Pause nach dem Vorlesen, bevor automatisch umgeblättert wird

// Was gerade läuft. Bleibt beim Drehen des iPads (die Szene wird dann neu aufgebaut) erhalten.
const session = { bookId: null, page: 0 };
// Stimmung, die main.js nach einem Audio-Neustart wieder aufbaut (theme()/amb unten).
let mood = SHELF_MOOD;

const loaded = new Map();
async function loadBook(entry) {
  if (!loaded.has(entry.id)) loaded.set(entry.id, entry.load().then(m => m.default));
  return loaded.get(entry.id);
}

/* -------------------------------------------------------------- Symbole */

const ICON = {
  next: `<path d="M-12 -24L14 0L-12 24" stroke="#EE7B6A" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  prev: `<path d="M12 -24L-14 0L12 24" stroke="#EE7B6A" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  // geschlossenes Buch zurück ins Regal
  shelf: `<path d="M-26 -22H20Q26 -22 26 -16V24H-20Q-26 24 -26 18Z" fill="#6FAE6C"/><path d="M-26 18Q-26 12 -20 12H26" stroke="#FFF6E6" stroke-width="5" fill="none"/><circle cx="2" cy="-5" r="6" fill="#FFF6E6"/>`,
  // Lautsprecher mit Schallbögen
  replay: `<path d="M-26 -9H-14L2 -24V24L-14 9H-26Z" fill="#EE7B6A" stroke="#EE7B6A" stroke-width="5" stroke-linejoin="round"/>
    <path d="M11 -12Q18 0 11 12" stroke="#EE7B6A" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M19 -22Q32 0 19 22" stroke="#EE7B6A" stroke-width="7" stroke-linecap="round" fill="none" opacity=".75"/>`,
  restart: `<path d="M-14 -8A16 16 0 1 1 -16 8" stroke="#FFF6E6" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M-24 -16L-14 -8L-24 0" stroke="#FFF6E6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
};
const iconSvg = (name, vb = '-50 -50 100 100') => `<svg viewBox="${vb}" aria-hidden="true">${ICON[name]}</svg>`;

/* --------------------------------------------------------------- Regal */

const WOOD = '#C98E5E', WOOD_D = '#A8714A', WOOD_L = '#DDA676';

function wallpaper(W, H) {
  return `<rect width="${W}" height="${H}" fill="#F6E2C6"/>
    <rect width="${W}" height="${H}" fill="url(#p-dots)" opacity=".55"/>
    <path d="M0 ${H * 0.86}H${W}V${H}H0Z" fill="#E3B98E"/>
    <path d="M0 ${H * 0.86}H${W}" stroke="#D2A273" stroke-width="10"/>
    ${Array.from({ length: Math.ceil(W / 160) + 1 }, (_, i) => `<path d="M${i * 160 - 40} ${H * 0.88}l120 0" stroke="#D7AA7C" stroke-width="6" stroke-linecap="round" opacity=".6"/>`).join('')}`;
}

/** Ein Regalbrett mit Seitenwangen. */
function board(x, y, w) {
  return `<rect x="${x - 10}" y="${y}" width="${w + 20}" height="30" rx="8" fill="${WOOD}"/>
    <rect x="${x - 10}" y="${y + 22}" width="${w + 20}" height="10" rx="5" fill="${WOOD_D}"/>
    <rect x="${x}" y="${y + 3}" width="${w}" height="6" rx="3" fill="${WOOD_L}" opacity=".8"/>`;
}

/** Cover mit Titel, Rahmen, Buchrücken und Schatten. Koordinaten: links oben = (0,0). */
function coverArt(book, w, h) {
  const words = book.title.split(' ');
  // Titel auf zwei Zeilen verteilen
  const half = Math.ceil(words.length / 2);
  const l1 = words.slice(0, half).join(' '), l2 = words.slice(half).join(' ');
  const fs = Math.min(34, w / 9.5);
  return `<g class="cover-shadow"><rect x="10" y="14" width="${w}" height="${h}" rx="18" fill="#7A5236" opacity=".28"/></g>
    <g class="cover-face">
      <clipPath id="clip-${book.id}"><rect width="${w}" height="${h}" rx="18"/></clipPath>
      <g clip-path="url(#clip-${book.id})">${book.cover(w, h)}
        <rect width="${w}" height="${h * 0.24}" fill="#FFF6E6" opacity=".0"/>
        <path d="M0 0H${w}V${h * 0.2}Q${w * 0.5} ${h * 0.26} 0 ${h * 0.2}Z" fill="#FFF6E6" opacity=".9"/>
        <rect width="22" height="${h}" fill="${INK}" opacity=".16"/>
        <rect x="22" width="5" height="${h}" fill="#FFF6E6" opacity=".35"/>
      </g>
      <rect width="${w}" height="${h}" rx="18" fill="none" stroke="#FFF6E6" stroke-width="7"/>
      <text x="${w * 0.53}" y="${h * 0.085}" font-size="${fs}" text-anchor="middle" dominant-baseline="middle" fill="${INK}" font-weight="800" font-family='ui-rounded, "SF Pro Rounded", "Nunito", system-ui, sans-serif'>${l1}</text>
      <text x="${w * 0.53}" y="${h * 0.085 + fs * 1.15}" font-size="${fs}" text-anchor="middle" dominant-baseline="middle" fill="${INK}" font-weight="800" font-family='ui-rounded, "SF Pro Rounded", "Nunito", system-ui, sans-serif'>${l2}</text>
    </g>`;
}

/** Liegender Bücherstapel als Regaldeko. Ursprung: unten links. */
function stack() {
  const b = [['#8EC5E8', 0, 120], ['#F7D774', 10, 104], ['#9CCF8A', -4, 112]];
  return b.map(([c, dx, w], i) => `<rect x="${dx}" y="${-26 * (i + 1)}" width="${w}" height="24" rx="5" fill="${c}"/><rect x="${dx + 8}" y="${-26 * (i + 1) + 9}" width="${w - 16}" height="5" rx="2.5" fill="#FFF6E6" opacity=".6"/>`).join('');
}

/** Topfpflanze. Ursprung: Fuß. */
function pot() {
  return `<path d="M-34 -50H34L26 0H-26Z" fill="#E98B6D"/><rect x="-38" y="-58" width="76" height="14" rx="6" fill="#D9775A"/>
    ${[-40, -15, 15, 40].map((d, i) => `<path d="M0 -58C${d * 0.4} -90 ${d} -110 ${d * 1.2} -${120 + (i % 2) * 20}" stroke="#6FAE6C" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="${d * 1.2}" cy="-${120 + (i % 2) * 20}" rx="14" ry="9" fill="#7DB877" transform="rotate(${d} ${d * 1.2} -${120 + (i % 2) * 20})"/>`).join('')}`;
}

/** Lesezeichen mit Fortschritt (nur, wenn mittendrin aufgehört wurde). */
function bookmark(w, h, k) {
  return `<g class="bookmark" transform="translate(${w - 70} -14)"><path d="M0 0H40V${70 + 60 * k}L20 ${56 + 60 * k}L0 ${70 + 60 * k}Z" fill="#EE7B6A"/><path d="M6 4H34" stroke="#FFF6E6" stroke-width="4" stroke-linecap="round" opacity=".7"/></g>`;
}

/* -------------------------------------------------------------- Szene */

export default {
  theme: () => mood.theme,
  get amb() { return mood.amb; },
  indoor: true,   // Partikel bestimmt der Leser selbst (je Seite)
  preload: ['regal_intro', 'titel_stern', 'titel_tupfen'],

  mount(root, api) {
    const P = window.innerHeight > window.innerWidth;
    const resume = session.bookId && BOOKS.find(b => b.id === session.bookId);
    if (!resume) mood = SHELF_MOOD;
    const wrap = document.createElement('div');
    wrap.className = 'bk';
    root.appendChild(wrap);

    const offs = [];
    let alive = true;
    let appliedAmb = { name: mood.amb, night: api.night }; // main.js startet nach mount() mood.amb

    /* --------------------------------------------------- Stimmung */
    function applyMood(m, immediate = false) {
      mood = m;
      playTheme(m.theme);
      const night = !!m.night;
      if (appliedAmb.name !== m.amb || appliedAmb.night !== night) {
        setAmbience(m.amb, night);
        appliedAmb = { name: m.amb, night };
      }
      const fx = m.fx || null;
      if (immediate) setAmbientFx(fx); else setTimeout(() => alive && mood === m && setAmbientFx(fx), 0);
    }

    // Stimme hat Vorrang: Geräusche und Atmosphäre leiser, solange erzählt wird.
    let softened = false;
    function soften(on) {
      if (softened === on) return;
      softened = on;
      const s = settings();
      setVolumes(on ? { ...s.vol, sfx: s.vol.sfx * 0.72 } : s.vol, s.muted);
    }

    /* =================================================== Regal */
    let shelf = null;

    async function showShelf({ intro = true } = {}) {
      session.bookId = null;
      api.setBack(null);
      applyMood(SHELF_MOOD);
      const books = await Promise.all(BOOKS.map(loadBook));
      if (!alive) return;
      shelf?.remove();
      shelf = document.createElement('div');
      shelf.className = 'bk-shelf';
      wrap.appendChild(shelf);

      const { svg, W, H } = makeStage(shelf, (W, H) => {
        // Platz für die Bücher: quer nebeneinander, hoch untereinander (zwei je Brett)
        const n = books.length;
        const perRow = P ? Math.min(2, n) : Math.min(3, n);
        const rows = Math.ceil(n / perRow);
        const cw = P ? Math.min(270, (W - 100) / perRow - 36) : Math.min(330, (W - 560) / perRow - 60);
        const ch = cw * 1.3;
        const gap = P ? 60 : 90;
        const rowH = ch + 110;
        const top = P ? H * 0.17 : H * 0.15;
        const side = P ? 60 : 170;
        const shelfW = perRow * cw + (perRow - 1) * gap + side * 2;
        const x0 = (W - shelfW) / 2;
        let out = wallpaper(W, H);
        // Fenster mit Abendhimmel und Lampe – gemütlich
        out += `<g transform="translate(${P ? W * 0.5 : W * 0.1} ${P ? H * 0.08 : H * 0.3})">
            ${P ? '' : `<rect x="-90" y="-120" width="180" height="230" rx="90" fill="#FFF6E6"/><rect x="-74" y="-104" width="148" height="198" rx="74" fill="#F7C99A"/><circle cx="20" cy="-30" r="26" fill="#FFF3B0" opacity=".9"/><path d="M-74 40Q0 10 74 40V94H-74Z" fill="#9CCB8E"/><path d="M0 -104V94M-74 0H74" stroke="#FFF6E6" stroke-width="8"/>`}
          </g>`;
        for (let r = 0; r < rows; r++) {
          const y = top + r * rowH + ch + 40;
          out += `<rect x="${x0 - 10}" y="${top + r * rowH - 30}" width="${shelfW + 20}" height="${ch + 70}" rx="16" fill="#E9C9A2" opacity=".55"/>`;
          out += board(x0, y, shelfW);
        }
        books.forEach((b, i) => {
          const r = Math.floor(i / perRow), col = i % perRow;
          const inRow = Math.min(perRow, n - r * perRow);
          const rowW = inRow * cw + (inRow - 1) * gap;
          const x = (W - rowW) / 2 + col * (cw + gap);
          const y = top + r * rowH;
          const saved = settings().books?.[b.id] || 0;
          const k = saved / Math.max(1, b.pages.length - 1);
          out += `<g transform="translate(${x} ${y})"><g class="tap book-cover" data-book="${b.id}"><g class="ta">
              ${coverArt(b, cw, ch)}${saved > 0 ? bookmark(cw, ch, k) : ''}
            </g></g>
            ${saved > 0 ? `<g transform="translate(${cw - 18} ${ch + 4})"><g class="tap restart" data-book="${b.id}"><g class="ta"><circle r="44" fill="#6FAE6C" stroke="#FFF6E6" stroke-width="6"/><g transform="scale(1.05)">${ICON.restart}</g></g></g></g>` : ''}
          </g>`;
        });
        // Deko: Tupf sitzt lesend am Boden, Laterne und Pilz im Regal
        const tx = P ? W * 0.2 : W * 0.9, ty = H * 0.95;
        // Lichterkette über dem Regal, Bücherstapel und Pilz auf dem Brett, Teppich am Boden
        out += garland(x0 - 20, top - 70, x0 + shelfW + 20, top - 70, 30, P ? 5 : 7);
        const by = top + ch + 40;
        if (P) {
          // Hochformat: ein zweites, kleines Brett mit Deko (Platz für weitere Bücher)
          const y2 = by + 175;
          out += board(x0 + 60, y2, shelfW - 120);
          out += `<g transform="translate(${x0 + 90} ${y2})">${stack()}</g>`;
          out += `<g transform="translate(${x0 + shelfW - 130} ${y2}) scale(.9)">${mushroom('#EE7B6A', 1)}</g>`;
          out += `<g transform="translate(${x0 + shelfW / 2} ${y2})"><g class="breathe">${pot()}</g></g>`;
        } else {
          out += `<g transform="translate(${x0 + 18} ${by})">${stack()}</g>`;
          out += `<g transform="translate(${x0 + shelfW - 80} ${by}) scale(.9)">${mushroom('#EE7B6A', 1)}</g>`;
        }
        out += `<ellipse cx="${tx}" cy="${H * 0.955}" rx="${P ? 150 : 190}" ry="28" fill="#EE9F86" opacity=".55"/><ellipse cx="${tx}" cy="${H * 0.955}" rx="${P ? 120 : 160}" ry="18" fill="none" stroke="#FFF6E6" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round" opacity=".7"/>`;
        out += `<g transform="translate(${tx} ${ty}) scale(${P ? 0.95 : 1.05})"><g class="tap shelf-tupf"><g class="ta">${tupf({ mood: 'happy' })}</g></g></g>`;
        return out;
      });

      svg.querySelectorAll('.tap').forEach(t => {
        const ta = t.querySelector('.ta');
        origin(ta, '50%', '100%');
        padHit(t, 30);
      });
      svg.querySelectorAll('.book-cover').forEach(t => {
        offs.push(onTap(t, (e, x, y) => openFromShelf(t.dataset.book, false, t, x, y), 900));
      });
      svg.querySelectorAll('.restart').forEach(t => {
        offs.push(onTap(t, (e, x, y) => { pop(t.querySelector('.ta'), 1.2); openFromShelf(t.dataset.book, true, t.parentNode.parentNode.querySelector('.book-cover'), x, y); }, 900));
      });
      const tp = svg.querySelector('.shelf-tupf');
      offs.push(onTap(tp, () => { squash(tp.querySelector('.ta'), 1); sfx('boing'); say('tupf_kichern'); }, 600));

      // Einladung: die Bücher wackeln nacheinander leicht
      svg.querySelectorAll('.book-cover .ta').forEach((el, i) => anim(el, [{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 700, delay: 120 * i, easing: 'cubic-bezier(.3,1.4,.5,1)' }));
      if (intro) say('regal_intro', { delay: 0.5 });
      api.idle(() => {
        if (session.bookId) return;
        svg.querySelectorAll('.book-cover .ta').forEach((el, i) => setTimeout(() => squash(el, 0.25), i * 350));
      }, 10000);
    }

    let opening = false;
    async function openFromShelf(id, restart, coverEl, x, y) {
      if (opening || session.bookId) return;
      opening = true;
      const entry = BOOKS.find(b => b.id === id);
      const book = await loadBook(entry);
      if (!alive) return;
      const ta = coverEl?.querySelector('.ta');
      if (ta) pop(ta, 1.08);
      burst(x, y, { n: 12 });
      sfx('page');
      if (restart) update(s => { s.books = { ...(s.books || {}), [id]: 0 }; });
      const start = restart ? 0 : Math.min(settings().books?.[id] || 0, book.pages.length - 1);
      preload([book.titleVoice, ...book.pages.slice(start, start + 3).map(p => p.voice)]);
      const title = say(book.titleVoice);
      await wait(380);
      opening = false;
      if (!alive) return;
      openReader(book, start, { title, from: coverEl ? coverEl.getBoundingClientRect() : null });
    }

    /* =================================================== Leser */
    let R = null; // Zustand des offenen Buchs

    function openReader(book, start, { title = null, from = null } = {}) {
      session.bookId = book.id;
      session.page = start;
      api.setBack(() => closeReader());

      const el = document.createElement('div');
      el.className = 'bk-reader';
      el.innerHTML = `<div class="bk-pages"></div>
        <div class="bk-text" hidden></div>
        <div class="bk-dots"><svg class="dots" aria-hidden="true"></svg></div>
        <button class="bk-btn replay" aria-label="Noch einmal vorlesen">${iconSvg('replay')}</button>
        <button class="bk-btn prev" aria-label="Zurückblättern">${iconSvg('prev')}</button>
        <button class="bk-btn next" aria-label="Weiterblättern">${iconSvg('next')}</button>`;
      wrap.appendChild(el);
      R = {
        book, el, page: -1, token: 0, timers: [], narrating: false, flipping: null,
        pagesEl: el.querySelector('.bk-pages'), dots: el.querySelector('.dots'), text: el.querySelector('.bk-text'),
        next: el.querySelector('.next'), prev: el.querySelector('.prev'), replay: el.querySelector('.replay'),
        pulse: null, leafOffs: [],
      };
      const r = R;
      offs.push(onTap(r.next, () => { press(r.next); turn(+1); }, 650));
      offs.push(onTap(r.prev, () => { press(r.prev); turn(-1); }, 650));
      offs.push(onTap(r.replay, () => { press(r.replay); narrate(true); }, 500));
      // Jede Berührung im Buch verschiebt das automatische Weiterblättern
      const poke = () => { if (r.autoTurn) schedAutoTurn(); };
      r.pagesEl.addEventListener('pointerdown', poke);

      // Aufschlagen: vom Cover aus aufzoomen
      if (from && !settings().calm) {
        const vw = window.innerWidth, vh = window.innerHeight;
        r.pagesEl.style.transformOrigin = '0 0';
        const sx = from.width / vw, sy = from.height / vh;
        anim(r.pagesEl, [
          { transform: `translate(${from.left}px, ${from.top}px) scale(${sx}, ${sy})`, opacity: 0.4 },
          { transform: 'translate(0,0) scale(1,1)', opacity: 1 },
        ], { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)' });
      }
      anim(shelf, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' });
      setTimeout(() => { if (R === r && shelf) shelf.style.visibility = 'hidden'; }, 520);
      ['next', 'prev', 'replay'].forEach((k, i) => anim(r[k], [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 500, delay: 350 + i * 80 }));

      showPage(start, 0, title);
    }

    function closeReader() {
      const r = R;
      if (!r) return;
      clearPage(r);
      stopVoice();
      soften(false);
      R = null;
      session.bookId = null;
      sfx('page');
      if (shelf) { shelf.remove(); shelf = null; }
      showShelf({ intro: false }).then(() => {
        if (shelf) anim(shelf, [{ opacity: 0 }, { opacity: 1 }], { duration: 450 });
      });
      anim(r.el, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.92)' }], { duration: 450, easing: 'ease-in', fill: 'forwards' });
      setTimeout(() => r.el.remove(), 470);
    }

    function press(btn) {
      anim(btn, [{ transform: 'scale(1)' }, { transform: 'scale(.86)' }, { transform: 'scale(1)' }], { duration: 300 });
      sfx('pop', { f: 560 });
    }

    function clearPage(r) {
      r.token++;
      r.timers.forEach(clearTimeout);
      r.timers = [];
      r.leafOffs.forEach(f => f());
      r.leafOffs = [];
      r.pulse?.cancel(); r.pulse = null;
      r.narrating = false;
    }

    function turn(dir) {
      const r = R;
      if (!r) return;
      const last = r.book.pages.length - 1;
      if (dir > 0 && r.page >= last) {
        // Ende: Buch gilt als fertig gelesen, nächstes Mal von vorn
        update(s => { s.books = { ...(s.books || {}), [r.book.id]: 0 }; });
        closeReader();
        return;
      }
      if (dir < 0 && r.page <= 0) { wiggleBtn(r.prev); return; }
      showPage(r.page + dir, dir);
    }

    function wiggleBtn(b) { anim(b, [{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 360 }); }

    /** Seite i zeigen. dir: +1 vor, -1 zurück, 0 = Aufschlagen. */
    function showPage(i, dir, titlePromise = null) {
      const r = R;
      clearPage(r);
      if (!titlePromise) stopVoice();   // laufende Erzählung sauber beenden (der Buchtitel darf ausklingen)
      soften(false);
      const tok = r.token;
      const book = r.book, page = book.pages[i];
      r.page = i;
      session.page = i;
      update(s => { s.books = { ...(s.books || {}), [book.id]: i }; });

      // Die nächsten Aufnahmen vorladen (flüssiges Weiterlesen, auch offline aus dem Cache)
      preload(book.pages.slice(i, i + 3).map(p => p.voice).concat(i > 0 ? [book.pages[i - 1].voice] : []));

      const leaf = buildLeaf(book, page, r);
      const old = r.pagesEl.querySelector('.bk-leaf:not(.leaving)');
      flip(r, old, leaf, dir);

      applyMood(page.mood || SHELF_MOOD);
      renderDots(r);
      r.next.innerHTML = iconSvg(i === book.pages.length - 1 ? 'shelf' : 'next');
      r.next.setAttribute('aria-label', i === book.pages.length - 1 ? 'Buch zuklappen' : 'Weiterblättern');
      r.prev.classList.toggle('off', i === 0);
      const st = settings();
      r.autoTurn = !!st.bookAutoTurn;
      r.text.hidden = !st.bookText;
      r.text.textContent = page.text;

      if (dir !== 0) sfx('page');

      // Auftritt der Figuren, wenn die Seite liegt
      const enterAt = dir === 0 ? 450 : FLIP_MS * 0.6;
      later(r, enterAt, () => { try { page.enter?.(leaf.ctx); } catch (e) { console.error(e); } });

      // Vorlesen
      if (st.bookAutoRead) {
        (async () => {
          if (titlePromise) { await titlePromise; await wait(350); } else await wait(dir === 0 ? 600 : FLIP_MS + 150);
          if (tok !== r.token || R !== r) return;
          narrate(false);
        })();
      } else {
        invite(r, r.replay);
      }
    }

    async function narrate(manual) {
      const r = R;
      if (!r) return;
      const tok = r.token;
      const page = r.book.pages[r.page];
      r.pulse?.cancel(); r.pulse = null;
      r.timers.forEach(t => t.auto && clearTimeout(t.id));
      r.narrating = true;
      soften(true);
      r.replay.classList.add('speaking');
      let ok = await say(page.voice);
      if (ok && tok === r.token && r.page === r.book.pages.length - 1 && r.book.outro) {
        await wait(450);
        if (tok === r.token) ok = await say(r.book.outro);
      }
      if (tok !== r.token || R !== r) return;
      r.narrating = false;
      soften(false);
      r.replay.classList.remove('speaking');
      if (!ok) return; // unterbrochen (z. B. durch Wiederholen) – nichts weiter
      invite(r, r.next);
      if (r.autoTurn && r.page < r.book.pages.length - 1) schedAutoTurn();
    }

    function schedAutoTurn() {
      const r = R;
      if (!r || r.narrating) return;
      clearTimeout(r.autoTimer);
      const tok = r.token;
      r.autoTimer = setTimeout(() => { if (R === r && tok === r.token && !r.narrating && !r.flipping) turn(+1); }, AUTO_TURN_MS);
      r.timers.push(r.autoTimer);
    }

    function invite(r, btn) {
      r.pulse?.cancel();
      r.pulse = anim(btn, [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 1400, iterations: Infinity, easing: 'ease-in-out', delay: 600 });
    }

    function later(r, ms, fn) {
      const tok = r.token;
      const id = setTimeout(() => { if (R === r && tok === r.token) fn(); }, ms);
      r.timers.push(id);
      return id;
    }

    function renderDots(r) {
      const n = r.book.pages.length;
      const step = Math.max(12, Math.min(30, (window.innerWidth - 460) / (n - 1)));
      const w = step * (n - 1) + 40;
      r.dots.setAttribute('viewBox', `${-w / 2} -20 ${w} 40`);
      r.dots.style.width = `${w}px`;
      r.dots.innerHTML = Array.from({ length: n }, (_, i) => {
        const cur = i === r.page;
        return `<circle cx="${(i - (n - 1) / 2) * step}" cy="0" r="${cur ? 9 : i < r.page ? 6 : 5}" fill="${cur ? '#EE7B6A' : i < r.page ? '#F6B58E' : '#FFF6E6'}" stroke="${cur ? '#FFF6E6' : 'none'}" stroke-width="3"/>`;
      }).join('');
    }

    /** Baut ein Blatt (HTML-Hülle mit SVG-Bild) samt Seiten-Kontext für die Geschichte. */
    function buildLeaf(book, page, r) {
      const leaf = document.createElement('div');
      leaf.className = 'bk-leaf';
      const vw = window.innerWidth, vh = window.innerHeight;
      const H = 1000, W = Math.round(H * vw / vh);
      const se = book.seasonal ? season() : (book.season || 'summer');
      const tok = r.token;
      const svg = svgEl('', `0 0 ${W} ${H}`, 'scene');
      const c = {
        W, H, P: vh > vw, se,
        g: groundColors(se, 'day'), ge: groundColors(se, 'evening'), gn: groundColors(se, 'night'),
        state: page.state ? page.state() : {},
        el: name => svg.querySelector(`.tap[data-tap="${name}"] > .ta`),
        q: sel => svg.querySelector(sel),
        sfx: (name, o) => sfx(name, o),
        note: (n, o) => note(n, o),
        // Figurenstimmen nur, wenn gerade nicht erzählt wird (Erzählung hat Vorrang)
        say: id => { if (R !== r || tok !== r.token || r.narrating) return Promise.resolve(false); return say(id); },
        burst: (el, o) => { if (!el) return; const p = centerOf(el); burst(p.x, p.y, o); },
        later: (ms, fn) => later(r, ms, fn),
        narrating: () => r.narrating,
      };
      let drawn;
      try { drawn = page.draw(c); } catch (e) { console.error(e); drawn = { bg: '', art: '' }; }
      svg.innerHTML = `<g class="bk-bg">${drawn.bg || ''}</g><g class="bk-art">${drawn.art || ''}</g>`;
      leaf.appendChild(svg);
      leaf.insertAdjacentHTML('beforeend', '<div class="bk-shade"></div>');
      leaf.ctx = c;
      leaf.svg = svg;
      return leaf;
    }

    /** Antippbare Dinge eines Blatts aktivieren (erst, wenn es im DOM liegt: getBBox). */
    function wireLeaf(r, leaf) {
      const page = r.book.pages[r.page];
      const c = leaf.ctx;
      leaf.svg.querySelectorAll('.tap[data-tap]').forEach(t => {
        const ta = t.querySelector(':scope > .ta');
        if (!ta) return;
        origin(ta, '50%', '100%');
        padHit(t, 46);
        const fn = page.taps?.[t.dataset.tap];
        r.leafOffs.push(onTap(t, (e, x, y) => {
          burst(x, y, { n: 8 });
          try { if (fn) fn(ta, c); else { squash(ta, 0.6); sfx('pop'); } } catch (err) { console.error(err); }
        }, 450));
      });
    }

    function flip(r, old, leaf, dir) {
      const calm = settings().calm;
      if (r.flipping) { r.flipping.finish(); }
      if (!old || dir === 0) {
        r.pagesEl.appendChild(leaf);
        wireLeaf(r, leaf);
        if (old) old.remove();
        if (dir === 0 && !old) anim(leaf, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' });
        return;
      }
      old.classList.add('leaving');
      const shadeOld = old.querySelector('.bk-shade');
      const done = () => { old.remove(); leaf.classList.remove('turning'); r.flipping = null; };
      if (calm) {
        r.pagesEl.insertBefore(leaf, old);
        wireLeaf(r, leaf);
        const a = anim(old, [{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-in-out', fill: 'forwards' });
        r.flipping = { finish: () => { a?.cancel(); done(); } };
        if (a) a.onfinish = done; else done();
        return;
      }
      if (dir > 0) {
        // Das alte Blatt wird nach links umgeschlagen, das neue liegt schon darunter.
        r.pagesEl.insertBefore(leaf, old);
        wireLeaf(r, leaf);
        old.classList.add('turning');
        const a = old.animate([
          { transform: 'rotateY(0deg)' },
          { transform: 'rotateY(28deg) skewY(-1deg)', offset: 0.35 },
          { transform: 'rotateY(92deg)' },
        ], { duration: FLIP_MS, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'forwards' });
        shadeOld.animate([{ opacity: 0 }, { opacity: 0.45 }], { duration: FLIP_MS, fill: 'forwards' });
        const under = leaf.querySelector('.bk-shade');
        under.animate([{ opacity: 0.35 }, { opacity: 0 }], { duration: FLIP_MS, easing: 'ease-in' });
        r.flipping = { finish: () => { a.cancel(); done(); } };
        a.onfinish = done;
      } else {
        // Zurück: das vorige Blatt kommt von links und legt sich obenauf.
        r.pagesEl.appendChild(leaf);
        wireLeaf(r, leaf);
        leaf.classList.add('turning');
        const a = leaf.animate([
          { transform: 'rotateY(92deg)' },
          { transform: 'rotateY(28deg) skewY(-1deg)', offset: 0.65 },
          { transform: 'rotateY(0deg)' },
        ], { duration: FLIP_MS, easing: 'cubic-bezier(.45,.05,.55,.95)' });
        leaf.querySelector('.bk-shade').animate([{ opacity: 0.45 }, { opacity: 0 }], { duration: FLIP_MS });
        shadeOld.animate([{ opacity: 0 }, { opacity: 0.35 }], { duration: FLIP_MS, fill: 'forwards' });
        r.flipping = { finish: () => { a.cancel(); done(); } };
        a.onfinish = done;
      }
    }

    /* ----------------------------------------------- Start */
    if (resume) {
      // z. B. nach dem Drehen des iPads: genau dort weiterlesen
      loadBook(resume).then(book => {
        if (!alive) return;
        showShelf({ intro: false }).then(() => {
          if (!alive) return;
          shelf.style.visibility = 'hidden';
          openReader(book, Math.min(session.page, book.pages.length - 1));
        });
      });
    } else {
      showShelf();
    }

    return {
      /** Für Tests und Fehlersuche: was der Leser gerade zeigt. */
      get reader() {
        return R ? { book: R.book.id, page: R.page, pages: R.book.pages.length, narrating: R.narrating, flipping: !!R.flipping } : null;
      },
      unmount() {
        alive = false;
        if (R) clearPage(R);
        offs.forEach(f => f());
        stopVoice();
        soften(false);
      },
    };
  },
};

/** Großzügige, unsichtbare Trefferfläche für kleine Finger. */
function padHit(t, pad) {
  try {
    const bb = t.getBBox();
    if (!bb.width && !bb.height) return;
    const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    r.setAttribute('x', bb.x - pad); r.setAttribute('y', bb.y - pad);
    r.setAttribute('width', bb.width + pad * 2); r.setAttribute('height', bb.height + pad * 2);
    r.setAttribute('fill', 'transparent');
    r.setAttribute('class', 'hit-pad');
    t.prepend(r);
  } catch (_) { /* nicht gerendert */ }
}
