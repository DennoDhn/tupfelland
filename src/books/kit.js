// Bausteine für Bilderbuch-Seiten.
//
// Eine Geschichte ist ein Modul mit `export default { id, title, titleVoice, cover, pages }`.
// Jede Seite beschreibt:
//   voice  – Sprachdatei der Erzählung (audio/voice/<voice>.mp3)
//   text   – der Erzähltext (Quelle für tools/book_lines.mjs → tools/lines.json → Piper)
//   mood   – { theme, amb, night, fx }: Musikthema, Atmosphäre und Partikel dieser Seite
//   draw(c)        → { bg, art } als SVG-Strings
//   taps: { name: (el, c) => … }  – Reaktion, wenn das Kind ein Element antippt
//   enter(c)       – optionale Auftritts-Animation
// Antippbare Elemente werden mit T(name, …) gezeichnet; der Leser vergrößert ihre Trefferfläche.

/** Antippbares Element: äußeres <g> positioniert, inneres .ta wird animiert. */
export const T = (name, inner, x, y, s = 1, cls = '') =>
  `<g transform="translate(${r(x)} ${r(y)}) scale(${s})"><g class="tap" data-tap="${name}"><g class="ta ${cls}">${inner}</g></g></g>`;

/** Nicht antippbares Element an Position. */
export const at = (x, y, s, inner, cls = '') =>
  `<g transform="translate(${r(x)} ${r(y)}) scale(${s})">${cls ? `<g class="${cls}">${inner}</g>` : inner}</g>`;

const r = v => Math.round(v * 10) / 10;

/** Text für die Sprachausgabe: Anführungszeichen und Gedankenstriche weglassen. */
export const speakable = t => t.replace(/[„“"»«]/g, '').replace(/\s+/g, ' ').trim();
