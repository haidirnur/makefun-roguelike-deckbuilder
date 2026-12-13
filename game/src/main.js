// FOLDWARD entry point: owns the run state, forwards clicks and keys into
// engine.js, plays sounds, and stages deterministic scenes for screenshots
// (?shot=cover|map|reward|boss&seed=N renders a real mid-run moment with the
// game's own code, so the dossier screenshots are honest renders).

import {
  createRun, enterNode, finishRoom, playCard, endTurn, claimReward, startCombat,
  restHeal, restUpgrade, shopBuyCard, shopBuyRelic, shopRemoveCard, shopHeal,
  eventChoose, claimTreasure, livingEnemies,
} from './engine.js';
import { resolveCard } from './cards.js';
import * as ui from './ui.js';
import { sfx, setMuted, isMuted } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

let seed = Number(params.get('seed')) || Math.floor(Math.random() * 900000) + 1000;
let state = null;
let screen = 'title'; // title | game
const view = {
  selected: null, floaters: [], shake: new Set(),
  restMode: null, shopMode: null, deckOpen: false,
};

function render() {
  if (screen === 'title') {
    app.innerHTML = ui.titleScreen(seed);
    return;
  }
  let body = '';
  switch (state.screen) {
    case 'map': body = ui.mapScreen(state); break;
    case 'combat': body = ui.combatScreen(state, view); break;
    case 'reward': body = ui.rewardScreen(state); break;
    case 'rest': body = ui.restScreen(state, view); break;
    case 'shop': body = ui.shopScreen(state, view); break;
    case 'event': body = ui.eventScreen(state); break;
    case 'treasure': body = ui.treasureScreen(state); break;
    case 'win': body = ui.endScreen(state, true); break;
    case 'lose': body = ui.endScreen(state, false); break;
    default: body = ui.mapScreen(state);
  }
  app.innerHTML = ui.topBar(state, isMuted()) + body
    + (view.deckOpen ? ui.deckOverlay(state) : '');
}

function snapshotHp() {
  const snap = new Map();
  if (state?.combat) {
    state.combat.enemies.forEach((e, i) => snap.set(e.uid, { hp: e.hp, index: i }));
  }
  return { hero: state?.hp ?? 0, enemies: snap };
}

// Turn HP differences from an action into floating numbers and shakes.
function showDamage(before) {
  view.floaters = [];
  view.shake = new Set();
  if (!state.combat) return;
  const count = state.combat.enemies.length;
  state.combat.enemies.forEach((enemy, i) => {
    const was = before.enemies.get(enemy.uid);
    if (was && enemy.hp < was.hp) {
      view.floaters.push({
        x: ui.enemyLeft(i, count), y: 300,
        text: `-${was.hp - enemy.hp}`,
      });
      view.shake.add(enemy.uid);
    }
  });
  if (state.hp < before.hero) {
    view.floaters.push({ x: 13, y: 300, text: `-${before.hero - state.hp}` });
    view.shake.add('hero');
    sfx.hurt();
  } else if (state.hp > before.hero) {
    view.floaters.push({ x: 13, y: 300, text: `+${state.hp - before.hero}`, cls: 'good' });
  }
  if (view.floaters.length) {
    setTimeout(() => { view.floaters = []; view.shake = new Set(); render(); }, 1250);
  }
}

function startRun(newSeed) {
  seed = newSeed;
  state = createRun(seed);
  screen = 'game';
  view.selected = null; view.restMode = null; view.shopMode = null; view.deckOpen = false;
  render();
}

function tryPlayCard(index, targetUid = null) {
  const entry = state.combat?.hand[index];
  if (!entry) return;
  const card = resolveCard(entry);
  const living = livingEnemies(state);
  if (card.target === 'enemy' && living.length > 1 && targetUid === null) {
    view.selected = view.selected === index ? null : index;
    sfx.click();
    render();
    return;
  }
  const before = snapshotHp();
  const result = playCard(state, index, targetUid);
  if (!result.ok) {
    state.message = result.reason;
    render();
    return;
  }
  view.selected = null;
  if (card.type === 'attack') sfx.snip();
  else if (card.type === 'power') sfx.power();
  else if (card.fx.block) sfx.block();
  else sfx.play();
  if (card.fx.heal) sfx.heal();
  showDamage(before);
  if (state.screen === 'reward') sfx.gold();
  if (state.screen === 'win') sfx.win();
  if (state.screen === 'lose') sfx.lose();
  render();
}

