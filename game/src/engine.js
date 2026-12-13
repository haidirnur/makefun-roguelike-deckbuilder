// FOLDWARD's rules engine: pure state transitions, no DOM, no timers.
// ui.js renders whatever this produces and forwards clicks back in; the Node
// simulator in work/ drives the exact same functions with a greedy bot, so
// "the run can be finished" is a tested fact, not a hope. Every mutating
// function appends human-readable events to state.events for the log panel
// and floating damage numbers.

import { makeRng } from './rng.js';
import { STARTER_DECK, RELICS, RELIC_BY_ID, resolveCard, rollRewardCards } from './cards.js';
import { ENEMY_BY_ID, encounterFor } from './enemies.js';
import { generateMap, reachableNodes } from './mapgen.js';

export const PLAYER_MAX_HP = 80;
export const BASE_ENERGY = 3;
export const BASE_DRAW = 5;
export const HAND_LIMIT = 10;

let uidCounter = 1;

export function createRun(seed) {
  const rng = makeRng(seed);
  const state = {
    seed, rng,
    screen: 'map', // map | combat | reward | rest | shop | event | treasure | win | lose
    hp: PLAYER_MAX_HP, maxHp: PLAYER_MAX_HP, gold: 60,
    deck: STARTER_DECK.map((c) => ({ ...c })),
    relics: ['paperclip'],
    map: generateMap(rng),
    currentId: null, floor: -1,
    combat: null, reward: null, shop: null, event: null, treasure: null,
    events: [],
    stats: { fights: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, damageTaken: 0, goldEarned: 60, turns: 0 },
    message: 'Choose a room on the desk atlas. The Arch-Shredder waits at the top.',
  };
  return state;
}

export function hasRelic(state, id) { return state.relics.includes(id); }

function say(state, text, kind = 'info') {
  state.events.push({ text, kind });
  if (state.events.length > 80) state.events.splice(0, state.events.length - 80);
}

export function gainGold(state, amount) {
  const bonus = hasRelic(state, 'goldleaf') ? 1.25 : 1;
  const gained = Math.round(amount * bonus);
  state.gold += gained;
  state.stats.goldEarned += gained;
  return gained;
}

export function gainRelic(state, relicId) {
  if (hasRelic(state, relicId)) { gainGold(state, 40); return null; }
  state.relics.push(relicId);
  const relic = RELIC_BY_ID[relicId];
  if (relic.maxHp) {
    state.maxHp += relic.maxHp;
    state.hp = Math.min(state.maxHp, state.hp + relic.maxHp);
  }
  say(state, `Relic gained: ${relic.name} — ${relic.text}`, 'relic');
  return relic;
}

function randomRelic(state) {
  const owned = new Set(state.relics);
  const options = RELICS.filter((r) => !owned.has(r.id));
  return options.length ? state.rng.pick(options).id : null;
}

// ---------------------------------------------------------------- map rooms
export function enterNode(state, nodeId) {
  const reachable = reachableNodes(state.map, state.currentId);
  const node = reachable.find((n) => n.id === nodeId);
  if (!node) return { ok: false, reason: 'That room is not reachable from here.' };
  state.currentId = node.id;
  state.floor = node.floor;
  node.visited = true;
  state.events = [];
  switch (node.kind) {
    case 'fight': case 'elite': case 'boss':
      startCombat(state, node.kind);
      break;
    case 'rest':
      state.screen = 'rest';
      state.message = 'A quiet fold in the desk. Mend, or sharpen a card?';
      break;
    case 'shop':
      openShop(state);
      break;
    case 'event':
      openEvent(state);
      break;
    case 'treasure': {
      state.screen = 'treasure';
      const relicId = randomRelic(state);
      state.treasure = { relicId, gold: state.rng.int(25, 45) };
      state.message = 'The lost-and-found drawer creaks open…';
      break;
    }
    default:
      state.screen = 'map';
  }
  return { ok: true, node };
}

export function finishRoom(state) {
  state.combat = null; state.reward = null; state.shop = null;
  state.event = null; state.treasure = null;
  if (state.hp <= 0) { state.screen = 'lose'; return; }
  state.screen = 'map';
  state.message = 'Choose the next room. Every path climbs toward the slot.';
}

