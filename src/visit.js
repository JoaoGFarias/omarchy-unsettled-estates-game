// ---- A visit: one person in one house. All of its state is plain data ---------------------------------------------------
import { CELL, WAYS, cellAt, middle, sidesOf } from './estate.js';
import { AJAR, clear, flood, walk } from './space.js';
import { HIT, about, live, lively, raise, seal } from './foes.js';

export const TICK = 1 / 60;
export const PACE = 4;
export const TURN = 2.6;
export const STRIKE = 0.85;
export const LANDS = 0.18;
export const REACH_OUT = 2.45;
export const ARC = Math.PI * 0.29;
export const HEALTH = 68;

export function enter(house, seed) {
  return {
    seed: seed >>> 0,
    t: 0,
    me: { ...middle(house, house.start), r: 0.35, yaw: house.yaw, hp: HEALTH, cool: 0, swing: 0 },
    open: house.doors.map(() => 0),
    opening: [],
    has: [],
    read: [],
    used: [],
    foes: house.foes.map((spec, id) => raise(house, spec, id)),
    settled: null,
    left: false,
    falls: 0,
    room: house.room[house.start],
    act: null,
  };
}

// Where a thing can be touched: flat things hang on the wall they face.
export function spotOf(house, thing) {
  const m = middle(house, thing.cell);
  if (thing.block || !thing.face) return m;
  const [a, b] = WAYS['eswn'.indexOf(thing.face)];
  return { x: m.x + a * 0.8, z: m.z + b * 0.8 };
}

const angleTo = (me, at) => {
  const a = Math.atan2(at.z - me.z, at.x - me.x) - me.yaw;
  return Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
};

// What Ivo would use if he reached out now: { thing } or { door }, or null.
export function target(g, house) {
  const { me } = g;
  const all = [
    ...house.things.filter(t => t.tells).map(thing => ({ thing, at: spotOf(house, thing) })),
    ...house.doors.filter(door => g.open[door.id] < AJAR).map(door => ({ door, at: middle(house, door.cell) })),
  ].map(o => ({ ...o, far: Math.hypot(o.at.x - me.x, o.at.z - me.z), aside: angleTo(me, o.at) }));
  // Stryker disable EqualityOperator: a distance is never exactly the limit
  const seen = o =>
    o.door
      ? sidesOf(house, o.door).some(c => {
          const m = middle(house, c);
          return clear(house, g.open, me.x, me.z, m.x, m.z) && Math.hypot(m.x - me.x, m.z - me.z) < CELL;
        })
      : clear(house, g.open, me.x, me.z, o.at.x, o.at.z);
  // Stryker restore EqualityOperator
  // Stryker disable EqualityOperator: a distance or an angle is never exactly the limit
  const best = all
    .filter(o => o.far < REACH_OUT && (o.aside < 0.65 || o.far < 0.5) && seen(o))
    .sort((a, b) => a.far + a.aside * 2 - b.far - b.aside * 2)[0];
  // Stryker restore EqualityOperator
  return best ? (best.door ? { door: best.door } : { thing: best.thing }) : null;
}

// Tries a door. Doors that open stay open.
function tryDoor(g, house, door, out) {
  if (g.opening.includes(door.id)) return;
  const at = middle(house, door.cell);
  const side = sidesOf(house, door)
    .map(c => ({ c, ...middle(house, c) }))
    .sort((a, b) => Math.hypot(a.x - g.me.x, a.z - g.me.z) - Math.hypot(b.x - g.me.x, b.z - g.me.z))[0].c;
  if (door.kind === 'key' && !g.has.includes(door.needs)) {
    out.push({ type: 'locked', needs: door.needs, ...at });
    return;
  }
  if (door.kind === 'bolt' && house.room[side] !== door.from) {
    out.push({ type: 'bolted', ...at });
    return;
  }
  g.opening.push(door.id);
  out.push({ type: 'door', id: door.id, kind: door.kind, ...at });
}

