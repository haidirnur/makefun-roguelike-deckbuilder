// Rendering for FOLDWARD: every screen as an HTML string built from engine
// state. Buttons carry data-action attributes; main.js owns the single
// delegated click handler, so this file never touches game rules.

import { resolveCard, CARD_TYPES, RELIC_BY_ID } from './cards.js';
import { intentText } from './enemies.js';
import { NODE_KINDS, reachableNodes } from './mapgen.js';
import { craneSvg, monsterSvg, iconSvg } from './art.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

export function enemyLeft(index, count) {
  if (count === 1) return 63;
  if (count === 2) return [52, 77][index];
  return [43, 63, 84][index] ?? 84;
}

export function cardHtml(entry, opts = {}) {
  const card = resolveCard(entry);
  const band = CARD_TYPES[card.type];
  const classes = ['card', opts.selected ? 'selected' : '', opts.unplayable ? 'unplayable' : '']
    .filter(Boolean).join(' ');
  const style = opts.rotate ? ` style="transform: rotate(${opts.rotate}deg) translateY(${Math.abs(opts.rotate) * 1.6}px)"` : '';
  const action = opts.action ? ` data-action="${opts.action}" data-index="${opts.index}"` : '';
  return `<button class="${classes}"${style}${action} title="${esc(card.name)} — ${esc(card.text)}">
    <span class="cost">${card.cost}</span>
    <span class="card-name" style="background:${band.band};color:${band.ink}">${esc(card.name)}</span>
    <span class="card-art">${iconSvg(card.art, 52, band.band)}</span>
    <span class="card-type">${band.label} · ${card.rarity}</span>
    <span class="card-text">${esc(card.text)}</span>
    ${opts.keyHint ? `<span class="key-hint">${opts.keyHint}</span>` : ''}
  </button>`;
}

function statusChips(fighter, isHero = false) {
  const chips = [];
  if (fighter.block > 0) chips.push(`<span class="chip block">🛡 Block ${fighter.block}</span>`);
  if (fighter.sharp > 0) chips.push(`<span class="chip sharp">▲ Sharp ${fighter.sharp}</span>`);
  if (isHero && fighter.stiff > 0) chips.push(`<span class="chip stiff">◆ Stiff ${fighter.stiff}</span>`);
  if (fighter.soaked > 0) chips.push(`<span class="chip soaked">💧 Soaked ${fighter.soaked}</span>`);
  if (fighter.crumpled > 0) chips.push(`<span class="chip crumpled">🌀 Crumpled ${fighter.crumpled}</span>`);
  if (!isHero && fighter.rot > 0) chips.push(`<span class="chip rot">🖋 Ink Rot ${fighter.rot}</span>`);
  return `<div class="status-row">${chips.join('')}</div>`;
}

function hpBar(hp, maxHp) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar"><div style="width:${pct}%"></div></div>`;
}

export function topBar(state, muted) {
  const relics = state.relics.map((id) => {
    const relic = RELIC_BY_ID[id];
    return `<span class="relic-chip" title="${esc(relic.name)} — ${esc(relic.text)}">${iconSvg(relic.icon, 22)}</span>`;
  }).join('');
  return `<header class="topbar">
    <div class="logo"><span class="fold">FOLD</span>WARD<small>A PAPER-ORIGAMI ROGUELIKE DECKBUILDER</small></div>
    <span class="stat"><span class="ico">❤️</span> ${state.hp}/${state.maxHp} ${hpBar(state.hp, state.maxHp)}</span>
    <span class="stat"><span class="ico">🪙</span> ${state.gold} gold</span>
    <span class="stat"><span class="ico">▦</span> Deck ${state.deck.length}</span>
    <span class="stat"><span class="ico">▲</span> Floor ${Math.max(1, state.floor + 1)}/9</span>
    <div class="relics">${relics}
      <button class="icon-btn" data-action="deck" title="View your deck (D)">🂠 Deck</button>
      <button class="icon-btn" data-action="mute" title="Toggle sound (M)">${muted ? '🔇' : '🔊'}</button>
    </div>
  </header>`;
}

