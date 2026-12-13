// Hand-drawn SVG art for FOLDWARD: a paper crane hero, stationery monsters
// built from folded-paper polygons, and a small icon set for card faces.
// Everything is generated here as strings — no image files, no downloads.

const INK = '#263238';

function poly(points, fill, opacity = 1) {
  return `<polygon points="${points}" fill="${fill}" fill-opacity="${opacity}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
}
function eye(x, y, r = 4, angry = true) {
  const brow = angry
    ? `<path d="M ${x - r * 2} ${y - r * 2.2} L ${x + r * 1.6} ${y - r * 0.8}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`
    : '';
  return `${brow}<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#fff"/>`;
}
function teeth(x, y, n, w = 9, h = 12, flip = false) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const tx = x + i * w;
    out += flip
      ? poly(`${tx},${y} ${tx + w},${y} ${tx + w / 2},${y - h}`, '#fffdf4')
      : poly(`${tx},${y} ${tx + w},${y} ${tx + w / 2},${y + h}`, '#fffdf4');
  }
  return out;
}

// The hero: a white origami crane with a coral scarf, facing right.
export function craneSvg(size = 180) {
  return `<svg viewBox="0 0 200 170" width="${size}" height="${size * 0.85}" aria-label="paper crane">
    ${poly('30,120 95,78 120,128 62,142', '#fdfaf0')}
    ${poly('95,78 150,30 128,96 120,128', '#f3ead2')}
    ${poly('62,142 120,128 96,152', '#e7dcc0')}
    ${poly('30,120 8,86 58,104', '#f3ead2')}
    ${poly('128,96 168,58 186,66 150,92', '#fdfaf0')}
    ${poly('186,66 198,72 184,78', '#d9a441')}
    ${poly('104,92 138,84 130,104 108,108', '#c8463f')}
    ${poly('108,108 96,140 118,112', '#a83a34')}
    ${eye(168, 66, 3.4, false)}
    <circle cx="158" cy="76" r="5" fill="#f2b8a0" fill-opacity="0.8"/>
  </svg>`;
}

