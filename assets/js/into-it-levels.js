// Three levels of Into It, copied from the grid positions in the Unity scenes.
// x runs right, z runs away from the camera, y runs up. Actors stand on y = 0.
const row = (x0, x1, z) => Array.from({ length: x1 - x0 + 1 }, (_, i) => [x0 + i, z]);

export const LEVELS = {
  6: {
    name: "NPC Trick Intro",
    floor: [...row(0, 4, 0), ...row(0, 2, 4)],
    blocks: [{ x: 3, z: 0, solid: false }],
    switches: [[2, 4]],
    exit: [4, 0],
    player: [0, 0],
    npcs: [[0, 4]],
  },
  10: {
    name: "Gearbox",
    floor: [...row(0, 2, 0), [4, 0], [6, 0], [8, 0], [9, 0], [10, 0], [4, 1], ...row(0, 2, 3), [4, 3], [4, 4], [8, 3]],
    blocks: [
      { x: 3, z: 0, solid: true }, { x: 5, z: 0, solid: false }, { x: 7, z: 0, solid: true },
      { x: 3, z: 3, solid: false }, { x: 5, z: 3, solid: false }, { x: 6, z: 3, solid: false }, { x: 7, z: 3, solid: false },
    ],
    switches: [[2, 0], [4, 4]],
    exit: [10, 0],
    player: [0, 0],
    npcs: [[0, 3]],
  },
  9: {
    name: "Pick-a-Side",
    floor: [...row(0, 5, 0), [3, 1], [3, -1], [3, -2], [6, -3]],
    blocks: [
      { x: 4, z: 0, solid: false }, { x: 3, z: 2, solid: false },
      { x: 6, z: 0, solid: true }, { x: 6, z: -1, solid: true }, { x: 6, z: -2, solid: true },
    ],
    switches: [[3, 1]],
    exit: [6, -3],
    player: [0, 0],
    npcs: [[3, -2]],
    turns: [1],
  },
};

const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const has = (list, p) => list.some((q) => same(q, p));

export function start(level) {
  return {
    player: level.player,
    npcs: level.npcs.map((p) => p),
    solid: level.blocks.map((b) => b.solid),
    onSwitch: [level.player, ...level.npcs].map(() => false),
    moves: 0,
  };
}

const blockAt = (level, p) => level.blocks.findIndex((b) => b.x === p[0] && b.z === p[1]);

// The same checks the game makes. A solid block is a wall. A passable block can
// be entered. Anywhere else needs floor below.
function canMove(level, state, from, to) {
  const here = blockAt(level, from);
  if (here >= 0 && state.solid[here]) return false;
  const next = blockAt(level, to);
  if (next >= 0) return !state.solid[next];
  return has(level.floor, to);
}

export const trapped = (level, state) => {
  const i = blockAt(level, state.player);
  return i >= 0 && state.solid[i];
};
export const inside = (level, state) => blockAt(level, state.player) >= 0;
export const finished = (level, state) => same(state.player, level.exit);

// One key press. The player and every NPC get it at the same time.
export function step(level, state, [dx, dz]) {
  if (trapped(level, state) || finished(level, state)) return state;
  const shift = (p) => [p[0] + dx, p[1] + dz];
  const npcs = state.npcs.map((p, i) => {
    // An NPC reads the key from its own facing. "turns" counts quarter turns to the left.
    let [nx, nz] = [dx, dz];
    for (let n = level.turns?.[i] || 0; n > 0; n--) [nx, nz] = [-nz, nx];
    const to = [p[0] + nx, p[1] + nz];
    return !same(to, state.player) && canMove(level, state, p, to) ? to : p;
  });
  const goal = shift(state.player);
  const player = !has(npcs, goal) && canMove(level, state, state.player, goal) ? goal : state.player;

  // Whoever steps onto a switch flips every variable block once.
  let solid = state.solid;
  const onSwitch = [player, ...npcs].map((p, i) => {
    const now = has(level.switches, p);
    if (now && !state.onSwitch[i]) solid = solid.map((s) => !s);
    return now;
  });
  return { player, npcs, solid, onSwitch, moves: state.moves + 1 };
}
