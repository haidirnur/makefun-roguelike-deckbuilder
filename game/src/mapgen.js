// The desk atlas: a branching map of rooms from the paper tray (bottom) to
// the Arch-Shredder's slot (top). Nine floors; every node links upward to one
// or two neighbours on the next floor, so a run is a route you choose, not a
// corridor you endure. Pure data — engine.js walks it, ui.js draws it.

export const NODE_KINDS = {
  fight: { icon: '⚔', label: 'Fight', color: '#c8463f' },
  elite: { icon: '☠', label: 'Elite', color: '#7b2d8b' },
  rest: { icon: '🕯', label: 'Rest — fold & mend', color: '#1f7a72' },
  shop: { icon: '🪙', label: 'Shop — the Supply Drawer', color: '#d9a441' },
  event: { icon: '✉', label: 'Mystery envelope', color: '#4a6fa5' },
  treasure: { icon: '🎁', label: 'Treasure — lost & found', color: '#b8860b' },
  boss: { icon: '♛', label: 'THE ARCH-SHREDDER', color: '#263238' },
  start: { icon: '✦', label: 'Paper tray', color: '#8d99ae' },
};

const FLOORS = 9; // floors 0..7 are rooms, floor 8 is the boss alone

function kindFor(rng, floor, col, cols) {
  if (floor === 0) return 'fight';
  if (floor === FLOORS - 2) return col % 2 === 0 ? 'rest' : 'shop'; // breather before the boss
  const roll = rng.next();
  if (floor >= 3 && roll < 0.15) return 'elite';
  if (roll < 0.29) return 'event';
  if (roll < 0.40) return 'rest';
  if (roll < 0.50) return 'shop';
  if (roll < 0.56) return 'treasure';
  return 'fight';
}

export function generateMap(rng) {
  const rows = [];
  for (let floor = 0; floor < FLOORS - 1; floor++) {
    const cols = floor === 0 ? 3 : rng.int(3, 4);
    const row = [];
    for (let col = 0; col < cols; col++) {
      row.push({
        id: `f${floor}c${col}`,
        floor, col,
        // x in 0..1 across the atlas, jittered so paths feel hand-drawn
        x: cols === 1 ? 0.5 : 0.24 + (0.52 * col) / (cols - 1) + (rng.next() - 0.5) * 0.04,
        kind: kindFor(rng, floor, col, cols),
        next: [],
        visited: false,
      });
    }
    rows.push(row);
  }
  const boss = {
    id: 'boss', floor: FLOORS - 1, col: 0, x: 0.5, kind: 'boss', next: [], visited: false,
  };
  rows.push([boss]);

  // Link each node to the nearest one or two nodes above it; then guarantee
  // every node above has at least one path in, so no room is orphaned.
  for (let floor = 0; floor < FLOORS - 1; floor++) {
    const here = rows[floor];
    const above = rows[floor + 1];
    for (const node of here) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const target of above) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        if (!nearest.next.includes(target.id)) nearest.next.push(target.id);
      }
    }
  }
  const byId = {};
  for (const row of rows) for (const node of row) byId[node.id] = node;
  return { rows, byId, floors: FLOORS };
}

// Nodes the crane may step to next: floor 0 at the run's start, otherwise
// the current node's outgoing links.
export function reachableNodes(map, currentId) {
  if (!currentId) return map.rows[0].slice();
  return map.byId[currentId].next.map((id) => map.byId[id]);
}
