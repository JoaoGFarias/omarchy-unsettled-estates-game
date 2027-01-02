import { test, assert } from '../testlib/soft.js';
import { AT_ONCE, HIT, KINDS, SPREAD, guarded, hurt, live, lively, raise, seal, sealsFor, slip } from '../src/foes.js';
import { HEALTH, JAR, LANDS, TICK, enter, tick } from '../src/visit.js';
import { bare, hall } from '../testlib/plans.js';

const run = (g, house, seconds, input = {}) => {
  const out = [];
  for (let i = 0; i < Math.round(seconds / TICK); i++) out.push(...tick(g, house, input));
  return out;
};

const types = out => out.map(e => e.type);
const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const meet = (kind, at, more = {}) => {
  const house = hall([{ kind, at: [2, 2], round: [[4, 2]] }]);
  const g = enter(house, 5);
  Object.assign(g.me, { x: 11, z: 11, yaw: 0 });
  Object.assign(g.foes[0], at, more);
  return { house, g, foe: g.foes[0] };
};

test('left alone, the household goes to and fro at its work', () => {
  const house = hall([{ kind: 'stool', at: [2, 2], round: [[4, 2]] }]);
  const g = enter(house, 5);
  Object.assign(g.me, { x: 19, z: 19 });
  const seen = new Set();
  const out = [];
  for (let i = 0; i < 60 * 14; i++) {
    out.push(...tick(g, house, {}));
    seen.add(Math.round(g.foes[0].x));
  }
  assert.deepEqual([...seen].sort(), [5, 6, 7, 8, 9]);
  assert.ok(types(out).every(t => t === 'work') && out.length >= 3);
});

test('it finds its way to its work through the rooms', () => {
  const house = bare({ foes: [{ kind: 'coat', at: [1, 1], round: [[7, 3]] }] });
  const g = enter(house, 1);
  g.open = [1, 1];
  g.settled = null;
  Object.assign(g.me, { x: 23, z: 7 });
  g.foes[0].left = 0;
  run(g, house, 30);
  assert.ok(run(g, house, 30).length >= 0);
  assert.ok(g.foes[0].x > 2);
});

test('pressed against a wall it stays out of the wall', () => {
  const { house, g, foe } = meet('stool', { x: 2 + KINDS.stool.r, z: 11 }, { mode: 'hunt', cool: 9 });
  foe.x = 2 + foe.r;
  g.me.x = foe.x + foe.r + g.me.r - 0.2;
  foe.lost = 0;
  // a sweep of it: it walks at somebody who stands right before it, and has nowhere to go
  Object.assign(foe, { mode: 'strike', left: 1, dx: 0, dz: 1 });
  const rush = KINDS.stool.rush;
  assert.ok(rush);
  live(g, house, foe, 0.001, []);
  assert.ok(foe.x >= 2 + foe.r - 1e-9, String(foe.x));
  assert.ok(Math.hypot(foe.x - g.me.x, foe.z - g.me.z) < foe.r + g.me.r);
});

test('it notices who comes near, and only what it sees', () => {
  const { house, g, foe } = meet('stool', { x: 5, z: 11, left: 9 });
  assert.deepEqual(types(tick(g, house, {})), ['notice']);
  assert.equal(foe.mode, 'notice');
  run(g, house, 0.6);
  assert.equal(foe.mode, 'hunt');
  assert.ok(Math.cos(foe.yaw) > 0.99);
  const shut = bare({ foes: [{ kind: 'stool', at: [5, 2] }] });
  const h = enter(shut, 1);
  assert.deepEqual(
    run(h, shut, 1).filter(e => e.type === 'notice'),
    [],
  );
});

test('going home it lets him be, unless he comes close', () => {
  const mode = d => {
    const { house, g, foe } = meet('stool', { x: 11 - d, z: 11, mode: 'home' });
    tick(g, house, {});
    return foe.mode;
  };
  assert.deepEqual([mode(7), mode(5)], ['home', 'notice']);
});

