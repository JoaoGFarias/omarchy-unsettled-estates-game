import { test, assert } from '../testlib/soft.js';
import {
  ARC,
  HEALTH,
  LANDS,
  PACE,
  REACH_OUT,
  STRIKE,
  TICK,
  around,
  enter,
  ready,
  settle,
  spotOf,
  target,
  tick,
  wake,
} from '../src/visit.js';
import { AJAR } from '../src/space.js';
import { KINDS, HIT, SPREAD, about, sealsFor } from '../src/foes.js';
import { chance } from '../src/chance.js';
import { bare, hall, small } from '../testlib/plans.js';

const run = (g, house, input, seconds) => {
  const out = [];
  for (let i = 0; i < Math.round(seconds / TICK); i++) out.push(...tick(g, house, typeof input === 'function' ? input(i) : input));
  return out;
};

const types = out => out.map(e => e.type);
const near = (a, b, d = 1e-6) => assert.ok(Math.abs(a - b) < d, `${a} is not ${b}`);
const put = (g, x, z, yaw = 0) => Object.assign(g.me, { x, z, yaw });

test('chance comes from the number in the state, and only from there', () => {
  const g = { seed: 1 };
  const list = Array.from({ length: 4 }, () => chance(g));
  assert.deepEqual(
    list.map(v => v.toFixed(6)),
    ['0.627074', '0.002736', '0.527447', '0.981051'],
  );
  const h = { seed: 5 };
  const many = Array.from({ length: 2000 }, () => chance(h));
  assert.ok(many.every(v => v >= 0 && v < 1));
  near(many.reduce((a, b) => a + b) / 2000, 0.5, 0.03);
});

test('a visit starts on the doorstep, whole, with every door shut', () => {
  const house = bare();
  const g = enter(house, -1);
  assert.deepEqual([g.seed, g.me.x, g.me.z, g.me.yaw, g.me.hp, g.open, g.room], [4294967295, 3, 5, 0, HEALTH, [0, 0], 'A']);
  assert.deepEqual([g.opening, g.has, g.read, g.used], [[], [], [], []]);
  assert.deepEqual(JSON.parse(JSON.stringify(g)), g);
});

test('he walks four metres a second, aslant no faster, and turns', () => {
  const house = hall();
  const g = enter(house, 1);
  put(g, 5, 11);
  run(g, house, { ahead: 1 }, 1);
  near(g.me.x, 9);
  run(g, house, { ahead: -1 }, 0.5);
  near(g.me.x, 7);
  run(g, house, { side: 1 }, 0.5);
  near(g.me.z, 13);
  run(g, house, { ahead: 1, side: -1 }, 1);
  near(Math.hypot(g.me.x - 7, g.me.z - 13), 4);
  assert.ok(g.me.x > 7 && g.me.z < 13);
  run(g, house, { ahead: 0.5 }, 0.5);
  near(g.me.x, 7 + 4 * Math.SQRT1_2 + 1);
  run(g, house, { turn: 1 }, 1);
  near(g.me.yaw, 2.6);
  tick(g, house, { spin: -2.6 });
  near(g.me.yaw, 0);
  g.me.yaw = Math.PI / 2;
  put(g, 5, 5, Math.PI / 2);
  run(g, house, { ahead: 1 }, 0.5);
  near(g.me.z, 7);
  run(g, house, { side: 1 }, 0.25);
  near(g.me.x, 4);
});

test('walking into a door opens it, and it stays open', () => {
  const house = bare();
  const g = enter(house, 1);
  const out = run(g, house, { ahead: 1 }, 4);
  assert.deepEqual(types(out), ['door', 'opened', 'room', 'locked']);
  assert.deepEqual([g.open, g.room], [[1, 0], 'B']);
  assert.equal(out[3].needs, 'iron');
  near(out[0].x, 9);
  near(out[3].x, 17);
  assert.deepEqual(types(run(g, house, { ahead: 1 }, 3)), []);
  run(g, house, { ahead: -1 }, 1.2);
  assert.deepEqual(types(run(g, house, { ahead: 1 }, 1.5)), ['locked']);
});