// ------------------------------------------------------------------- combat
function makeEnemy(state, defId) {
  const def = ENEMY_BY_ID[defId];
  const floorScale = 1 + Math.max(0, state.floor - 1) * 0.045;
  const hp = Math.round(state.rng.int(def.hp[0], def.hp[1]) * (def.boss ? 1 : floorScale));
  const enemy = {
    uid: uidCounter++, defId, name: def.name, art: def.art, hue: def.hue,
    blurb: def.blurb, boss: !!def.boss, elite: !!def.elite,
    hp, maxHp: hp, block: 0, sharp: 0, soaked: 0, crumpled: 0, rot: 0,
    intent: null, history: [],
  };
  rollIntent(state, enemy);
  return enemy;
}

function rollIntent(state, enemy) {
  const def = ENEMY_BY_ID[enemy.defId];
  let moves = def.moves;
  // never the same move three turns running; the boss stops summoning at 3 foes
  const last = enemy.history[enemy.history.length - 1];
  const prev = enemy.history[enemy.history.length - 2];
  if (last && last === prev) moves = moves.filter((m) => m.label !== last);
  if (enemy.defId === 'archshredder' && state.combat
      && state.combat.enemies.filter((e) => e.hp > 0).length >= 3) {
    moves = moves.filter((m) => m.kind !== 'summon');
  }
  const total = moves.reduce((s, m) => s + m.weight, 0);
  let roll = state.rng.next() * total;
  let chosen = moves[0];
  for (const m of moves) { roll -= m.weight; if (roll <= 0) { chosen = m; break; } }
  // late floors hit a little harder
  const dmgBonus = enemy.boss ? 0 : Math.floor(Math.max(0, state.floor - 4) / 3);
  enemy.intent = chosen.kind === 'attack'
    ? { ...chosen, dmg: chosen.dmg + dmgBonus } : { ...chosen };
  enemy.history.push(chosen.label);
}

export function startCombat(state, kind) {
  const ids = encounterFor(state.rng, state.floor, kind);
  const combat = {
    kind, turn: 0, over: null,
    enemies: [],
    drawPile: state.rng.shuffle(state.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhausted: [],
    energy: BASE_ENERGY, maxEnergy: BASE_ENERGY,
    block: 0, sharp: 0, stiff: 0, soaked: 0, crumpled: 0,
    blockNext: 0, playedThisTurn: 0, firstAttackUsed: false,
    powers: { drawPerTurn: 0, energyPerTurn: 0 },
  };
  state.combat = combat;
  combat.enemies = ids.map((id) => makeEnemy(state, id));
  if (hasRelic(state, 'paperclip')) combat.block += 6;
  if (hasRelic(state, 'ruler')) combat.sharp += 1;
  if (hasRelic(state, 'inkbottle')) for (const e of combat.enemies) e.rot += 3;
  state.screen = 'combat';
  state.stats.fights += 1;
  if (kind === 'elite') state.stats.elites += 1;
  say(state, kind === 'boss'
    ? 'THE ARCH-SHREDDER wakes. Its slot yawns open.'
    : `Ambush! ${combat.enemies.map((e) => e.name).join(' and ')} block the way.`, 'fight');
  beginPlayerTurn(state, true);
}

function drawCards(state, n) {
  const c = state.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= HAND_LIMIT) return;
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = state.rng.shuffle(c.discard);
      c.discard = [];
      say(state, 'Discard pile reshuffled into the deck.', 'info');
    }
    c.hand.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(state, first = false) {
  const c = state.combat;
  c.turn += 1;
  state.stats.turns += 1;
  c.playedThisTurn = 0;
  const keep = hasRelic(state, 'paperweight') ? 10 : 0;
  c.block = first ? c.block : Math.min(c.block, keep);
  if (c.blockNext > 0) { c.block += c.blockNext; c.blockNext = 0; }
  c.energy = c.maxEnergy + c.powers.energyPerTurn
    + (first && hasRelic(state, 'gluestick') ? 1 : 0);
  const draw = BASE_DRAW + c.powers.drawPerTurn
    + (first && hasRelic(state, 'bookmarkribbon') ? 1 : 0);
  drawCards(state, draw);
  state.message = `Turn ${c.turn}. Spend ${c.energy} Energy, then end your turn.`;
}

export function livingEnemies(state) {
  return state.combat ? state.combat.enemies.filter((e) => e.hp > 0) : [];
}

