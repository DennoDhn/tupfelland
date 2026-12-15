// Gemeinsame Verläufe für alle Szenen. Wird einmalig in ein unsichtbares SVG geschrieben,
// damit jede Szene sie über url(#…) nutzen kann.
export const SHARED_DEFS = `
<radialGradient id="g-tupf" cx=".38" cy=".3" r=".8">
  <stop offset="0" stop-color="#FFD9C2"/><stop offset=".5" stop-color="#FBAA8C"/><stop offset="1" stop-color="#EC7F6C"/>
</radialGradient>
<linearGradient id="g-shade" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#4A3B5C" stop-opacity="0"/><stop offset="1" stop-color="#4A3B5C" stop-opacity=".16"/>
</linearGradient>
<radialGradient id="g-glow">
  <stop offset="0" stop-color="#FFF7C2" stop-opacity=".95"/><stop offset=".4" stop-color="#FFE98A" stop-opacity=".45"/><stop offset="1" stop-color="#FFE98A" stop-opacity="0"/>
</radialGradient>
<radialGradient id="g-softwhite">
  <stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
</radialGradient>
<radialGradient id="g-sun" cx=".42" cy=".4">
  <stop offset="0" stop-color="#FFF8D6"/><stop offset=".6" stop-color="#FFE07A"/><stop offset="1" stop-color="#F9C656"/>
</radialGradient>
<radialGradient id="g-moon" cx=".4" cy=".38">
  <stop offset="0" stop-color="#FFFDF2"/><stop offset="1" stop-color="#F2E6C4"/>
</radialGradient>
<linearGradient id="g-water" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#9ED6E0"/><stop offset="1" stop-color="#5FA7B8"/>
</linearGradient>
<linearGradient id="g-water-night" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#4E5E8C"/><stop offset="1" stop-color="#2E3866"/>
</linearGradient>
<linearGradient id="g-ice" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#E4F3F8"/><stop offset="1" stop-color="#B7DCE8"/>
</linearGradient>
<linearGradient id="g-wood" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#9C6A4E"/><stop offset="1" stop-color="#7D5240"/>
</linearGradient>
<pattern id="p-dots" width="38" height="38" patternUnits="userSpaceOnUse">
  <circle cx="9" cy="9" r="3.2" fill="#fff" opacity=".22"/><circle cx="28" cy="27" r="2.4" fill="#fff" opacity=".16"/>
</pattern>
<pattern id="p-dots-dark" width="44" height="44" patternUnits="userSpaceOnUse">
  <circle cx="10" cy="12" r="3.4" fill="#2F4A3A" opacity=".10"/><circle cx="32" cy="32" r="2.6" fill="#2F4A3A" opacity=".08"/>
</pattern>
`;

export function installDefs() {
  if (document.getElementById('shared-defs')) return;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.id = 'shared-defs';
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.position = 'absolute';
  svg.innerHTML = `<defs>${SHARED_DEFS}</defs>`;
  document.body.prepend(svg);
}