test('a stool warns, then rushes in a straight line', () => {
  const { house, g, foe } = meet('stool', { x: 8, z: 11, mode: 'hunt' });
  const [warn] = tick(g, house, {});
  assert.deepEqual([warn.type, warn.lasts, foe.dx, foe.dz], ['warn', KINDS.stool.warn, 1, 0]);
  assert.deepEqual(types(run(g, house, KINDS.stool.warn - 0.05)), []);
  assert.equal(g.me.hp, HEALTH);
  assert.deepEqual(types(run(g, house, 0.4)), ['strike', 'hurt']);
  assert.ok(Math.abs((HEALTH - g.me.hp) / 13 - 1) <= 0.05);
  assert.ok(far(foe, g.me) >= foe.r + g.me.r - 1e-9);
});

test('a step back from a stool doesn’t help, stepping aside does', () => {
  const hp = input => {
    const { house, g } = meet('stool', { x: 8, z: 11, mode: 'hunt' }, {});
    g.me.yaw = Math.PI;
    tick(g, house, {});
    run(g, house, 0.25, input);
    run(g, house, 1.2);
    return g.me.hp;
  };
  assert.ok(hp({ ahead: -1 }) < HEALTH);
  assert.equal(hp({ side: 1 }), HEALTH);
});

test('a coat stand sweeps all round, so going round it doesn’t help, stepping back does', () => {
  const hp = input => {
    const { house, g } = meet('coat', { x: 9.4, z: 11, mode: 'hunt' });
    g.me.yaw = Math.PI;
    tick(g, house, {});
    run(g, house, 0.3, input);
    run(g, house, 1);
    return g.me.hp;
  };
  assert.ok(hp({ side: 1 }) < HEALTH);
  assert.equal(hp({ ahead: -1 }), HEALTH);
});

test('after a blow it rests, and then comes again', () => {
  const { house, g, foe } = meet('coat', { x: 9.4, z: 11, mode: 'hunt' });
  run(g, house, 1.3);
  assert.equal(foe.mode, 'rest');
  const out = run(g, house, 3);
  assert.ok(types(out).includes('warn'));
});

test('no more than two raise themselves at once', () => {
  const house = hall(
    [
      [3, 5],
      [7, 5],
      [5, 3],
      [5, 7],
    ].map(at => ({ kind: 'stool', at })),
  );
  const g = enter(house, 2);
  Object.assign(g.me, { x: 11, z: 11, hp: 1e6 });
  for (const f of g.foes) f.mode = 'hunt';
  let most = 0;
  for (let i = 0; i < 1200; i++) {
    tick(g, house, {});
    most = Math.max(most, g.foes.filter(f => f.mode === 'warn' || f.mode === 'strike').length);
  }
  assert.equal(most, AT_ONCE);
});

test('they keep apart from each other and from him', () => {
  const house = hall(
    [
      [3, 5],
      [3, 4],
      [3, 6],
    ].map(at => ({ kind: 'coat', at })),
  );
  const g = enter(house, 2);
  Object.assign(g.me, { x: 11, z: 11, hp: 1e6 });
  for (const f of g.foes) f.mode = 'hunt';
  run(g, house, 5);
  for (const a of g.foes) {
    assert.ok(far(a, g.me) > 0.7);
    for (const b of g.foes) if (a !== b) assert.ok(far(a, b) > 0.6);
  }
});

test('it goes round a table to reach him', () => {
  const house = hall([{ kind: 'coat', at: [2, 5] }], {
    things: [{ id: 'bell', at: [9, 9], tells: 'x' }, ...[3, 4, 5, 6, 7].map(y => ({ at: [4, y], block: true }))],
  });
  const g = enter(house, 1);
  Object.assign(g.me, { x: 13, z: 11, hp: 1e6 });
  g.foes[0].mode = 'hunt';
  run(g, house, 14);
  assert.ok(far(g.foes[0], g.me) < 2.3);
});

