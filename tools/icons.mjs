// Erzeugt das App-Icon (SVG) und die PNG-Varianten. Aufruf: node tools/icons.mjs
import { writeFileSync } from 'node:fs';
import { tupf } from '../src/art/characters.js';
import { SHARED_DEFS } from '../src/art/defs.js';

const svg = (maskable) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs>${SHARED_DEFS}
<linearGradient id="bgi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE3F2"/><stop offset=".62" stop-color="#FCEBD9"/><stop offset="1" stop-color="#FBE3CC"/></linearGradient></defs>
<rect width="512" height="512" ${maskable ? '' : 'rx="112"'} fill="url(#bgi)"/>
<path d="M-20 400Q130 340 260 380T540 370V540H-20Z" fill="#9CCB8E"/>
<path d="M-20 400Q130 340 260 380T540 370V540H-20Z" fill="url(#p-dots)"/>
<circle cx="400" cy="112" r="44" fill="#FFE07A" opacity=".95"/>
<g transform="translate(256 ${maskable ? 392 : 408}) scale(${maskable ? 1.55 : 1.85})">${tupf()}</g>
</svg>`;
writeFileSync(new URL('../icons/icon.svg', import.meta.url), svg(false));
writeFileSync(new URL('../icons/icon-maskable.svg', import.meta.url), svg(true));
console.log('SVG-Icons geschrieben');
