// The whole first house, played by a bot through the same inputs as a person, in both ways to move.
import { test, assert } from '../testlib/soft.js';
import fs from 'node:fs';
import { readPlan } from '../src/estate.js';
import { KINDS } from '../src/foes.js';
import { enter } from '../src/visit.js';
import { CLOCKLESS as INN } from '../src/houses/clockless.js';
import { HALVED } from '../src/houses/halved.js';
import { BORROWED } from '../src/houses/borrowed.js';
import { OWN } from '../src/houses/own.js';
import { player } from '../testlib/bot.js';

const house = readPlan(INN);
const play = (seed, way, how) => {
  const g = enter(house, seed);
  const p = player(g, house, how);
  let n = 0;
  while (!g.left && n++ < (way === 'act' ? 3000 : 60 * 900)) p[way]();
  return { g, n, events: p.events };
};

for (const way of ['act', 'flow']) {
  test(`a careful player finishes the inn (${way})`, () => {
    for (const seed of [1, 2, 3]) {
      const { g } = play(seed, way, {});
      assert.deepEqual(
        [g.left, g.settled, g.falls, g.read.length, g.foes.every(f => f.mode === 'served')],
        [true, 'readOut', 0, 16, true],
        `seed ${seed}`,
      );
    }
  });
  test(`one who never steps aside finishes it too, with bruises (${way})`, () => {
    const { g, events } = play(1, way, { care: 0, way: 'layDown' });
    assert.deepEqual([g.left, g.settled], [true, 'layDown']);
    assert.ok(events.filter(e => e.type === 'hurt').length >= 4);
  });
}

test('the same visit runs the same way twice', () => assert.deepEqual(play(7, 'act', {}).g, play(7, 'act', {}).g));
for (const plan of [HALVED, BORROWED, OWN])
  for (const way of ['act', 'flow'])
    test(`the ${plan.id} house can be finished, both ways, with care and without (${way})`, () => {
      const made = readPlan(plan);
      const all = plan.things.filter(t => t.tells).length;
      assert.ok(all >= 15);
      for (const [seed, care, last] of [
        [1, 1, 0],
        [2, 1, 1],
        [3, 0, 0],
      ]) {
        const g = enter(made, seed);
        const p = player(g, made, { care, way: plan.settle.ways[last] });
        let n = 0;
        while (!g.left && n++ < (way === 'act' ? 6000 : 60 * 1500)) p[way]();
        assert.deepEqual(
          [g.left, g.settled, g.read.length, g.foes.every(f => f.mode === 'served')],
          [true, plan.settle.ways[last], all, true],
          `seed ${seed}`,
        );
        if (care) assert.equal(g.falls, 0);
      }
    });
for (const CLOCKLESS of [INN, HALVED, BORROWED, OWN])
  test(`everything the ${CLOCKLESS.id} house asks for has words`, () => {
    const src = new URL('../src/', import.meta.url);
    const WORDS = new Function(`${fs.readFileSync(new URL('words.js', src), 'utf8')}\nreturn WORDS.en;`)();
    const keys = [
      ...CLOCKLESS.things
        .filter(t => t.tells)
        .flatMap(t => [t.tells, t.after ?? t.tells, `n${t.id[0].toUpperCase()}${t.id.slice(1)}`, ...(t.gives ?? [])]),
      ...CLOCKLESS.settle.ways.flatMap(w => [w, `${w}Says`, ...(CLOCKLESS === OWN ? [] : [`end${w}`])]),
      ...Object.values(CLOCKLESS.says).flatMap(v => (typeof v === 'string' ? (v === 'bell' || v === 'wake' ? [] : [v]) : Object.values(v))),
      ...CLOCKLESS.settle.needs,
      ...CLOCKLESS.foes.flatMap(({ kind }) => {
        const big = kind[0].toUpperCase() + kind.slice(1);
        const more = KINDS[kind].lid || KINDS[kind].glass ? [`${kind}Shut`, `slips${big}`] : [];
        return [kind, `served${big}`, `h${big}Notice`, `h${big}Warn`, ...more];
      }),
      ...Object.values(CLOCKLESS.rooms).map(r => r.name),
    ];
    assert.deepEqual(
      keys.filter(key => !WORDS[key]),
      [],
    );
  });

test('the chest is met from the second house on, the mirror only in the last', () => {
  const kinds = [INN, HALVED, BORROWED, OWN].map(plan => [...new Set(plan.foes.map(f => f.kind))].sort());
  assert.deepEqual(kinds, [
    ['coat', 'stool'],
    ['coat', 'stool', 'trunk'],
    ['coat', 'stool', 'trunk'],
    ['coat', 'mirror', 'stool', 'trunk'],
  ]);
  assert.equal(OWN.foes.filter(f => f.kind === 'mirror').length, 1);
});