export function titleScreen(seed) {
  return `<section class="screen"><div class="center-panel">
    <div>${craneSvg(210)}</div>
    <h1><span style="color:var(--coral)">FOLD</span>WARD</h1>
    <p>You are a <strong>paper crane</strong> crossing a hostile desk. Build a deck of folds,
    cuts and ink tricks, read every enemy's <strong>intent</strong> before it strikes, choose your
    route across the atlas — and face <strong>THE ARCH-SHREDDER</strong> at the top.</p>
    <div class="howto">
      <div>🂠 <strong>Build your deck</strong><br>Win fights, draft 1 of 3 cards, upgrade at rests, thin the deck at shops.</div>
      <div>⚔ <strong>Read the intents</strong><br>Every enemy telegraphs its next move. Block the big hits, soak the rest.</div>
      <div>🗺 <strong>Choose the route</strong><br>Elites pay relics. Rests mend. The boss ends every run — one way or another.</div>
    </div>
    <button class="big-btn" data-action="start">▶ Start the run</button>
    <div class="seed-line">Seed ${seed} · Click cards or press 1–9 · E ends turn · D deck · M mute · No downloads, plays offline</div>
  </div></section>`;
}

export function combatScreen(state, ui) {
  const c = state.combat;
  const living = c.enemies.filter((e) => e.hp > 0);
  const enemies = c.enemies.map((enemy, i) => {
    const left = enemyLeft(i, c.enemies.length);
    const targetable = ui.selected !== null && enemy.hp > 0;
    const intent = enemy.hp > 0 ? `<div class="intent ${enemy.intent.kind === 'attack' ? '' : 'safe'}">
        <div class="intent-main">${esc(intentText(enemy.intent, enemy.sharp))}</div>
        <div class="intent-label">${esc(enemy.intent.label)}</div>
      </div>` : '';
    return `<div class="fighter enemy ${enemy.hp <= 0 ? 'dead' : ''} ${targetable ? 'targetable' : ''} ${ui.shake.has(enemy.uid) ? 'shake' : ''}"
        style="left:${left}%;margin-left:-95px;width:190px" data-action="enemy" data-uid="${enemy.uid}"
        title="${esc(enemy.name)} — ${esc(enemy.blurb)}">
      ${intent}
      <div class="sprite">${monsterSvg(enemy.art, enemy.hue, enemy.boss ? 215 : 168)}</div>
      <span class="nameplate">${esc(enemy.name)} · ${Math.max(0, enemy.hp)}/${enemy.maxHp} HP</span>
      ${hpBar(enemy.hp, enemy.maxHp)}
      ${statusChips(enemy)}
    </div>`;
  }).join('');

  const hero = { block: c.block, sharp: c.sharp, stiff: c.stiff, soaked: c.soaked, crumpled: c.crumpled };
  const n = c.hand.length;
  const hand = c.hand.map((entry, i) => {
    const card = resolveCard(entry);
    return cardHtml(entry, {
      index: i, action: 'card', keyHint: i + 1,
      selected: ui.selected === i,
      unplayable: card.cost > c.energy,
      rotate: n > 1 ? (i - (n - 1) / 2) * 3.1 : 0,
    });
  }).join('');

  const floaters = ui.floaters.map((f) =>
    `<div class="floater ${f.cls ?? ''} ${f.static ? 'static' : ''}" style="left:${f.x}%;bottom:${f.y}px">${esc(f.text)}</div>`).join('');
  const log = state.events.slice(-7).map((e) => `<div>${esc(e.text)}</div>`).join('');
  const hint = ui.selected !== null
    ? '🎯 Now click an enemy to strike — or click the card again to cancel.'
    : esc(state.message);

  return `<section class="screen">
    <div class="arena">
      <div class="turn-banner">${c.kind === 'boss' ? '♛ BOSS FIGHT' : c.kind === 'elite' ? '☠ ELITE FIGHT' : '⚔ FIGHT'} · TURN ${c.turn}</div>
      <div class="log-panel">${log}</div>
      <div class="desk-line"></div>
      <div class="fighter hero ${ui.shake.has('hero') ? 'shake' : ''}" style="width:200px">
        <div class="sprite">${craneSvg(190)}</div>
        <span class="nameplate">You · the Paper Crane · ${state.hp}/${state.maxHp} HP</span>
        ${hpBar(state.hp, state.maxHp)}
        ${statusChips(hero, true)}
      </div>
      ${enemies}
      <div class="floaters">${floaters}</div>
    </div>
    <div class="hud">
      <div class="hint-line">${hint}</div>
      <div class="energy-orb"><div><div class="energy-num">${c.energy}/${c.maxEnergy}</div><div class="energy-lab">ENERGY</div></div></div>
      <div class="pile draw"><div><div class="pile-num">${c.drawPile.length}</div><div class="pile-lab">DRAW PILE</div></div></div>
      <div class="hand">${hand}</div>
      <button class="end-turn" data-action="end-turn">End Turn ⏎</button>
      <div class="pile discard"><div><div class="pile-num">${c.discard.length}</div><div class="pile-lab">DISCARD</div></div></div>
    </div>
  </section>`;
}

