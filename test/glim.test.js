import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FINE, REACH, lightMap } from '../src/glim.js';
import { bare, hall } from '../testlib/plans.js';

const hues = { fire: [1, 0.5, 0.25] };
const spot = (map, x, z) => {
  const at = Math.floor((z * FINE) / 2) * map.w + Math.floor((x * FINE) / 2);
  return { red: map.glow[at * 3], green: map.glow[at * 3 + 1], blue: map.glow[at * 3 + 2], x: map.way[at * 2], z: map.way[at * 2 + 1] };
};

test('a lamp lights its room, less with distance, in its own colour, and says from where', () => {
  const map = lightMap(hall([], { lamps: [{ at: [5, 5], power: 1, hue: 'fire' }] }), [], hues);
  const close = spot(map, 13.1, 11.1);
  const away = spot(map, 17.1, 11.1);
  assert.deepEqual([map.w, map.h], [44, 44]);
  assert.ok(close.red > away.red && away.red > 0);
  assert.ok(Math.abs(close.green / close.red - 0.5) < 1e-6 && Math.abs(close.blue / close.red - 0.25) < 1e-6);
  assert.ok(close.x < 0 && spot(map, 8.9, 11.1).x > 0 && spot(map, 11.1, 8.9).z > 0 && spot(map, 11.1, 13.1).z < 0);
  assert.ok(
    Math.abs(spot(map, 13.25, 11.25).red - (1 / (1 + (Math.hypot(2.25, 0.25) / 2.6) ** 2)) * (1 - Math.hypot(2.25, 0.25) / REACH) ** 2) <
      1e-6,
  );
});

test('a lamp may hang off the middle of its cell', () => {
  const at = off => spot(lightMap(hall([], { lamps: [{ at: [5, 5], power: 1, hue: 'fire', off }] }), [], hues), 15.1, 11.1).red;
  assert.ok(at([0.8, 0]) > at() && at() > at([-0.8, 0]) && at([0, 0.8]) < at());
});

test('a shut door keeps the light in, an open one lets it out', () => {
  const house = bare({ lamps: [{ at: [3, 2], power: 1, hue: 'fire' }] });
  assert.equal(spot(lightMap(house, [0, 0], hues), 11.1, 5.1).red, 0);
  assert.ok(spot(lightMap(house, [1, 0], hues), 11.1, 5.1).red > 0);
});

test('no light goes farther than it reaches', () => {
  const rows = ['#'.repeat(16), `#${'A'.repeat(14)}#`, '#'.repeat(16)];
  const map = lightMap(bare({ rows, doors: {}, start: [1, 1], things: [], lamps: [{ at: [1, 1], power: 1, hue: 'fire' }] }), [], hues);
  assert.ok(spot(map, 3 + REACH - 0.6, 3.1).red > 0);
  assert.equal(spot(map, 3 + REACH + 0.6, 3.1).red, 0);
});

test('a wall is as bright as the ground at its foot, and deep earth stays dark', () => {
  const map = lightMap(hall([], { lamps: [{ at: [1, 5], power: 1, hue: 'fire' }] }), [], hues);
  assert.ok(spot(map, 1.9, 11.1).red > 0.5);
  assert.ok(spot(map, 1.9, 11.1).x > 0);
  assert.equal(spot(map, 0.1, 11.1).red, 0);
});

test('lamps can be turned down', () => {
  const house = hall([], { lamps: [{ at: [5, 5], power: 1, hue: 'fire' }] });
  const red = k =>
    spot(
      lightMap(house, [], hues, () => k),
      13.1,
      11.1,
    ).red;
  assert.equal(red(0), 0);
  assert.ok(Math.abs(red(0.5) * 2 - red(1)) < 1e-6);
});
