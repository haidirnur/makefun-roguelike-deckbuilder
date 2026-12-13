// The desk's paper-eating menaces. Each enemy is a small intent machine:
// a weighted list of moves the engine rolls between, never repeating the same
// move three turns running. Move kinds: attack (dmg x hits), block, buff
// (gains Sharp), debuff (applies a status to the crane), summon is boss-only.
// `tier` decides which floors may field the enemy; hp is a [low, high] band
// the engine scales up as the crane climbs the desk.

export const ENEMIES = [
  { id: 'dustbunny', name: 'Dust Bunny', tier: 1, hp: [24, 30], art: 'bunny', hue: '#8d99ae',
    blurb: 'It has eaten a thousand worksheets.',
    moves: [
      { kind: 'attack', dmg: 6, weight: 3, label: 'Nibble' },
      { kind: 'attack', dmg: 4, hits: 2, weight: 2, label: 'Double Nibble' },
      { kind: 'block', amt: 7, weight: 1, label: 'Fluff Up' },
    ] },
  { id: 'coffeespill', name: 'Coffee Spill', tier: 1, hp: [30, 38], art: 'spill', hue: '#7a4a2b',
    blurb: 'Still warm. Still spreading.',
    moves: [
      { kind: 'attack', dmg: 8, weight: 3, label: 'Scalding Splash' },
      { kind: 'debuff', status: 'soaked', amt: 2, weight: 2, label: 'Soak' },
      { kind: 'block', amt: 9, weight: 1, label: 'Puddle Guard' },
    ] },
  { id: 'pencilimp', name: 'Pencil Imp', tier: 1, hp: [22, 28], art: 'pencil', hue: '#e0a458',
    blurb: 'Sharp at both ends, rude in the middle.',
    moves: [
      { kind: 'attack', dmg: 7, weight: 3, label: 'Jab' },
      { kind: 'buff', sharp: 2, weight: 1, label: 'Sharpen' },
      { kind: 'attack', dmg: 3, hits: 3, weight: 2, label: 'Scribble Frenzy' },
    ] },
  { id: 'tapeworm', name: 'Tape Serpent', tier: 1, hp: [34, 42], art: 'tape', hue: '#d9c27a',
    blurb: 'It sticks to everything it loves. It loves paper.',
    moves: [
      { kind: 'attack', dmg: 9, weight: 3, label: 'Sticky Bite' },
      { kind: 'debuff', status: 'crumpled', amt: 2, weight: 2, label: 'Tangle' },
      { kind: 'block', amt: 11, weight: 2, label: 'Coil' },
    ] },
  { id: 'redpen', name: 'Red Pen Wraith', tier: 2, hp: [40, 48], art: 'pen', hue: '#c8463f',
    blurb: 'It marks every fold wrong.',
    moves: [
      { kind: 'attack', dmg: 11, weight: 3, label: 'Correction Slash' },
      { kind: 'attack', dmg: 6, hits: 2, weight: 2, label: 'Underline Twice' },
      { kind: 'debuff', status: 'crumpled', amt: 2, weight: 2, label: 'See Me After Class' },
    ] },
  { id: 'holepunch', name: 'Hole-Punch Hydra', tier: 2, hp: [48, 56], art: 'hydra', hue: '#4a6fa5',
    blurb: 'Three jaws, one binder ring.',
    moves: [
      { kind: 'attack', dmg: 5, hits: 3, weight: 3, label: 'Triple Punch' },
      { kind: 'attack', dmg: 14, weight: 2, label: 'Binder Bite' },
      { kind: 'buff', sharp: 2, weight: 1, label: 'Reload Confetti' },
    ] },
  { id: 'gluegolem', name: 'Glue Golem', tier: 2, hp: [58, 68], art: 'golem', hue: '#e8e3d3',
    blurb: 'Slow, patient, and permanently tacky.',
    moves: [
      { kind: 'attack', dmg: 13, weight: 3, label: 'Slam' },
      { kind: 'block', amt: 16, weight: 2, label: 'Set Hard' },
      { kind: 'debuff', status: 'soaked', amt: 2, weight: 1, label: 'Sticky Splash' },
    ] },
  { id: 'stapler', name: 'Stapler Snapper', tier: 2, hp: [44, 52], art: 'stapler', hue: '#546e7a',
    blurb: 'It only ever says one word: KA-CHUNK.',
    moves: [
      { kind: 'attack', dmg: 16, weight: 2, label: 'KA-CHUNK' },
      { kind: 'attack', dmg: 8, weight: 3, label: 'Snap' },
      { kind: 'block', amt: 10, weight: 1, label: 'Reload' },
    ] },
  { id: 'origamibat', name: 'Origami Bat', tier: 2, hp: [30, 38], art: 'bat', hue: '#5b4a9e',
    blurb: 'Folded from a detention slip.',
    moves: [
      { kind: 'attack', dmg: 6, hits: 2, weight: 3, label: 'Wing Slaps' },
      { kind: 'debuff', status: 'soaked', amt: 2, weight: 2, label: 'Ink Screech' },
      { kind: 'attack', dmg: 12, weight: 2, label: 'Dive Bomb' },
    ] },

  // ---- elites ----
  { id: 'calculator', name: 'Cursed Calculator', tier: 3, elite: true, hp: [80, 90], art: 'calc', hue: '#37474f',
    blurb: 'It has already divided you by zero.',
    moves: [
      { kind: 'attack', dmg: 9, hits: 2, weight: 3, label: 'Double Entry' },
      { kind: 'buff', sharp: 3, weight: 1, label: 'Compound Interest' },
      { kind: 'attack', dmg: 20, weight: 2, label: 'Final Total' },
      { kind: 'block', amt: 15, weight: 1, label: 'Clear Memory' },
    ] },
  { id: 'lamplurker', name: 'Desk Lamp Lurker', tier: 3, elite: true, hp: [74, 84], art: 'lamp', hue: '#d9a441',
    blurb: 'It burns whatever it looks at.',
    moves: [
      { kind: 'attack', dmg: 15, weight: 3, label: 'Scorch Beam' },
      { kind: 'debuff', status: 'soaked', amt: 3, weight: 2, label: 'Blinding Glare' },
      { kind: 'attack', dmg: 7, hits: 3, weight: 2, label: 'Flicker Barrage' },
    ] },
  { id: 'bookwyrm', name: 'Book Wyrm', tier: 3, elite: true, hp: [90, 102], art: 'wyrm', hue: '#2e7d5b',
    blurb: 'It lives between chapters and eats the endings.',
    moves: [
      { kind: 'attack', dmg: 18, weight: 3, label: 'Chapter Bite' },
      { kind: 'block', amt: 20, weight: 2, label: 'Close the Cover' },
      { kind: 'attack', dmg: 8, hits: 2, weight: 2, label: 'Page Rips' },
      { kind: 'buff', sharp: 2, weight: 1, label: 'Dog-Ear Rage' },
    ] },

  // ---- the boss ----
  { id: 'archshredder', name: 'THE ARCH-SHREDDER', tier: 4, boss: true, hp: [155, 155], art: 'shredder', hue: '#263238',
    blurb: 'Every document fears the slot. The slot fears nothing.',
    moves: [
      { kind: 'attack', dmg: 11, hits: 2, weight: 3, label: 'Cross-Cut' },
      { kind: 'attack', dmg: 22, weight: 2, label: 'Feed the Slot' },
      { kind: 'summon', weight: 1, label: 'Spit Confetti Minions' },
      { kind: 'buff', sharp: 2, weight: 1, label: 'Sharpen Blades' },
      { kind: 'block', amt: 22, weight: 1, label: 'Steel Housing' },
    ] },
  { id: 'confetti', name: 'Confetti Minion', tier: 4, hp: [16, 20], art: 'confetti', hue: '#c8463f',
    blurb: 'A document, briefly.',
    moves: [
      { kind: 'attack', dmg: 6, weight: 3, label: 'Paper Swarm' },
      { kind: 'attack', dmg: 9, weight: 1, label: 'Sharp Edge' },
    ] },
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

// Encounter tables by floor band. Each entry is a list of enemy ids.
export const ENCOUNTERS = {
  early: [
    ['dustbunny'], ['pencilimp'], ['coffeespill'], ['dustbunny', 'pencilimp'],
    ['tapeworm'], ['pencilimp', 'pencilimp'],
  ],
  mid: [
    ['redpen'], ['holepunch'], ['stapler'], ['origamibat', 'dustbunny'],
    ['gluegolem'], ['coffeespill', 'pencilimp'], ['origamibat', 'origamibat'],
    ['tapeworm', 'pencilimp'],
  ],
  late: [
    ['redpen', 'origamibat'], ['holepunch', 'pencilimp'], ['gluegolem', 'dustbunny'],
    ['stapler', 'origamibat'], ['redpen', 'coffeespill'], ['holepunch', 'holepunch'],
  ],
  elite: [['calculator'], ['lamplurker'], ['bookwyrm']],
  boss: [['archshredder']],
};

export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ENCOUNTERS.boss[0].slice();
  if (kind === 'elite') return rng.pick(ENCOUNTERS.elite).slice();
  const band = floor <= 2 ? 'early' : floor <= 5 ? 'mid' : 'late';
  return rng.pick(ENCOUNTERS[band]).slice();
}

// Human-readable intent, shown above every enemy before it acts.
export function intentText(move, sharp = 0) {
  if (!move) return '';
  switch (move.kind) {
    case 'attack': {
      const per = move.dmg + sharp;
      return move.hits > 1 ? `⚔ ${per}×${move.hits}` : `⚔ ${per}`;
    }
    case 'block': return `🛡 ${move.amt}`;
    case 'buff': return `▲ +${move.sharp} Sharp`;
    case 'debuff': return move.status === 'soaked' ? `💧 Soak ${move.amt}` : `🌀 Crumple ${move.amt}`;
    case 'summon': return '✦ Summon';
    default: return move.label;
  }
}
