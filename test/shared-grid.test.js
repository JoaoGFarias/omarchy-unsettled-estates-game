// Walking on cells and finding the way. This file is the same in every game that shares src/shared/grid.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { grid } from '../src/shared/grid.js';

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
const G = grid();

test('a way is walked in pieces no longer than a hand', () => {
  for (const [dx, dz, parts] of [
    [0.1, 0, 1],
    [0.2, 0, 1],
    [0.21, 0, 2],
    [0.3, -0.4, 3],
    [0, 0, 1],
  ]) {
    const body = { x: 1, z: 2 };
    let n = 0;
    G.walk(body, dx, dz, () => {
      n++;
      close(body.x, 1 + (dx * n) / parts);
      close(body.z, 2 + (dz * n) / parts);
    });
    assert.equal(n, parts);
  }
  let n = 0;
  grid({ piece: 1 }).walk({ x: 0, z: 0 }, 3, 4, () => n++);
  assert.equal(n, 5);
});

test('the cell one stands in comes first, then the straight neighbours, then the corners', () => {
  const seen = [];
  G.near(10, { x: 7, z: 4.5 }, (...all) => seen.push(all));
  assert.deepEqual(seen, [
    [23, 6, 4, true],
    [24, 8, 4, false],
    [22, 4, 4, false],
    [33, 6, 6, false],
    [13, 6, 2, false],
    [34, 8, 6, false],
    [14, 8, 2, false],
    [32, 4, 6, false],
    [12, 4, 2, false],
  ]);
  const wide = [];
  grid({ cell: 5, around: [[0, 0]] }).near(10, { x: 7, z: 4.5 }, (...all) => wide.push(all));
  assert.deepEqual(wide, [[1, 5, 0, true]]);
});

test('points and boxes push a body out by the shortest way', () => {
  const body = { x: 3, z: 4, r: 1 };
  assert.equal(G.fromPoint(body, 0, 0, 10), true);
  close(body.x, 6);
  close(body.z, 8);
  assert.equal(G.fromPoint(body, 0, 0, 9.9), false);
  close(body.x, 6);
  assert.equal(G.fromPoint({ x: 1, z: 1 }, 1, 1, 5), false);
  const off = { x: 2, z: 5 };
  G.fromPoint(off, 1, 5, 3);
  assert.deepEqual([off.x, off.z], [4, 5]);
  for (const [x, z, toX, toZ] of [
    [1.5, 3, 1, 3],
    [6.5, 3, 7, 3],
    [4, 1.5, 4, 1],
    [4, 4.5, 4, 5],
  ]) {
    const b = { x, z, r: 1 };
    assert.equal(G.fromBox(b, 2, 2, 6, 4), true);
    assert.deepEqual([b.x, b.z], [toX, toZ]);
  }
  const corner = { x: 6.3, z: 4.4, r: 1 };
  assert.equal(G.fromBox(corner, 2, 2, 6, 4), true);
  close(corner.x, 6.6);
  close(corner.z, 4.8);
  assert.equal(G.fromBox({ x: 7.1, z: 3, r: 1 }, 2, 2, 6, 4), false);
  assert.equal(
    grid({ fromPoint: (...all) => all.slice(1) })
      .fromBox({ x: 9, z: 3, r: 1 }, 2, 2, 6, 4)
      .join(),
    '6,3,1',
  );
});

test('a map of ways counts cells round walls, and says where there is none', () => {
  const rows = ['#######', '#..#..#', '#..#..#', '#.....#', '#######', '#..####', '#######'];
  const w = 7;
  const asked = [];
  const shut = (next, from) => {
    asked.push(next - from);
    return rows[Math.floor(next / w)][next % w] === '#';
  };
  const out = G.flood(w, 8, shut, Array(49));
  const far = G.far;
  assert.deepEqual(out.slice(7, 28), [far, 0, 1, far, 7, 8, far, far, 1, 2, far, 6, 7, far, far, 2, 3, 4, 5, 6, far]);
  assert.deepEqual([out[36], far], [65535, 65535]);
  assert.deepEqual(
    [...new Set(asked)].sort((a, b) => a - b),
    [-7, -1, 1, 7],
  );
  assert.equal(G.flood(w, 12, shut, Array(49))[8], 8); // and the other way round
  assert.equal(grid({ far: 99 }).flood(w, 8, shut, Array(49))[36], 99);
});
