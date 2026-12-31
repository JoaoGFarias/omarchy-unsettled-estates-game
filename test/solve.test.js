import { test } from 'node:test';
import assert from 'node:assert/strict';
import { solve, unfit } from '../src/solve.js';
import { faults, readPlan } from '../src/estate.js';
import { CLOCKLESS } from '../src/houses/clockless.js';
import { HALVED } from '../src/houses/halved.js';
import { BORROWED } from '../src/houses/borrowed.js';
import { OWN } from '../src/houses/own.js';
import { bare, small } from '../testlib/plans.js';

test('the solver walks a house from the door to the matter and back', () => {
  const s = solve(bare());
  assert.deepEqual(s, {
    settled: true,
    left: true,
    order: ['out', 'bell', 'door 0', 'hook', 'door 1', 'shelf', 'settle', 'leave'],
    steps: 29,
    missed: [],
    shut: [],
  });
  assert.deepEqual(unfit(bare()), []);
});

test('a key behind its own lock is found out', () => {
  const { things } = small();
  const moved = things.map(t => (t.id === 'hook' ? { ...t, at: [9, 1] } : t));
  const s = solve(bare({ things: moved }));
  assert.deepEqual([s.settled, s.left, s.missed, s.shut], [false, false, ['hook', 'shelf'], [1]]);
  assert.deepEqual(unfit(bare({ things: moved })), [
    'cannot be settled',
    'hook cannot be reached',
    'shelf cannot be reached',
    'door 1 never opens',
  ]);
});

test('a bolt opens only from its own side', () => {
  const doors = from => ({ 1: { kind: 'bolt', from }, 2: { kind: 'plain' } });
  assert.deepEqual(solve(bare({ doors: doors('A') })).shut, []);
  assert.deepEqual(solve(bare({ doors: doors('B') })).shut, [0, 1]);
});

test('a key nobody needs, and a way out that is walled in, are found out', () => {
  assert.deepEqual(unfit(bare({ doors: { 1: { kind: 'plain' }, 2: { kind: 'plain', needs: 'iron' } } })), ['iron is not needed']);
  const { things } = small();
  const walled = [...things.map(t => (t.exit ? { ...t, block: true } : t)), { at: [2, 1], block: true }, { at: [1, 2], block: true }]
    .filter(t => t.id !== 'bell')
    .concat({ id: 'bell', at: [6, 3], tells: 'x' });
  assert.deepEqual(unfit(bare({ things: walled, start: [3, 2] })), ['cannot be left', 'out cannot be reached']);
});

test('the Clockless Inn can be entered, settled and left, and everything in it can be read', () => {
  assert.deepEqual(faults(CLOCKLESS), []);
  const house = readPlan(CLOCKLESS);
  assert.deepEqual(unfit(house), []);
  const { order } = solve(house);
  for (const [first, then] of [
    ['key', 'door 2'],
    ['door 2', 'keepsake'],
    ['door 3', 'door 4'],
    ['keepsake', 'settle'],
    ['settle', 'leave'],
  ])
    assert.ok(order.indexOf(first) >= 0 && order.indexOf(first) < order.indexOf(then), `${first} before ${then}`);
});

test('every walk is counted, to a door too and back to where the matter is settled', () => {
  const { things } = small();
  const far = [things[0], { id: 'bell', at: [1, 3], tells: 'x' }, ...things.slice(2)];
  const doorsOnly = [things[0], { id: 'bell', at: [2, 1], tells: 'x', gives: ['cup', 'iron'] }];
  assert.deepEqual(
    [far, doorsOnly].map(list => solve(bare({ things: list })).steps),
    [33, 15],
  );
});

for (const plan of [HALVED, BORROWED, OWN])
  test(`the ${plan.id} house can be entered, settled and left, and every key has its words`, () => {
    assert.deepEqual(faults(plan), []);
    assert.deepEqual(unfit(readPlan(plan)), []);
    assert.deepEqual(
      Object.keys(plan.says.locked).sort(),
      Object.values(plan.doors)
        .filter(d => d.needs)
        .map(d => d.needs)
        .sort(),
    );
  });