function mapY(floor) { return 93 - floor * 9.9; }

export function mapScreen(state) {
  const reachable = new Set(reachableNodes(state.map, state.currentId).map((n) => n.id));
  let lines = '';
  for (const row of state.map.rows) {
    for (const node of row) {
      for (const nextId of node.next) {
        const target = state.map.byId[nextId];
        const active = node.id === state.currentId && reachable.has(nextId);
        lines += `<line x1="${node.x * 1000}" y1="${mapY(node.floor) * 7}" x2="${target.x * 1000}" y2="${mapY(target.floor) * 7}"
          stroke="${active ? '#c8463f' : '#a08c5f'}" stroke-width="${active ? 5 : 3}" stroke-dasharray="7 6" stroke-linecap="round"/>`;
      }
    }
  }
  const nodes = state.map.rows.flat().map((node) => {
    const kind = NODE_KINDS[node.kind];
    const classes = ['map-node',
      node.kind === 'boss' ? 'boss-node' : '',
      reachable.has(node.id) ? 'reachable' : '',
      node.visited ? 'visited' : '',
      node.id === state.currentId ? 'current' : '',
      !reachable.has(node.id) && !node.visited ? 'dim' : '',
    ].filter(Boolean).join(' ');
    return `<button class="${classes}" style="left:${node.x * 100}%;top:${mapY(node.floor)}%;color:${node.kind === 'boss' ? '' : kind.color}"
        ${reachable.has(node.id) ? `data-action="node" data-id="${node.id}"` : 'disabled'}
        title="${esc(kind.label)} — floor ${node.floor + 1}">
      ${kind.icon}<span class="node-label">${esc(kind.label.split(' — ')[0])}</span>
    </button>`;
  }).join('');
  return `<section class="screen"><div class="map-wrap">
    <svg class="map-svg" viewBox="0 0 1000 700" preserveAspectRatio="none">${lines}</svg>
    <div class="map-title">🗺 THE DESK ATLAS — choose your route</div>
    ${nodes}
    <div class="map-legend">
      ⚔ Fight &nbsp; ☠ Elite (relic!) &nbsp; 🕯 Rest<br>
      🪙 Shop &nbsp; ✉ Mystery &nbsp; 🎁 Treasure<br>
      <strong>♛ The Arch-Shredder ends the run.</strong>
    </div>
  </div></section>`;
}

export function rewardScreen(state) {
  const r = state.reward;
  const cards = r.cards.map((entry, i) => cardHtml(entry, { index: i, action: 'reward-card' })).join('');
  const relic = r.relicId ? RELIC_BY_ID[r.relicId] : null;
  return `<section class="screen"><div class="center-panel" style="max-width:980px">
    <h2>🏆 Victory! +${r.gold} gold</h2>
    ${relic ? `<p>☠ Elite slain — relic gained: <strong>${esc(relic.name)}</strong> (${esc(relic.text)})</p>` : ''}
    <p>Draft <strong>one card</strong> into your deck (${state.deck.length} cards), or skip to keep it lean.</p>
    <div class="reward-row">${cards}</div>
    <button class="ghost-btn" data-action="reward-skip">Skip — keep the deck lean</button>
  </div></section>`;
}

