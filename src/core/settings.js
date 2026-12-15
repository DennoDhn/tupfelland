// Einstellungen und lokale Spielstände. Alles bleibt auf dem Gerät (localStorage).
// Keine Konten, keine Analyse, keine personenbezogenen Daten.
const KEY = 'tupfelland.v1';

export const PLACES = ['wiese', 'teich', 'malhaus', 'garten', 'buch', 'haus'];

const DEFAULTS = {
  vol: { music: 0.5, sfx: 0.8, voice: 1 },
  muted: { music: false, sfx: false, voice: false },
  places: Object.fromEntries(PLACES.map(p => [p, true])),
  season: 'auto',      // auto | spring | summer | autumn | winter
  daytime: 'auto',     // auto | day
  limitMin: 0,         // 0 = keine Begrenzung
  calm: false,         // weniger Bewegung und Partikel
  orchardLevel: 'auto',// auto | 2 | 3 | 4
  hints: true,         // sanfte Hinweise bei Untätigkeit
  orchardRounds: 0,    // Obstgarten: abgeschlossene Runden (für die behutsame Steigerung)
  drawings: {},        // Malhaus: Bild-ID → { Bereich: Farbe }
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