const actions = {
  start: () => { sfx.play(); startRun(seed); },
  restart: () => startRun(Math.floor(Math.random() * 900000) + 1000),
  'restart-same': () => startRun(state.seed),
  mute: () => { setMuted(!isMuted()); render(); },
  deck: () => { view.deckOpen = true; sfx.click(); render(); },
  'close-deck': () => { view.deckOpen = false; render(); },
  node: (el) => {
    const result = enterNode(state, el.dataset.id);
    if (result.ok) {
      view.restMode = null; view.shopMode = null; view.selected = null;
      sfx.draw();
    }
    render();
  },
  card: (el) => tryPlayCard(Number(el.dataset.index)),
  enemy: (el) => {
    if (view.selected !== null) tryPlayCard(view.selected, Number(el.dataset.uid));
  },
  'end-turn': () => {
    const before = snapshotHp();
    endTurn(state);
    view.selected = null;
    sfx.turn();
    showDamage(before);
    if (state.screen === 'reward') sfx.gold();
    if (state.screen === 'lose') sfx.lose();
    render();
  },
  'reward-card': (el) => { claimReward(state, Number(el.dataset.index)); sfx.play(); render(); },
  'reward-skip': () => { claimReward(state, null); render(); },
  'rest-heal': () => { restHeal(state); sfx.heal(); render(); },
  'rest-mode-upgrade': () => { view.restMode = 'upgrade'; render(); },
  'rest-back': () => { view.restMode = null; render(); },
  'rest-upgrade': (el) => { restUpgrade(state, Number(el.dataset.index)); view.restMode = null; sfx.power(); render(); },
  'shop-card': (el) => { shopBuyCard(state, Number(el.dataset.index)); sfx.gold(); render(); },
  'shop-relic': () => { shopBuyRelic(state); sfx.gold(); render(); },
  'shop-mode-remove': () => { view.shopMode = 'remove'; render(); },
  'shop-back': () => { view.shopMode = null; render(); },
  'shop-remove': (el) => { shopRemoveCard(state, Number(el.dataset.index)); view.shopMode = null; sfx.click(); render(); },
  'shop-heal': () => { shopHeal(state); sfx.heal(); render(); },
  'event-choice': (el) => { eventChoose(state, Number(el.dataset.index)); sfx.click(); render(); },
  'treasure-claim': () => { claimTreasure(state); sfx.gold(); render(); },
  'leave-room': () => { finishRoom(state); render(); },
};

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const action = actions[el.dataset.action];
  if (action) action(el);
});

document.addEventListener('keydown', (event) => {
  if (screen === 'title') {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); actions.start(); }
    return;
  }
  const key = event.key.toLowerCase();
  if (key === 'm') { actions.mute(); return; }
  if (key === 'd') { view.deckOpen = !view.deckOpen; render(); return; }
  if (key === 'escape') {
    view.deckOpen = false; view.selected = null; render(); return;
  }
  if (state.screen !== 'combat') return;
  if (/^[1-9]$/.test(key)) tryPlayCard(Number(key) - 1);
  else if (key === 'e' || key === ' ') { event.preventDefault(); actions['end-turn'](); }
});

