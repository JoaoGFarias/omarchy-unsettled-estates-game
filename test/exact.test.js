// Movements, light and distances, to the number: what the other tests only see roughly.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FINE, REACH, lightMap } from '../src/glim.js';
import { KINDS, live } from '../src/foes.js';
import { chance } from '../src/chance.js';
import { ACTS, act, align, follow } from '../src/steps.js';
import { beside, faults, readPlan } from '../src/estate.js';
import { clear, downhill, flood, walk } from '../src/space.js';
import { solve } from '../src/solve.js';
import { TICK, around, enter, ready, target, tick } from '../src/visit.js';
import { bare, hall, small } from '../testlib/plans.js';

const near = (a, b, text = '', d = 1e-6) => assert.ok(Math.abs(a - b) < d, `${text} ${a} is not ${b}`);
const STOOL = KINDS.stool;
const HALF = Math.PI / 2;
const meet = (kind, at, me = {}, others = []) => {
  const house = hall([{ kind, at: [2, 2], round: [[4, 2]] }, ...others.map(o => ({ kind: o.kind, at: [8, 8] }))]);
  const g = enter(house, 5);
  Object.assign(g.me, { x: 11, z: 11 }, me);
  Object.assign(g.foes[0], at);
  others.forEach((o, i) => Object.assign(g.foes[i + 1], { mode: 'rest', left: 99 }, o));
  return {
    house,
    g,
    foe: g.foes[0],
    live(ticks) {
      const out = [];
      for (let i = 0; i < ticks; i++) live(g, house, g.foes[0], TICK, out);
      return out;
    },
  };
};

test('one that noticed turns to him, no faster than it can, and then hunts', () => {
  const s = meet('stool', { x: 7, z: 8, mode: 'notice', left: 0.55, yaw: 3 });
  s.live(10);
  near(s.foe.yaw, 3 - 6 * TICK * 10);
  s.live(22);
  assert.equal(s.foe.mode, 'notice');
  near(s.foe.yaw, Math.atan2(3, 4));
  s.live(3);
  assert.equal(s.foe.mode, 'hunt');
  const back = meet('stool', { x: 7, z: 14, mode: 'notice', left: 0.5, yaw: -3 });
  back.live(4);
  near(back.foe.yaw, -3 + 6 * TICK * 4);
  back.live(28);
  near(back.foe.yaw, Math.atan2(-3, 4));
});

test('a hunter comes straight at him, at its pace', () => {
  const s = meet('stool', { x: 6, z: 8, mode: 'hunt' });
  const d = Math.hypot(5, 3);
  s.live(1);
  near(s.foe.yaw, 7 * TICK);
  s.live(29);
  near(s.foe.x, 6 + ((STOOL.pace / 2) * 5) / d);
  near(s.foe.z, 8 + ((STOOL.pace / 2) * 3) / d);
  near(s.foe.yaw, Math.atan2(3, 5));
});

test('close by it stands and faces him until it may strike', () => {
  const s = meet('stool', { x: 9, z: 9.5, mode: 'hunt', cool: 0.5 });
  s.live(4);
  near(s.foe.yaw, 7 * TICK * 4);
  s.live(20);
  assert.deepEqual([s.foe.x, s.foe.z], [9, 9.5]);
  near(s.foe.yaw, Math.atan2(1.5, 2));
  assert.equal(s.live(8).at(-1).type, 'warn');
  const far = meet('stool', { x: 7.9, z: 11, mode: 'hunt', cool: 0.5 });
  far.live(2);
  assert.ok(far.foe.x > 7.9);
});

test('nobody hunts through a shut door', () => {
  const house = bare({ foes: [{ kind: 'stool', at: [5, 2] }] });
  const g = enter(house, 1);
  const [f] = g.foes;
  Object.assign(f, { mode: 'hunt', x: 11.5 });
  for (let i = 0; i < 60; i++) live(g, house, f, TICK, []);
  assert.deepEqual([f.x, f.z, f.mode], [11.5, 5, 'hunt']);
});