test('a door can be tried by hand, once', () => {
  const house = bare();
  const g = enter(house, 1);
  put(g, 7, 5);
  assert.deepEqual(target(g, house).door.id, 0);
  assert.deepEqual(types(tick(g, house, { use: true })), ['door']);
  assert.deepEqual(types(tick(g, house, { use: true })), []);
  run(g, house, {}, 0.4);
  assert.equal(target(g, house), null);
  assert.deepEqual(types(tick(g, house, { use: true })), ['nothing']);
});

test('a bolted door says so from the wrong side', () => {
  const house = bare({ doors: { 1: { kind: 'bolt', from: 'B' }, 2: { kind: 'plain' } } });
  const g = enter(house, 1);
  put(g, 7, 5);
  assert.deepEqual(types(tick(g, house, { use: true })), ['bolted']);
  put(g, 11, 5, Math.PI);
  g.room = 'B';
  assert.deepEqual(types(tick(g, house, { use: true })), ['door']);
});

test('a key opens its door', () => {
  const house = bare();
  const g = enter(house, 1);
  g.open[0] = 1;
  g.room = 'B';
  put(g, 13, 3, -Math.PI / 2);
  const [read] = tick(g, house, { use: true });
  assert.deepEqual([read.type, read.id, read.gives, read.first, read.clue, g.has], ['read', 'hook', ['iron'], true, false, ['iron']]);
  const [again] = tick(g, house, { use: true });
  assert.deepEqual([again.first, again.gives, g.has, g.read], [false, [], ['iron'], ['hook']]);
  put(g, 15, 5);
  assert.deepEqual(types(tick(g, house, { use: true })), ['door']);
});

test('only what is in front, near and in sight can be used', () => {
  const house = bare();
  const g = enter(house, 1);
  put(g, 5, 3, -Math.PI / 2);
  assert.equal(target(g, house).thing.id, 'bell');
  g.me.yaw = Math.PI / 2;
  assert.equal(target(g, house), null);
  put(g, 5, 2.5, Math.PI / 2);
  assert.equal(target(g, house).thing.id, 'bell');
  put(g, 5, 7, -Math.PI / 2);
  assert.equal(target(g, house), null);
  put(g, 3, 3, -Math.PI / 2);
  assert.equal(target(g, house).thing.id, 'out');
  put(g, 5, 7, 0);
  assert.equal(target(g, house), null);
  g.open[0] = g.open[1] = 1;
  put(g, 19, 5, 0);
  assert.equal(target(g, house).thing.id, 'shelf');
  assert.ok(REACH_OUT > 2);
  const back = bare({ things: [...small().things, { id: 'behind', at: [5, 1], face: 'w', tells: 'x' }] });
  const h = enter(back, 1);
  put(h, 7.4, 3, 0);
  assert.equal(target(h, back), null);
});

test('of two things in reach it is the one he looks at', () => {
  const house = bare({ things: [...small().things, { id: 'cup', at: [2, 2], face: 'n', tells: 'x' }] });
  const g = enter(house, 1);
  const of = yaw => {
    put(g, 5, 4.6, yaw);
    return target(g, house).thing.id;
  };
  assert.equal(of(-Math.PI / 2), 'cup');
  put(g, 3.4, 3.6, -1.1);
  assert.equal(target(g, house).thing.id, 'bell');
  put(g, 3.6, 3.6, -1.9);
  assert.equal(target(g, house).thing.id, 'out');
});

test('things are touched where they hang', () => {
  const house = bare();
  const at = id =>
    spotOf(
      house,
      house.things.find(t => t.id === id),
    );
  assert.deepEqual(
    [at('hook'), at('shelf')],
    [
      { x: 13, z: 2.2 },
      { x: 21, z: 5 },
    ],
  );
  assert.deepEqual(spotOf(house, { cell: 27 }), { x: 3, z: 5 });
  assert.deepEqual(
    ['e', 's', 'w'].map(face => spotOf(house, { cell: 27, face })),
    [
      { x: 3.8, z: 5 },
      { x: 3, z: 5.8 },
      { x: 2.2, z: 5 },
    ],
  );
});