export function restScreen(state, ui) {
  if (ui.restMode === 'upgrade') {
    const cards = state.deck.map((entry, i) => entry.up
      ? cardHtml(entry, { unplayable: true })
      : cardHtml(entry, { index: i, action: 'rest-upgrade' })).join('');
    return `<section class="screen"><div class="center-panel" style="max-width:1020px">
      <h2>🕯 Choose a card to upgrade</h2>
      <p>The rest fold sharpens one card forever. Greyed cards are already upgraded.</p>
      <div class="deck-grid">${cards}</div>
      <button class="ghost-btn" data-action="rest-back">← Back</button>
    </div></section>`;
  }
  const heal = Math.floor(state.maxHp * 0.35);
  return `<section class="screen"><div class="center-panel">
    <div style="font-size:64px">🕯</div>
    <h2>A Quiet Fold</h2>
    <p>Warm lamplight, soft paper. You are at <strong>${state.hp}/${state.maxHp} HP</strong>.</p>
    <div class="choice-grid">
      <button class="choice-btn" data-action="rest-heal">❤️ Mend<br>Heal ${heal} HP (35%)</button>
      <button class="choice-btn" data-action="rest-mode-upgrade">✦ Sharpen<br>Upgrade a card in your deck</button>
    </div>
  </div></section>`;
}

export function shopScreen(state, ui) {
  const shop = state.shop;
  if (ui.shopMode === 'remove') {
    const cards = state.deck.map((entry, i) => cardHtml(entry, { index: i, action: 'shop-remove' })).join('');
    return `<section class="screen"><div class="center-panel" style="max-width:1020px">
      <h2>♻ Recycle a card (${shop.removePrice} gold)</h2>
      <p>Thin decks draw their best cards more often. Choose wisely — it is gone for the run.</p>
      <div class="deck-grid">${cards}</div>
      <button class="ghost-btn" data-action="shop-back">← Back to the drawer</button>
    </div></section>`;
  }
  const cards = shop.cards.map((item, i) => `
    <div style="text-align:center">
      ${cardHtml(item.entry, { index: i, action: item.sold ? null : 'shop-card', unplayable: item.sold || state.gold < item.price })}
      <div class="price-tag">${item.sold ? 'SOLD' : `🪙 ${item.price} gold`}</div>
    </div>`).join('');
  const relic = shop.relicId ? RELIC_BY_ID[shop.relicId] : null;
  return `<section class="screen"><div class="center-panel" style="max-width:1040px">
    <h2>🪙 The Supply Drawer</h2>
    <p>“Everything must go — everything is paper.” You carry <strong>${state.gold} gold</strong>.</p>
    <div class="reward-row">${cards}</div>
    <div class="choice-grid">
      ${relic ? `<button class="choice-btn" data-action="shop-relic" ${shop.relicSold || state.gold < shop.relicPrice ? 'disabled' : ''}>
        ${iconSvg(relic.icon, 26)} <strong>${esc(relic.name)}</strong><br>${esc(relic.text)}<br>
        <span class="price-tag">${shop.relicSold ? 'SOLD' : `🪙 ${shop.relicPrice} gold`}</span></button>` : ''}
      <button class="choice-btn" data-action="shop-mode-remove" ${shop.removeUsed || state.gold < shop.removePrice ? 'disabled' : ''}>
        ♻ <strong>Recycle a card</strong><br>Remove one card from your deck.<br>
        <span class="price-tag">${shop.removeUsed ? 'USED' : `🪙 ${shop.removePrice} gold`}</span></button>
      <button class="choice-btn" data-action="shop-heal" ${shop.healUsed || state.gold < shop.healPrice ? 'disabled' : ''}>
        ❤️ <strong>Tape &amp; glue</strong><br>Heal 20 HP.<br>
        <span class="price-tag">${shop.healUsed ? 'USED' : `🪙 ${shop.healPrice} gold`}</span></button>
    </div>
    <button class="big-btn" data-action="leave-room">Leave the drawer →</button>
  </div></section>`;
}