test('at its work it rests two to four seconds, and strolls between', () => {
  const s = meet('stool', { mode: 'work' }, { x: 19, z: 19 });
  const roll = chance({ seed: s.g.seed });
  assert.deepEqual(
    s.live(1).map(e => e.type),
    ['work'],
  );
  near(s.foe.left, 2 + roll * 2);
  assert.equal(s.foe.at, 1 % s.house.foes[0].round.length);
  assert.equal(s.live(30).length, 0);
  near(s.foe.left, 2 + roll * 2 - 0.5);
  const house = hall([{ kind: 'stool', at: [2, 2], round: [[4, 2]] }]);
  const walker = (more, ticks) => {
    const g = enter(house, 5);
    const [f] = g.foes;
    Object.assign(g.me, { x: 19, z: 19 });
    Object.assign(f, more);
    for (let i = 0; i < ticks; i++) live(g, house, f, TICK, []);
    return f;
  };
  const goal = house.foes[0].round.length - 1;
  const slow = STOOL.pace * 0.45;
  const to = (house.foes[0].round[goal] % house.w) * 2 + 1;
  near(walker({ at: goal, left: 0, x: to - 4, z: 5 }, 30).x, to - 4 + slow / 2);
  assert.equal(walker({ at: goal, left: 2, x: to - 4, z: 5 }, 30).x, to - 4);
  near(walker({ at: goal, left: 2, mode: 'home', x: to - 4, z: 5 }, 30).x, to - 4 + slow / 2);
  const last = walker({ at: goal, left: 0, x: to - 0.6, z: 5.8 }, 12);
  near(last.x, to - 0.6 + slow * 0.2 * 0.6);
  near(last.z, 5.8 - slow * 0.2 * 0.8);
});

test('they give way to each other by just their width, and walk through what is served', () => {
  const closest = (kind, mode, aside) => {
    const s = meet(kind, { x: 9, z: 11 + aside, mode: 'hunt' }, { x: 15, z: 11 }, [{ kind: 'coat', x: 11, z: 11, mode, left: 99 }]);
    let least = 9;
    for (let i = 0; i < 90; i++) {
      s.live(1);
      least = Math.min(least, Math.hypot(s.foe.x - 11, s.foe.z - 11));
    }
    return least;
  };
  near(closest('stool', 'rest', 0.2), 0.74);
  near(closest('stool', 'rest', -0.2), 0.74);
  assert.ok(closest('stool', 'served', 0.2) < 0.3);
  const rush = meet('stool', { x: 9, z: 11.3, mode: 'strike', left: 0.5, dx: 1, dz: 0 }, { x: 19, z: 3 }, [{ kind: 'coat', x: 11, z: 11 }]);
  let least = 9;
  for (let i = 0; i < 25; i++) {
    rush.live(1);
    least = Math.min(least, Math.hypot(rush.foe.x - 11, rush.foe.z - 11));
  }
  near(least, 0.74);
  const same = meet('stool', { x: 11, z: 11, mode: 'hunt' }, { x: 11, z: 11 });
  same.live(1);
  assert.ok(Number.isFinite(same.foe.x));
});

test('a rush meets him if it passes close enough', () => {
  const hits = z =>
    meet('stool', { x: 9, z: 11 + z, mode: 'strike', left: 0.5, dx: 1, dz: 0 })
      .live(30)
      .some(e => e.type === 'hurt');
  assert.deepEqual([hits(0.75), hits(0.85), hits(-0.75), hits(-0.85)], [true, false, true, false]);
});

test('only a warning waits for his next action', () => {
  const s = meet('stool', { mode: 'rest', left: 1, fresh: true });
  s.live(30);
  near(s.foe.left, 0.5);
});

