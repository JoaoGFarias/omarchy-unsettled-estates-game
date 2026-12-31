// ---- Space: walking and seeing on the grid ---------------------------------------------------------------------------
// open holds how far each door stands open, 0 to 1. Nothing here changes the house.
import { CELL, cellAt, middle } from './estate.js';

export const PANEL = 0.1;
export const AJAR = 0.6;
export const INSET = 0.3;
export const FAR = 65535; // half a door's thickness, how open lets one through, how much smaller than its cell furniture is
export const shut = (house, open, c) => open[house.door[c]] < AJAR; // where there is no door there is nothing to compare

// Moves body { x, z, r } by (dx, dz), sliding along what is in the way. Gives the cell of a shut door it ran into, or -1.
export function walk(house, open, body, dx, dz) {
  const parts = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2));
  let met = -1;
  for (let i = 0; i < parts; i++) {
    body.x += dx / parts;
    body.z += dz / parts;
    met = Math.max(met, settleIn(house, open, body));
  }
  return met;
}

function settleIn(house, open, body) {
  const cx = Math.floor(body.x / CELL);
  const cz = Math.floor(body.z / CELL);
  let met = -1;
  const box = (x0, z0, x1, z1) => {
    const dx = body.x - Math.min(x1, Math.max(x0, body.x));
    const dz = body.z - Math.min(z1, Math.max(z0, body.z));
    const d = Math.hypot(dx, dz);
    // Stryker disable EqualityOperator: at exactly a body's width there is nothing to push
    if (d >= body.r || d === 0) return false;
    // Stryker restore EqualityOperator
    body.x += (dx / d) * (body.r - d);
    body.z += (dz / d) * (body.r - d);
    return true;
  };
  // Straight neighbours before corners, so that sliding along a wall never catches on the join of two cells.
  for (const [a, b] of [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ]) {
    const c = (cz + b) * house.w + cx + a;
    const x = (cx + a) * CELL;
    const z = (cz + b) * CELL;
    const m = CELL / 2;
    if (house.solid[c]) box(x, z, x + CELL, z + CELL);
    else if (house.block[c]) box(x + INSET, z + INSET, x + CELL - INSET, z + CELL - INSET);
    else if (
      shut(house, open, c) &&
      (house.doors[house.door[c]].along === 'x'
        ? box(x + m - PANEL, z, x + m + PANEL, z + CELL)
        : box(x, z + m - PANEL, x + CELL, z + m + PANEL))
    )
      met = c;
  }
  return met;
}

// Whether nothing stands between two points: neither earth nor a shut door. One sees over furniture; low: but doesn't walk over it.
export function clear(house, open, ax, az, bx, bz, low = false) {
  const dx = bx - ax;
  const dz = bz - az;
  const stepX = Math.sign(dx);
  const stepZ = Math.sign(dz);
  let cell = cellAt(house, ax, az);
  let passed = 0;
  // Stryker disable EqualityOperator: s is never 0 after the first test
  const edge = (o, d, s) => (s === 0 ? Infinity : ((Math.floor(o / CELL) + (s > 0 ? 1 : 0)) * CELL - o) / d);
  // Stryker restore EqualityOperator
  let nextX = edge(ax, dx, stepX);
  let nextZ = edge(az, dz, stepZ);
  for (;;) {
    if (house.solid[cell] || (low && house.block[cell] && passed > 0)) return false;
    const out = Math.min(nextX, nextZ, 1);
    // Stryker disable EqualityOperator: differs only for a point exactly on a shut door's middle line, where nobody can be
    if (shut(house, open, cell)) {
      const m = middle(house, cell);
      const at = house.doors[house.door[cell]].along === 'x' ? (m.x - ax) / dx : (m.z - az) / dz;
      if (at >= passed && at <= out) return false;
    }
    // Stryker restore EqualityOperator
    if (out === 1) return true;
    passed = out;
    if (nextX < nextZ) {
      cell += stepX;
      nextX += CELL / Math.abs(dx);
    } else {
      cell += stepZ * house.w;
      nextZ += CELL / Math.abs(dz);
    }
  }
}

// How many cells everyone has to walk to reach one cell, for the whole house at once: FAR where there is no way.
export function flood(house, open, from) {
  const out = Array(house.n).fill(FAR);
  const queue = [from];
  out[from] = 0;
  for (const c of queue)
    for (const step of [1, house.w, -1, -house.w]) {
      // Stryker disable ArithmeticOperator: the steps come in opposite pairs, so it is the same four neighbours and the same counts
      const next = c + step;
      // Stryker restore ArithmeticOperator
      if (house.solid[next] || house.block[next] || out[next] !== FAR || shut(house, open, next)) continue;
      out[next] = out[c] + 1;
      queue.push(next);
    }
  return out;
}

// The neighbouring cell to walk to next, by such a map; the cell itself where there is none.
export const downhill = (house, map, c) =>
  [1, house.w, -1, -house.w].map(d => c + d).reduce((best, next) => (map[next] < map[best] ? next : best), c);
