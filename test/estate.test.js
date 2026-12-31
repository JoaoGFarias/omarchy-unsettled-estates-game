import { test } from 'node:test';
import assert from 'node:assert/strict';
import { beside, cellAt, faults, middle, readPlan, sidesOf, yawOf } from '../src/estate.js';
import { small, bare } from '../testlib/plans.js';

test('a plan becomes earth, rooms, doors and what stands in them', () => {
  const house = bare({
    lamps: [
      { at: [5, 1], power: 1, hue: 'fire' },
      { at: [5, 1], power: 1, hue: 'fire', high: 3 },
    ],
    foes: [{ kind: 'stool', at: [6, 3], round: [[7, 3]] }],
  });
  assert.deepEqual([house.w, house.h, house.n], [13, 5, 65]);
  assert.deepEqual([house.solid[0], house.solid[14], house.room[14]], [true, false, 'A']);
  assert.deepEqual(
    house.doors.map(d => [d.id, d.cell, d.along, d.kind]),
    [
      [0, 30, 'x', 'plain'],
      [1, 34, 'x', 'key'],
    ],
  );
  assert.deepEqual([house.door[30], house.door[34], house.door[29]], [0, 1, -1]);
  assert.deepEqual([house.block[36], house.block[14]], [true, false]);
  assert.deepEqual([house.start, house.yaw, house.foes[0].round, house.lamps.map(l => l.high)], [27, 0, [45, 46], [2, 3]]);
  assert.deepEqual(sidesOf(house, house.doors[0]), [29, 31]);
});

test('a door in a wall from left to right is gone through up or down', () => {
  const house = readPlan(
    small({ rows: ['#####', '#AAA#', '##1##', '#BBB#', '#####'], doors: { 1: { kind: 'plain' } }, start: [1, 1], things: [] }),
  );
  assert.deepEqual([house.doors[0].along, sidesOf(house, house.doors[0])], ['z', [7, 17]]);
});

test('cells and metres fit together', () => {
  const house = bare();
  assert.equal(cellAt(house, 3.9, 2), 14);
  assert.deepEqual(middle(house, 28), { x: 5, z: 5 });
  assert.deepEqual(
    ['e', 's', 'w', 'n'].map(f => yawOf(f) / Math.PI),
    [0, 0.5, 1, 1.5],
  );
});

test('one stands round furniture, and right in front of what hangs on a wall', () => {
  const house = bare();
  const thing = id => house.things.find(t => t.id === id);
  assert.deepEqual(beside(house, thing('shelf')), [37, 49, 35, 23]); // east, south, west, north: the solver goes to the first
  assert.deepEqual(beside(house, thing('hook')), [19]);
});

test('a good plan has no faults', () => assert.deepEqual(faults(small()), []));
test('whoever makes a plan is told what is wrong with it', () => {
  const wrong = (more, what) =>
    assert.ok(
      faults(small(more)).some(text => text.includes(what)),
      `${what}: ${faults(small(more))}`,
    );
  const { things } = small();
  wrong({ rows: ['###', '####'] }, 'equally long');
  for (const rows of [
    ['#A###', '#AAA#', '#####'],
    ['#####', '#AAA#', '#A###'],
    ['#####', 'AAAA#', '#####'],
    ['#####', '#AAAA', '#####'],
  ])
    wrong({ rows, doors: {} }, 'open at the edge');
  wrong({ rooms: { A: {}, B: {} } }, 'no room C');
  wrong({ doors: { 1: { kind: 'plain' } } }, 'no door 2');
  wrong({ rows: ['#####', '#A1A#', '#AAA#', '#####'], doors: { 1: { kind: 'plain' } } }, 'does not stand between');
  wrong({ doors: { ...small().doors, 3: { kind: 'plain' } } }, 'door 3 is not there exactly once');
  wrong({ things: things.filter(t => t.id !== 'hook') }, 'nothing gives iron');
  wrong({ things: things.filter(t => t.id !== 'shelf') }, 'nothing gives cup');
  wrong({ doors: { 1: { kind: 'bolt', from: 'X' }, 2: { kind: 'plain' } } }, 'bolted from nowhere');
  wrong({ settle: { at: 'drum', needs: [], ways: [] } }, 'there is no drum');
  wrong({ things: things.filter(t => !t.exit) }, 'no way out');
  wrong({ things: [...things, things[0]] }, 'two things are called out');
  wrong({ things: [...things, { at: [0, 0] }] }, 'thing in the earth');
  wrong({ foes: [{ kind: 'stool', at: [1, 9] }] }, 'foe in the earth');
  wrong({ lamps: [{ at: [4, 1] }] }, 'lamp in the earth');
  wrong({ start: [40, 1] }, 'start in the earth');
  wrong({ start: [10, 2] }, 'something stands on 10,2');
  wrong({ foes: [{ kind: 'stool', at: [9, 1], round: [[10, 2]] }] }, 'something stands on 10,2');
  assert.deepEqual(
    faults(
      small({
        rows: ['#####', '#AAA#', '##1##', '#BBB#', '#####'],
        doors: { 1: { kind: 'plain' } },
        start: [1, 1],
        settle: { at: 'out', needs: [] },
        things: [{ id: 'out', at: [1, 1], exit: true }],
      }),
    ),
    [],
  );
});

test('two doors side by side in one wall are both gone through up or down', () => {
  const house = readPlan(
    small({
      rows: ['######', '#AAAA#', '##12##', '#BBBB#', '######'],
      doors: { 1: { kind: 'plain' }, 2: { kind: 'plain' } },
      start: [1, 1],
      things: [],
    }),
  );
  assert.deepEqual(
    house.doors.map(d => d.along),
    ['z', 'z'],
  );
});

test('a foe needs no round, and only things that have a name can be twins', () => {
  assert.deepEqual(faults(small({ foes: [{ kind: 'stool', at: [6, 3] }] })), []);
  assert.deepEqual(bare({ foes: [{ kind: 'stool', at: [6, 3] }] }).foes[0].round, [45]);
  assert.deepEqual(faults(small({ things: [...small().things, { at: [3, 1] }, { at: [3, 2] }] })), []);
  assert.deepEqual(faults(small({ doors: { 1: { kind: 'plain' }, 2: { kind: 'key' } } })), ['nothing gives undefined']);
});