test('every spot of a room has the light its lamps give, from their side', () => {
  const rows = ['#'.repeat(22), ...Array(4).fill(`#${'A'.repeat(20)}#`), '#'.repeat(22)];
  const lamps = [
    { at: [2, 1], power: 1.5, hue: 'a', off: [0.3, -0.4] },
    { at: [18, 4], power: 0.7, hue: 'b' },
  ];
  const hues = { a: [1, 0.5, 0.25], b: [0.2, 0.4, 0.9] };
  const house = readPlan(small({ rows, doors: {}, start: [1, 1], things: [], lamps }));
  const map = lightMap(house, [], hues);
  const size = 2 / FINE;
  const near5 = (a, b, text) => near(a, b, text, 1e-5);
  const want = (i, j) => {
    const out = [0, 0, 0, 0, 0];
    for (const [lx, lz, power, hue] of [
      [5.3, 2.6, 1.5, hues.a],
      [37, 9, 0.7, hues.b],
    ]) {
      const dx = lx - (i + 0.5) * size;
      const dz = lz - (j + 0.5) * size;
      const d = Math.hypot(dx, dz);
      if (d >= REACH) continue;
      const k = (power / (1 + (d / 2.6) ** 2)) * (1 - d / REACH) ** 2;
      hue.forEach((v, c) => {
        out[c] += v * k;
      });
      out[3] += (dx / (d + 0.5)) * k;
      out[4] += (dz / (d + 0.5)) * k;
    }
    return out;
  };
  const got = (i, j) => {
    const at = j * map.w + i;
    return [...map.glow.slice(at * 3, at * 3 + 3), ...map.way.slice(at * 2, at * 2 + 2)];
  };
  const inside = (i, j) => i >= 4 && i < 84 && j >= 4 && j < 20;
  for (let j = 0; j < map.h; j++)
    for (let i = 0; i < map.w; i++) {
      let w = [0, 0, 0, 0, 0];
      if (inside(i, j)) w = want(i, j);
      else {
        let n = 0;
        for (const b of [-1, 0, 1])
          for (const a of [-1, 0, 1])
            if (inside(i + a, j + b)) {
              n++;
              want(i + a, j + b).forEach((v, c) => {
                w[c] += v;
              });
            }
        if (n) w = w.map(v => v / n);
      }
      got(i, j).forEach((v, c) => near5(v, w[c], `${i},${j} ${c}`));
    }
  assert.equal(map.glow.length, map.w * map.h * 3);
});

const steady = (foes = []) => {
  const house = hall(foes);
  const g = enter(house, 4);
  return {
    house,
    g,
    run(n = 999) {
      const out = [];
      for (let i = 0; g.act && i < n; i++) out.push(...follow(g, house));
      return out;
    },
  };
};

test('he turns evenly and ends looking exactly along a wall', () => {
  const { house, g, run } = steady();
  act(g, house, 'turnRight');
  run(Math.round(ACTS.turnRight.lasts / TICK) - 5);
  near(g.me.yaw, HALF * (1 - 5 / Math.round(ACTS.turnRight.lasts / TICK)));
  g.me.yaw += 0.01;
  run();
  assert.equal(g.me.yaw, HALF);
  g.me.yaw = 1.2;
  align(g, house);
  assert.equal(g.me.yaw, HALF);
});

test('from a table he steps to the nearest free cell, not into earth', () => {
  const house = bare({ things: [...small().things, { at: [10, 1], block: true }] });
  const at = (x, z) => {
    const g = enter(house, 1);
    Object.assign(g.me, { x, z });
    align(g, house);
    return [g.me.x, g.me.z];
  };
  assert.deepEqual(
    [at(20.9, 2.1), at(21.9, 2.4), at(21, 5.9), at(21.9, 5)],
    [
      [19, 3],
      [23, 3],
      [21, 7],
      [23, 5],
    ],
  );
});

test('somebody near the next cell is in the way', () => {
  const no = (x, z = 11) => {
    const { house, g } = steady([{ kind: 'stool', at: [8, 5] }]);
    Object.assign(g.foes[0], { x, z });
    return act(g, house, 'ahead');
  };
  assert.deepEqual([no(13.8), no(13.9), no(13, 11.8), no(13, 11.9)], ['foe', null, 'foe', null]);
});

