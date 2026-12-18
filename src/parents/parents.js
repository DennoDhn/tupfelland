// Elternbereich – klar getrennt von der Kinderwelt.
// Zugang: Zahnrad 1,5 s halten, dann drei als Wort geschriebene Zahlen eintippen
// (für Kinder, die noch nicht lesen, praktisch nicht lösbar – für Erwachsene trivial).
// Keine Statistiken, keine Überwachung: nur Einstellungen, die das Erlebnis gestalten.
import { settings, update, resetAll, INSTRUMENTS } from '../core/settings.js';
import { setVolumes, note, audio, audioStatus } from '../core/audio.js';
import { openAudioCenter } from './audiocenter.js';
import { say } from '../core/voice.js';
import { PLACES } from '../core/registry.js';
import { STAGES, AREAS, describe } from '../core/stages.js';
import { listPictures, deletePicture, clearPictures } from '../core/store.js';

export const VERSION = '2.1.1';

const WORDS = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'];
const INSTRUMENT_NAMES = {
  klavier: 'Klavier', xylophon: 'Xylophon', trommeln: 'Trommeln', bongos: 'Bongos', gitarre: 'Gitarre', harfe: 'Harfe',
  floete: 'Flöte', orgel: 'Orgel', geige: 'Geige', glockenspiel: 'Glockenspiel', handpan: 'Handpan', kalimba: 'Kalimba',
};
const urls = [];
let moreOpen = false;
let lastScroll = null; // Scrollstand beim Wechsel in die Audio-Hilfe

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
  urls.splice(0).forEach(u => URL.revokeObjectURL(u));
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

function stageSeg(name, current, withInherit) {
  const opts = STAGES.map(st => [st.id, st.label]);
  return seg(name, withInherit ? [['', 'Wie oben'], ...opts] : opts, current);
}

function areaRows(s) {
  return Object.entries(AREAS).map(([id, a]) => {
    const d = describe(id);
    const lv = a.unit === 'bis' ? `Zahlen bis ${d.level}` : a.unit ? `${d.level} ${a.unit}` : LEVEL_NAMES[d.level] || d.level;
    return `<div class="p-row p-area"><label>${a.label}<br><span class="muted" style="font-weight:400">Jetzt: ${lv} · ${d.how}</span></label>${stageSeg('area:' + id, s.areaStage[id] || '', true)}</div>`;
  }).join('');
}

const LEVEL_NAMES = {
  schauen: 'Buchstaben anschauen', finden: 'Buchstaben finden', zeichnen: 'Nachzeichnen', paare: 'Groß und klein',
  einfach: 'wenige Werkzeuge', mehr: 'mehr Werkzeuge', alle: 'alle Werkzeuge',
  zauber: 'Zaubermusik (jeder Ton passt)', frei: 'freies Spielen',
};

