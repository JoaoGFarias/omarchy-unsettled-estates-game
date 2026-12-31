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
export function align(visit, house) {
  let c = cellAt(house, visit.me.x, visit.me.z);
  if (house.block[c]) c = nearestFree(visit, house, c);
  Object.assign(visit.me, middle(house, c), { yaw: square(visit.me.yaw) * QUARTER });
  visit.act = null;
}

// Stryker disable ArithmeticOperator: the same four cells either way, only the order of two exactly as near
const nearestFree = (visit, house, c) => {
  const far = i => {
    const m = middle(house, i);
    return Math.hypot(m.x - visit.me.x, m.z - visit.me.z);
  };
  return [1, -1, house.w, -house.w]
    .map(d => c + d)
    .filter(i => !house.solid[i] && !house.block[i])
    .sort((a, b) => far(a) - far(b))[0];
};

// Stryker restore ArithmeticOperator
// Begins an action. Says 'wall' or 'foe' if there is no room for that step, and then no time passes.
export function act(visit, house, name) {
  const { lasts, ahead = 0, side = 0 } = ACTS[name];
  const from = cellAt(house, visit.me.x, visit.me.z);
  const k = ((square(visit.me.yaw) % 4) + 4) % 4;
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
    if (visit.foes.some(f => lively(f) && Math.hypot(f.x - m.x, f.z - m.z) < f.r + visit.me.r + 0.15)) return 'foe';
  }
  // Stryker restore EqualityOperator
  visit.act = {
    name,
    left: Math.round(lasts / TICK),
    whole: Math.round(lasts / TICK),
    from,
    to,
    yaw: square(visit.me.yaw),
    struck: false,
    tried: false,
  };
  for (const foe of visit.foes) foe.fresh = false;
  return null;
}

// One tick of the action under way. Without one the world stands still.
export function follow(visit, house) {
  const { act: doing } = visit;
  if (!doing) return [];
  const { ahead = 0, side = 0, turn = 0 } = ACTS[doing.name];
  const first = doing.left === doing.whole;
  const input = {
    ahead,
    side,
    spin: (turn * QUARTER) / doing.whole,
    use: doing.name === 'use' && first,
    strike: doing.name === 'strike' && !doing.struck,
  };
  // A blow asked for too early waits until his arm is free, unless something raises itself meanwhile.
  const waits = doing.name === 'strike' && !doing.struck && visit.me.cool > 0;
  const out = tick(visit, house, input);
  if (out.some(e => e.type === 'swing')) doing.struck = true;
  if (waits && !doing.struck) {
    if (out.some(e => e.type === 'warn')) visit.act = null;
    return out;
  }
  doing.left--;
  // A step into a shut door only pushes it: he stays where he was, and the next step goes through.
  if (doing.tried && shut(house, visit.open, doing.to)) Object.assign(visit.me, middle(house, doing.from));
  if (doing.left > 0) return out;
  const reached = cellAt(house, visit.me.x, visit.me.z) === doing.to && !doing.tried;
  Object.assign(visit.me, middle(house, reached ? doing.to : doing.from), { yaw: (doing.yaw + turn) * QUARTER });
  visit.act = null;
  return out;
}