test('only a blow waits for his arm', () => {
  const lasts = (name, cool) => {
    const { house, g, run } = steady();
    g.me.cool = cool;
    act(g, house, name);
    run();
    return g.t;
  };
  near(lasts('wait', 0.4), ACTS.wait.lasts);
  near(lasts('strike', 0), 21 * TICK);
  near(lasts('strike', 0.4), 0.4 + 20 * TICK, '', TICK * 1.5);
});

test('a warning does not cut a step short, and only a warning ends the waiting', () => {
  const { house, g, run } = steady([{ kind: 'coat', at: [8, 5] }]);
  Object.assign(g.foes[0], { x: 12.6, z: 11, mode: 'hunt' });
  act(g, house, 'wait');
  run();
  near(g.t, ACTS.wait.lasts);
  const s = steady([{ kind: 'stool', at: [3, 5] }]);
  Object.assign(s.g.foes[0], { x: 5.5, z: 11, mode: 'work', left: 9 });
  s.g.me.cool = 0.4;
  act(s.g, s.house, 'strike');
  assert.deepEqual(
    s
      .run()
      .map(e => e.type)
      .filter(t => t !== 'work'),
    ['notice', 'swing', 'miss'],
  );
});

test('he stands still while the door he pushed opens', () => {
  const house = bare();
  const g = enter(house, 1);
  Object.assign(g.me, { x: 7, z: 5 });
  act(g, house, 'ahead');
  while (!g.act.tried) follow(g, house);
  near(g.me.x, 7);
  follow(g, house);
  near(g.me.x, 7);
});

test('furniture is round for whoever slides past, at each of its corners', () => {
  const house = readPlan(
    small({ rows: ['#######', ...Array(5).fill('#AAAAA#'), '#######'], doors: {}, start: [1, 1], things: [{ at: [3, 3], block: true }] }),
  );
  const r = 0.35;
  const lo = 6.3;
  const hi = 7.7;
  const k = r / Math.SQRT2;
  for (const [sx, cx] of [
    [-1, lo],
    [1, hi],
  ])
    for (const [sz, cz] of [
      [-1, lo],
      [1, hi],
    ]) {
      const body = { x: cx + sx * 0.1, z: cz + sz * 0.1, r };
      walk(house, [], body, 0, 0);
      near(body.x, cx + sx * k, 'corner x');
      near(body.z, cz + sz * k, 'corner z');
    }
  for (const [x, z, X, Z] of [
    [7.9, 7, hi + r, 7],
    [6.1, 7, lo - r, 7],
    [7, 7.9, 7, hi + r],
    [7, 6.1, 7, lo - r],
  ]) {
    const body = { x, z, r };
    walk(house, [], body, 0, 0);
    near(body.x, X);
    near(body.z, Z);
  }
});

test('earth has corners on every side too', () => {
  const house = readPlan(small({ rows: ['#####', '#AAA#', '#A#A#', '#AAA#', '#####'], doors: {}, start: [1, 1], things: [] }));
  const r = 0.35;
  const k = r / Math.SQRT2;
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const cx = 5 + s;
      const cz = 5 + t;
      const body = { x: cx + s * 0.1, z: cz + t * 0.1, r };
      walk(house, [], body, 0, 0);
      near(body.x, cx + s * k);
      near(body.z, cz + t * k);
    }
});

test('a shut door holds from both sides, in both kinds of wall', () => {
  const across = bare();
  const along = bare({ rows: ['#####', '#AAA#', '##1##', '#BBB#', '#####'], doors: { 1: { kind: 'plain' } }, start: [1, 1], things: [] });
  const a = { x: 9.3, z: 5, r: 0.35 };
  const b = { x: 5, z: 5.3, r: 0.35 };
  assert.equal(walk(across, [0, 0], a, 0, 0), 30);
  near(a.x, 9.45);
  assert.equal(walk(along, [0], b, 0, 0), 12);
  near(b.z, 5.45);
});

