// Ausmalbilder für das Malhaus (Koordinaten 0–800).
// Jede Fläche ist ein eigener, großer Bereich – ideal für kleine Finger.
// regions: [id, svg-Element-Markup]; ink: nicht ausmalbare Details (Augen, Linien).
const INK = '#4A3B5C';

const TUPF_BODY = 'M0 -132C42 -132 64 -86 64 -50C64 -16 36 0 0 0C-36 0 -64 -16 -64 -50C-64 -86 -42 -132 0 -132Z';

export const PICTURES = [
  {
    id: 'tupf',
    regions: [
      ['bg', '<rect x="0" y="0" width="800" height="800" rx="36"/>'],
      ['sun', '<circle cx="660" cy="140" r="72"/>'],
      ['hill', '<path d="M0 620Q200 540 400 600Q600 660 800 590V800H0Z"/>'],
      ['footL', '<ellipse cx="340" cy="650" rx="52" ry="26"/>'],
      ['footR', '<ellipse cx="460" cy="650" rx="52" ry="26"/>'],
      ['body', `<path d="${TUPF_BODY}" transform="translate(400 655) scale(2.75)"/>`],
      ['leafL', '<path d="M398 270C360 210 280 206 250 250C300 282 360 290 398 270Z"/>'],
      ['leafR', '<path d="M404 270C430 214 500 206 526 240C490 274 440 284 404 270Z"/>'],
      ['cheekL', '<ellipse cx="300" cy="505" rx="30" ry="19"/>'],
      ['cheekR', '<ellipse cx="500" cy="505" rx="30" ry="19"/>'],
    ],
    ink: `<path d="M400 292V270" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <ellipse cx="348" cy="450" rx="22" ry="27" fill="${INK}"/><circle cx="356" cy="440" r="8" fill="#fff"/>
      <ellipse cx="452" cy="450" rx="22" ry="27" fill="${INK}"/><circle cx="460" cy="440" r="8" fill="#fff"/>
      <path d="M372 512Q400 545 428 512" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/>`,
  },
  {
    id: 'fisch',
    regions: [
      ['bg', '<rect x="0" y="0" width="800" height="800" rx="36"/>'],
      ['weed', '<path d="M640 800C600 700 690 650 640 540C710 630 650 700 700 800Z"/>'],
      ['weed2', '<path d="M90 800C60 720 130 690 100 610C150 690 110 730 140 800Z"/>'],
      ['finTop', '<path d="M300 290Q380 160 480 280Z"/>'],
      ['finBot', '<path d="M330 520Q380 620 450 525Z"/>'],
      ['tail', '<path d="M580 400L720 290Q680 400 720 510Z"/>'],
      ['body', '<path d="M150 400C200 250 520 230 600 400C520 570 200 550 150 400Z"/>'],
      ['stripe1', '<path d="M330 262C308 330 308 470 330 538L378 545C358 470 358 330 378 255Z"/>'],
      ['stripe2', '<path d="M450 262C430 330 430 470 450 538L494 528C478 470 478 330 494 272Z"/>'],
      ['bub1', '<circle cx="150" cy="210" r="34"/>'],
      ['bub2', '<circle cx="220" cy="130" r="24"/>'],
      ['bub3', '<circle cx="130" cy="100" r="16"/>'],
    ],
    ink: `<circle cx="245" cy="372" r="24" fill="${INK}"/><circle cx="253" cy="363" r="8" fill="#fff"/>
      <path d="M180 430Q200 445 222 432" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  },
  {
    id: 'schmetterling',
    regions: [
      ['bg', '<rect x="0" y="0" width="800" height="800" rx="36"/>'],
      ['flower', '<circle cx="400" cy="740" r="46"/>'],
      ['wingUL', '<path d="M392 390C300 150 100 140 110 300C120 410 300 430 392 410Z"/>'],
      ['wingUR', '<path d="M408 390C500 150 700 140 690 300C680 410 500 430 408 410Z"/>'],
      ['wingLL', '<path d="M392 420C300 430 160 470 190 600C220 690 360 610 392 440Z"/>'],
      ['wingLR', '<path d="M408 420C500 430 640 470 610 600C580 690 440 610 408 440Z"/>'],
      ['spotUL', '<circle cx="230" cy="290" r="44"/>'],
      ['spotUR', '<circle cx="570" cy="290" r="44"/>'],
      ['spotLL', '<circle cx="290" cy="550" r="30"/>'],
      ['spotLR', '<circle cx="510" cy="550" r="30"/>'],
      ['body', '<path d="M400 250C430 250 432 300 430 420C428 560 420 600 400 600C380 600 372 560 370 420C368 300 370 250 400 250Z"/>'],
      ['antL', '<circle cx="330" cy="170" r="20"/>'],
      ['antR', '<circle cx="470" cy="170" r="20"/>'],
    ],
    ink: `<path d="M388 258Q360 200 338 182M412 258Q440 200 462 182" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round"/>
      <circle cx="388" cy="296" r="8" fill="${INK}"/><circle cx="412" cy="296" r="8" fill="${INK}"/>
      <path d="M390 318Q400 328 410 318" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M400 786V800" stroke="${INK}" stroke-width="8"/>`,
  },
  {
    id: 'haus',
    regions: [
      ['bg', '<rect x="0" y="0" width="800" height="800" rx="36"/>'],
      ['sun', '<circle cx="130" cy="130" r="72"/>'],
      ['cloud', '<path d="M540 170C510 170 506 130 536 124C540 90 590 84 606 112C626 84 676 96 672 130C700 134 700 170 676 170Z"/>'],
      ['grass', '<path d="M0 660Q400 600 800 660V800H0Z"/>'],
      ['chimney', '<rect x="500" y="230" width="56" height="110" rx="8"/>'],
      ['wall', '<rect x="220" y="390" width="360" height="290" rx="14"/>'],
      ['roof', '<path d="M170 410L400 210L630 410Z" stroke-linejoin="round"/>'],
      ['door', '<path d="M356 680V570A44 44 0 0 1 444 570V680Z"/>'],
      ['win1', '<rect x="248" y="450" width="80" height="80" rx="14"/>'],
      ['win2', '<rect x="472" y="450" width="80" height="80" rx="14"/>'],
      ['bush', '<path d="M600 690C590 620 650 600 680 630C700 590 770 610 760 660C790 670 780 700 750 700H620C600 700 596 694 600 690Z"/>'],
    ],
    ink: `<path d="M288 450V530M248 490H328M512 450V530M472 490H552" stroke="${INK}" stroke-width="7"/>
      <circle cx="430" cy="630" r="7" fill="${INK}"/>`,
  },
  {
    id: 'blume',
    regions: [
      ['bg', '<rect x="0" y="0" width="800" height="800" rx="36"/>'],
      ['pot', '<path d="M300 650L500 650L470 780L330 780Z"/>'],
      ['rim', '<rect x="276" y="606" width="248" height="52" rx="14"/>'],
      ['stem', '<path d="M392 606C388 500 408 420 396 320L414 320C426 420 406 500 410 606Z"/>'],
      ['leafL', '<path d="M396 520C320 466 254 486 232 520C296 566 360 562 396 520Z"/>'],
      ['leafR', '<path d="M408 460C482 406 546 428 566 460C504 502 444 502 408 460Z"/>'],
      ['p1', '<circle cx="400" cy="155" r="66"/>'],
      ['p2', '<circle cx="490" cy="208" r="66"/>'],
      ['p3', '<circle cx="490" cy="312" r="66"/>'],
      ['p4', '<circle cx="400" cy="365" r="66"/>'],
      ['p5', '<circle cx="310" cy="312" r="66"/>'],
      ['p6', '<circle cx="310" cy="208" r="66"/>'],
      ['center', '<circle cx="400" cy="260" r="64"/>'],
    ],
    ink: `<circle cx="378" cy="250" r="9" fill="${INK}"/><circle cx="422" cy="250" r="9" fill="${INK}"/>
      <path d="M380 278Q400 296 420 278" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  },
  {
    id: 'schnecke',
    regions: [
      ['bg', '<rect x="0" y="0" width="800" height="800" rx="36"/>'],
      ['ground', '<path d="M0 690Q400 650 800 690V800H0Z"/>'],
      ['mushCap', '<path d="M590 470C590 380 760 380 760 470Z"/>'],
      ['mushStem', '<path d="M650 470H700L706 690H644Z"/>'],
      ['body', '<path d="M110 670C96 580 120 470 180 466C246 462 262 560 252 600L560 612C620 616 632 670 580 676L150 680C126 679 114 676 110 670Z"/>'],
      ['shell', '<circle cx="400" cy="450" r="176"/>'],
      ['shell2', '<circle cx="412" cy="440" r="108"/>'],
      ['shell3', '<circle cx="424" cy="432" r="46"/>'],
      ['dot1', '<circle cx="640" cy="430" r="18"/>'],
      ['dot2', '<circle cx="710" cy="420" r="14"/>'],
    ],
    ink: `<path d="M160 476L140 380M200 470L216 372" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="140" cy="372" r="16" fill="${INK}"/><circle cx="216" cy="364" r="16" fill="${INK}"/>
      <circle cx="145" cy="366" r="5" fill="#fff"/><circle cx="221" cy="358" r="5" fill="#fff"/>
      <path d="M160 560Q180 576 200 560" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  },
];

export const PAINTS = [
  { id: 'rot', c: '#E8574A', v: 'c_rot' },
  { id: 'orange', c: '#F39A4C', v: 'c_orange' },
  { id: 'gelb', c: '#F7D04A', v: 'c_gelb' },
  { id: 'gruen', c: '#7DBB5E', v: 'c_gruen' },
  { id: 'blau', c: '#5AA6E0', v: 'c_blau' },
  { id: 'lila', c: '#9B7FD1', v: 'c_lila' },
  { id: 'rosa', c: '#F4A0BE', v: 'c_rosa' },
  { id: 'braun', c: '#A8714E', v: 'c_braun' },
  { id: 'weiss', c: '#FFFFFF', v: 'c_weiss' },
];