const MONSTERS = {
  bunny: (hue) => `
    ${poly('62,18 78,8 84,58 66,66', hue)}${poly('112,14 128,22 118,64 102,58', hue)}
    ${poly('52,66 140,60 152,122 96,146 44,120', hue)}
    ${poly('70,146 84,146 78,160', '#fdfaf0')}${poly('104,146 118,146 112,160', '#fdfaf0')}
    ${eye(80, 96, 5)}${eye(116, 94, 5)}
    <ellipse cx="98" cy="116" rx="7" ry="5" fill="#c8463f"/>`,
  spill: (hue) => `
    ${poly('30,138 52,86 92,58 138,72 162,118 150,144 60,150', hue)}
    ${poly('52,86 92,58 104,96 70,116', '#96683f')}
    <path d="M60 70 q4 -22 14 -26 M104 58 q2 -20 12 -26" stroke="#b08968" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${eye(84, 104, 5)}${eye(120, 102, 5)}
    <path d="M84 130 q18 10 36 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  pencil: (hue) => `
    ${poly('78,10 112,10 112,104 78,104', hue)}
    ${poly('78,104 112,104 95,140', '#f3ead2')}${poly('88,122 102,122 95,140', INK)}
    ${poly('78,10 112,10 112,28 78,28', '#c8463f')}
    ${poly('112,52 150,34 142,66 112,72', '#e0a458')}${poly('78,66 44,52 50,84 78,84', '#e0a458')}
    ${eye(95, 56, 5)}
    <path d="M82 84 q13 8 26 0" stroke="${INK}" stroke-width="4" fill="none"/>`,
  tape: (hue) => `
    <circle cx="96" cy="92" r="56" fill="${hue}" stroke="${INK}" stroke-width="3"/>
    <circle cx="96" cy="92" r="26" fill="#fdf6e0" stroke="${INK}" stroke-width="3"/>
    ${poly('140,60 182,44 176,78 146,88', '#efe3b8')}
    ${eye(80, 84, 5)}${eye(114, 84, 5)}
    ${teeth(78, 116, 4, 10, 11)}`,
  pen: (hue) => `
    ${poly('70,8 104,8 112,96 62,96', hue)}
    ${poly('62,96 112,96 87,150', '#d9a441')}${poly('80,124 94,124 87,150', INK)}
    ${poly('104,30 146,14 140,52 108,58', '#a83a34')}
    ${eye(80, 58, 5)}${eye(100, 56, 4)}
    <path d="M72 80 l34 6" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  hydra: (hue) => `
    ${poly('36,150 44,92 78,92 82,150', hue)}${poly('82,150 86,70 122,70 124,150', hue)}
    ${poly('124,150 130,96 162,96 164,150', hue)}
    <circle cx="61" cy="108" r="9" fill="#fdfaf0" stroke="${INK}" stroke-width="3"/>
    <circle cx="104" cy="88" r="9" fill="#fdfaf0" stroke="${INK}" stroke-width="3"/>
    <circle cx="146" cy="112" r="9" fill="#fdfaf0" stroke="${INK}" stroke-width="3"/>
    ${eye(61, 78, 4.5)}${eye(104, 56, 4.5)}${eye(146, 82, 4.5)}`,
  golem: (hue) => `
    ${poly('48,52 148,44 162,140 40,146', hue)}
    ${poly('70,18 126,14 140,48 58,52', '#f5efdd')}
    ${poly('40,84 8,116 26,134 46,112', hue)}${poly('160,80 190,104 176,128 154,106', hue)}
    ${eye(84, 34, 4.5)}${eye(112, 32, 4.5)}
    <path d="M78 128 q22 -12 44 0" stroke="${INK}" stroke-width="4" fill="none"/>
    <circle cx="66" cy="92" r="7" fill="#fff" fill-opacity="0.55"/><circle cx="132" cy="104" r="9" fill="#fff" fill-opacity="0.45"/>`,
  stapler: (hue) => `
    ${poly('24,118 168,104 178,132 30,144', '#37474f')}
    ${poly('30,104 60,52 158,44 172,102', hue)}
    ${poly('60,52 158,44 150,72 66,78', '#78909c')}
    ${teeth(120, 104, 5, 11, 15)}
    ${eye(96, 62, 5.5)}
    <circle cx="52" cy="96" r="7" fill="#d9a441" stroke="${INK}" stroke-width="2.5"/>`,
  bat: (hue) => `
    ${poly('96,60 30,26 44,84 12,96 58,116 96,102', hue)}
    ${poly('104,60 170,26 156,84 188,96 142,116 104,102', hue)}
    ${poly('76,52 124,52 130,118 100,140 70,118', '#7768b8')}
    ${poly('80,52 72,26 94,42', hue)}${poly('120,52 128,26 106,42', hue)}
    ${eye(88, 82, 4.5)}${eye(112, 82, 4.5)}
    ${teeth(88, 106, 3, 9, 13)}`,
  calc: (hue) => `
    ${poly('52,16 148,16 156,150 44,150', hue)}
    <rect x="64" y="30" width="72" height="30" rx="4" fill="#b8e6c9" stroke="${INK}" stroke-width="3"/>
    <text x="128" y="53" font-size="21" font-weight="bold" text-anchor="end" fill="${INK}" font-family="monospace">÷0!</text>
    ${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) =>
      `<rect x="${62 + c * 21}" y="${74 + r * 24}" width="16" height="17" rx="3" fill="${c === 3 ? '#c8463f' : '#eceff1'}" stroke="${INK}" stroke-width="2"/>`).join('')).join('')}
    ${eye(76, 45, 3.6)}`,
  lamp: (hue) => `
    ${poly('62,24 140,16 160,84 84,98', hue)}
    ${poly('84,98 160,84 146,112 96,120', '#f2c14e')}
    <circle cx="118" cy="104" r="17" fill="#fff3c4" stroke="${INK}" stroke-width="3"/>
    ${poly('96,118 66,158 44,158 78,110', '#546e7a')}
    ${poly('30,158 96,158 104,168 24,168', '#37474f')}
    ${eye(104, 56, 5)}${eye(134, 52, 5)}`,
  wyrm: (hue) => `
    ${poly('30,140 40,84 96,66 150,84 162,140', '#8d5a3b')}
    ${poly('42,132 48,92 96,78 144,92 150,132', '#fdf6e0')}
    ${poly('96,78 96,132', '#e7dcc0')}
    ${poly('70,66 84,30 104,52 122,28 130,68 100,82', hue)}
    ${eye(92, 58, 4.5)}${eye(114, 56, 4.5)}
    ${teeth(84, 76, 4, 9, 11)}`,
  shredder: (hue) => `
    ${poly('34,58 166,58 176,150 24,150', hue)}
    ${poly('44,30 156,30 166,58 34,58', '#455a64')}
    <rect x="56" y="42" width="88" height="9" rx="4" fill="#10181c"/>
    ${poly('58,42 76,10 92,40', '#fdfaf0')}${poly('104,40 126,14 136,42', '#f3ead2')}
    ${eye(72, 88, 6)}${eye(128, 88, 6)}
    ${teeth(56, 118, 8, 11, 16)}
    ${teeth(62, 150, 7, 11, 13, true)}
    <circle cx="100" cy="70" r="6" fill="#c8463f" stroke="${INK}" stroke-width="2.5"/>`,
  confetti: (hue) => `
    ${poly('60,44 108,30 122,84 74,104', '#f2c14e')}
    ${poly('96,86 146,70 150,122 104,132', hue)}
    ${poly('44,100 84,92 88,138 48,142', '#1f7a72')}
    ${eye(88, 66, 4)}${eye(122, 102, 4)}`,
};