test('the matter is settled at its place, with everything it needs, in a way that is offered', () => {
  const house = bare({
    foes: [
      { kind: 'stool', at: [6, 3] },
      { kind: 'coat', at: [7, 3] },
    ],
  });
  const g = enter(house, 1);
  put(g, 5, 3, -Math.PI / 2);
  assert.equal(ready(g, house), false);
  assert.deepEqual(settle(g, house, 'one'), []);
  assert.equal(tick(g, house, { use: true })[0].tells, 'x');
  g.has.push('cup');
  assert.deepEqual(tick(g, house, { use: true }), [{ type: 'decide', ways: ['one', 'two'] }]);
  assert.deepEqual(settle(g, house, 'three'), []);
  g.foes[0].mode = 'served';
  assert.deepEqual(settle(g, house, 'two'), [{ type: 'settled', way: 'two' }]);
  assert.deepEqual([g.settled, g.foes.map(f => f.mode), settle(g, house, 'one')], ['two', ['served', 'still'], []]);
  assert.equal(tick(g, house, { use: true })[0].tells, 'y');
});

test('he can leave only when it is settled, and then nothing moves any more', () => {
  const house = bare();
  const g = enter(house, 1);
  put(g, 3, 3, -Math.PI / 2);
  assert.equal(tick(g, house, { use: true })[0].type, 'read');
  g.settled = 'one';
  assert.deepEqual(tick(g, house, { use: true }), [{ type: 'leave' }]);
  const { t } = g;
  assert.deepEqual(tick(g, house, { ahead: 1 }), []);
  assert.equal(g.t, t);
});

test('soup helps once, and only when it is needed', () => {
  const { things } = small();
  const house = bare({ things: [...things, { id: 'soup', at: [3, 1], face: 'n', tells: 'x', heals: 40 }] });
  const g = enter(house, 1);
  const eat = () => types(tick(g, house, { use: true }));
  put(g, 7, 3, -Math.PI / 2);
  assert.deepEqual(eat(), ['read']);
  g.me.hp = 20;
  assert.deepEqual(eat(), ['heal', 'read']);
  assert.equal(g.me.hp, 60);
  assert.deepEqual(eat(), ['read']);
  wake(g, house);
  assert.deepEqual(g.used, []);
  put(g, 7, 3, -Math.PI / 2);
  g.me.hp = 50;
  eat();
  assert.equal(g.me.hp, HEALTH);
});

const facing = (kind = 'coat', d = 1.6, aside = 0) => {
  const house = hall([{ kind, at: [5, 5] }]);
  const g = enter(house, 3);
  put(g, 7, 11);
  Object.assign(g.foes[0], { x: 7 + Math.cos(aside) * d, z: 11 + Math.sin(aside) * d, mode: 'rest', left: 99 });
  return { house, g, foe: g.foes[0] };
};

test('a blow lands a moment after it is struck, and the next has to wait', () => {
  const { house, g, foe } = facing();
  assert.deepEqual(types(tick(g, house, { strike: true })), ['swing']);
  assert.deepEqual(types(run(g, house, {}, LANDS - 2 * TICK)), []);
  const out = run(g, house, {}, 3 * TICK);
  assert.deepEqual(types(out), ['seal']);
  near(KINDS.coat.health - foe.hp, out[0].amount);
  assert.ok(Math.abs(out[0].amount / HIT - 1) <= SPREAD);
  assert.deepEqual(types(run(g, house, { strike: true }, STRIKE - LANDS - 0.1)), []);
  assert.deepEqual(types(run(g, house, { strike: true }, 0.15)), ['swing']);
});

