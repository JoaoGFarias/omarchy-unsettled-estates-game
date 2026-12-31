import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FAR, INSET, PANEL, clear, downhill, flood, shut, walk } from '../src/space.js';
import { bare, hall } from '../testlib/plans.js';

const near = (a, b, text) => assert.ok(Math.abs(a - b) < 1e-6, `${text ?? ''} ${a} is not ${b}`);
test('walls stop one a body’s width away, on every side, and one slides along them', () => {
  const house = hall();
  const body = { x: 11, z: 11, r: 0.35 };
  assert.equal(walk(house, [], body, 30, 1), -1);
  near(body.x, 20 - 0.35);
  near(body.z, 12);
  walk(house, [], body, -40, 0);
  near(body.x, 2.35);
  walk(house, [], body, 0, 40);
  near(body.z, 19.65);
  walk(house, [], body, 0, -40);
  near(body.z, 2.35);
});

test('nobody catches on the join of two cells', () => {
  const house = hall();
  const body = { x: 3, z: 2.35, r: 0.35 };
  for (let i = 0; i < 100; i++) walk(house, [], body, 0.1, -0.05);
  near(body.x, 13);
});

test('furniture is a little smaller than its cell', () => {
  const house = bare();
  const open = [1, 1];
  const body = { x: 19, z: 5, r: 0.35 };
  walk(house, open, body, 5, 0);
  near(body.x, 20 + INSET - 0.35);
  walk(house, open, body, 0, 5);
  near(body.z, 7.65);
});

test('a corner pushes one round it', () => {
  const house = bare();
  const body = { x: 19.4, z: 3.9, r: 0.35 };
  walk(house, [1, 1], body, 0.65, 0.2);
  assert.ok(body.z < 4.1);
});

test('a shut door stops one and says which it was, an open one lets one through', () => {
  const house = bare();
  const body = { x: 7, z: 5, r: 0.35 };
  assert.equal(walk(house, [0, 0], body, 4, 0), 30);
  near(body.x, 9 - PANEL - 0.35);
  assert.equal(walk(house, [0.6, 0], body, 2, 0), -1);
  near(body.x, 9 - PANEL - 0.35 + 2);
  assert.deepEqual([shut(house, [0.59, 1], 30), shut(house, [0.6, 1], 30), shut(house, [0, 0], 29)], [true, false, false]);
});

test('a door in the other kind of wall stops one too', () => {
  const house = bare({ rows: ['#####', '#AAA#', '##1##', '#BBB#', '#####'], doors: { 1: { kind: 'plain' } }, start: [1, 1], things: [] });
  const body = { x: 5, z: 3, r: 0.35 };
  assert.equal(walk(house, [0], body, 0, 4), 12);
  near(body.z, 5 - PANEL - 0.35);
  assert.equal(clear(house, [0], 5, 3, 5, 7), false);
  assert.equal(clear(house, [1], 5, 3, 5, 7), true);
});

test('one sees across a room, but not through earth or a shut door', () => {
  const house = bare();
  assert.ok(clear(house, [0, 0], 3, 3, 7, 7));
  assert.ok(clear(house, [0, 0], 7, 7, 3, 3));
  assert.ok(clear(house, [0, 0], 3, 3, 3, 3));
  assert.ok(clear(house, [0, 0], 3, 3, 3, 7));
  assert.ok(clear(house, [0, 0], 3, 5, 7, 5));
  assert.equal(clear(house, [1, 1], 3, 3, 13, 3), false);
  assert.equal(clear(house, [0, 1], 3, 5, 13, 5), false);
  assert.equal(clear(house, [0, 1], 13, 5, 3, 5), false);
  assert.ok(clear(house, [1, 1], 3, 5, 13, 5));
  assert.ok(clear(house, [0, 0], 7, 5, 8.5, 5));
  assert.equal(clear(house, [0, 0], 7, 5, 9.5, 5), false);
  assert.ok(clear(house, [0, 0], 9.5, 5, 13, 5));
});

test('one sees over furniture, and walks round it', () => {
  const house = bare();
  const open = [1, 1];
  assert.ok(clear(house, open, 19, 5, 23, 5));
  assert.equal(clear(house, open, 19, 5, 23, 5, true), false);
  assert.ok(clear(house, open, 19, 3, 23, 3, true));
  assert.ok(clear(house, open, 20.1, 5, 19, 5, true));
});

test('the way to a cell is counted from everywhere, round furniture and through open doors', () => {
  const house = bare();
  const open = [1, 1];
  const map = flood(house, open, 27);
  assert.deepEqual([map[27], map[28], map[14], map[30], map[31], map[35], map[36], map[37], map[0]], [0, 1, 1, 3, 4, 8, FAR, 12, FAR]);
  assert.equal(flood(house, [0, 1], 27)[31], FAR);
  assert.deepEqual([downhill(house, map, 29), downhill(house, map, 14), downhill(house, map, 27)], [28, 27, 27]);
});

test('a shut door that one only comes near is not run into', () => {
  assert.equal(walk(bare(), [0, 0], { x: 7, z: 5, r: 0.35 }, 0.1, 0), -1);
});

test('who finds himself deep inside a wall or a door is not flung away', () => {
  const house = bare();
  for (const [x, z] of [
    [1, 1],
    [9, 5],
  ]) {
    const body = { x, z, r: 0.35 };
    assert.equal(walk(house, [0, 0], body, 0, 0), -1);
    assert.ok(Number.isFinite(body.x) && Number.isFinite(body.z));
  }
});

test('with no way there is no next step, and of two as short the eastern one is taken', () => {
  const house = hall();
  const map = flood(house, [], 27);
  assert.equal(downhill(house, map, 47), 48);
  const shut_ = bare();
  const closed = flood(shut_, [0, 0], 27);
  assert.equal(downhill(shut_, closed, 33), 33);
});
