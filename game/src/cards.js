// The card pool of FOLDWARD: folds, cuts and ink tricks a paper crane can
// learn. Cards are plain data; engine.js interprets the fx block, ui.js paints
// the face. fx keys: dmg/hits (per hit), block, draw, energy, soaked (target
// takes +50% damage), crumpled (target deals 25% less), rot (ink damage each
// turn), sharp (+damage on attacks), stiff (+block on skills), heal, gold,
// selfHurt, exhaust (card leaves the fight), retain (stays in hand),
// vulnerableSelf-freebies like blockNext (block at next turn start).
// `up` overrides fields for the upgraded (+) version of the card.

export const CARD_TYPES = {
  attack: { label: 'Attack', band: '#c8463f', ink: '#fff7ea' },
  skill: { label: 'Skill', band: '#1f7a72', ink: '#eafff8' },
  power: { label: 'Power', band: '#5b4a9e', ink: '#f1edff' },
};

export const CARDS = [
  // ---- starter deck ----
  { id: 'snip', name: 'Snip', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', art: 'scissors',
    text: 'Deal 7 damage.', fx: { dmg: 7 }, up: { text: 'Deal 10 damage.', fx: { dmg: 10 } } },
  { id: 'crease', name: 'Crease Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'self', art: 'fold',
    text: 'Gain 6 Block.', fx: { block: 6 }, up: { text: 'Gain 9 Block.', fx: { block: 9 } } },
  { id: 'inkdart', name: 'Ink Dart', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', art: 'dart',
    text: 'Deal 4 damage. Apply 2 Soaked.', fx: { dmg: 4, soaked: 2 },
    up: { text: 'Deal 6 damage. Apply 3 Soaked.', fx: { dmg: 6, soaked: 3 } } },

  // ---- common attacks ----
  { id: 'paperplane', name: 'Paper Plane', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', art: 'plane',
    text: 'Deal 4 damage. Draw 1 card.', fx: { dmg: 4, draw: 1 },
    up: { text: 'Deal 6 damage. Draw 1 card.', fx: { dmg: 6, draw: 1 } } },
  { id: 'doublefold', name: 'Double Fold', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'fold',
    text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 },
    up: { text: 'Deal 6 damage twice.', fx: { dmg: 6, hits: 2 } } },
  { id: 'glueglob', name: 'Glue Glob', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'glue',
    text: 'Deal 5 damage. Apply 2 Crumpled.', fx: { dmg: 5, crumpled: 2 },
    up: { text: 'Deal 7 damage. Apply 3 Crumpled.', fx: { dmg: 7, crumpled: 3 } } },
  { id: 'inkblot', name: 'Ink Blot', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'blot',
    text: 'Apply 5 Ink Rot.', fx: { rot: 5 },
    up: { text: 'Apply 8 Ink Rot.', fx: { rot: 8 } } },
  { id: 'fanofcards', name: 'Fan of Cards', cost: 1, type: 'attack', rarity: 'common', target: 'all', art: 'fan',
    text: 'Deal 5 damage to ALL enemies.', fx: { dmg: 5 },
    up: { text: 'Deal 8 damage to ALL enemies.', fx: { dmg: 8 } } },
  { id: 'letteropener', name: 'Letter Opener', cost: 2, type: 'attack', rarity: 'common', target: 'enemy', art: 'blade',
    text: 'Deal 14 damage.', fx: { dmg: 14 }, up: { text: 'Deal 19 damage.', fx: { dmg: 19 } } },
  { id: 'papercut', name: 'Paper Cut', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', art: 'cut',
    text: 'Deal 3 damage. Gain 1 Energy.', fx: { dmg: 3, energy: 1 },
    up: { text: 'Deal 5 damage. Gain 1 Energy.', fx: { dmg: 5, energy: 1 } } },

  // ---- common skills ----
  { id: 'waxshield', name: 'Wax Shield', cost: 1, type: 'skill', rarity: 'common', target: 'self', art: 'shield',
    text: 'Gain 8 Block.', fx: { block: 8 }, up: { text: 'Gain 12 Block.', fx: { block: 12 } } },
  { id: 'quicksketch', name: 'Quick Sketch', cost: 1, type: 'skill', rarity: 'common', target: 'self', art: 'pencil',
    text: 'Draw 2 cards.', fx: { draw: 2 }, up: { text: 'Draw 3 cards.', fx: { draw: 3 } } },
  { id: 'tapedeck', name: 'Tape Patch', cost: 1, type: 'skill', rarity: 'common', target: 'self', art: 'tape',
    text: 'Gain 6 Block. Heal 3 HP.', fx: { block: 6, heal: 3 },
    up: { text: 'Gain 9 Block. Heal 5 HP.', fx: { block: 9, heal: 5 } } },
  { id: 'origamiwall', name: 'Origami Wall', cost: 2, type: 'skill', rarity: 'common', target: 'self', art: 'wall',
    text: 'Gain 14 Block.', fx: { block: 14 }, up: { text: 'Gain 20 Block.', fx: { block: 20 } } },
  { id: 'secondwind', name: 'Second Draft', cost: 0, type: 'skill', rarity: 'common', target: 'self', art: 'draft',
    text: 'Gain 4 Block. Draw 1 card. Exhaust.', fx: { block: 4, draw: 1, exhaust: true },
    up: { text: 'Gain 7 Block. Draw 1 card. Exhaust.', fx: { block: 7, draw: 1, exhaust: true } } },
  { id: 'bookmark', name: 'Bookmark', cost: 1, type: 'skill', rarity: 'common', target: 'self', art: 'mark',
    text: 'Gain 5 Block now and 5 Block next turn.', fx: { block: 5, blockNext: 5 },
    up: { text: 'Gain 8 Block now and 8 Block next turn.', fx: { block: 8, blockNext: 8 } } },

  // ---- uncommon ----
  { id: 'scissorstorm', name: 'Scissor Storm', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'scissors',
    text: 'Deal 3 damage 4 times.', fx: { dmg: 3, hits: 4 },
    up: { text: 'Deal 4 damage 4 times.', fx: { dmg: 4, hits: 4 } } },
  { id: 'redpen', name: 'Red Pen Slash', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'pen',
    text: 'Deal 8 damage. If this kills, gain 15 gold.', fx: { dmg: 8, goldOnKill: 15 },
    up: { text: 'Deal 11 damage. If this kills, gain 20 gold.', fx: { dmg: 11, goldOnKill: 20 } } },
  { id: 'soakbomb', name: 'Inkwell Splash', cost: 1, type: 'skill', rarity: 'uncommon', target: 'all', art: 'blot',
    text: 'Apply 2 Soaked to ALL enemies.', fx: { soaked: 2 },
    up: { text: 'Apply 3 Soaked to ALL enemies.', fx: { soaked: 3 } } },
  { id: 'crumplezone', name: 'Crumple Zone', cost: 1, type: 'skill', rarity: 'uncommon', target: 'all', art: 'crumple',
    text: 'Apply 2 Crumpled to ALL enemies. Gain 4 Block.', fx: { crumpled: 2, block: 4 },
    up: { text: 'Apply 3 Crumpled to ALL enemies. Gain 6 Block.', fx: { crumpled: 3, block: 6 } } },
  { id: 'sharpen', name: 'Hone the Edge', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', art: 'blade',
    text: 'Gain 2 Sharp. Your attacks deal +2 damage.', fx: { sharp: 2 },
    up: { text: 'Gain 3 Sharp. Your attacks deal +3 damage.', fx: { sharp: 3 } } },
  { id: 'cardstock', name: 'Cardstock Skin', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', art: 'wall',
    text: 'Gain 2 Stiff. Your Block cards give +2.', fx: { stiff: 2 },
    up: { text: 'Gain 3 Stiff. Your Block cards give +3.', fx: { stiff: 3 } } },
  { id: 'magnifier', name: 'Magnifying Glass', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', art: 'lens',
    text: 'At the start of your turn, draw 1 extra card.', fx: { drawPerTurn: 1 },
    up: { cost: 0, text: 'At the start of your turn, draw 1 extra card.', fx: { drawPerTurn: 1 } } },
  { id: 'tailwind', name: 'Tailwind', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', art: 'plane',
    text: 'Gain 2 Energy. Exhaust.', fx: { energy: 2, exhaust: true },
    up: { text: 'Gain 3 Energy. Exhaust.', fx: { energy: 3, exhaust: true } } },
  { id: 'heavybook', name: 'Dropped Dictionary', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', art: 'book',
    text: 'Deal 11 damage to ALL enemies. Apply 1 Crumpled.', fx: { dmg: 11, crumpled: 1 },
    up: { text: 'Deal 15 damage to ALL enemies. Apply 2 Crumpled.', fx: { dmg: 15, crumpled: 2 } } },
  { id: 'stapleremover', name: 'Staple Remover', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'claw',
    text: 'Deal 7 damage. Remove all enemy Block first.', fx: { dmg: 7, stripBlock: true },
    up: { text: 'Deal 10 damage. Remove all enemy Block first.', fx: { dmg: 10, stripBlock: true } } },
  { id: 'carboncopy', name: 'Carbon Copy', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', art: 'draft',
    text: 'Draw 2 cards. Gain 1 Energy. Exhaust.', fx: { draw: 2, energy: 1, exhaust: true },
    up: { text: 'Draw 3 cards. Gain 1 Energy. Exhaust.', fx: { draw: 3, energy: 1, exhaust: true } } },
  { id: 'foldingfury', name: 'Folding Fury', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'crane',
    text: 'Deal 5 damage. Deals +2 for each card played this turn.', fx: { dmg: 5, dmgPerPlayed: 2 },
    up: { text: 'Deal 7 damage. Deals +3 for each card played this turn.', fx: { dmg: 7, dmgPerPlayed: 3 } } },

  // ---- rare ----
  { id: 'thousandcranes', name: 'Thousand Cranes', cost: 3, type: 'attack', rarity: 'rare', target: 'all', art: 'crane',
    text: 'Deal 9 damage to ALL enemies twice.', fx: { dmg: 9, hits: 2 },
    up: { text: 'Deal 12 damage to ALL enemies twice.', fx: { dmg: 12, hits: 2 } } },
  { id: 'guillotine', name: 'Paper Guillotine', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', art: 'blade',
    text: 'Deal 24 damage.', fx: { dmg: 24 }, up: { text: 'Deal 32 damage.', fx: { dmg: 32 } } },
  { id: 'goldenfold', name: 'Golden Fold', cost: 1, type: 'power', rarity: 'rare', target: 'self', art: 'fold',
    text: 'At the start of your turn, gain 1 Energy.', fx: { energyPerTurn: 1 },
    up: { cost: 0, text: 'At the start of your turn, gain 1 Energy.', fx: { energyPerTurn: 1 } } },
  { id: 'inkflood', name: 'Ink Flood', cost: 2, type: 'skill', rarity: 'rare', target: 'all', art: 'blot',
    text: 'Apply 7 Ink Rot and 2 Soaked to ALL enemies.', fx: { rot: 7, soaked: 2 },
    up: { text: 'Apply 10 Ink Rot and 3 Soaked to ALL enemies.', fx: { rot: 10, soaked: 3 } } },
  { id: 'phoenixpage', name: 'Phoenix Page', cost: 2, type: 'skill', rarity: 'rare', target: 'self', art: 'crane',
    text: 'Heal 14 HP. Gain 10 Block. Exhaust.', fx: { heal: 14, block: 10, exhaust: true },
    up: { text: 'Heal 20 HP. Gain 14 Block. Exhaust.', fx: { heal: 20, block: 14, exhaust: true } } },
  { id: 'masterfold', name: 'Master Fold', cost: 2, type: 'power', rarity: 'rare', target: 'self', art: 'crane',
    text: 'Gain 3 Sharp and 3 Stiff.', fx: { sharp: 3, stiff: 3 },
    up: { text: 'Gain 4 Sharp and 4 Stiff.', fx: { sharp: 4, stiff: 4 } } },
  { id: 'shredderheart', name: 'Borrowed Shredder', cost: 1, type: 'attack', rarity: 'rare', target: 'enemy', art: 'claw',
    text: 'Deal 4 damage 3 times. Apply 3 Ink Rot.', fx: { dmg: 4, hits: 3, rot: 3 },
    up: { text: 'Deal 5 damage 3 times. Apply 4 Ink Rot.', fx: { dmg: 5, hits: 3, rot: 4 } } },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