export const ready = (g, house) => house.plan.settle.needs.every(what => g.has.includes(what));
function use(g, house, out) {
  const at = target(g, house);
  if (!at) {
    out.push({ type: 'nothing' });
    return;
  }
  if (at.door) {
    tryDoor(g, house, at.door, out);
    return;
  }
  const { thing } = at;
  const spot = spotOf(house, thing);
  if (thing.exit && g.settled) {
    g.left = true;
    out.push({ type: 'leave' });
    return;
  }
  if (thing.id === house.plan.settle.at && ready(g, house) && !g.settled) {
    out.push({ type: 'decide', ways: house.plan.settle.ways });
    return;
  }
  const first = !g.read.includes(thing.id);
  const gives = first ? (thing.gives ?? []) : [];
  if (first) g.read.push(thing.id);
  g.has.push(...gives);
  if (thing.heals && !g.used.includes(thing.id) && g.me.hp < HEALTH) {
    g.used.push(thing.id);
    g.me.hp = Math.min(HEALTH, g.me.hp + thing.heals);
    out.push({ type: 'heal', ...spot });
  }
  out.push({
    type: 'read',
    id: thing.id,
    tells: g.settled && thing.after ? thing.after : thing.tells,
    clue: !!thing.clue,
    first,
    gives,
    ...spot,
  });
}

// The matter is closed, in one of the ways the plan offers. The household stops where it stands.
export function settle(g, house, way) {
  if (g.settled || !ready(g, house) || !house.plan.settle.ways.includes(way)) return [];
  g.settled = way;
  for (const foe of g.foes) if (lively(foe)) foe.mode = 'still';
  return [{ type: 'settled', way }];
}

// Ivo wakes on the doorstep. The household goes back to its work, and unless the house is a kind one, all of it.
export function wake(g, house) {
  Object.assign(g.me, middle(house, house.start), { yaw: house.yaw, hp: HEALTH, cool: 0, swing: 0 });
  g.falls++;
  g.act = null;
  g.room = house.room[house.start];
  g.used = [];
  g.foes = g.foes.map((foe, id) => (foe.mode === 'served' && house.plan.mercy ? foe : raise(house, house.foes[id], id)));
}

// One tick of the world. input: { ahead, side, turn } from -1 to 1, spin in radians, strike and use as presses.
export function tick(g, house, input, dt = TICK) {
  const out = [];
  const { me } = g;
  if (!me.hp || g.left) return out;
  g.t += dt;
  me.yaw += (input.spin ?? 0) + (input.turn ?? 0) * TURN * dt;
  const ahead = input.ahead ?? 0;
  const side = input.side ?? 0;
  const long = Math.max(1, Math.hypot(ahead, side));
  const c = Math.cos(me.yaw);
  const s = Math.sin(me.yaw);
  const step = (PACE * dt) / long;
  if (ahead || side) {
    const met = walk(house, g.open, me, (ahead * c - side * s) * step, (ahead * s + side * c) * step);
    press(g);
    if (met !== -1) push(g, house, met, out);
  }
  for (const id of g.opening)
    if (g.open[id] < 1) {
      g.open[id] = Math.min(1, g.open[id] + dt * 3);
      if (g.open[id] === 1) out.push({ type: 'opened', id });
    }
  const room = house.room[cellAt(house, me.x, me.z)];
  if (/[A-Z]/.test(room) && room !== g.room) {
    g.room = room;
    out.push({ type: 'room', room });
  }
  me.cool = Math.max(0, me.cool - dt);
  if (me.swing) {
    me.swing = Math.max(0, me.swing - dt);
    if (!me.swing) land(g, house, out);
  }
  if (input.strike && !me.cool) {
    me.cool = STRIKE;
    me.swing = LANDS;
    out.push({ type: 'swing' });
  }
  if (input.use) use(g, house, out);
  for (const foe of g.foes) {
    live(g, house, foe, dt, out);
    if (!me.hp) break;
  }
  return out;
}

// Ivo can't walk through the household either.
function press(g) {
  // Stryker disable EqualityOperator: at exactly touching, pushing apart moves nothing
  for (const foe of g.foes) {
    if (!lively(foe)) continue;
    const d = Math.hypot(g.me.x - foe.x, g.me.z - foe.z);
    const reach = g.me.r + foe.r;
    if (d < reach && d > 0) {
      g.me.x = foe.x + ((g.me.x - foe.x) / d) * reach;
      g.me.z = foe.z + ((g.me.z - foe.z) / d) * reach;
    }
  }
}

