// Einstellungen und lokale Spielstände. Alles bleibt auf dem Gerät (localStorage).
// Keine Konten, keine Analyse, keine personenbezogenen Daten.
// Bilder der Kreativwerkstatt liegen wegen ihrer Größe in IndexedDB (siehe store.js).
const KEY = 'tupfelland.v1';

/** Alle Orte (IDs bleiben über Versionen stabil, damit gespeicherte Einstellungen gelten). */
export const PLACES = ['wiese', 'teich', 'garten', 'haus', 'buch', 'malhaus', 'musik', 'puzzle', 'memory', 'abc', 'zahlen'];
export const INSTRUMENTS = ['klavier', 'xylophon', 'trommeln', 'bongos', 'gitarre', 'harfe', 'floete', 'orgel', 'geige', 'glockenspiel', 'handpan', 'kalimba'];

const DEFAULTS = {
  vol: { music: 0.5, sfx: 0.8, voice: 1 },
  muted: { music: false, sfx: false, voice: false },
  places: Object.fromEntries(PLACES.map(p => [p, true])),
  season: 'auto',      // auto | spring | summer | autumn | winter
  daytime: 'auto',     // auto | day
  limitMin: 0,         // 0 = keine Begrenzung
  calm: false,         // weniger Bewegung und Partikel
  hints: true,         // sanfte Hinweise bei Untätigkeit

  // Entwicklungsstufen (siehe stages.js). '' = wie global.
  stage: 'entdecken',
  areaStage: {},
  adaptive: true,      // innerhalb der Stufe behutsam anpassen
  progress: {},        // Bereich → { pos, ok, ab, done }

  // Feste Vorgaben der Eltern ('auto' = Stufe entscheidet)
  orchardLevel: 'auto',  // auto | 2 | 3 | 4
  puzzlePieces: 'auto',  // auto | 2 | 4 | 6 | 9 | 12
  memoryPairs: 'auto',   // auto | 2 | 3 | 4 | 6 | 8
  memoryMode: 'auto',    // auto | zuordnen | memory
  numbersMax: 'auto',    // auto | 3 | 5 | 10
  lettersCase: 'auto',   // auto | gross | beide
  lettersExtra: false,   // Ä, Ö, Ü, ß
  lettersMode: 'name',   // name (A wie Apfel) | laut (Aaa – Apfel)
  musicMagic: 'auto',    // auto | an | aus  (Zauber-Modus: jede Taste spielt das Lied weiter)
  instruments: Object.fromEntries(INSTRUMENTS.map(i => [i, true])),

  orchardRounds: 0,      // Obstgarten (v1): abgeschlossene Runden
  drawings: {},          // Malhaus (v1): Bild-ID → { Bereich: Farbe } – wird in die Galerie übernommen
  galleryMigrated: false,

  // Bilderbuch (v2.1)
  books: {},             // Buch-ID → zuletzt gelesene Seite (0 = von vorn)
  bookAutoRead: true,    // Seiten automatisch vorlesen
  bookAutoTurn: false,   // nach dem Vorlesen von selbst umblättern
  bookText: false,       // Erzähltext zum Mitlesen für Eltern einblenden
};

function clone(o) { return JSON.parse(JSON.stringify(o)); }

function merge(base, over) {
  const out = clone(base);
  for (const k of Object.keys(over || {})) {
    if (out[k] && typeof out[k] === 'object' && !Array.isArray(out[k]) && typeof over[k] === 'object') out[k] = { ...out[k], ...over[k] };
    else if (k in out) out[k] = over[k];
  }
  return out;
}

/**
 * Prüft die Ton-Einstellungen und ersetzt nur ungültige Werte (z. B. aus älteren Versionen,
 * abgebrochenem Speichern oder fremden Werten wie "0.5" als Text, null, NaN).
 * Gültige persönliche Werte bleiben unverändert. Gibt die Liste der Reparaturen zurück.
 */
