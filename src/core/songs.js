// Gemeinfreie deutsche Kinderlieder für den Zauber-Modus und das Nachspielen.
// Noten als Tonstufen in C-Dur relativ zu C (0 = C, 2 = D, 4 = E, 5 = F, 7 = G, 9 = A, 11 = H, 12 = c, -5 = G darunter),
// Dauer in Vierteln. Die Instrumente transponieren in ihre eigene Lage.
const n = (str) => str.trim().split(/\s+/).map(t => {
  const [p, d] = t.split(':');
  return [Number(p), Number(d || 1)];
});

export const SONGS = [
  {
    id: 'entchen', name: 'Alle meine Entchen',
    notes: n('0 2 4 5 7:2 7:2 9 9 9 9 7:4 9 9 9 9 7:4 5 5 5 5 4:2 4:2 2 2 2 2 0:4'),
  },
  {
    id: 'haenschen', name: 'Hänschen klein',
    notes: n('7 4 4:2 5 2 2:2 0 2 4 5 7 7 7:2 7 4 4:2 5 2 2:2 0 4 7 7 0:4'),
  },
  {
    id: 'jakob', name: 'Bruder Jakob',
    notes: n('0 2 4 0 0 2 4 0 4 5 7:2 4 5 7:2 7:0.5 9:0.5 7:0.5 5:0.5 4 0 7:0.5 9:0.5 7:0.5 5:0.5 4 0 0 -5 0:2 0 -5 0:2'),
  },
  {
    id: 'morgen', name: 'Morgen kommt der Weihnachtsmann',
    notes: n('0 0 7 7 9 9 7:2 5 5 4 4 2 2 0:2 7 7 5 5 4 4 2:2 7 7 5 5 4 4 2:2 0 0 7 7 9 9 7:2 5 5 4 4 2 2 0:2'),
  },
];

/** Im Dezember zuerst das Weihnachtslied, sonst die Entchen. */
export function songOrder(date = new Date()) {
  const ids = date.getMonth() === 11 ? ['morgen', 'entchen', 'haenschen', 'jakob'] : ['entchen', 'haenschen', 'jakob', 'morgen'];
  return ids.map(id => SONGS.find(s => s.id === id));
}

/** Tonfarben – auf allen Instrumenten gleich (C rot … H violett). */
export const DEGREE_COLORS = {
  0: '#E8574A', 2: '#F39A4C', 4: '#F2C53D', 5: '#7DBB5E', 7: '#3FAE9E', 9: '#5AA6E0', 11: '#9B7FD1',
};
export function noteColor(midi) {
  const pc = ((Math.round(midi) % 12) + 12) % 12;
  return DEGREE_COLORS[pc] || '#C9B8D9';
}
