// ---- Step by step: the same rules, but the world moves only while Ivo acts -----------------------------------------------
// An action is nothing but a held key: it fills in the input that flowing play gets from hands, for as long as it lasts.
// So nothing here decides who is hit or what opens. Ivo stands in the middle of a cell and looks along a wall.
import { CELL, cellAt, middle } from './estate.js';
import { lively } from './foes.js';
import { shut } from './space.js';
import { PACE, TICK, tick } from './visit.js';

const QUARTER = Math.PI / 2;
const STEP_LASTS = CELL / PACE;
const TURN_LASTS = 0.25;
export const ACTS = {
  ahead: { lasts: STEP_LASTS, ahead: 1 },
  back: { lasts: STEP_LASTS, ahead: -1 },
  left: { lasts: STEP_LASTS, side: -1 },
  right: { lasts: STEP_LASTS, side: 1 },
  turnLeft: { lasts: TURN_LASTS, turn: -1 },
  turnRight: { lasts: TURN_LASTS, turn: 1 },
  strike: { lasts: 0.35 },
  use: { lasts: 0.1 },
  wait: { lasts: STEP_LASTS },
};

const square = yaw => Math.round(yaw / QUARTER);

// Puts Ivo in the middle of his cell, looking along a wall. For going over from flowing play.
export function align(g, house) {
  let c = cellAt(house, g.me.x, g.me.z);
  if (house.block[c]) c = nearestFree(g, house, c);
  Object.assign(g.me, middle(house, c), { yaw: square(g.me.yaw) * QUARTER });
  g.act = null;
}

// Stryker disable ArithmeticOperator: the same four cells either way, only the order of two exactly as near
const nearestFree = (g, house, c) => {
  const far = i => {
    const m = middle(house, i);
    return Math.hypot(m.x - g.me.x, m.z - g.me.z);
  };
  return [1, -1, house.w, -house.w]
    .map(d => c + d)
    .filter(i => !house.solid[i] && !house.block[i])
    .sort((a, b) => far(a) - far(b))[0];
};

// Stryker restore ArithmeticOperator
// Begins an action. Says 'wall' or 'foe' if there is no room for that step, and then no time passes.
export function act(g, house, name) {
  const { lasts, ahead = 0, side = 0 } = ACTS[name];
  const from = cellAt(house, g.me.x, g.me.z);
  const k = ((square(g.me.yaw) % 4) + 4) % 4;
  const [fx, fz] = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ][k];
  const to = from + (fx * ahead - fz * side) + (fz * ahead + fx * side) * house.w;
  if (to !== from) {
    if (house.solid[to] || house.block[to]) return 'wall';
    // Stryker disable EqualityOperator: a distance is never exactly the limit
    const m = middle(house, to);
    if (g.foes.some(f => lively(f) && Math.hypot(f.x - m.x, f.z - m.z) < f.r + g.me.r + 0.15)) return 'foe';
  }
  // Stryker restore EqualityOperator
  g.act = {
    name,
    left: Math.round(lasts / TICK),
    whole: Math.round(lasts / TICK),
    from,
    to,
    yaw: square(g.me.yaw),
    struck: false,
    tried: false,
  };
  for (const foe of g.foes) foe.fresh = false;
  return null;
}

// One tick of the action under way. Without one the world stands still.
export function follow(g, house) {
  const { act: a } = g;
  if (!a) return [];
  const { ahead = 0, side = 0, turn = 0 } = ACTS[a.name];
  const first = a.left === a.whole;
  const input = { ahead, side, spin: (turn * QUARTER) / a.whole, use: a.name === 'use' && first, strike: a.name === 'strike' && !a.struck };
  // A blow asked for too early waits until his arm is free, unless something raises itself meanwhile.
  const waits = a.name === 'strike' && !a.struck && g.me.cool > 0;
  const out = tick(g, house, input);
  if (out.some(e => e.type === 'swing')) a.struck = true;
  if (waits && !a.struck) {
    if (out.some(e => e.type === 'warn')) g.act = null;
    return out;
  }
  a.left--;
  // A step into a shut door only pushes it: he stays where he was, and the next step goes through.
  if (a.tried && shut(house, g.open, a.to)) Object.assign(g.me, middle(house, a.from));
  if (a.left > 0) return out;
  const reached = cellAt(house, g.me.x, g.me.z) === a.to && !a.tried;
  Object.assign(g.me, middle(house, reached ? a.to : a.from), { yaw: (a.yaw + turn) * QUARTER });
  g.act = null;
  return out;
}
