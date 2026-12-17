// Bücherregal: Verzeichnis aller Geschichten.
// Eine neue Geschichte = ein neues Modul in src/books/ + ein Eintrag hier (Reihenfolge = Regal).
// Die Module werden erst geladen, wenn das Regal sie braucht.
export const BOOKS = [
  { id: 'stern', load: () => import('./stern.js') },
  { id: 'tupfen', load: () => import('./tupfen.js') },
];