export function eventScreen(state) {
  const ev = state.event;
  if (ev.resolved) {
    return `<section class="screen"><div class="center-panel">
      <div style="font-size:58px">✉</div><h2>${esc(ev.title)}</h2>
      <p>${esc(ev.resolved)}</p>
      <button class="big-btn" data-action="leave-room">Fold onward →</button>
    </div></section>`;
  }
  const choices = ev.choices.map((choice, i) =>
    `<button class="choice-btn" data-action="event-choice" data-index="${i}">${esc(choice.label)}</button>`).join('');
  return `<section class="screen"><div class="center-panel">
    <div style="font-size:58px">✉</div><h2>${esc(ev.title)}</h2>
    <p>${esc(ev.body)}</p>
    <div class="choice-grid">${choices}</div>
  </div></section>`;
}

export function treasureScreen(state) {
  const t = state.treasure;
  const relic = t.relicId ? RELIC_BY_ID[t.relicId] : null;
  return `<section class="screen"><div class="center-panel">
    <div style="font-size:72px">🎁</div>
    <h2>Lost &amp; Found</h2>
    <p>Inside: <strong>${t.gold} gold</strong>${relic
      ? ` and the <strong>${esc(relic.name)}</strong> — ${esc(relic.text)}` : ''}.</p>
    ${relic ? `<div>${iconSvg(relic.icon, 64)}</div>` : ''}
    <button class="big-btn" data-action="treasure-claim">Take it all</button>
  </div></section>`;
}

export function endScreen(state, won) {
  const s = state.stats;
  return `<section class="screen"><div class="center-panel">
    <div>${won ? craneSvg(190) : monsterSvg('shredder', '#263238', 190)}</div>
    <h2>${won ? '🏆 THE DESK IS FREE!' : '✂️ SHREDDED'}</h2>
    <p>${won
      ? 'The Arch-Shredder chokes on a thousand cranes. Every page on the desk flutters in celebration — and your deck, folded with care, carried the day.'
      : `On floor ${state.floor + 1}, the crane unfolds into a flat, quiet sheet. The desk keeps its secrets — this time.`}</p>
    <table class="stats-table">
      <tr><td>Fights fought</td><td>${s.fights} (${s.elites} elites)</td></tr>
      <tr><td>Cards played</td><td>${s.cardsPlayed}</td></tr>
      <tr><td>Damage dealt / taken</td><td>${s.damageDealt} / ${s.damageTaken}</td></tr>
      <tr><td>Final deck</td><td>${state.deck.length} cards · ${state.relics.length} relics</td></tr>
      <tr><td>Gold earned</td><td>${s.goldEarned}</td></tr>
      <tr><td>Seed</td><td>${state.seed}</td></tr>
    </table>
    <button class="big-btn" data-action="restart">↻ New run, new desk</button>
    <button class="ghost-btn" data-action="restart-same">Replay seed ${state.seed}</button>
  </div></section>`;
}

export function deckOverlay(state) {
  const sorted = state.deck.slice().sort((a, b) => resolveCard(a).name.localeCompare(resolveCard(b).name));
  const cards = sorted.map((entry) => cardHtml(entry)).join('');
  const relics = state.relics.map((id) => {
    const relic = RELIC_BY_ID[id];
    return `<div style="text-align:left"><strong>${esc(relic.name)}</strong> — ${esc(relic.text)}</div>`;
  }).join('');
  return `<div class="overlay"><div class="center-panel" style="max-width:1040px;width:94%">
    <h2>🂠 Your deck (${state.deck.length} cards)</h2>
    <div class="deck-grid">${cards}</div>
    <h2 style="font-size:22px;margin-top:10px">Relics</h2>
    <div style="max-width:640px;margin:0 auto;line-height:1.55">${relics}</div>
    <button class="big-btn" data-action="close-deck">Close (Esc)</button>
  </div></div>`;
}