// Damage through Block; returns HP actually lost.
function dealDamage(state, target, raw, sourceName) {
  let amount = Math.max(0, Math.floor(raw));
  const blocked = Math.min(target.block, amount);
  target.block -= blocked;
  const lost = amount - blocked;
  target.hp -= lost;
  if (target === state) state.stats.damageTaken += lost;
  else state.stats.damageDealt += lost;
  say(state, `${sourceName} hits ${target.name ?? 'the crane'} for ${amount}`
    + (blocked ? ` (${blocked} blocked)` : '') + '.', lost > 0 ? 'damage' : 'block');
  return lost;
}

function attackDamage(state, base, target) {
  const c = state.combat;
  let dmg = base + c.sharp;
  if (!c.firstAttackUsed && hasRelic(state, 'nib')) dmg += 4;
  if (c.crumpled > 0) dmg = Math.floor(dmg * 0.75);
  if (target.soaked > 0) dmg = Math.floor(dmg * 1.5);
  return dmg;
}

export function canPlay(state, handIndex) {
  const c = state.combat;
  if (!c || c.over) return { ok: false, reason: 'The fight is over.' };
  const entry = c.hand[handIndex];
  if (!entry) return { ok: false, reason: 'No such card.' };
  const card = resolveCard(entry);
  if (card.cost > c.energy) return { ok: false, reason: `Needs ${card.cost} Energy.` };
  return { ok: true, card };
}

export function playCard(state, handIndex, targetUid = null) {
  const check = canPlay(state, handIndex);
  if (!check.ok) return check;
  const c = state.combat;
  const card = check.card;
  const living = livingEnemies(state);
  let targets = [];
  if (card.target === 'enemy') {
    const t = living.find((e) => e.uid === targetUid) ?? (living.length === 1 ? living[0] : null);
    if (!t) return { ok: false, reason: 'Choose an enemy to target.' };
    targets = [t];
  } else if (card.target === 'all') {
    targets = living;
  }

  const [entry] = c.hand.splice(handIndex, 1);
  c.energy -= card.cost;
  c.playedThisTurn += 1;
  state.stats.cardsPlayed += 1;
  const fx = card.fx;
  say(state, `You play ${card.name}.`, 'card');

  if (card.type === 'attack') {
    const perPlayed = (fx.dmgPerPlayed ?? 0) * (c.playedThisTurn - 1);
    for (const target of targets) {
      if (fx.stripBlock) target.block = 0;
      const hits = fx.hits ?? 1;
      for (let h = 0; h < hits && target.hp > 0; h++) {
        dealDamage(state, target, attackDamage(state, (fx.dmg ?? 0) + perPlayed, target), card.name);
      }
      if (target.hp <= 0 && fx.goldOnKill) {
        const g = gainGold(state, fx.goldOnKill);
        say(state, `${card.name} finishes ${target.name}: +${g} gold.`, 'gold');
      }
    }
    c.firstAttackUsed = true;
  }
  for (const target of targets) {
    if (target.hp <= 0) continue;
    if (fx.soaked) { target.soaked += fx.soaked; say(state, `${target.name} is Soaked (${target.soaked}).`, 'status'); }
    if (fx.crumpled) { target.crumpled += fx.crumpled; say(state, `${target.name} is Crumpled (${target.crumpled}).`, 'status'); }
    if (fx.rot) { target.rot += fx.rot; say(state, `${target.name} gains ${fx.rot} Ink Rot.`, 'status'); }
  }
  if (fx.block) {
    const gained = fx.block + (card.type === 'skill' ? c.stiff : 0);
    c.block += gained;
    say(state, `You gain ${gained} Block.`, 'block');
  }
  if (fx.blockNext) c.blockNext += fx.blockNext;
  if (fx.sharp) { c.sharp += fx.sharp; say(state, `You gain ${fx.sharp} Sharp.`, 'status'); }
  if (fx.stiff) { c.stiff += fx.stiff; say(state, `You gain ${fx.stiff} Stiff.`, 'status'); }
  if (fx.drawPerTurn) c.powers.drawPerTurn += fx.drawPerTurn;
  if (fx.energyPerTurn) c.powers.energyPerTurn += fx.energyPerTurn;
  if (fx.heal) {
    state.hp = Math.min(state.maxHp, state.hp + fx.heal);
    say(state, `You mend ${fx.heal} HP.`, 'heal');
  }
  if (fx.energy) c.energy += fx.energy;
  if (fx.draw) drawCards(state, fx.draw);

  if (card.type === 'power' || fx.exhaust) c.exhausted.push(entry);
  else c.discard.push(entry);

  checkCombatEnd(state);
  return { ok: true, card };
}