// A deck entry is {id, up}; resolve() flattens base + upgrade override.
export function resolveCard(entry) {
  const base = CARD_BY_ID[entry.id];
  if (!entry.up) return { ...base, up: false };
  const o = base.up ?? {};
  return {
    ...base, ...o, fx: o.fx ?? base.fx, up: true,
    name: base.name + '+',
  };
}

export const STARTER_DECK = [
  'snip', 'snip', 'snip', 'snip', 'snip',
  'crease', 'crease', 'crease', 'crease',
  'inkdart',
].map((id) => ({ id, up: false }));

export const RELICS = [
  { id: 'paperclip', name: 'Brass Paperclip', icon: 'clip', text: 'Start each fight with 6 Block.', startBlock: 6 },
  { id: 'waxseal', name: 'Wax Seal', icon: 'seal', text: 'Heal 4 HP after each fight.', healAfter: 4 },
  { id: 'nib', name: 'Fountain Nib', icon: 'pen', text: 'Your first attack each fight deals +4 damage.', firstHit: 4 },
  { id: 'bookmarkribbon', name: 'Ribbon Bookmark', icon: 'mark', text: 'Draw 1 extra card on turn 1.', firstDraw: 1 },
  { id: 'inkbottle', name: 'Bottomless Inkwell', icon: 'blot', text: 'Enemies start each fight with 3 Ink Rot.', startRot: 3 },
  { id: 'compass', name: 'Drafting Compass', icon: 'lens', text: '+10 Max HP. Heal 10 now.', maxHp: 10 },
  { id: 'gluestick', name: 'Glue Stick', icon: 'glue', text: 'Start each fight with 1 extra Energy.', startEnergy: 1 },
  { id: 'goldleaf', name: 'Gold Leaf', icon: 'seal', text: 'Gain 25% more gold.', goldBonus: 0.25 },
  { id: 'ruler', name: 'Steel Ruler', icon: 'blade', text: 'Gain 1 Sharp at the start of each fight.', startSharp: 1 },
  { id: 'eraser', name: 'Magic Eraser', icon: 'draft', text: 'Remove a card at shops for free, once per shop.', freeRemove: true },
  { id: 'paperweight', name: 'Glass Paperweight', icon: 'shield', text: 'Block is not removed at the start of your turn (up to 10 kept).', keepBlock: 10 },
  { id: 'cranecharm', name: 'Crane Charm', icon: 'crane', text: 'Card rewards offer 4 choices instead of 3.', extraChoice: true },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

// Reward weighting by rarity; elites and the boss skew rarer.
export function rollRewardCards(rng, count, elite = false) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const weights = elite
    ? { common: 34, uncommon: 44, rare: 22 }
    : { common: 58, uncommon: 32, rare: 10 };
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    const roll = rng.next() * 100;
    const rarity = roll < weights.rare ? 'rare'
      : roll < weights.rare + weights.uncommon ? 'uncommon' : 'common';
    const options = pool.filter((c) => c.rarity === rarity && !chosen.includes(c.id));
    if (options.length) chosen.push(rng.pick(options).id);
  }
  return chosen.map((id) => ({ id, up: rng.chance(elite ? 0.3 : 0.12) }));
}
