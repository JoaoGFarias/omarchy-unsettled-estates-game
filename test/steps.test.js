import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACTS, act, align, follow } from '../src/steps.js';
import { KINDS } from '../src/foes.js';
import { HEALTH, STRIKE, TICK, enter, tick } from '../src/visit.js';
import { bare, hall } from '../testlib/plans.js';

const go = (g, house, name) => {
  const no = act(g, house, name);
  if (no) return no;
  const out = [];
  for (let i = 0; g.act && i < 500; i++) out.push(...follow(g, house));
  return out.map(e => e.type);
};

const at = g => [g.me.x, g.me.z, Math.round((g.me.yaw / Math.PI) * 2)];
const start = (foes = []) => {
  const house = hall(foes);
  const g = enter(house, 4);
  return { house, g };
};

test('a step is one cell, a turn a quarter, and he ends exactly in the middle', () => {
  const { house, g } = start();
  go(g, house, 'ahead');
  assert.deepEqual(at(g), [13, 11, 0]);
  go(g, house, 'turnRight');
  assert.deepEqual(at(g), [13, 11, 1]);
  go(g, house, 'ahead');
  assert.deepEqual(at(g), [13, 13, 1]);
  go(g, house, 'left');
  assert.deepEqual(at(g), [15, 13, 1]);
  go(g, house, 'right');
  go(g, house, 'back');
  assert.deepEqual(at(g), [13, 11, 1]);
  go(g, house, 'turnLeft');
  go(g, house, 'turnLeft');
  go(g, house, 'turnLeft');
  assert.deepEqual(at(g), [13, 11, -2]);
  go(g, house, 'ahead');
  assert.deepEqual(at(g), [11, 11, -2]);
});

test('the world moves only while he acts', () => {
  const { house, g } = start([{ kind: 'stool', at: [2, 2], round: [[4, 2]] }]);
  const was = JSON.stringify(g);
  for (let i = 0; i < 100; i++) assert.deepEqual(follow(g, house), []);
  assert.equal(JSON.stringify(g), was);
  go(g, house, 'wait');
  assert.ok(Math.abs(g.t - ACTS.wait.lasts) < 1e-6);
});

test('a step takes as long as the same way in flowing play', () => {
  const { house, g } = start();
  const h = enter(house, 4);
  go(g, house, 'ahead');
  let n = 0;
  while (h.me.x < 13 - 1e-6) {
    tick(h, house, { ahead: 1 });
    n++;
  }
  assert.ok(Math.abs(g.t - n * TICK) < 1e-6);
});

test('no time passes for a step into a wall, a table or somebody', () => {
  const { house, g } = start();
  Object.assign(g.me, { x: 19, z: 11, yaw: 0 });
  assert.equal(go(g, house, 'ahead'), 'wall');
  assert.equal(g.t, 0);
  const small = bare();
  const h = enter(small, 1);
  h.open = [1, 1];
  Object.assign(h.me, { x: 19, z: 5 });
  assert.equal(go(h, small, 'ahead'), 'wall');
  const met = start([{ kind: 'coat', at: [6, 5] }]);
  assert.equal(go(met.g, met.house, 'ahead'), 'foe');
  met.g.foes[0].mode = 'served';
  assert.deepEqual(go(met.g, met.house, 'ahead'), []);
  assert.equal(met.g.me.x, 13);
});

test('a step into a shut door opens it, the next one goes through', () => {
  const house = bare();
  const g = enter(house, 1);
  go(g, house, 'ahead');
  go(g, house, 'ahead');
  assert.deepEqual(go(g, house, 'ahead'), ['door']);
  assert.equal(g.me.x, 7);
  assert.deepEqual(go(g, house, 'ahead'), ['opened']);
  assert.equal(g.me.x, 9);
  assert.deepEqual(go(g, house, 'ahead'), ['room']);
  go(g, house, 'ahead');
  go(g, house, 'ahead');
  assert.deepEqual(go(g, house, 'ahead'), ['locked']);
  assert.equal(g.me.x, 15);
  assert.deepEqual(go(g, house, 'ahead'), ['locked']);
});