test('sight goes cell by cell, also aslant and backwards', () => {
  const house = readPlan(
    small({ rows: ['########', '#AAAAAA#', '#AA#AAA#', '#AAAAAA#', '#AAAAAA#', '########'], doors: {}, start: [1, 1], things: [] }),
  );
  for (const [x, z, X, Z, sees] of [
    [3, 3, 13, 8, false],
    [13, 8, 3, 3, false],
    [3, 3, 5, 9, true],
    [5, 9, 3, 3, true],
    [3, 9, 13, 3, false],
    [3, 9, 13, 7.5, true],
    [3, 3, 13, 3.8, true],
    [3.2, 7, 11, 3.5, false],
  ])
    assert.equal(clear(house, [], x, z, X, Z), sees, [x, z, X, Z].join());
});

test('the way leads on in all four directions', () => {
  const house = hall();
  const w = house.w;
  const from = 5 * w + 5;
  const map = flood(house, [], from);
  for (const d of [1, -1, w, -w]) {
    assert.equal(map[from + d * 3], 3);
    assert.equal(downhill(house, map, from + d * 3), from + d * 2);
  }
});

test('one stands on every free side of furniture, and nowhere else', () => {
  const house = readPlan(
    small({
      rows: ['######', '#AAAA#', '#AAAA1', '#AAAA#', '######'],
      doors: { 1: { kind: 'plain' } },
      start: [1, 1],
      things: [
        { id: 'a', at: [1, 1], block: true },
        { id: 'b', at: [2, 1], block: true },
        { id: 'c', at: [4, 2], block: true },
      ],
    }),
  );
  const of = id =>
    beside(
      house,
      house.things.find(t => t.id === id),
    ).sort((a, b) => a - b);
  assert.deepEqual([of('a'), of('b'), of('c')], [[13], [9, 14], [10, 15, 22]]);
});

test('the solver goes to what is nearest', () => {
  const at = [
    [8, 5],
    [6, 5],
    [5, 9],
    [5, 6],
  ];
  const things = [
    { id: 'out', at: [1, 1], tells: 'x', exit: true },
    { id: 'bell', at: [9, 9], tells: 'x', gives: ['cup'] },
    ...at.map((a, i) => ({ id: `t${i}`, at: a, tells: 'x' })),
  ];
  assert.deepEqual(solve(hall([], { things })).order.slice(0, 3), ['t1', 't0', 't3']);
});

test('all that is needed is needed', () => {
  const house = bare({ settle: { at: 'bell', needs: ['cup', 'iron'], ways: ['one'] } });
  const g = enter(house, 1);
  g.has.push('cup');
  assert.equal(ready(g, house), false);
  g.has.push('iron');
  assert.equal(ready(g, house), true);
});

test('of two things he takes the one he looks at, even if the other is nearer', () => {
  const house = bare({
    things: [...small().things, { id: 'l', at: [2, 2], block: true, tells: 'x' }, { id: 'r', at: [3, 3], block: true, tells: 'x' }],
  });
  const g = enter(house, 1);
  const of = (x, z, yaw) => {
    Object.assign(g.me, { x, z, yaw });
    return target(g, house)?.thing?.id;
  };
  assert.equal(of(3.6, 6.6, Math.atan2(-1.6, 1.4) + 0.2), 'l');
  assert.equal(of(5.2, 6.8, 0.45), 'r');
  assert.equal(of(5.2, 6.8, -HALF), 'l');
});

test('he is pushed off somebody the short way, on every side', () => {
  for (const [dx, dz] of [
    [0.3, 0.4],
    [-0.3, 0.4],
    [0.3, -0.4],
    [-0.3, -0.4],
  ]) {
    const { house, g } = steady([{ kind: 'coat', at: [5, 5] }]);
    Object.assign(g.foes[0], { mode: 'rest', left: 99 });
    Object.assign(g.me, { x: 11 + dx, z: 11 + dz, yaw: 0 });
    tick(g, house, { ahead: 1e-9 });
    near(g.me.x, 11 + dx * 1.5);
    near(g.me.z, 11 + dz * 1.5);
  }
});

