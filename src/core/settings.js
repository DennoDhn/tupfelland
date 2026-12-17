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

let state = (() => {
  try { return merge(DEFAULTS, JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch (_) { return clone(DEFAULTS); }
})();

const listeners = new Set();

export const settings = () => state;

export function update(fn) {
  fn(state);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) { /* privat/voll – egal */ }
  listeners.forEach(l => l(state));
}

export function onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function resetAll() {
  state = clone(DEFAULTS);
  try { localStorage.removeItem(KEY); } catch (_) {}
  listeners.forEach(l => l(state));
}

/** Bittet den Browser, die Daten nicht automatisch zu löschen (wo unterstützt). */
export function requestPersistence() {
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (_) {}
}
