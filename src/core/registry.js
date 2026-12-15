// Verzeichnis aller Orte von Tupfelland. Neue Erlebnisbereiche werden hier eingetragen:
// Szene (wird erst beim Betreten geladen), Sprachzeile, Region auf der Karte und Name für Eltern.
// Die Karte, der Elternbereich und die Tests lesen alle aus diesem Verzeichnis.
export const REGIONS = {
  natur: 'Wiesental',
  dorf: 'Tupfs Dorf',
  huegel: 'Spielhügel',
};

export const PLACES = [
  { id: 'garten', label: 'Obstgarten', region: 'natur', voice: 'ort_garten', load: () => import('../scenes/garten.js') },
  { id: 'wiese', label: 'Versteckwiese', region: 'natur', voice: 'ort_wiese', load: () => import('../scenes/wiese.js') },
  { id: 'teich', label: 'Froschteich', region: 'natur', voice: 'ort_teich', load: () => import('../scenes/teich.js') },
  { id: 'buch', label: 'Bilderbuch', region: 'dorf', voice: 'ort_buch', load: () => import('../scenes/buch.js') },
  { id: 'haus', label: 'Tupfs Häuschen', region: 'dorf', voice: 'ort_haus', always: true, load: () => import('../scenes/haus.js') },
  { id: 'musik', label: 'Musikpavillon', region: 'dorf', voice: 'ort_musik', load: () => import('../scenes/musik.js') },
  { id: 'malhaus', label: 'Kreativwerkstatt', region: 'dorf', voice: 'ort_malhaus', load: () => import('../scenes/werkstatt.js') },
  { id: 'puzzle', label: 'Puzzlehaus', region: 'huegel', voice: 'ort_puzzle', load: () => import('../scenes/puzzle.js') },
  { id: 'memory', label: 'Memory-Zelt', region: 'huegel', voice: 'ort_memory', load: () => import('../scenes/memory.js') },
  { id: 'abc', label: 'Buchstabenbaum', region: 'huegel', voice: 'ort_abc', load: () => import('../scenes/abc.js') },
  { id: 'zahlen', label: 'Zahlenzug', region: 'huegel', voice: 'ort_zahlen', load: () => import('../scenes/zahlen.js') },
];

export const place = id => PLACES.find(p => p.id === id);