function panel() {
  const s = settings();
  const locked = ctx?.isLocked?.();
  const scroll = lastScroll ?? (el().querySelector('.p-card')?.scrollTop || 0);
  lastScroll = null;
  const stage = STAGES.find(x => x.id === s.stage) || STAGES[0];
  el().innerHTML = `<div class="p-card">
    <div class="p-head"><div><h1>Elternbereich</h1><p class="muted">Tupfelland ${VERSION} · alle Daten bleiben auf diesem Gerät</p></div><button class="p-close" aria-label="Schließen">×</button></div>

    ${locked ? `<div style="background:#FFF0D9;border-radius:18px;padding:14px 16px;margin-top:16px">
      <b>Schlafenszeit ist aktiv.</b> Die eingestellte Spielzeit ist abgelaufen.
      <div style="margin-top:10px"><button class="p-btn primary" data-act="unlock">Weiterspielen erlauben</button></div></div>` : ''}

    <h2>Klang</h2>
    <div class="p-row"><label>Musik</label>${slider('music', s.vol.music, s.muted.music)}</div>
    <div class="p-row"><label>Geräusche</label>${slider('sfx', s.vol.sfx, s.muted.sfx)}</div>
    <div class="p-row"><label>Sprache</label>${slider('voice', s.vol.voice, s.muted.voice)}</div>
    <p class="muted">Schalter aus = stumm. Die Lautstärke regeln Sie auch mit den Tasten am iPad.</p>
    <div class="p-row"><label>Ton prüfen<br><span class="muted" data-audio-status>Spielt einen kurzen Klang und „Hallo“.</span></label><button class="p-btn" data-act="audio-test">Ton testen</button></div>
    <div class="p-row"><label>Audio-Hilfe<br><span class="muted" style="font-weight:400">Diagnose, Ton-Tests und Reparatur, falls Tupfelland stumm bleibt</span></label><button class="p-btn primary" data-act="audio-center">Öffnen</button></div>

    <h2>Spielzeit</h2>
    <div class="p-row"><label>Begrenzen auf</label>${seg('limitMin', [[0, 'Aus'], [10, '10 Min'], [15, '15 Min'], [20, '20 Min'], [30, '30 Min'], [45, '45 Min']], s.limitMin)}</div>
    <p class="muted">Ist die Zeit um, wird es in Tupfelland Abend: Tupf geht schlafen, und die Welt bleibt ruhig, bis Sie sie hier wieder freigeben. Kein Countdown, kein Alarm.</p>

    <h2>Entwicklungsstufe</h2>
    <div class="p-row"><label>Stufe</label>${stageSeg('stage', s.stage)}</div>
    <p class="muted"><b>${stage.label}</b> (${stage.age}): ${stage.text} Die Altersangaben sind nur grobe Orientierung – jedes Kind ist anders.</p>
    <div class="p-row"><label>Mitwachsen<br><span class="muted" style="font-weight:400">nach drei ganz gespielten Runden etwas mehr, nach zweimal Aufhören wieder etwas weniger – das Kind merkt davon nichts</span></label>${toggle('adaptive', s.adaptive)}</div>
    <details class="p-more" ${moreOpen ? 'open' : ''}><summary>Stufe je Bereich anpassen</summary>${areaRows(s)}</details>

    <h2>Bereiche</h2>
    ${PLACES.filter(p => !p.always).map(p => `<div class="p-row"><label>${p.label}</label>${toggle('place-' + p.id, s.places[p.id] !== false)}</div>`).join('')}
    <p class="muted">Ausgeschaltete Bereiche verschwinden von der Karte. Tupfs Häuschen bleibt immer da.</p>

    <h2>Feste Vorgaben</h2>
    <p class="muted">„Wächst mit“ überlässt es der Stufe. Eine feste Vorgabe gilt immer.</p>
    <div class="p-row"><label>Puzzleteile</label>${seg('puzzlePieces', [['auto', 'Wächst mit'], ['2', '2'], ['4', '4'], ['6', '6'], ['9', '9'], ['12', '12']], s.puzzlePieces)}</div>
    <div class="p-row"><label>Memory-Paare</label>${seg('memoryPairs', [['auto', 'Wächst mit'], ['2', '2'], ['3', '3'], ['4', '4'], ['6', '6'], ['8', '8']], s.memoryPairs)}</div>
    <div class="p-row"><label>Memory-Spielart</label>${seg('memoryMode', [['auto', 'Wächst mit'], ['zuordnen', 'Offen zuordnen'], ['memory', 'Verdeckt']], s.memoryMode)}</div>
    <div class="p-row"><label>Zahlenzug</label>${seg('numbersMax', [['auto', 'Wächst mit'], ['3', 'bis 3'], ['5', 'bis 5'], ['10', 'bis 10']], s.numbersMax)}</div>
    <div class="p-row"><label>Buchstaben</label>${seg('lettersCase', [['auto', 'Wächst mit'], ['gross', 'Nur groß'], ['beide', 'Groß und klein']], s.lettersCase)}</div>
    <div class="p-row"><label>Ä, Ö, Ü und ß</label>${toggle('lettersExtra', s.lettersExtra)}</div>
    <div class="p-row"><label>Buchstaben sprechen<br><span class="muted" style="font-weight:400">Name („Be wie Ball“) oder Laut („Bö – Ball“)</span></label>${seg('lettersMode', [['name', 'Name'], ['laut', 'Laut']], s.lettersMode)}</div>
    <div class="p-row"><label>Obstgarten</label>${seg('orchardLevel', [['auto', 'Wächst mit'], ['2', '2 Sorten'], ['3', '3 Sorten'], ['4', '4 Sorten']], s.orchardLevel)}</div>
    <div class="p-row"><label>Zaubermusik<br><span class="muted" style="font-weight:400">jede Taste spielt ein bekanntes Lied weiter</span></label>${seg('musicMagic', [['auto', 'Wächst mit'], ['an', 'An'], ['aus', 'Aus']], s.musicMagic)}</div>

    <h2>Instrumente</h2>
    <div class="p-grid">${INSTRUMENTS.map(i => `<div class="p-row"><label>${INSTRUMENT_NAMES[i]}</label>${toggle('inst-' + i, s.instruments[i] !== false)}</div>`).join('')}</div>

    <h2>Welt</h2>
    <div class="p-row"><label>Jahreszeit</label>${seg('season', [['auto', 'Wie draußen'], ['spring', 'Frühling'], ['summer', 'Sommer'], ['autumn', 'Herbst'], ['winter', 'Winter']], s.season)}</div>
    <div class="p-row"><label>Tageszeit</label>${seg('daytime', [['auto', 'Wie draußen'], ['day', 'Immer Tag']], s.daytime)}</div>
    <div class="p-row"><label>Ruhiger Modus<br><span class="muted" style="font-weight:400">weniger Bewegung und Funkeln</span></label>${toggle('calm', s.calm)}</div>
    <div class="p-row"><label>Sanfte Hinweise<br><span class="muted" style="font-weight:400">nach einer Pause zeigt Tupf, was man antippen kann</span></label>${toggle('hints', s.hints)}</div>

    <h2>Bilderbuch</h2>
    <div class="p-row"><label>Automatisch vorlesen<br><span class="muted" style="font-weight:400">jede Seite wird beim Umblättern vorgelesen; der Lautsprecher-Knopf liest sie noch einmal</span></label>${toggle('bookAutoRead', s.bookAutoRead)}</div>
    <div class="p-row"><label>Von selbst umblättern<br><span class="muted" style="font-weight:400">einige Sekunden nach dem Vorlesen; jede Berührung im Bild verschiebt es</span></label>${toggle('bookAutoTurn', s.bookAutoTurn)}</div>
    <div class="p-row"><label>Text zum Mitlesen<br><span class="muted" style="font-weight:400">blendet den Erzähltext unten im Bild ein</span></label>${toggle('bookText', s.bookText)}</div>
    <div class="p-row"><label>Lesezeichen löschen<br><span class="muted" style="font-weight:400">alle Bücher beginnen wieder auf der ersten Seite</span></label><button class="p-btn" data-act="reset-books">Löschen</button></div>

    <h2>Galerie</h2>
    <p class="muted" data-gal-info>Bilder werden geladen …</p>
    <div class="p-gallery" data-gal></div>
    <div class="p-row"><label>Alle Bilder löschen</label><button class="p-btn danger" data-act="clear-pictures">Löschen</button></div>

    <h2>Daten</h2>
    <div class="p-row"><label>Mitwachsen neu beginnen<br><span class="muted" style="font-weight:400">setzt nur die Anpassung zurück, Einstellungen bleiben</span></label><button class="p-btn" data-act="reset-progress">Neu beginnen</button></div>
    <div class="p-row"><label>Alles zurücksetzen<br><span class="muted" style="font-weight:400">Einstellungen und alle Bilder</span></label><button class="p-btn danger" data-act="reset">Zurücksetzen</button></div>
    <div class="p-row"><label>Offline bereit</label><span class="muted" data-offline>wird geprüft …</span></div>

    <h2>Gut zu wissen</h2>
    <p>Tupfelland hat keine Werbung, keine Käufe, keine Konten und sendet keine Daten. Einstellungen und Bilder liegen nur im Speicher dieses Geräts. Gespeichert wird für das Mitwachsen nur, wie viele Runden ganz gespielt wurden – keine Zeiten, keine Fehler.</p>
    <p><b>Für entspanntes Spielen:</b> Unter <i>Einstellungen → Bedienungshilfen → Geführter Zugriff</i> lässt sich das iPad auf Tupfelland beschränken (dreimal Seitentaste drücken zum Starten).</p>
    <p><b>Eigene Stimme:</b> Alle Sprachaufnahmen können durch eigene ersetzt werden – siehe Anleitung im Projekt (docs/AUDIO.md).</p>
    <p class="muted">Stimme: „Thorsten“ (CC0, Thorsten Müller), erzeugt mit Piper TTS. Instrumentenklänge: Versilian Community Sample Library und VSCO 2 Community Edition (beide CC0). Illustrationen, Musik und übrige Klänge: eigens für Tupfelland erstellt.</p>
    <p style="margin-top:22px"><button class="p-btn primary" data-act="close">Fertig</button></p>
  </div>`;
  el().querySelector('.p-card').scrollTop = scroll;
  el().querySelector('.p-more').ontoggle = e => { moreOpen = e.target.open; };

  const root = el();
  root.querySelectorAll('.p-close, [data-act=close]').forEach(b => b.onclick = close);

  root.querySelector('[data-act=audio-center]').onclick = () => {
    const card = root.querySelector('.p-card');
    lastScroll = card ? card.scrollTop : 0;
    openAudioCenter(root, { version: VERSION, back: () => panel(), onRebuild: () => ctx?.onAudioReset?.(), onResume: () => ctx?.onAudioResume?.() });
  };
  root.querySelector('[data-act=audio-test]').onclick = () => {
    // Nur freigeben – die Engine wird hier nicht mehr jedes Mal neu aufgebaut.
    ctx?.onAudioResume?.();
    const status = root.querySelector('[data-audio-status]');
    note('C5', { inst: 'glock' });
    say('tupf_hallo');
    setTimeout(() => {
      const a = audioStatus(), s = settings();
      const active = ['music', 'sfx', 'voice'].filter(k => !s.muted[k] && s.vol[k] > 0);
      status.textContent = a.state === 'running' && !a.stalled
        ? `Ton läuft · aktive Kanäle: ${active.length}/3${active.length < 3 ? ' (Schalter oben prüfen)' : ''}`
        : `Ton gestört (${a.state}) – bitte die Audio-Hilfe öffnen.`;
    }, 500);
  };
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
      else if (k.startsWith('inst-')) {
        const id = k.slice(5);
        // Mindestens ein Instrument bleibt an.
        if (!on && INSTRUMENTS.filter(i => i !== id && st.instruments[i] !== false).length === 0) { t.checked = true; return; }
        st.instruments = { ...st.instruments, [id]: on }; changed = true;
      }
      else { st[k] = on; changed = true; }
    });
    setVolumes(settings().vol, settings().muted);
  });
  root.querySelectorAll('[data-seg]').forEach(group => group.querySelectorAll('button').forEach(b => b.onclick = () => {
    const k = group.dataset.seg;
    const v = k === 'limitMin' ? +b.dataset.v : b.dataset.v;
    if (k.startsWith('area:')) {
      const id = k.slice(5);
      update(st => { const a = { ...st.areaStage }; if (v) a[id] = v; else delete a[id]; st.areaStage = a; });
    } else update(st => { st[k] = v; });
    if (k !== 'limitMin') changed = true;
    if (k === 'stage' || k.startsWith('area:') || AREA_FIXED.has(k)) { panel(); return; }
    group.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  }));
  root.querySelector('[data-act=clear-pictures]').onclick = async () => {
    if (!confirm('Alle Bilder aus der Kreativwerkstatt löschen?')) return;
    await clearPictures();
    update(st => { st.drawings = {}; st.galleryMigrated = true; });
    changed = true; gallery();
  };
  root.querySelector('[data-act=reset-books]').onclick = () => {
    update(st => { st.books = {}; }); changed = true; panel();
  };
  root.querySelector('[data-act=reset-progress]').onclick = () => {
    update(st => { st.progress = {}; }); changed = true; panel();
  };
  root.querySelector('[data-act=reset]').onclick = async () => {
    if (!confirm('Alle Einstellungen und alle Bilder zurücksetzen?')) return;
    await clearPictures();
    resetAll();
    update(st => { st.galleryMigrated = true; });
    setVolumes(settings().vol, settings().muted);
    changed = true; panel();
  };
  gallery();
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