test('it gives up on one it has lost, and goes home', () => {
  const house = bare({ foes: [{ kind: 'coat', at: [6, 1] }] });
  const g = enter(house, 1);
  const [foe] = g.foes;
  Object.assign(foe, { mode: 'hunt', x: 13, z: 7 });
  const out = run(g, house, 4.2);
  assert.deepEqual(types(out), ['giveUp']);
  run(g, house, 6);
  assert.equal(foe.mode, 'work');
  assert.ok(far(foe, { x: 13, z: 3 }) < 0.4);
});

test('while it still has a way to him, it follows him through open doors', () => {
  const house = bare({ foes: [{ kind: 'stool', at: [7, 1] }] });
  const g = enter(house, 1);
  g.open = [1, 0];
  Object.assign(g.foes[0], { mode: 'hunt' });
  run(g, house, 2.5);
  assert.ok(g.foes[0].x < 11);
});

test('a seal wakes it, the last one makes it plain furniture', () => {
  for (const mode of ['work', 'home', 'rest']) {
    const { g, foe } = meet('stool', { mode });
    const out = [];
    seal(g, foe, 14, out);
    assert.deepEqual([types(out), foe.mode, foe.hp], [['seal'], mode === 'rest' ? 'rest' : 'notice', 25]);
    seal(g, foe, 25, out);
    assert.deepEqual([types(out).slice(1), foe.mode, lively(foe)], [['seal', 'served'], 'served', false]);
  }
});

test('what is served or still does nothing', () => {
  for (const mode of ['served', 'still']) {
    const { house, g, foe } = meet('stool', { x: 9, z: 11, mode });
    const was = { ...foe };
    const out = [];
    live(g, house, foe, TICK, out);
    assert.deepEqual([out, foe], [[], was]);
  }
});

test('health never goes below nothing, and he falls once', () => {
  const g = { me: { hp: 20 } };
  const out = [];
  hurt(g, 13, { id: 1, x: 2, z: 3 }, out);
  assert.deepEqual(out, [{ type: 'hurt', amount: 13, id: 1, x: 2, z: 3 }]);
  hurt(g, 13, { id: 1, x: 2, z: 3 }, out);
  assert.deepEqual([g.me.hp, types(out)], [0, ['hurt', 'hurt', 'fall']]);
});

test('once he has fallen nobody strikes him again', () => {
  const house = hall(
    [
      [4, 5],
      [6, 5],
    ].map(at => ({ kind: 'coat', at })),
  );
  const g = enter(house, 2);
  g.me.hp = 5;
  for (const [i, f] of g.foes.entries()) Object.assign(f, { x: i ? 12.5 : 9.5, z: 11, mode: 'warn', left: TICK / 2 });
  assert.deepEqual(types(tick(g, house, {})), ['strike', 'hurt', 'fall']);
});

test('a warning given during an action waits for the next one', () => {
  const { house, g, foe } = meet('coat', { x: 9.4, z: 11, mode: 'hunt' });
  g.act = {};
  tick(g, house, {});
  assert.equal(foe.fresh, true);
  run(g, house, 2);
  assert.deepEqual([foe.mode, foe.left], ['warn', KINDS.coat.warn]);
  foe.fresh = false;
  run(g, house, 1);
  assert.notEqual(foe.mode, 'warn');
});

test('everyone starts at work, at its own place', () => {
  const house = hall([{ kind: 'coat', at: [2, 3] }]);
  const f = raise(house, house.foes[0], 0);
  assert.deepEqual([f.x, f.z, f.hp, f.r, f.mode], [5, 7, 52, 0.4, 'work']);
});