// Stryker restore EqualityOperator
// Walking into a door is enough to try it. One that is locked says so once, until he has let go of it.
function push(g, house, met, out) {
  const door = house.doors[house.door[met]];
  // Stryker disable EqualityOperator: a sum of ticks is never exactly one second
  if (g.act ? g.act.tried : g.tried === door.id && g.t - g.triedAt < 1) {
    g.triedAt = g.t;
    return;
  }
  g.tried = door.id;
  g.triedAt = g.t;
  if (g.act) g.act.tried = true;
  tryDoor(g, house, door, out);
}

// Stryker restore EqualityOperator
function land(g, house, out) {
  // Stryker disable EqualityOperator: a distance or an angle is never exactly the limit
  const { me } = g;
  const near = g.foes
    .filter(
      foe =>
        lively(foe) &&
        Math.hypot(foe.x - me.x, foe.z - me.z) - foe.r < REACH_OUT - 0.35 &&
        angleTo(me, foe) < ARC &&
        clear(house, g.open, me.x, me.z, foe.x, foe.z),
    )
    .sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0];
  // Stryker restore EqualityOperator
  if (near) seal(g, near, about(g, HIT), out);
  else out.push({ type: 'miss' });
}

// For the key that reads out where one stands: what is near, and the way to the door or to the matter.
export function around(g, house) {
  // Stryker disable EqualityOperator: an angle is never exactly on a boundary, and 0 is already ahead
  const { me } = g;
  const side = at => {
    const a = Math.atan2(at.z - me.z, at.x - me.x) - me.yaw;
    const b = Math.atan2(Math.sin(a), Math.cos(a));
    return Math.abs(b) < Math.PI / 4 ? 'ahead' : Math.abs(b) > Math.PI * 0.75 ? 'behind' : b > 0 ? 'right' : 'left';
  };
  // Stryker restore EqualityOperator
  // Stryker disable EqualityOperator: a distance is never exactly the limit
  const near = (list, spot, most) =>
    list
      .map(o => ({ o, at: spot(o) }))
      .map(({ o, at }) => ({ o, far: Math.hypot(at.x - me.x, at.z - me.z), side: side(at), at }))
      .filter(e => e.far < most && clear(house, g.open, me.x, me.z, e.at.x, e.at.z))
      .sort((a, b) => a.far - b.far);
  // Stryker restore EqualityOperator
  const plain = ({ o, far, side: where }) => ({ what: o.id, kind: o.kind, far: Math.max(1, Math.round(far)), side: where });
  const doors = house.doors.map(door => {
    const m = middle(house, door.cell);
    const [a, b] = sidesOf(house, door).map(c => middle(house, c));
    const mine = Math.hypot(a.x - me.x, a.z - me.z) < Math.hypot(b.x - me.x, b.z - me.z) ? a : b;
    return { door, at: { x: m.x + (mine.x - m.x) * 0.6, z: m.z + (mine.z - m.z) * 0.6 } };
  });
  return {
    room: g.room,
    hp: Math.ceil(me.hp),
    foes: near(g.foes.filter(lively), o => o, 12).map(plain),
    things: near(
      house.things.filter(t => t.tells && !g.read.includes(t.id)),
      t => spotOf(house, t),
      12,
    ).map(plain),
    doors: near(doors, o => o.at, 12).map(({ o, far, side: where }) => ({
      what: g.open[o.door.id] >= AJAR ? 'open' : o.door.kind,
      far: Math.max(1, Math.round(far)),
      side: where,
    })),
    out: homeward(g, house, side),
  };
}

function homeward(g, house, side) {
  const map = flood(house, g.open, house.start);
  const here = cellAt(house, g.me.x, g.me.z);
  const next = [here, ...WAYS.map(([a, b]) => here + a + b * house.w)].sort((a, b) => map[a] - map[b])[0];
  return { steps: map[here], side: next === here ? 'here' : side(middle(house, next)) };
}
