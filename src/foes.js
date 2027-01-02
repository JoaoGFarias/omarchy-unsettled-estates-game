// ---- The household: furniture that goes on with its work --------------------------------------------------------------
// Each kind punishes one habit. A stool rushes in a straight line, so a step back doesn't help: step aside. A coat
// stand sweeps all round itself, so circling doesn't help: step back. On a chest, hurry doesn't help: wax holds on it only
// while its lid stands open to bite, and a seal put on it then shuts the lid again. A mirror gives back whatever comes from
// the front: go round it. Every blow is announced, and nobody ever misses by chance.
import { chance } from './chance.js';
import { cellAt, middle } from './estate.js';
import { FAR, clear, downhill, flood, walk } from './space.js';

export const HIT = 14;
export const SPREAD = 0.05;
export const AT_ONCE = 2;
// Stryker disable all: numbers to tune, not rules
export const KINDS = {
  stool: { health: 39, hit: 13, r: 0.34, pace: 3.1, near: 3.3, warn: 0.75, strike: 0.5, rest: 1.5, rush: 9.5, sees: 8 },
  coat: {
    health: 52,
    hit: 13,
    r: 0.4,
    pace: 1.9,
    near: 1.75,
    warn: 0.95,
    strike: 0.2,
    rest: 1.35,
    rush: 0,
    sees: 7,
    sweep: 2.25,
    front: -2,
  },
  // front: how far round it reaches, as a cosine: 0 is everything before it, 0.5 a third of the circle, -2 all of it.
  trunk: {
    health: 39,
    hit: 9,
    r: 0.42,
    pace: 1.7,
    near: 1.8,
    warn: 1,
    strike: 0.25,
    rest: 1.1,
    rush: 0,
    sees: 7,
    sweep: 2.25,
    front: 0,
    lid: true,
  },
  mirror: {
    health: 39,
    hit: 13,
    r: 0.36,
    pace: 1.7,
    near: 1.8,
    warn: 0.95,
    strike: 0.3,
    rest: 2,
    rush: 0,
    sees: 8,
    sweep: 2.25,
    front: 0.5,
    glass: true,
  },
};

// Stryker restore all
export const sealsFor = kind => Math.ceil(KINDS[kind].health / (HIT * (1 - SPREAD)));
export const lively = foe => foe.mode !== 'served' && foe.mode !== 'still';
export const about = (visit, amount) => amount * (1 - SPREAD + chance(visit) * SPREAD * 2);

export const raise = (house, spec, id) => ({
  id,
  kind: spec.kind,
  ...middle(house, spec.round[0]),
  r: KINDS[spec.kind].r,
  yaw: 0,
  mode: 'work',
  left: 0,
  at: 0,
  hp: KINDS[spec.kind].health,
  cool: 0,
  lost: 0,
  dx: 0,
  dz: 0,
  fresh: false,
});

const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// How much somebody stands before it: 1 right in front of it, 0 beside it, -1 behind it.
const facing = (foe, at) => Math.cos(Math.atan2(at.z - foe.z, at.x - foe.x) - foe.yaw);
// Whether wax finds no hold on it now, from where he stands.
export function guarded(foe, me) {
  const { lid, glass, front } = KINDS[foe.kind];
  // Stryker disable EqualityOperator: an angle is never exactly the limit
  if (glass) return facing(foe, me) > front;
  // Stryker restore EqualityOperator
  return !!lid && foe.mode !== 'warn';
}

const turn = (foe, want, most) => {
  const d = Math.atan2(Math.sin(want - foe.yaw), Math.cos(want - foe.yaw));
  foe.yaw += Math.max(-most, Math.min(most, d));
};