test('no blow misses what is within reach and in front', () => {
  const hits = (...a) => {
    const { house, g } = facing(...a);
    return types(run(g, house, i => ({ strike: i === 0 }), 0.3))[1];
  };
  assert.deepEqual(
    [hits('coat', 2.4), hits('coat', 2.6), hits('coat', 1.6, ARC - 0.02), hits('coat', 1.6, ARC + 0.02), hits('stool', 1, -ARC + 0.02)],
    ['seal', 'miss', 'seal', 'miss', 'seal'],
  );
});

test('a blow meets the nearest, and never what stands behind a door', () => {
  const house = hall([
    { kind: 'coat', at: [5, 5] },
    { kind: 'stool', at: [5, 6] },
  ]);
  const g = enter(house, 3);
  put(g, 7, 11);
  Object.assign(g.foes[0], { x: 9.2, z: 11, mode: 'rest', left: 99 });
  Object.assign(g.foes[1], { x: 8, z: 11, mode: 'rest', left: 99 });
  assert.equal(run(g, house, i => ({ strike: i === 0 }), 0.3)[1].id, 1);
  const shut_ = bare({ foes: [{ kind: 'stool', at: [5, 2] }] });
  const h = enter(shut_, 1);
  put(h, 8.4, 5);
  Object.assign(h.foes[0], { x: 9.6, z: 5, mode: 'rest', left: 99 });
  assert.equal(run(h, shut_, i => ({ strike: i === 0 }), 0.3)[1].type, 'miss');
});

test('three seals serve a stool and four a coat stand, whatever chance says', () => {
  assert.deepEqual([sealsFor('stool'), sealsFor('coat')], [3, 4]);
  for (const kind of ['stool', 'coat'])
    for (let seed = 0; seed < 40; seed++) {
      const { house, g } = facing(kind);
      g.seed = seed;
      const out = run(g, house, { strike: true }, 4);
      assert.equal(
        out.findIndex(e => e.type === 'served') > 0 &&
          out
            .slice(
              0,
              out.findIndex(e => e.type === 'served'),
            )
            .filter(e => e.type === 'seal').length,
        sealsFor(kind),
      );
    }
  const g = { seed: 9 };
  const many = Array.from({ length: 500 }, () => about(g, 100));
  assert.ok(Math.min(...many) >= 95 && Math.min(...many) < 95.2 && Math.max(...many) <= 105 && Math.max(...many) > 104.8);
});

test('he can’t walk through the household, but through what is served', () => {
  const { house, g, foe } = facing('coat', 2);
  run(g, house, { ahead: 1 }, 1);
  near(foe.x - g.me.x, 0.75);
  foe.mode = 'served';
  run(g, house, { ahead: 1 }, 1);
  assert.ok(g.me.x > foe.x);
});

test('who falls wakes on the doorstep, whole, and in a kind house what is served stays so', () => {
  for (const mercy of [true, false]) {
    const house = hall(
      [
        { kind: 'stool', at: [5, 3] },
        { kind: 'coat', at: [7, 7] },
      ],
      { mercy },
    );
    const g = enter(house, 1);
    g.foes[0].mode = 'served';
    Object.assign(g.foes[1], { x: 3, z: 3, hp: 5 });
    g.me.hp = 0;
    put(g, 7, 7, 1);
    g.has.push('iron');
    g.open = [];
    assert.deepEqual(tick(g, house, { ahead: 1 }), []);
    wake(g, house);
    assert.deepEqual([g.me.x, g.me.z, g.me.yaw, g.me.hp, g.falls, g.has], [11, 11, 0, HEALTH, 1, ['iron']]);
    assert.deepEqual([g.foes[0].mode, g.foes[1].x, g.foes[1].hp], [mercy ? 'served' : 'work', 15, KINDS.coat.health]);
  }
});