test('health just over three of the weakest seals needs a fourth', () => {
  KINDS.test = { health: HIT * (1 - SPREAD) * 3 + 0.1 };
  try {
    assert.equal(sealsFor('test'), 4);
  } finally {
    delete KINDS.test;
  }
});

test('having noticed him it comes at once, with nothing to wait for', () => {
  const { house, g, foe } = meet('stool', { x: 8, z: 11, mode: 'notice', left: 0 });
  tick(g, house, {});
  assert.deepEqual([foe.mode, foe.cool], ['hunt', 0]);
  assert.deepEqual(types(tick(g, house, {})), ['warn']);
});

test('furniture that is served is in nobody’s way', () => {
  const house = hall(
    [
      [3, 5],
      [4, 5],
    ].map(at => ({ kind: 'coat', at })),
  );
  const g = enter(house, 2);
  Object.assign(g.me, { x: 17, z: 11, hp: 1e6 });
  const [mover, done] = g.foes;
  Object.assign(mover, { mode: 'hunt', x: 7.5, z: 11 });
  Object.assign(done, { mode: 'served', x: 8, z: 11 });
  tick(g, house, {});
  assert.ok(mover.x > 7.5 && mover.x < 8);
});

test('wax holds on a chest only while its lid stands open', () => {
  const { g, foe } = meet('trunk', { x: 9, z: 11 });
  for (const mode of ['work', 'home', 'notice', 'hunt', 'warn', 'strike', 'rest']) {
    foe.mode = mode;
    assert.equal(guarded(foe, g.me), mode !== 'warn', mode);
  }
});

test('a mirror gives back what comes from the front, and is open to the side and behind', () => {
  const { foe } = meet('mirror', { x: 9, z: 11, yaw: Math.PI / 2 });
  const from = degrees => {
    const a = Math.PI / 2 + (degrees * Math.PI) / 180;
    return guarded(foe, { x: 9 + Math.cos(a) * 2, z: 11 + Math.sin(a) * 2 });
  };
  assert.deepEqual([0, 55, -55, 65, -65, 90, 180].map(from), [true, true, true, false, false, false, false]);
});

test('stools and coat stands take a seal from everywhere, at any time', () => {
  for (const kind of ['stool', 'coat'])
    for (const mode of ['work', 'hunt', 'warn', 'strike', 'rest']) {
      const { g, foe } = meet(kind, { x: 9, z: 11, mode });
      assert.equal(guarded(foe, g.me), false, `${kind} ${mode}`);
    }
});

test('a seal on an open lid shuts it, and the bite is off', () => {
  const { house, g, foe } = meet('trunk', { x: 9.4, z: 11, mode: 'hunt' });
  g.me.yaw = Math.PI;
  assert.deepEqual(types(tick(g, house, {})), ['warn']);
  assert.deepEqual(types(tick(g, house, { strike: true })), ['swing']);
  assert.deepEqual(types(run(g, house, LANDS + TICK)), ['seal']);
  assert.equal(foe.mode, 'rest');
  assert.ok(foe.left > KINDS.trunk.rest - 0.05 && foe.left <= KINDS.trunk.rest);
  run(g, house, KINDS.trunk.rest - 0.1);
  assert.equal(g.me.hp, HEALTH);
});

test('the third seal makes a chest plain furniture, shut or not', () => {
  const { g, foe } = meet('trunk', { mode: 'warn', hp: 10 });
  const out = [];
  seal(g, foe, 14, out);
  assert.deepEqual([types(out), foe.mode], [['seal', 'served'], 'served']);
});

test('a chest that nobody seals bites what stands before it, and not who stands behind', () => {
  const hp = (x, z = 11) => {
    const { house, g, foe } = meet('trunk', { x: 9.4, z: 11, mode: 'warn', left: 0, yaw: 0 });
    Object.assign(g.me, { x, z });
    tick(g, house, {});
    assert.equal(foe.mode, 'strike');
    return g.me.hp;
  };
  assert.ok(hp(11) < HEALTH);
  assert.ok(hp(9.6, 12.5) < HEALTH);
  assert.deepEqual([hp(7.9), hp(9.2, 12.5), hp(11.8)], [HEALTH, HEALTH, HEALTH]);
});