function checkCombatEnd(state) {
  const c = state.combat;
  if (!c || c.over) return;
  if (state.hp <= 0) {
    c.over = 'lost';
    state.screen = 'lose';
    say(state, 'The crane unfolds into a flat, quiet sheet…', 'fight');
    return;
  }
  if (livingEnemies(state).length === 0) {
    c.over = 'won';
    if (c.kind === 'boss') {
      state.screen = 'win';
      say(state, 'The Arch-Shredder chokes on a thousand cranes and falls silent!', 'fight');
      return;
    }
    const elite = c.kind === 'elite';
    const gold = gainGold(state, elite ? state.rng.int(45, 65) : state.rng.int(14, 26) + state.floor * 2);
    if (hasRelic(state, 'waxseal')) {
      state.hp = Math.min(state.maxHp, state.hp + 4);
    }
    const choices = hasRelic(state, 'cranecharm') ? 4 : 3;
    state.reward = {
      gold,
      cards: rollRewardCards(state.rng, choices, elite),
      relicId: elite ? randomRelic(state) : null,
    };
    if (state.reward.relicId) gainRelic(state, state.reward.relicId);
    state.screen = 'reward';
    say(state, `Victory! +${gold} gold. Choose a card for your deck.`, 'gold');
  }
}

export function claimReward(state, cardIndex) {
  if (state.screen !== 'reward' || !state.reward) return { ok: false };
  if (cardIndex !== null && state.reward.cards[cardIndex]) {
    state.deck.push({ ...state.reward.cards[cardIndex] });
    say(state, `${resolveCard(state.reward.cards[cardIndex]).name} joins your deck.`, 'card');
  }
  finishRoom(state);
  return { ok: true };
}

export function endTurn(state) {
  const c = state.combat;
  if (!c || c.over) return { ok: false };
  // hand goes to discard; your debuffs tick down as your turn closes
  c.discard.push(...c.hand);
  c.hand = [];
  if (c.soaked > 0) c.soaked -= 1;
  if (c.crumpled > 0) c.crumpled -= 1;

  for (const enemy of livingEnemies(state)) {
    if (state.hp <= 0) break;
    // ink rot bites before the enemy moves
    if (enemy.rot > 0) {
      enemy.hp -= enemy.rot;
      state.stats.damageDealt += enemy.rot;
      say(state, `Ink Rot eats ${enemy.name} for ${enemy.rot}.`, 'damage');
      enemy.rot -= 1;
      if (enemy.hp <= 0) { say(state, `${enemy.name} dissolves into blots.`, 'fight'); continue; }
    }
    enemy.block = 0;
    const move = enemy.intent;
    say(state, `${enemy.name} uses ${move.label}.`, 'enemy');
    if (move.kind === 'attack') {
      const hits = move.hits ?? 1;
      for (let h = 0; h < hits && state.hp > 0; h++) {
        let dmg = move.dmg + enemy.sharp;
        if (enemy.crumpled > 0) dmg = Math.floor(dmg * 0.75);
        if (c.soaked > 0) dmg = Math.floor(dmg * 1.5);
        // the crane's block lives on the combat object; adapt for dealDamage
        const proxy = { block: c.block, hp: state.hp, name: 'the crane' };
        dealDamage(state, proxy, dmg, enemy.name);
        c.block = proxy.block;
        state.hp = proxy.hp;
      }
    } else if (move.kind === 'block') {
      enemy.block += move.amt;
      say(state, `${enemy.name} gains ${move.amt} Block.`, 'block');
    } else if (move.kind === 'buff') {
      enemy.sharp += move.sharp;
      say(state, `${enemy.name} gains ${move.sharp} Sharp.`, 'status');
    } else if (move.kind === 'debuff') {
      c[move.status] += move.amt;
      say(state, `You are ${move.status === 'soaked' ? 'Soaked' : 'Crumpled'} (${c[move.status]}).`, 'status');
    } else if (move.kind === 'summon') {
      const minion = makeEnemy(state, 'confetti');
      c.enemies.push(minion);
      say(state, 'Confetti Minions burst from the slot!', 'enemy');
    }
    if (enemy.soaked > 0) enemy.soaked -= 1;
    if (enemy.crumpled > 0) enemy.crumpled -= 1;
    if (enemy.hp > 0) rollIntent(state, enemy);
  }

  if (state.hp <= 0) { checkCombatEnd(state); return { ok: true }; }
  if (livingEnemies(state).length === 0) { checkCombatEnd(state); return { ok: true }; }
  beginPlayerTurn(state);
  return { ok: true };
}