test('what is served or far off is not named, and a door is as far as it is', () => {
  const house = bare({
    foes: [
      { kind: 'stool', at: [3, 3] },
      { kind: 'coat', at: [2, 3] },
    ],
  });
  const g = enter(house, 1);
  g.foes[0].mode = 'served';
  Object.assign(g.me, { x: 5, z: 7, yaw: 0 });
  const a = around(g, house);
  assert.deepEqual(
    a.foes.map(f => f.kind),
    ['coat'],
  );
  assert.deepEqual(a.doors, [{ what: 'plain', far: 3, side: 'ahead' }]);
  const rows = ['#'.repeat(20), `#${'A'.repeat(18)}#`, '#'.repeat(20)];
  const long = readPlan(
    small({
      rows,
      doors: {},
      start: [1, 1],
      things: [
        { id: 'n', at: [6, 1], tells: 'x' },
        { id: 'f', at: [9, 1], tells: 'x' },
      ],
    }),
  );
  assert.deepEqual(
    around(enter(long, 1), long).things.map(t => [t.what, t.far]),
    [['n', 10]],
  );
});

test('the way out is told in every direction', () => {
  const house = hall();
  const g = enter(house, 1);
  for (const [x, z, side] of [
    [17, 11, 'behind'],
    [5, 11, 'ahead'],
    [11, 17, 'left'],
    [11, 5, 'right'],
  ]) {
    Object.assign(g.me, { x, z, yaw: 0 });
    assert.deepEqual(around(g, house).out, { steps: 3, side });
  }
});

test('only the bell asks for the decision', () => {
  const house = bare();
  const use = (x, z) => {
    const g = enter(house, 1);
    g.has.push('cup');
    Object.assign(g.me, { x, z, yaw: -HALF });
    return tick(g, house, { use: true })
      .map(e => e.type)
      .filter(t => ['read', 'decide'].includes(t));
  };
  assert.deepEqual([use(3, 3), use(5, 3)], [['read'], ['decide']]);
});

test('a blow lands on whoever is nearest, whoever comes first in the list', () => {
  for (const order of [
    [12.5, 12.1],
    [12.1, 12.5],
  ]) {
    const { house, g } = steady([
      { kind: 'coat', at: [6, 5] },
      { kind: 'coat', at: [7, 5] },
    ]);
    const full = KINDS.coat.health;
    g.foes.forEach((f, i) => Object.assign(f, { x: order[i], z: 11 + (order[i] > 12.2 ? 0.45 : -0.45), mode: 'rest', left: 99 }));
    g.me.yaw = 0;
    for (let i = 0; i < 40; i++) tick(g, house, { strike: i === 0 });
    const hit = g.foes.filter(f => f.hp < full);
    assert.deepEqual(
      hit.map(f => f.x),
      [12.1],
    );
  }
});

test('a sweep hits once, also when they touch', () => {
  const s = meet('coat', { x: 10.25, z: 11, mode: 'warn', left: 0.01 });
  assert.equal(s.live(40).filter(e => e.type === 'hurt').length, 1);
});

test('a door in the other kind of wall is as far as its nearer side', () => {
  const house = bare({
    rows: ['#####', '#AAA#', '##1##', '#BBB#', '#####'],
    doors: { 1: { kind: 'plain' } },
    start: [1, 1],
    things: [{ id: 'out', at: [1, 1], face: 'n', tells: 'x', exit: true }],
  });
  const g = enter(house, 1);
  for (const z of [3, 7]) {
    Object.assign(g.me, { x: 5, z, yaw: 0 });
    assert.deepEqual(
      around(g, house).doors.map(d => [d.far, d.side]),
      [[1, z < 5 ? 'right' : 'left']],
    );
  }
});

test('a door with a room on one side only is a fault', () => {
  for (const [x, y] of [
    [1, 2],
    [3, 2],
    [2, 1],
    [2, 3],
  ]) {
    const rows = ['#####', '#####', '##1##', '#####', '#####'].map((r, j) => (j === y ? r.slice(0, x) + 'A' + r.slice(x + 1) : r));
    assert.ok(
      faults(small({ rows, doors: { 1: { kind: 'plain' } }, start: [x, y], things: [] })).some(f => f.includes('between two rooms')),
      `${x},${y}`,
    );
  }
});