test('a mirror strikes only what its glass shows', () => {
  const hp = degrees => {
    const { house, g } = meet('mirror', { x: 9, z: 11, mode: 'warn', left: 0, yaw: 0 });
    const a = (degrees * Math.PI) / 180;
    Object.assign(g.me, { x: 9 + Math.cos(a) * 1.6, z: 11 + Math.sin(a) * 1.6 });
    tick(g, house, {});
    return g.me.hp;
  };
  assert.ok(hp(50) < HEALTH && hp(-50) < HEALTH);
  assert.deepEqual([hp(70), hp(-70), hp(180)], [HEALTH, HEALTH, HEALTH]);
});

test('a seal that slips off changes nothing, jars his arm, and wakes what was at work', () => {
  const { house, g, foe } = meet('trunk', { x: 9.4, z: 11, mode: 'rest', left: 9 });
  g.me.yaw = Math.PI;
  const out = run(g, house, LANDS + 2 * TICK, { strike: true });
  assert.deepEqual(out, [{ type: 'swing' }, { type: 'slips', id: 0, kind: 'trunk', x: 9.4, z: 11 }]);
  assert.equal(foe.hp, KINDS.trunk.health);
  assert.equal(foe.mode, 'rest');
  assert.ok(g.me.cool > JAR - 3 * TICK && g.me.cool <= JAR);
  for (const [mode, then, left] of [
    ['work', 'notice', 0.3],
    ['home', 'notice', 0.3],
    ['hunt', 'hunt', 7],
  ]) {
    Object.assign(foe, { mode, left: 7 });
    slip(foe, []);
    assert.deepEqual([foe.mode, foe.left], [then, left]);
  }
});

test('hammering at a chest costs more than waiting for its lid', () => {
  const fight = patient => {
    const { house, g, foe } = meet('trunk', { x: 9.4, z: 11, mode: 'hunt' });
    g.me.yaw = Math.PI;
    let n = 0;
    for (; foe.mode !== 'served' && g.me.hp && n < 60 * 60; n++) tick(g, house, { strike: !patient || foe.mode === 'warn' });
    return { hp: g.me.hp, n, mode: foe.mode };
  };
  const calm = fight(true);
  const wild = fight(false);
  assert.deepEqual([calm.mode, calm.hp], ['served', HEALTH]);
  assert.ok(wild.hp < HEALTH - 13 && wild.n > calm.n);
});

test('wedged between two tables after a rush, it comes out again and reaches him', () => {
  const tables = [4, 5].map(x => ({ at: [x, 5], block: true }));
  const house = hall([{ kind: 'stool', at: [2, 2] }], { things: [{ id: 'bell', at: [9, 9], tells: 'x' }, ...tables] });
  const g = enter(house, 1);
  const [foe] = g.foes;
  Object.assign(g.me, { x: 17, z: 11, hp: 1e6 });
  Object.assign(foe, { x: 9.96, z: 10.957, mode: 'hunt' });
  run(g, house, 1);
  assert.ok(foe.z < 10 || foe.z > 12, `still at ${foe.x}, ${foe.z}`);
  run(g, house, 3);
  assert.ok(far(foe, g.me) < KINDS.stool.near + 0.5);
});

test('with no way to him at all it stays where it is', () => {
  const house = bare({ foes: [{ kind: 'coat', at: [6, 1] }] });
  const g = enter(house, 1);
  const [foe] = g.foes;
  Object.assign(foe, { mode: 'hunt', x: 12.5, z: 6.5 });
  run(g, house, 1);
  assert.deepEqual([foe.mode, foe.x, foe.z], ['hunt', 12.5, 6.5]);
});