const AREA_FIXED = new Set(Object.values(AREAS).map(a => a.fixed).filter(Boolean));

/** Bilder der Kreativwerkstatt anzeigen und einzeln löschen. */
async function gallery() {
  const box = el().querySelector('[data-gal]');
  const info = el().querySelector('[data-gal-info]');
  if (!box) return;
  let pics = [];
  try { pics = await listPictures(); } catch (_) {}
  urls.splice(0).forEach(u => URL.revokeObjectURL(u));
  info.textContent = pics.length
    ? `${pics.length} ${pics.length === 1 ? 'Bild' : 'Bilder'} gespeichert (höchstens 60; die ältesten werden dann ersetzt). Zum Löschen auf × tippen.`
    : 'Noch keine Bilder gespeichert.';
  box.innerHTML = pics.map(p => {
    const u = p.thumb ? URL.createObjectURL(p.thumb) : '';
    if (u) urls.push(u);
    const d = new Date(p.updated || Date.now());
    return `<figure data-id="${p.id}">${u ? `<img src="${u}" alt="">` : '<div class="ph"></div>'}<figcaption>${d.toLocaleDateString('de-DE')}</figcaption><button aria-label="Bild löschen">×</button></figure>`;
  }).join('');
  box.querySelectorAll('figure button').forEach(b => b.onclick = async () => {
    const id = b.parentElement.dataset.id;
    if (!confirm('Dieses Bild löschen?')) return;
    await deletePicture(id);
    changed = true;
    gallery();
  });
}