// ------------------------------------------------------------ rest and shop
export function restHeal(state) {
  const amount = Math.floor(state.maxHp * 0.35);
  state.hp = Math.min(state.maxHp, state.hp + amount);
  say(state, `You refold your creases and mend ${amount} HP.`, 'heal');
  finishRoom(state);
  return amount;
}

export function restUpgrade(state, deckIndex) {
  const entry = state.deck[deckIndex];
  if (!entry || entry.up) return { ok: false, reason: 'That card cannot be upgraded.' };
  entry.up = true;
  say(state, `${resolveCard(entry).name} — upgraded at the rest fold.`, 'card');
  finishRoom(state);
  return { ok: true };
}

function openShop(state) {
  const cards = rollRewardCards(state.rng, 4, false).map((entry) => ({
    entry, price: resolveCard(entry).rarity === 'rare' ? 150
      : resolveCard(entry).rarity === 'uncommon' ? 95 : 55, sold: false,
  }));
  state.shop = {
    cards,
    relicId: randomRelic(state),
    relicPrice: 160, relicSold: false,
    removePrice: hasRelic(state, 'eraser') ? 0 : 75, removeUsed: false,
    healPrice: 40, healUsed: false,
  };
  state.screen = 'shop';
  state.message = 'The Supply Drawer. Everything must go — everything is paper.';
}

export function shopBuyCard(state, index) {
  const item = state.shop?.cards[index];
  if (!item || item.sold) return { ok: false, reason: 'Already sold.' };
  if (state.gold < item.price) return { ok: false, reason: 'Not enough gold.' };
  state.gold -= item.price;
  item.sold = true;
  state.deck.push({ ...item.entry });
  say(state, `Bought ${resolveCard(item.entry).name} for ${item.price} gold.`, 'gold');
  return { ok: true };
}

export function shopBuyRelic(state) {
  const shop = state.shop;
  if (!shop?.relicId || shop.relicSold) return { ok: false, reason: 'No relic for sale.' };
  if (state.gold < shop.relicPrice) return { ok: false, reason: 'Not enough gold.' };
  state.gold -= shop.relicPrice;
  shop.relicSold = true;
  gainRelic(state, shop.relicId);
  return { ok: true };
}

export function shopRemoveCard(state, deckIndex) {
  const shop = state.shop;
  if (!shop || shop.removeUsed) return { ok: false, reason: 'Removal already used.' };
  if (state.gold < shop.removePrice) return { ok: false, reason: 'Not enough gold.' };
  if (!state.deck[deckIndex]) return { ok: false, reason: 'No such card.' };
  state.gold -= shop.removePrice;
  shop.removeUsed = true;
  const [gone] = state.deck.splice(deckIndex, 1);
  say(state, `${resolveCard(gone).name} is recycled out of your deck.`, 'card');
  return { ok: true };
}

export function shopHeal(state) {
  const shop = state.shop;
  if (!shop || shop.healUsed) return { ok: false, reason: 'Already patched up.' };
  if (state.gold < shop.healPrice) return { ok: false, reason: 'Not enough gold.' };
  state.gold -= shop.healPrice;
  shop.healUsed = true;
  state.hp = Math.min(state.maxHp, state.hp + 20);
  say(state, 'Tape, glue and kind words: +20 HP.', 'heal');
  return { ok: true };
}

