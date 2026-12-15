// Mitwachsendes Entwicklungssystem – lokal, transparent, ohne Bewertung.
//
// Vier Stufen dienen nur als Orientierung. Eltern wählen eine Stufe (global oder je Bereich).
// Innerhalb des Bandes einer Stufe passt Tupfelland das Angebot behutsam an:
//   * nach drei vollständig gespielten Runden kommt ein klein wenig mehr (z. B. 4 statt 2 Puzzleteile),
//   * wird ein Spiel zweimal hintereinander vorzeitig verlassen, wird es wieder etwas leichter.
// Das Kind sieht davon nichts: keine Sterne, keine Level-Anzeige, kein „Geschafft!“-Druck.
// Gespeichert werden nur diese Zähler – keine Zeiten, keine Fehlerlisten, keine Verläufe.
import { settings, update } from './settings.js';

export const STAGES = [
  { id: 'entdecken', label: 'Entdecken', age: 'ungefähr 2–3 Jahre', text: 'Große Teile, wenige Dinge gleichzeitig, viel Klang und Bewegung.' },
  { id: 'verstehen', label: 'Verstehen', age: 'ungefähr 3–4 Jahre', text: 'Etwas mehr Auswahl, erstes Zuordnen und Wiedererkennen.' },
  { id: 'ausprobieren', label: 'Ausprobieren', age: 'ungefähr 4–5 Jahre', text: 'Mehr Teile und Paare, Nachzeichnen, kleine und große Buchstaben.' },
  { id: 'lernen', label: 'Lernen', age: 'ungefähr 5–6 Jahre', text: 'Alle Inhalte, größere Mengen, Vergleichen und Laute.' },
];

/**
 * Bereiche mit ihren Bändern je Stufe. Jedes Band ist eine geordnete Liste von Angeboten,
 * zwischen denen die Anpassung wandert. `fixed` nennt die Elterneinstellung, die alles überstimmt.
 */
export const AREAS = {
  puzzle: { label: 'Puzzle', unit: 'Teile', fixed: 'puzzlePieces', bands: [[2, 4], [4, 6], [6, 9], [9, 12]] },
  memory: { label: 'Memory', unit: 'Paare', fixed: 'memoryPairs', bands: [[2, 3], [3, 4], [4, 6], [6, 8]] },
  zahlen: { label: 'Zahlenzug', unit: 'bis', fixed: 'numbersMax', bands: [[3], [3, 5], [5, 10], [10]] },
  abc: { label: 'Buchstabenbaum', unit: '', bands: [['schauen'], ['schauen', 'finden'], ['finden', 'zeichnen'], ['zeichnen', 'paare']] },
  garten: { label: 'Obstgarten', unit: 'Sorten', fixed: 'orchardLevel', bands: [[2, 3], [2, 3, 4], [3, 4], [4]] },
  werkstatt: { label: 'Kreativwerkstatt', unit: '', bands: [['einfach'], ['einfach', 'mehr'], ['alle'], ['alle']] },
  musik: { label: 'Musikpavillon', unit: '', bands: [['zauber'], ['zauber', 'frei'], ['frei'], ['frei']] },
};

export function stageIndex(area) {
  const s = settings();
  const id = (area && s.areaStage[area]) || s.stage;
  const i = STAGES.findIndex(x => x.id === id);
  return i < 0 ? 0 : i;
}

export function band(area) {
  return AREAS[area].bands[stageIndex(area)];
}

function prog(area) {
  return settings().progress[area] || { pos: 0, ok: 0, ab: 0, done: 0 };
}

/** Das aktuelle Angebot eines Bereichs (Elternvorgabe > Anpassung innerhalb der Stufe). */
export function level(area) {
  const a = AREAS[area];
  const s = settings();
  if (a.fixed && s[a.fixed] !== 'auto' && s[a.fixed] !== undefined) {
    const v = s[a.fixed];
    return typeof a.bands[0][0] === 'number' ? Number(v) : v;
  }
  const b = band(area);
  if (!s.adaptive) return b[0];
  return b[Math.min(prog(area).pos, b.length - 1)];
}

/**
 * Meldet, wie eine Runde ausging: 'done' (zu Ende gespielt) oder 'left' (vorher verlassen).
 * Es gibt kein „falsch“ – nur, ob das Kind dabeigeblieben ist.
 */
export function report(area, outcome) {
  update(s => {
    const p = { ...prog(area) };
    const b = band(area);
    p.pos = Math.min(p.pos, b.length - 1);
    if (outcome === 'done') {
      p.done = (p.done || 0) + 1;
      p.ok++;
      p.ab = 0;
      if (p.ok >= 3 && p.pos < b.length - 1) { p.pos++; p.ok = 0; }
    } else if (outcome === 'left') {
      p.ab++;
      p.ok = 0;
      if (p.ab >= 2 && p.pos > 0) { p.pos--; p.ab = 0; }
    }
    s.progress = { ...s.progress, [area]: p };
  });
}

/** Für den Elternbereich: verständliche Beschreibung des aktuellen Angebots. */
export function describe(area) {
  const a = AREAS[area];
  const s = settings();
  const st = STAGES[stageIndex(area)];
  const lv = level(area);
  const fixed = a.fixed && s[a.fixed] !== 'auto';
  const b = band(area);
  const p = prog(area);
  let how;
  if (fixed) how = 'fest eingestellt';
  else if (!s.adaptive || b.length < 2) how = 'passend zur Stufe';
  else if (p.pos < b.length - 1) how = `passt sich an (nach ${3 - (p.ok || 0)} weiteren ganzen Runden etwas mehr)`;
  else how = 'höchstes Angebot dieser Stufe';
  return { stage: st, level: lv, how, done: p.done || 0 };
}

export const isStage = (area, min) => stageIndex(area) >= STAGES.findIndex(x => x.id === min);
