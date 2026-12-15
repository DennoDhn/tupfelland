// Jahreszeit und Tageszeit – Tupfelland folgt der echten Welt draußen vor dem Fenster.
import { mix } from '../art/kit.js';
import { settings } from './settings.js';

export function season(date = new Date()) {
  const s = settings().season;
  if (s !== 'auto') return s;
  const m = date.getMonth(); // 0 = Januar
  if (m >= 2 && m <= 4) return 'spring';
  if (m >= 5 && m <= 7) return 'summer';
  if (m >= 8 && m <= 10) return 'autumn';
  return 'winter';
}

export function phase(date = new Date()) {
  if (settings().daytime === 'day') return 'day';
  const h = date.getHours() + date.getMinutes() / 60;
  if (h >= 6 && h < 9.5) return 'morning';
  if (h >= 9.5 && h < 16.5) return 'day';
  if (h >= 16.5 && h < 19) return 'evening';
  return 'night';
}

export const SKY = {
  morning: ['#F9D8C0', '#FCEBD9', '#CFE6EE'],
  day: ['#A9D7EE', '#CDE9F2', '#F4F1E4'],
  evening: ['#8E86C8', '#E7A7B2', '#FBD3A6'],
  night: ['#232B5C', '#3A3F7A', '#6B5E96'],
};

const GROUND = {
  spring: { far: '#BFDDB0', mid: '#9CCB8E', near: '#7DB877', front: '#69A86C', tree: '#7DB877', tree2: '#A8D38E', accent: '#F4A6B8' },
  summer: { far: '#AFD39C', mid: '#8CC27E', near: '#6FAE6C', front: '#5C9E5F', tree: '#5E9E62', tree2: '#86BF73', accent: '#F7D774' },
  autumn: { far: '#E2CE96', mid: '#CDB574', near: '#B9A15E', front: '#A38E52', tree: '#E39150', tree2: '#F2B65A', accent: '#E06C4E' },
  winter: { far: '#EEF3FA', mid: '#DDE7F3', near: '#CCDBEC', front: '#BCCFE4', tree: '#6C9A7E', tree2: '#86B095', accent: '#FFFFFF' },
};

/** Farben einer Szene je Jahreszeit; nachts abgedunkelt und bläulich. */
export function groundColors(se = season(), ph = phase()) {
  const g = { ...GROUND[se] };
  const shade = ph === 'night' ? 0.55 : ph === 'evening' ? 0.18 : 0;
  if (shade) for (const k of Object.keys(g)) g[k] = mix(g[k], '#2E3866', shade);
  return g;
}

export function isDark(ph = phase()) { return ph === 'night'; }

/** Hilfsfarbe: tagsüber unverändert, nachts abgedunkelt. */
export function tint(color, ph = phase()) {
  return ph === 'night' ? mix(color, '#2E3866', 0.5) : ph === 'evening' ? mix(color, '#7A5A8C', 0.12) : color;
}