// ------------------------------------------------------------------- events
const EVENTS = [
  {
    id: 'fountain', title: 'The Ink Fountain',
    body: 'A fountain pen the size of a lighthouse leaks a slow, glittering pool. Your wingtips itch to dip.',
    choices: [
      { label: 'Dip your wings (+2 Sharp relic hunt: gain a random relic, lose 6 HP)', act: 'relicHurt' },
      { label: 'Drink deep (heal 12 HP)', act: 'heal12' },
      { label: 'Leave it be', act: 'leave' },
    ],
  },
  {
    id: 'envelope', title: 'The Sealed Envelope',
    body: 'An envelope addressed to nobody, sealed with gold wax. Something inside rustles like money.',
    choices: [
      { label: 'Open it (+70 gold, gain a Crumpled curse card: a dead draw)', act: 'goldCurse' },
      { label: 'Sell it unopened (+35 gold)', act: 'gold35' },
      { label: 'Leave it be', act: 'leave' },
    ],
  },
  {
    id: 'foldingmaster', title: 'The Folding Master',
    body: 'An ancient crane, creased a thousand times, offers to teach you one perfect fold.',
    choices: [
      { label: 'Learn (upgrade a random card)', act: 'upgradeRandom' },
      { label: 'Trade stories (heal 8 HP, +30 gold)', act: 'healGold' },
      { label: 'Bow and leave', act: 'leave' },
    ],
  },
  {
    id: 'paperstorm', title: 'Paper Storm',
    body: 'A desk fan roars to life and the whole atlas flutters. Loose pages orbit like startled birds.',
    choices: [
      { label: 'Ride the storm (lose 8 HP, gain a rare card)', act: 'rareHurt' },
      { label: 'Hide under a book (heal 6 HP)', act: 'heal6' },
      { label: 'Wait it out', act: 'leave' },
    ],
  },
];

function openEvent(state) {
  state.event = { ...state.rng.pick(EVENTS), resolved: null };
  state.screen = 'event';
  state.message = state.event.title;
}

export function eventChoose(state, index) {
  const ev = state.event;
  if (!ev || ev.resolved) return { ok: false };
  const choice = ev.choices[index];
  if (!choice) return { ok: false };
  let outcome = '';
  switch (choice.act) {
    case 'relicHurt': {
      state.hp -= 6;
      const id = randomRelic(state);
      if (id) gainRelic(state, id);
      outcome = 'Ink races up your wings. It burns — and it sings.';
      break;
    }
    case 'heal12': state.hp = Math.min(state.maxHp, state.hp + 12); outcome = 'Bitter, metallic, wonderful. +12 HP.'; break;
    case 'heal6': state.hp = Math.min(state.maxHp, state.hp + 6); outcome = 'Dust and quiet. +6 HP.'; break;
    case 'goldCurse': {
      gainGold(state, 70);
      state.deck.push({ id: 'crease', up: false });
      outcome = 'Gold! And a soggy extra Crease Guard you cannot shake off.';
      break;
    }
    case 'gold35': gainGold(state, 35); outcome = 'A stamp collector pays well for mystery.'; break;
    case 'upgradeRandom': {
      const options = state.deck.filter((c) => !c.up);
      if (options.length) {
        const entry = state.rng.pick(options);
        entry.up = true;
        outcome = `The master refolds your ${resolveCard(entry).name}.`;
      } else outcome = '“You already fold perfectly,” she says.';
      break;
    }
    case 'healGold':
      state.hp = Math.min(state.maxHp, state.hp + 8);
      gainGold(state, 30);
      outcome = 'Old stories, older coins. +8 HP, +30 gold.';
      break;
    case 'rareHurt': {
      state.hp -= 8;
      const [card] = rollRewardCards(state.rng, 1, true);
      state.deck.push(card);
      outcome = `You snatch a page from the storm: ${resolveCard(card).name} joins your deck.`;
      break;
    }
    default: outcome = 'You fold onward.';
  }
  ev.resolved = outcome;
  say(state, outcome, 'event');
  if (state.hp <= 0) state.screen = 'lose';
  return { ok: true, outcome };
}

export function claimTreasure(state) {
  if (!state.treasure) return { ok: false };
  const { relicId, gold } = state.treasure;
  const gained = gainGold(state, gold);
  if (relicId) gainRelic(state, relicId);
  say(state, `Treasure: +${gained} gold${relicId ? ` and ${RELIC_BY_ID[relicId].name}` : ''}.`, 'gold');
  finishRoom(state);
  return { ok: true };
}
