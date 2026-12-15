// Elternbereich – klar getrennt von der Kinderwelt.
// Zugang: Zahnrad 1,5 s halten, dann drei als Wort geschriebene Zahlen eintippen
// (für Kinder, die noch nicht lesen, praktisch nicht lösbar – für Erwachsene trivial).
// Keine Statistiken, keine Überwachung: nur Einstellungen, die das Erlebnis gestalten.
import { settings, update, resetAll, PLACES } from '../core/settings.js';
import { setVolumes, note, audio } from '../core/audio.js';
import { say } from '../core/voice.js';

export const VERSION = '1.0.0';

const WORDS = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'];
const PLACE_NAMES = { wiese: 'Versteckwiese', teich: 'Froschteich', malhaus: 'Malhaus', garten: 'Obstgarten', buch: 'Bilderbuch', haus: 'Tupfs Häuschen' };

const el = () => document.getElementById('parents');
let ctx = null;
let changed = false;

export function openParents(opts) {
  ctx = opts;
  changed = false;
  gate();
  el().hidden = false;
}

function close() {
  el().hidden = true;
  el().innerHTML = '';
  ctx?.onClose?.(changed);
}

function gate() {
  const digits = [];
  while (digits.length < 3) { const d = 1 + Math.floor(Math.random() * 9); if (!digits.includes(d)) digits.push(d); }
  let entered = [];
  el().innerHTML = `<div class="p-card gate">
    <div class="p-head"><h1>Für Eltern</h1><button class="p-close" aria-label="Schließen">×</button></div>
    <p class="q">Bitte tippe: <b>${digits.map(d => WORDS[d]).join(' – ')}</b></p>
    <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}</button>`).join('')}</div>
    <div class="dots"><i></i><i></i><i></i></div>
  </div>`;
  el().querySelector('.p-close').onclick = close;
  const dots = [...el().querySelectorAll('.dots i')];
  el().querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
    entered.push(+b.dataset.n);
    dots.forEach((d, i) => d.classList.toggle('on', i < entered.length));
    if (entered.length === 3) {
      if (entered.every((d, i) => d === digits[i])) setTimeout(panel, 150);
      else setTimeout(gate, 350);
    }
  });
}

function seg(name, options, current) {
  return `<div class="p-seg" data-seg="${name}">${options.map(([v, label]) => `<button data-v="${v}" aria-pressed="${String(v) === String(current)}">${label}</button>`).join('')}</div>`;
}
function toggle(name, on) {
  return `<span class="p-toggle"><input type="checkbox" data-toggle="${name}" ${on ? 'checked' : ''}><span></span></span>`;
}
function slider(name, v, muted) {
  return `<div style="display:flex;align-items:center;gap:12px"><input type="range" min="0" max="100" value="${Math.round(v * 100)}" data-vol="${name}" aria-label="${name}">${toggle('mute-' + name, !muted)}</div>`;
}

function panel() {
  const s = settings();
  const locked = ctx?.isLocked?.();
  el().innerHTML = `<div class="p-card">
    <div class="p-head"><div><h1>Elternbereich</h1><p class="muted">Tupfelland ${VERSION} · alle Daten bleiben auf diesem Gerät</p></div><button class="p-close" aria-label="Schließen">×</button></div>

    ${locked ? `<div style="background:#FFF0D9;border-radius:18px;padding:14px 16px;margin-top:16px">
      <b>Schlafenszeit ist aktiv.</b> Die eingestellte Spielzeit ist abgelaufen.
      <div style="margin-top:10px"><button class="p-btn primary" data-act="unlock">Weiterspielen erlauben</button></div></div>` : ''}

    <h2>Klang</h2>
    <div class="p-row"><label>Musik</label>${slider('music', s.vol.music, s.muted.music)}</div>
    <div class="p-row"><label>Geräusche</label>${slider('sfx', s.vol.sfx, s.muted.sfx)}</div>
    <div class="p-row"><label>Sprache</label>${slider('voice', s.vol.voice, s.muted.voice)}</div>
    <p class="muted">Schalter aus = stumm. Tipp: Ist das iPad lautlos, spielt Tupfelland trotzdem ab (wie eine Musik-App) – die Lautstärke regeln Sie mit den Tasten am iPad.</p>

    <h2>Spielzeit</h2>
    <div class="p-row"><label>Begrenzen auf</label>${seg('limitMin', [[0, 'Aus'], [10, '10 Min'], [15, '15 Min'], [20, '20 Min'], [30, '30 Min'], [45, '45 Min']], s.limitMin)}</div>
    <p class="muted">Ist die Zeit um, wird es in Tupfelland Abend: Tupf geht schlafen, und die Welt bleibt ruhig, bis Sie sie hier wieder freigeben. Kein Countdown, kein Alarm.</p>

    <h2>Orte</h2>
    ${PLACES.map(p => `<div class="p-row"><label>${PLACE_NAMES[p]}</label>${toggle('place-' + p, s.places[p] !== false)}</div>`).join('')}

    <h2>Welt</h2>
    <div class="p-row"><label>Jahreszeit</label>${seg('season', [['auto', 'Wie draußen'], ['spring', 'Frühling'], ['summer', 'Sommer'], ['autumn', 'Herbst'], ['winter', 'Winter']], s.season)}</div>
    <div class="p-row"><label>Tageszeit</label>${seg('daytime', [['auto', 'Wie draußen'], ['day', 'Immer Tag']], s.daytime)}</div>
    <div class="p-row"><label>Obstgarten</label>${seg('orchardLevel', [['auto', 'Wächst mit'], ['2', '2 Sorten'], ['3', '3 Sorten'], ['4', '4 Sorten']], s.orchardLevel)}</div>
    <div class="p-row"><label>Ruhiger Modus<br><span class="muted" style="font-weight:400">weniger Bewegung und Funkeln</span></label>${toggle('calm', s.calm)}</div>
    <div class="p-row"><label>Sanfte Hinweise<br><span class="muted" style="font-weight:400">nach einer Pause zeigt Tupf, was man antippen kann</span></label>${toggle('hints', s.hints)}</div>

    <h2>Daten</h2>
    <div class="p-row"><label>Ausmalbilder leeren</label><button class="p-btn" data-act="clear-drawings">Leeren</button></div>
    <div class="p-row"><label>Alles zurücksetzen</label><button class="p-btn danger" data-act="reset">Zurücksetzen</button></div>
    <div class="p-row"><label>Offline bereit</label><span class="muted" data-offline>wird geprüft …</span></div>

    <h2>Gut zu wissen</h2>
    <p>Tupfelland hat keine Werbung, keine Käufe, keine Konten und sendet keine Daten. Einstellungen und Ausmalbilder liegen nur im Speicher dieses Geräts.</p>
    <p><b>Für entspanntes Spielen:</b> Unter <i>Einstellungen → Bedienungshilfen → Geführter Zugriff</i> lässt sich das iPad auf Tupfelland beschränken (dreimal Seitentaste drücken zum Starten).</p>
    <p><b>Eigene Stimme:</b> Alle Sprachaufnahmen können durch eigene ersetzt werden – siehe Anleitung im Projekt (docs/AUDIO.md).</p>
    <p class="muted">Stimme: „Thorsten“ (CC0, Thorsten Müller) erzeugt mit Piper TTS. Illustrationen, Musik und Klänge: eigens für Tupfelland erstellt.</p>
    <p style="margin-top:22px"><button class="p-btn primary" data-act="close">Fertig</button></p>
  </div>`;

  const root = el();
  root.querySelectorAll('.p-close, [data-act=close]').forEach(b => b.onclick = close);

  root.querySelectorAll('[data-vol]').forEach(r => {
    r.oninput = () => {
      const k = r.dataset.vol;
      update(st => { st.vol[k] = r.value / 100; });
      setVolumes(settings().vol, settings().muted);
    };
    r.onchange = () => {
      const k = r.dataset.vol;
      if (!audio.ctx) return;
      if (k === 'voice') say('tupf_hallo');
      else if (k === 'music') note('A4', { inst: 'mallet', bus: 'music', v: 0.8 });
      else note('C5', { inst: 'glock', v: 0.6 });
    };
  });
  root.querySelectorAll('[data-toggle]').forEach(t => t.onchange = () => {
    const k = t.dataset.toggle, on = t.checked;
    update(st => {
      if (k.startsWith('mute-')) st.muted[k.slice(5)] = !on;
      else if (k.startsWith('place-')) { st.places[k.slice(6)] = on; changed = true; }
      else { st[k] = on; if (k === 'calm') changed = true; }
    });
    setVolumes(settings().vol, settings().muted);
  });
  root.querySelectorAll('[data-seg]').forEach(group => group.querySelectorAll('button').forEach(b => b.onclick = () => {
    const k = group.dataset.seg;
    const v = k === 'limitMin' ? +b.dataset.v : b.dataset.v;
    update(st => { st[k] = v; });
    if (k === 'season' || k === 'daytime') changed = true;
    group.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  }));
  root.querySelector('[data-act=clear-drawings]').onclick = () => {
    if (confirm('Alle ausgemalten Bilder leeren?')) { update(st => { st.drawings = {}; }); changed = true; }
  };
  root.querySelector('[data-act=reset]').onclick = () => {
    if (confirm('Alle Einstellungen und Bilder zurücksetzen?')) { resetAll(); changed = true; panel(); }
  };
  const unlockBtn = root.querySelector('[data-act=unlock]');
  if (unlockBtn) unlockBtn.onclick = () => { ctx?.onUnlock?.(); close(); };

  const off = root.querySelector('[data-offline]');
  try {
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) off.textContent = 'Ja – Tupfelland funktioniert ohne Internet.';
    else if ('serviceWorker' in navigator) navigator.serviceWorker.ready.then(() => { off.textContent = 'Ja (nach dem nächsten Öffnen vollständig).'; }).catch(() => {});
    else off.textContent = 'Dieser Browser unterstützt keinen Offline-Modus.';
  } catch (_) {
    off.textContent = 'In dieser Vorschau nicht verfügbar.';
  }
}