export function sanitizeAudio(st) {
  const fixed = [];
  if (!st.vol || typeof st.vol !== 'object' || Array.isArray(st.vol)) { st.vol = clone(DEFAULTS.vol); fixed.push('Lautstärken fehlten'); }
  if (!st.muted || typeof st.muted !== 'object' || Array.isArray(st.muted)) { st.muted = clone(DEFAULTS.muted); fixed.push('Stummschaltung fehlte'); }
  for (const k of Object.keys(DEFAULTS.vol)) {
    let v = st.vol[k];
    if (typeof v === 'string' && v.trim() !== '' && Number.isFinite(+v)) v = +v;
    if (typeof v !== 'number' || !Number.isFinite(v)) { st.vol[k] = DEFAULTS.vol[k]; fixed.push(`Lautstärke ${k} ungültig`); }
    else if (v < 0 || v > 1) { st.vol[k] = Math.min(1, Math.max(0, v)); fixed.push(`Lautstärke ${k} außerhalb 0–100 %`); }
    else st.vol[k] = v;
    const m = st.muted[k];
    if (typeof m !== 'boolean') { st.muted[k] = m === 'true' || m === 1 ? true : false; fixed.push(`Stummschaltung ${k} ungültig`); }
  }
  for (const k of Object.keys(st.vol)) if (!(k in DEFAULTS.vol)) { delete st.vol[k]; fixed.push(`unbekannter Lautstärke-Eintrag ${k}`); }
  for (const k of Object.keys(st.muted)) if (!(k in DEFAULTS.muted)) { delete st.muted[k]; fixed.push(`unbekannter Stumm-Eintrag ${k}`); }
  for (const k of ['bookAutoRead', 'bookAutoTurn', 'bookText']) {
    if (typeof st[k] !== 'boolean') { st[k] = DEFAULTS[k]; fixed.push(`${k} ungültig`); }
  }
  if (!st.books || typeof st.books !== 'object' || Array.isArray(st.books)) { st.books = {}; fixed.push('Lesezeichen-Liste ungültig'); }
  return fixed;
}

/** Ergebnis der Prüfung beim Laden (für den Diagnosebericht). */
export const loadReport = { fixed: [], storage: 'ok', size: 0 };

let state = (() => {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch (_) { loadReport.storage = 'nicht verfügbar'; }
  loadReport.size = raw ? raw.length : 0;
  let parsed = {};
  if (raw) {
    try { parsed = JSON.parse(raw); } catch (_) { loadReport.storage = 'beschädigt'; parsed = {}; }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) { loadReport.storage = 'beschädigt'; parsed = {}; }
  }
  const st = merge(DEFAULTS, parsed);
  loadReport.fixed = sanitizeAudio(st);
  if (loadReport.fixed.length && raw && loadReport.storage === 'ok') {
    // Nur die reparierten Ton-Werte zurückschreiben; alle anderen Einträge bleiben, wie sie sind.
    try { localStorage.setItem(KEY, JSON.stringify({ ...parsed, ...st })); } catch (_) {}
  }
  return st;
})();

const listeners = new Set();

export const settings = () => state;

export function update(fn) {
  fn(state);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) { /* privat/voll – egal */ }
  listeners.forEach(l => l(state));
}

export function onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

/** Nur die Ton-Einstellungen auf Standard – Spielstände, Bücher, Bilder bleiben. */
export function resetAudioSettings() {
  update(st => { st.vol = clone(DEFAULTS.vol); st.muted = clone(DEFAULTS.muted); });
}
export const audioDefaults = () => ({ vol: clone(DEFAULTS.vol), muted: clone(DEFAULTS.muted) });

/** Prüft und repariert die gespeicherten Ton-Einstellungen. Gibt die Reparaturen zurück. */
export function repairAudioSettings() {
  let fixed = [];
  update(st => { fixed = sanitizeAudio(st); });
  return fixed;
}

/** Liest die gespeicherte Fassung direkt aus dem Speicher (zur Prüfung, ob Speichern klappt). */
export function storedSnapshot() {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) { return undefined; }
}

export function resetAll() {
  state = clone(DEFAULTS);
  try { localStorage.removeItem(KEY); } catch (_) {}
  listeners.forEach(l => l(state));
}

/** Bittet den Browser, die Daten nicht automatisch zu löschen (wo unterstützt). */
export function requestPersistence() {
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (_) {}
}
