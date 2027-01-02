import { test, assert } from '../testlib/soft.js';
import { bundle, unbundle } from '../src/bundle.js';
import { readPlan } from '../src/estate.js';
import { KINDS } from '../src/foes.js';
import { HEALTH, enter } from '../src/visit.js';
import { CLOCKLESS } from '../src/houses/clockless.js';
import { HALVED } from '../src/houses/halved.js';
import { BORROWED } from '../src/houses/borrowed.js';
import { OWN } from '../src/houses/own.js';
import { player } from '../testlib/bot.js';
import { bare } from '../testlib/plans.js';

const make = more =>
  bare({
    foes: [
      { kind: 'stool', at: [6, 3] },
      { kind: 'coat', at: [9, 3] },
      { kind: 'coat', at: [10, 1] },
    ],
    ...more,
  });
const copy = o => JSON.parse(JSON.stringify(o));
const going = house => {
  const g = enter(house, 9);
  Object.assign(g, { t: 12.345, falls: 2, room: 'B', open: [0.4, 0], opening: [0], has: ['iron'], read: ['hook', 'out'], used: ['hook'] });
  Object.assign(g.me, { x: 13.126, z: 5, yaw: 1.5, hp: 20.004 });
  Object.assign(g.foes[0], { mode: 'served', x: 11, z: 3.5, yaw: 0.25, hp: 0 });
  Object.assign(g.foes[1], { mode: 'hunt', x: 13, z: 3, hp: 24.5 });
  return g;
};

test('a visit is kept small, and goes on where it was', () => {
  const house = make();
  const kept = copy(bundle(going(house), house));
  assert.deepEqual(kept, {
    v: 1,
    house: 'small',
    seed: 9,
    t: 12.35,
    me: [13.13, 5, 1.5, 20],
    open: [1, 0],
    has: ['iron'],
    read: ['hook', 'out'],
    used: ['hook'],
    foes: [['served', 11, 3.5, 0.25], 24.5, 52],
    settled: null,
    falls: 2,
  });
  const fresh = enter(house, 9);
  const g = unbundle(kept, house);
  assert.deepEqual(g, {
    ...fresh,
    t: 12.35,
    falls: 2,
    room: 'B',
    open: [1, 0],
    opening: [0],
    has: ['iron'],
    read: ['hook', 'out'],
    used: ['hook'],
    me: { ...fresh.me, x: 13.13, z: 5, yaw: 1.5, hp: 20 },
    foes: [{ ...fresh.foes[0], mode: 'served', x: 11, z: 3.5, yaw: 0.25, hp: 0 }, { ...fresh.foes[1], hp: 24.5 }, fresh.foes[2]],
  });
});

test('a settled house stays settled', () => {
  const house = make();
  const g = enter(house, 1);
  g.settled = 'two';
  for (const f of g.foes) f.mode = 'still';
  const back = unbundle(bundle(g, house), house);
  assert.deepEqual([back.settled, back.foes.map(f => f.mode)], ['two', ['still', 'still', 'still']]);
});

test('who closed the window while falling wakes on the doorstep', () => {
  const house = make();
  const g = going(house);
  g.me.hp = 0;
  const back = unbundle(bundle(g, house), house);
  assert.deepEqual([back.me.x, back.me.hp, back.falls, back.room], [3, HEALTH, 3, 'A']);
});

test('nobody goes on inside a wall, a table or a shut door', () => {
  const house = make();
  const at = (x, z, open = [0, 0]) => {
    const g = unbundle({ ...bundle(enter(house, 1), house), me: [x, z, 1, 30], open }, house);
    return [g.me.x, g.me.z, g.me.yaw, g.room, g.me.hp];
  };
  const start = [3, 5, 0, 'A', 30];
  for (const [x, z] of [
    [1, 5],
    [21, 5],
    [9, 5],
    [999, 5],
    [-900, 5],
  ])
    assert.deepEqual(at(x, z), start);
  assert.deepEqual(at(9, 5, [1, 0]), [9, 5, 1, 'A', 30]);
  assert.deepEqual(at(11, 5), [11, 5, 1, 'B', 30]);
});

test('no more health than there can be', () => {
  const house = make();
  const g = unbundle({ ...bundle(enter(house, 1), house), me: [3, 5, 0, 1e6], foes: [1e6, 1, 0] }, house);
  assert.deepEqual([g.me.hp, g.foes.map(f => f.hp)], [HEALTH, [39, 1, 0]]);
});

test('what does not fit is refused', () => {
  const house = make();
  const good = copy(bundle(going(house), house));
  const wrong = more => assert.equal(unbundle({ ...good, ...more }, house), null, JSON.stringify(more));
  assert.ok(unbundle(good, house));
  assert.equal(unbundle(null, house), null);
  assert.equal(unbundle(undefined, house), null);
  for (const v of [0, 2, '1']) wrong({ v });
  wrong({ house: 'big' });
  for (const key of ['seed', 't', 'falls']) for (const v of [-1, null, '3']) wrong({ [key]: v });
  for (const me of [null, 'abcd', { length: 4 }, [1, 2, 3], [3, 5, 0, -1], [3, 5, null, 30]]) wrong({ me });
  for (const open of [null, [1], [1, 0, 1], [1, 'x']]) wrong({ open });
  for (const key of ['has', 'read', 'used']) for (const v of [null, ['sword'], [...good[key], 'sword']]) wrong({ [key]: v });
  for (const foes of [
    null,
    { length: 3, every: () => true },
    [1, 1],
    [1, 1, 1, 1],
    [1, 1, -1],
    [1, 1, 'x'],
    [1, 1, null],
    [1, 1, ['served', 1, 1]],
    [1, 1, ['hunt', 1, 1, 0]],
    [1, 1, ['served', 1, 1, null]],
  ])
    wrong({ foes });
  wrong({ settled: 'three' });
  wrong({ settled: undefined });
  for (const seed of [0]) assert.ok(unbundle({ ...good, seed, t: 0, falls: 0 }, house));
});

test('the inn, put away and taken out again every so often, can still be finished', () => {
  const house = readPlan(CLOCKLESS);
  let g = enter(house, 2);
  let p = player(g, house);
  for (let i = 1; i < 3000 && !g.left; i++) {
    p.act();
    if (i % 60 === 0 && !g.left) {
      const kept = JSON.stringify(bundle(g, house));
      assert.ok(kept.length < 900);
      g = unbundle(JSON.parse(kept), house);
      p = player(g, house);
    }
  }
  assert.deepEqual([g.left, g.read.length], [true, 16]);
});

test('a visit saved by version 1.0.0, before chests and the mirror, goes on', () => {
  const [S, C] = [39, 52]; // the health of a stool and of a coat stand, as it was saved
  for (const [plan, old] of [
    [HALVED, [S, C, S, C, S, C, S, S]],
    [BORROWED, [S, C, S, C, S, C, S, C, S]],
    [OWN, [C, S, S, C, S, C, S]],
  ]) {
    const house = readPlan(plan);
    const data = { ...copy(bundle(enter(house, 3), house)), foes: old };
    const g = unbundle(data, house);
    assert.ok(g, plan.id);
    for (const foe of g.foes) assert.ok(foe.hp > 0 && foe.hp <= KINDS[foe.kind].health, `${plan.id} ${foe.id}`);
    const done = unbundle({ ...data, foes: old.map(() => ['served', 5, 5, 1]) }, house);
    assert.ok(done.foes.every(f => f.mode === 'served'));
  }
});