export function monsterSvg(art, hue, size = 170) {
  const draw = MONSTERS[art] ?? MONSTERS.bunny;
  return `<svg viewBox="0 0 200 175" width="${size}" height="${size * 0.875}" aria-label="${art}">${draw(hue)}</svg>`;
}

// Small glyphs for card faces and relic chips, drawn on a 48x48 grid.
const ICONS = {
  scissors: '<circle cx="14" cy="34" r="6"/><circle cx="14" cy="14" r="6"/><path d="M18 30 L40 10 M18 18 L40 38"/>',
  fold: '<path d="M8 40 L24 8 L40 40 Z"/><path d="M24 8 L24 40"/>',
  dart: '<path d="M6 42 L38 10"/><path d="M38 10 l-12 2 M38 10 l-2 12"/><circle cx="12" cy="36" r="4"/>',
  plane: '<path d="M6 24 L42 8 L28 40 L22 30 Z"/><path d="M22 30 L42 8"/>',
  glue: '<path d="M18 42 L18 20 L30 20 L30 42 Z"/><path d="M20 20 L24 8 L28 20"/>',
  blot: '<path d="M24 6 q14 16 14 26 a14 12 0 1 1 -28 0 q0 -10 14 -26Z"/>',
  fan: '<path d="M24 42 L8 14 M24 42 L24 8 M24 42 L40 14"/><path d="M8 14 q16 -8 32 0"/>',
  blade: '<path d="M10 38 L34 10 q6 2 4 8 L18 40 Z"/><path d="M10 38 l-3 5"/>',
  cut: '<path d="M8 40 q16 -22 32 -32"/><path d="M14 42 q10 -8 12 -20"/>',
  shield: '<path d="M24 6 L40 12 L40 26 q0 12 -16 16 q-16 -4 -16 -16 L8 12 Z"/>',
  pencil: '<path d="M12 36 L34 12 l6 6 L18 42 l-8 2 Z"/>',
  tape: '<circle cx="24" cy="24" r="15"/><circle cx="24" cy="24" r="6"/><path d="M37 14 L44 8"/>',
  wall: '<path d="M8 40 L8 16 L18 16 L18 10 L30 10 L30 16 L40 16 L40 40 Z"/>',
  draft: '<rect x="10" y="8" width="28" height="34" rx="2"/><path d="M16 18 h16 M16 26 h16 M16 34 h10"/>',
  mark: '<path d="M16 6 h16 v36 l-8 -8 l-8 8 Z"/>',
  pen: '<path d="M14 42 L30 8 l8 4 L24 42 Z"/><circle cx="27" cy="30" r="3"/>',
  lens: '<circle cx="20" cy="20" r="12"/><path d="M29 29 L42 42"/>',
  book: '<path d="M10 8 q14 -4 14 4 v28 q0 -8 -14 -4 Z"/><path d="M38 8 q-14 -4 -14 4 v28 q0 -8 14 -4 Z"/>',
  claw: '<path d="M12 8 q4 18 -2 30 M24 6 q4 20 0 34 M36 8 q4 18 2 30"/>',
  crumple: '<path d="M14 12 l12 -5 l10 8 l4 14 l-8 11 l-15 1 l-9 -11 Z"/><path d="M14 12 l10 12 l16 -9 M24 24 l-2 17"/>',
  crane: '<path d="M6 34 L24 16 L34 6 L30 22 L44 30 L26 32 L16 42 L18 30 Z"/>',
  clip: '<path d="M32 40 a10 10 0 0 1 -20 0 L12 16 a6 6 0 0 1 12 0 l0 20 a3 3 0 0 1 -6 0 L18 20"/>',
  seal: '<circle cx="24" cy="20" r="12"/><path d="M17 29 L13 43 l11 -6 l11 6 l-4 -14"/>',
};

export function iconSvg(name, size = 44, color = '#263238') {
  const body = ICONS[name] ?? ICONS.crane;
  return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}