// ------------------------------------------------- staged screenshot scenes
// Each scene builds a genuine mid-run state through the engine, then nudges
// HP/hand/log into a readable moment. Nothing is drawn that the game itself
// cannot draw in play.
function stageShot(name) {
  startRun(seed);
  if (name === 'map') {
    // walk two floors so the atlas shows visited rooms and live choices
    let node = state.map.rows[0][1];
    enterNode(state, node.id);
    state.screen = 'map';
    node = state.map.byId[node.next[0]];
    state.currentId = node.id; state.floor = node.floor; node.visited = true;
    const next = state.map.byId[node.next[0]];
    state.currentId = next.id; state.floor = next.floor; next.visited = true;
    state.hp = 51; state.gold = 128;
    state.deck.push({ id: 'doublefold', up: true }, { id: 'waxshield', up: false },
      { id: 'sharpen', up: false }, { id: 'fanofcards', up: false });
    state.relics.push('nib', 'waxseal');
    state.screen = 'map';
  } else if (name === 'reward') {
    state.hp = 44; state.gold = 96;
    state.deck.push({ id: 'doublefold', up: false }, { id: 'glueglob', up: false },
      { id: 'quicksketch', up: false });
    state.relics.push('cranecharm', 'nib');
    state.floor = 3;
    state.reward = {
      gold: 58, relicId: 'inkbottle',
      cards: [
        { id: 'scissorstorm', up: true }, { id: 'thousandcranes', up: false },
        { id: 'goldenfold', up: false }, { id: 'inkflood', up: true },
      ],
    };
    state.relics.push('inkbottle');
    state.screen = 'reward';
  } else if (name === 'boss' || name === 'cover') {
    const boss = name === 'boss';
    state.floor = boss ? 8 : 4;
    state.hp = boss ? 38 : 54;
    state.gold = boss ? 212 : 143;
    state.deck.push(
      { id: 'doublefold', up: true }, { id: 'sharpen', up: false },
      { id: 'fanofcards', up: true }, { id: 'waxshield', up: false },
      { id: 'scissorstorm', up: false }, { id: 'tailwind', up: false },
      { id: 'inkblot', up: false }, { id: 'origamiwall', up: false },
    );
    state.relics.push('nib', 'waxseal', 'bookmarkribbon');
    if (boss) state.relics.push('gluestick', 'ruler');
    // genuine combat setup through the engine (relics, intents, draw)
    startCombat(state, boss ? 'boss' : 'elite');
    const c = state.combat;
    c.turn = boss ? 4 : 3;
    c.block = 9; c.sharp = 2;
    c.energy = 3;
    c.hand = (boss
      ? ['thousandcranes', 'origamiwall', 'paperplane', 'inkdart', 'doublefold', 'crease']
      : ['scissorstorm', 'inkdart', 'waxshield', 'doublefold', 'snip', 'quicksketch'])
      .map((id) => ({ id, up: id === 'doublefold' || id === 'scissorstorm' }));
    c.drawPile = state.deck.slice(0, 8).map((entry) => ({ ...entry }));
    c.discard = state.deck.slice(8, 12).map((entry) => ({ ...entry }));
    if (boss) {
      c.enemies = c.enemies.slice(0, 1);
      const [arch] = c.enemies;
      Object.assign(arch, {
        defId: 'archshredder', name: 'THE ARCH-SHREDDER', art: 'shredder',
        hue: '#263238', boss: true, hp: 98, maxHp: 155, sharp: 2,
        soaked: 2, rot: 4, block: 0,
        intent: { kind: 'attack', dmg: 11, hits: 2, label: 'Cross-Cut' },
      });
      for (const hp of [14, 9]) {
        c.enemies.push({
          uid: 900 + hp, defId: 'confetti', name: 'Confetti Minion', art: 'confetti',
          hue: '#c8463f', hp, maxHp: 18, block: 0, sharp: 0, soaked: 0,
          crumpled: 0, rot: 0, history: [],
          intent: { kind: 'attack', dmg: 6, label: 'Paper Swarm' },
        });
      }
      state.events = [
        { text: 'THE ARCH-SHREDDER wakes. Its slot yawns open.' },
        { text: 'Confetti Minions burst from the slot!' },
        { text: 'You play Ink Flood. The Arch-Shredder gains 4 Ink Rot.' },
        { text: 'Ink Rot eats THE ARCH-SHREDDER for 5.' },
      ];
      state.message = 'Turn 4. Its blades are sharpened — block 26 incoming, or finish it first.';
      view.floaters = [
        { x: 63, y: 340, text: '-18', static: true },
        { x: 15, y: 262, text: '+6 Block', cls: 'good', static: true },
      ];
    } else {
      const staged = [
        { defId: 'stapler', name: 'Stapler Snapper', art: 'stapler', hue: '#546e7a', hp: 31, maxHp: 48, soaked: 2, intent: { kind: 'attack', dmg: 16, label: 'KA-CHUNK' } },
        { defId: 'redpen', name: 'Red Pen Wraith', art: 'pen', hue: '#c8463f', hp: 38, maxHp: 44, rot: 3, intent: { kind: 'attack', dmg: 6, hits: 2, label: 'Underline Twice' } },
        { defId: 'origamibat', name: 'Origami Bat', art: 'bat', hue: '#5b4a9e', hp: 22, maxHp: 34, crumpled: 2, intent: { kind: 'debuff', status: 'soaked', amt: 2, label: 'Ink Screech' } },
      ];
      c.enemies = staged.map((s, i) => ({
        uid: 800 + i, block: 0, sharp: 0, soaked: 0, crumpled: 0, rot: 0,
        history: [], blurb: '', ...s,
      }));
      state.events = [
        { text: 'Ambush! Stapler Snapper, Red Pen Wraith and Origami Bat block the way.' },
        { text: 'You play Ink Dart. Stapler Snapper is Soaked (2).' },
        { text: 'Double Fold+ hits Red Pen Wraith for 9 (Soaked!).' },
        { text: 'You gain 9 Block.' },
      ];
      state.message = 'Turn 3 · 3 Energy — the Stapler telegraphs KA-CHUNK for 16. Block it or burst it down.';
      view.floaters = [
        { x: 63, y: 340, text: '-9', static: true },
        { x: 43, y: 320, text: 'SOAKED', cls: 'good', static: true },
      ];
    }
    state.screen = 'combat';
  }
  render();
}

if (shotMode) stageShot(shotMode);
else render();