test('using and striking work as in flowing play', () => {
  const house = bare();
  const g = enter(house, 1);
  go(g, house, 'ahead');
  go(g, house, 'left');
  go(g, house, 'turnLeft');
  assert.deepEqual(at(g), [5, 3, -1]);
  assert.deepEqual(go(g, house, 'use'), ['read']);
  assert.deepEqual(go(g, house, 'strike'), ['swing', 'miss']);
  assert.ok(g.t < 2);
});

test('a second blow waits until his arm is free', () => {
  const { house, g } = start([{ kind: 'coat', at: [6, 5] }]);
  g.foes[0].mode = 'rest';
  g.foes[0].left = 99;
  assert.deepEqual(go(g, house, 'strike'), ['swing', 'seal']);
  const { t } = g;
  assert.deepEqual(go(g, house, 'strike'), ['swing', 'seal']);
  assert.ok(Math.abs(g.t - t - STRIKE) < 0.06);
});

test('waiting to strike ends when something raises itself', () => {
  const { house, g } = start([{ kind: 'coat', at: [6, 5] }]);
  const [foe] = g.foes;
  Object.assign(foe, { x: 12.6, mode: 'rest', left: 0.45 });
  assert.deepEqual(go(g, house, 'strike'), ['swing', 'seal']);
  assert.deepEqual(go(g, house, 'strike'), ['warn']);
  assert.deepEqual([g.act, foe.left], [null, KINDS.coat.warn]);
});

test('after every warning there is time for one step out of the way', () => {
  for (const [kind, x, step] of [
    ['stool', 14, 'left'],
    ['coat', 12.6, 'back'],
  ])
    for (let wait = 0; wait < 0.5; wait += 0.05) {
      const { house, g } = start([{ kind, at: [6, 5] }]);
      const [foe] = g.foes;
      Object.assign(foe, { x, mode: 'hunt', cool: wait });
      let out = [];
      for (let i = 0; i < 3 && foe.mode !== 'warn'; i++) out = go(g, house, 'wait');
      assert.equal(foe.mode, 'warn');
      go(g, house, step);
      go(g, house, 'wait');
      go(g, house, 'wait');
      assert.equal(g.me.hp, HEALTH, `${kind} ${wait}`);
    }
});

test('pushed off his way, he ends in the middle of the cell he came from', () => {
  const { house, g } = start([{ kind: 'stool', at: [8, 5] }]);
  const [foe] = g.foes;
  act(g, house, 'ahead');
  Object.assign(foe, { x: 12.3, z: 11, mode: 'rest', left: 9 });
  while (g.act) follow(g, house);
  assert.deepEqual(at(g), [11, 11, 0]);
});

test('if he falls or leaves, the action ends with him', () => {
  const { house, g } = start();
  act(g, house, 'wait');
  const real = g.act;
  g.me.hp = 0;
  for (let i = 0; i < 40; i++) follow(g, house);
  assert.equal(g.act, null);
  assert.ok(real);
  g.me.cool = 0;
  act(g, house, 'strike');
  for (let i = 0; i < 40; i++) follow(g, house);
  assert.equal(g.act, null);
});

test('coming from flowing play he is set in the middle, looking along a wall', () => {
  const { house, g } = start();
  Object.assign(g.me, { x: 11.7, z: 10.4, yaw: 1.2 });
  g.act = {};
  align(g, house);
  assert.deepEqual([at(g), g.act], [[11, 11, 1], null]);
  const small = bare();
  const h = enter(small, 1);
  Object.assign(h.me, { x: 20.1, z: 5.2, yaw: -0.2 });
  align(h, small);
  assert.deepEqual(at(h).slice(0, 2), [19, 5]);
  Object.assign(h.me, { x: 21, z: 4.1 });
  align(h, small);
  assert.deepEqual(at(h).slice(0, 2), [21, 3]);
});
