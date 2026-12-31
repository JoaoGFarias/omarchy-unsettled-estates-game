import { test } from 'node:test';
import assert from 'node:assert/strict';
import { afterHouse, houseFor, openIn, settledIn } from '../src/casebook.js';

const houses = ['a', 'b', 'c'].map(id => ({ id, settle: { ways: [`${id}1`, `${id}2`] } }));
const ids = list => list.map(h => h.id);
test('what was kept is read again, up to the first thing that does not fit', () => {
  assert.deepEqual(settledIn({ a: 'a2', b: 'b1' }, houses), { a: 'a2', b: 'b1' });
  assert.deepEqual(settledIn({ a: 'a1', c: 'c1' }, houses), { a: 'a1' });
  assert.deepEqual(settledIn({ a: 'b1', b: 'b1' }, houses), {});
  assert.deepEqual(
    [null, undefined, 3, 'x', []].map(data => settledIn(data, houses)),
    [{}, {}, {}, {}, {}],
  );
});

test('a house opens when the one before it is settled', () => {
  assert.deepEqual(
    [{}, { a: 'a1' }, { a: 'a1', b: 'b1' }, { a: 'a1', b: 'b1', c: 'c1' }].map(book => ids(openIn(book, houses))),
    [['a'], ['a', 'b'], ['a', 'b', 'c'], ['a', 'b', 'c']],
  );
});

test('the house asked for, if it is open; or else the first to be settled; or else the first', () => {
  const all = { a: 'a1', b: 'b1', c: 'c1' };
  assert.deepEqual(
    [
      ['a', { a: 'a1' }],
      ['c', { a: 'a1' }],
      [null, {}],
      [null, all],
      ['c', all],
      ['zz', all],
    ].map(([asked, book]) => houseFor(asked, book, houses).id),
    ['a', 'b', 'a', 'a', 'c', 'a'],
  );
});

test('after a house comes the next, and after the last the same again', () => {
  assert.deepEqual(
    [
      afterHouse('a', { a: 'a1' }, houses),
      afterHouse('a', { a: 'a2', b: 'b1' }, houses),
      afterHouse('b', { a: 'a1', b: 'b1', c: 'c1' }, houses),
    ],
    ['b', 'c', 'b'],
  );
});
