// Übernimmt die Erzähltexte aller Bilderbücher (src/books/*.js) nach tools/lines.json.
// Danach: python3 tools/gen_voice.py --model … --only <ids>  (siehe docs/AUDIO.md)
//   node tools/book_lines.mjs          → schreibt lines.json, listet geänderte IDs
//   node tools/book_lines.mjs --check  → meldet nur Abweichungen (Exit-Code 1)
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const linesPath = join(root, 'tools', 'lines.json');
const lines = JSON.parse(readFileSync(linesPath, 'utf8'));
// gleiche Regel wie speakable() in src/books/kit.js
const speakable = t => t.replace(/[„“"»«]/g, '').replace(/\s+/g, ' ').trim();

const changed = [];
for (const f of readdirSync(join(root, 'src', 'books')).filter(f => f.endsWith('.js'))) {
  const src = readFileSync(join(root, 'src', 'books', f), 'utf8');
  const re = /voice:\s*'([a-z0-9_]+)',\s*text:\s*'([^']+)'/g;
  let m;
  while ((m = re.exec(src))) {
    const [, id, text] = m;
    const t = speakable(text);
    if (lines[id] !== t) { changed.push(id); lines[id] = t; }
  }
}
if (process.argv.includes('--check')) {
  if (changed.length) { console.log('Nicht synchron:', changed.join(',')); process.exit(1); }
  console.log('Alle Buchtexte stimmen mit lines.json überein.');
} else {
  writeFileSync(linesPath, JSON.stringify(lines, null, 2) + '\n');
  console.log(changed.length ? changed.join(',') : '(keine Änderungen)');
}
