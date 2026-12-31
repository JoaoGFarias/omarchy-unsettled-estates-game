// A visit made small enough to keep, and read again. Whatever doesn't fit the house is refused: then there is no visit to go on with.
import { cellAt, givenBy } from './estate.js';
import { raise, lively } from './foes.js';
import { HEALTH, enter, wake } from './visit.js';

const FORMAT = 1;
const round = v => Math.round(v * 100) / 100;
const spot = o => [round(o.x), round(o.z), round(o.yaw)];
export function bundle(g, house) {
  return {
    v: FORMAT,
    house: house.plan.id,
    seed: g.seed,
    t: round(g.t),
    me: [...spot(g.me), round(g.me.hp)],
    open: g.open.map((_, id) => (g.opening.includes(id) ? 1 : 0)),
    has: g.has,
    read: g.read,
    used: g.used,
    foes: g.foes.map(f => (lively(f) ? round(f.hp) : [f.mode, ...spot(f)])),
    settled: g.settled,
    falls: g.falls,
  };
}

const count = v => Number.isFinite(v) && v >= 0;
const place = l => Array.isArray(l) && l.every(Number.isFinite);
const known = (list, all) => Array.isArray(list) && list.every(id => all.includes(id));
export function unbundle(data, house) {
  if (data?.v !== FORMAT || data.house !== house.plan.id) return null;
  const { me, open, has, read, used, foes, settled } = data;
  const ids = house.things.map(t => t.id);
  if (
    ![data.seed, data.t, data.falls].every(count) ||
    !place(me) ||
    me.length !== 4 ||
    me[3] < 0 ||
    !place(open) ||
    open.length !== house.doors.length ||
    !known(has, givenBy(house.things)) ||
    !known(read, ids) ||
    !known(used, ids)
  )
    return null;
  if (
    !Array.isArray(foes) ||
    foes.length !== house.foes.length ||
    !foes.every(f => count(f) || (Array.isArray(f) && f.length === 4 && ['served', 'still'].includes(f[0]) && place(f.slice(1)))) ||
    (settled !== null && !house.plan.settle.ways.includes(settled))
  )
    return null;
  const g = enter(house, data.seed);
  const [x, z, yaw, hp] = me;
  Object.assign(g, {
    t: data.t,
    open: open.map(v => (v ? 1 : 0)),
    opening: house.doors.map(d => d.id).filter(id => open[id]),
    has,
    read,
    used,
    settled,
    falls: data.falls,
  });
  // The household goes back to its work; what was served or let go stays where it stood.
  g.foes = foes.map((f, id) =>
    Array.isArray(f)
      ? { ...raise(house, house.foes[id], id), mode: f[0], x: f[1], z: f[2], yaw: f[3], hp: 0 }
      : { ...raise(house, house.foes[id], id), hp: Math.min(f, g.foes[id].hp) },
  );
  if (!hp) {
    wake(g, house);
    return g;
  }
  const cell = cellAt(house, x, z);
  const door = house.door[cell];
  const free = house.solid[cell] === false && !house.block[cell] && (door < 0 || g.open[door] === 1);
  g.me.hp = Math.min(HEALTH, hp);
  if (free) {
    Object.assign(g.me, { x, z, yaw });
    if (door < 0) g.room = house.room[cell];
  }
  return g;
}