// One tick for one of them. out takes what happened, as data.
export function live(visit, house, foe, dt, out) {
  if (!lively(foe)) return;
  // Stryker disable EqualityOperator: a distance is never exactly the limit of its sight
  const kind = KINDS[foe.kind];
  const { me } = visit;
  const distance = far(foe, me);
  const sees = distance < kind.sees && clear(house, visit.open, foe.x, foe.z, me.x, me.z);
  const tell = (type, more) => out.push({ type, id: foe.id, kind: foe.kind, x: foe.x, z: foe.z, ...more });
  // Stryker restore EqualityOperator
  foe.cool = Math.max(0, foe.cool - dt);
  // In step by step, a warning given while Ivo was acting only starts to run with his next action.
  if (!(foe.mode === 'warn' && foe.fresh)) foe.left = Math.max(0, foe.left - dt);
  const go = (x, z, pace) => {
    const way = Math.atan2(z - foe.z, x - foe.x);
    turn(foe, way, 7 * dt);
    walk(house, visit.open, foe, Math.cos(way) * pace * dt, Math.sin(way) * pace * dt);
    apart(visit, house, foe);
  };
  const toCell = (goal, pace) => {
    const map = flood(house, visit.open, goal);
    const here = cellAt(house, foe.x, foe.z);
    // A rush can wedge it between two tables, in a cell nobody walks through: so what counts is the way on from there.
    const next = downhill(house, map, here);
    if (map[next] === FAR) return;
    const m = middle(house, next);
    go(m.x, m.z, pace);
  };

  if (foe.mode === 'work' || foe.mode === 'home') {
    // Stryker disable EqualityOperator: a distance is never exactly the limit
    if (sees && (distance < kind.sees * 0.75 || foe.mode === 'work')) {
      foe.mode = 'notice';
      foe.left = 0.55;
      tell('notice');
      return;
    }
    // Stryker restore EqualityOperator
    const { round } = house.foes[foe.id];
    const goal = middle(house, round[foe.at]);
    // Stryker disable EqualityOperator: a distance is never exactly the limit
    if (far(foe, goal) < 0.3) {
      foe.mode = 'work';
      if (!foe.left) {
        foe.at = (foe.at + 1) % round.length;
        foe.left = 2 + chance(visit) * 2;
        tell('work');
      }
      return;
    }
    // Stryker restore EqualityOperator
    if (foe.left && foe.mode === 'work') return;
    toCell(round[foe.at], kind.pace * 0.45);
  } else if (foe.mode === 'notice') {
    turn(foe, Math.atan2(me.z - foe.z, me.x - foe.x), 6 * dt);
    if (!foe.left) {
      foe.mode = 'hunt';
      foe.lost = 0;
    }
  } else if (foe.mode === 'hunt') {
    foe.lost = sees ? 0 : foe.lost + dt;
    // Stryker disable EqualityOperator: a sum of ticks is never exactly four seconds
    if (foe.lost > 4) {
      foe.mode = 'home';
      tell('giveUp');
      return;
    }
    // Stryker restore EqualityOperator
    const busy = visit.foes.filter(f => f.mode === 'warn' || f.mode === 'strike').length;
    // Stryker disable EqualityOperator: a distance is never exactly the limit
    if (sees && distance < kind.near && !foe.cool && busy < AT_ONCE) {
      // Stryker restore EqualityOperator
      const way = Math.atan2(me.z - foe.z, me.x - foe.x);
      Object.assign(foe, { mode: 'warn', left: kind.warn, yaw: way, dx: Math.cos(way), dz: Math.sin(way), fresh: !!visit.act });
      tell('warn', { lasts: kind.warn });
      return;
    }
    // Stryker disable EqualityOperator: a distance is never exactly the limit
    if (sees && distance < kind.near * 0.85) {
      turn(foe, Math.atan2(me.z - foe.z, me.x - foe.x), 7 * dt);
      return;
    }
    // Stryker restore EqualityOperator
    if (sees && clear(house, visit.open, foe.x, foe.z, me.x, me.z, true)) go(me.x, me.z, kind.pace);
    else toCell(cellAt(house, me.x, me.z), kind.pace);
  } else if (foe.mode === 'warn') {
    if (foe.left) return;
    foe.mode = 'strike';
    foe.left = kind.strike;
    tell('strike');
    // Stryker disable EqualityOperator: a distance is never exactly the limit
    const swept = kind.sweep && distance < kind.sweep && sees && facing(foe, me) > kind.front;
    // Stryker restore EqualityOperator
    if (swept) hurt(visit, about(visit, kind.hit), foe, out);
  } else if (foe.mode === 'strike') {
    if (kind.rush) {
      walk(house, visit.open, foe, foe.dx * kind.rush * dt, foe.dz * kind.rush * dt);
      // Stryker disable EqualityOperator: a distance is never exactly the limit
      const reach = foe.r + me.r;
      if (far(foe, me) < reach + 0.1) {
        foe.left = 0;
        hurt(visit, about(visit, kind.hit), foe, out);
      }
      // Stryker restore EqualityOperator
      apart(visit, house, foe);
    }
    if (!foe.left) {
      foe.mode = 'rest';
      foe.left = kind.rest;
    }
  } else if (!foe.left) {
    foe.mode = 'hunt';
    foe.lost = 0;
    foe.cool = 0.3;
  }
}

// Nobody stands inside anybody: the one who moved gives way, but not into a wall.
function apart(visit, house, foe) {
  for (const o of [visit.me, ...visit.foes.filter(lively)]) {
    // itself among them: no distance, so left alone
    // Stryker disable EqualityOperator: at exactly touching, pushing apart moves nothing
    const d = far(foe, o);
    const reach = foe.r + o.r;
    if (d >= reach || d === 0) continue;
    // Stryker restore EqualityOperator
    foe.x = o.x + ((foe.x - o.x) / d) * reach;
    foe.z = o.z + ((foe.z - o.z) / d) * reach;
    walk(house, visit.open, foe, 0, 0);
  }
}

export function hurt(visit, amount, from, out) {
  const { me } = visit;
  me.hp = Math.max(0, me.hp - amount);
  out.push({ type: 'hurt', amount, id: from.id, x: from.x, z: from.z });
  if (!me.hp) out.push({ type: 'fall' });
}

// Struck while it is at its work, it looks who is there.
function stir(foe) {
  if (foe.mode !== 'work' && foe.mode !== 'home') return;
  foe.mode = 'notice';
  foe.left = 0.3;
}

// The seal finds no hold.
export function slip(foe, out) {
  out.push({ type: 'slips', id: foe.id, kind: foe.kind, x: foe.x, z: foe.z });
  stir(foe);
}

// A seal is put on one of them. The last one makes it plain furniture again. One on an open lid shuts it.
export function seal(visit, foe, amount, out) {
  foe.hp = Math.max(0, foe.hp - amount);
  out.push({ type: 'seal', id: foe.id, kind: foe.kind, x: foe.x, z: foe.z, amount });
  if (!foe.hp) {
    foe.mode = 'served';
    out.push({ type: 'served', id: foe.id, kind: foe.kind, x: foe.x, z: foe.z });
  } else if (KINDS[foe.kind].lid) {
    foe.mode = 'rest';
    foe.left = KINDS[foe.kind].rest;
  } else stir(foe);
}