test('he can ask where he stands', () => {
  const house = bare({ foes: [{ kind: 'stool', at: [3, 3] }] });
  const g = enter(house, 1);
  g.read.push('bell');
  g.me.hp = 11.2;
  assert.deepEqual(around(g, house), {
    room: 'A',
    hp: 12,
    foes: [{ what: 0, kind: 'stool', far: 4, side: 'ahead', guarded: false }],
    things: [{ what: 'out', kind: undefined, far: 3, side: 'left' }],
    doors: [{ what: 'plain', far: 5, side: 'ahead' }],
    out: { steps: 0, side: 'here' },
  });
  const chest = bare({ foes: [{ kind: 'trunk', at: [3, 3] }] });
  const h = enter(chest, 1);
  const shut_ = () => around(h, chest).foes[0].guarded;
  assert.equal(shut_(), true);
  h.foes[0].mode = 'warn';
  assert.equal(shut_(), false);
  g.open = [1, 0];
  put(g, 15, 5, Math.PI / 2);
  const a = around(g, house);
  assert.deepEqual(
    [a.doors.map(d => [d.what, d.side]), a.out, a.things.map(t => [t.what, t.side])],
    [
      [
        ['key', 'left'],
        ['open', 'right'],
      ],
      { steps: 6, side: 'right' },
      [['hook', 'behind']],
    ],
  );
  g.me.yaw = Math.PI;
  assert.equal(around(g, house).out.side, 'ahead');
  g.me.yaw = 0;
  assert.equal(around(g, house).out.side, 'behind');
  g.me.yaw = -Math.PI / 2;
  assert.equal(around(g, house).out.side, 'left');
});

test('a door that stands ajar far enough to pass is open to the hand and to the ear', () => {
  const house = bare();
  const g = enter(house, 1);
  put(g, 7, 5);
  g.open = [AJAR, 0];
  assert.equal(target(g, house), null);
  assert.equal(around(g, house).doors[0].what, 'open');
});

test('a door is reached for only from close to one of its sides', () => {
  const house = bare();
  const g = enter(house, 1);
  put(g, 7.9, 3, Math.atan2(2, 1.1));
  assert.equal(target(g, house), null);
});

test('looking counts for twice as much as nearness', () => {
  const house = hall([], {
    things: [
      { id: 'near', at: [5, 5], face: 'n', tells: 'x' },
      { id: 'far', at: [6, 5], face: 'w', tells: 'x' },
    ],
  });
  const g = enter(house, 1);
  const of = (yaw, h = house) => {
    put(g, 10, 11, yaw);
    return target(g, h).thing.id;
  };
  const turned = { ...house, things: [...house.things].reverse() };
  for (const h of [house, turned])
    assert.deepEqual(
      [-0.05, -0.2, -0.55].map(yaw => of(yaw, h)),
      ['far', 'near', 'near'],
    );
});

test('a thing that gives nothing adds nothing to what he carries', () => {
  const house = bare();
  const g = enter(house, 1);
  put(g, 5, 3, -Math.PI / 2);
  const [read] = tick(g, house, { use: true });
  assert.deepEqual([read.id, read.gives, g.has], ['bell', [], []]);
});

test('standing still he is not moved, and walking onto the very spot of another does no harm', () => {
  const { house, g, foe } = facing('coat', 0.5);
  tick(g, house, {});
  assert.equal(g.me.x, 7);
  Object.assign(foe, { x: 7 + PACE * TICK, z: 11 });
  tick(g, house, { ahead: 1 });
  assert.ok(Number.isFinite(g.me.x) && Number.isFinite(g.me.z));
});

test('a door just tried does not keep another from being tried', () => {
  const house = bare();
  const g = enter(house, 1);
  g.tried = 1;
  g.triedAt = 0;
  put(g, 8.5, 5);
  assert.deepEqual(types(tick(g, house, { ahead: 1 })), ['door']);
});

test('in a doorway, and where two ways home are as short, he is told the same every time', () => {
  const house = bare();
  const g = enter(house, 1);
  g.open = [1, 0];
  put(g, 9, 5);
  assert.deepEqual(
    around(g, house).doors.find(d => d.what === 'open'),
    { what: 'open', far: 1, side: 'ahead' },
  );
  const room = hall();
  const h = enter(room, 1);
  put(h, 15, 7);
  assert.deepEqual(around(h, room).out, { steps: 4, side: 'right' });
});
