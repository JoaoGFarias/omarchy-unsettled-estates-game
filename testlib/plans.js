// Small houses for the tests.
import { readPlan } from '../src/estate.js';
// Two rooms side by side with a door between them, and a third behind it: A, B and C are 3 x 3.
export const small = (more = {}) => ({
  id: 'small',
  life: {},
  rows: ['#############', '#AAA#BBB#CCC#', '#AAA1BBB2CCC#', '#AAA#BBB#CCC#', '#############'],
  rooms: { A: { name: 'a' }, B: { name: 'b' }, C: { name: 'c' } },
  doors: { 1: { kind: 'plain' }, 2: { kind: 'key', needs: 'iron' } },
  start: [1, 2],
  face: 'e',
  settle: { at: 'bell', needs: ['cup'], ways: ['one', 'two'] },
  things: [
    { id: 'out', at: [1, 1], face: 'n', tells: 'x', exit: true },
    { id: 'bell', at: [2, 1], face: 'n', tells: 'x', after: 'y', clue: true },
    { id: 'hook', at: [6, 1], face: 'n', tells: 'x', gives: ['iron'] },
    { id: 'shelf', at: [10, 2], face: 'e', block: true, tells: 'x', gives: ['cup'] },
  ],
  foes: [],
  lamps: [],
  ...more,
});

export const bare = (more = {}) => readPlan(small(more));
// One big empty room, for fights.
export const hall = (foes = [], more = {}) =>
  readPlan(
    small({
      rows: ['###########', ...Array(9).fill('#AAAAAAAAA#'), '###########'],
      doors: {},
      start: [5, 5],
      things: [
        { id: 'out', at: [1, 1], face: 'n', tells: 'x', exit: true },
        { id: 'bell', at: [9, 9], face: 's', tells: 'x', gives: ['cup'] },
      ],
      foes,
      ...more,
    }),
  );
