// ---- Estates: a plan, which is plain data, read into the house everybody walks through -------------------------------
// A plan can be written by hand or drawn from a seed. It holds:
//   rows      the ground, a letter for each cell: '#' is earth, a capital a room, a digit a door
//   rooms     letter: { name, high, ... }                doors   digit: { kind: 'plain' | 'key' | 'bolt', needs, from }
//   things    [{ id, at, face, block, tells, clue, gives, heals, exit, ... }]   foes  [{ kind, at, round }]
//   lamps     [{ at, power, hue, high, off }]            life    whose house it is: trade, matter, manner, secret
//   start, face, settle: { at, needs, ways }, mercy      (true: whoever is served stays served when Ivo falls)
export const CELL = 2;
export const WAYS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
export const FACES = ['e', 's', 'w', 'n'];
export const cellAt = (house, x, z) => Math.floor(z / CELL) * house.w + Math.floor(x / CELL);
export const middle = (house, c) => ({ x: ((c % house.w) + 0.5) * CELL, z: (Math.floor(c / house.w) + 0.5) * CELL });
export const yawOf = face => (FACES.indexOf(face) * Math.PI) / 2;

// Every spot one of the household goes to: where it starts, and its round.
const spotsOf = foe => [foe.at, ...(foe.round ?? [])];

export function readPlan(plan) {
  const w = plan.rows[0].length;
  const h = plan.rows.length;
  const letters = plan.rows.join('');
  const cell = ([x, y]) => y * w + x;
  const house = {
    plan,
    w,
    h,
    n: w * h,
    room: [...letters],
    solid: [...letters].map(c => c === '#'),
    door: Array(w * h).fill(-1),
    block: Array(w * h).fill(false),
    // Stryker disable ArithmeticOperator: a door that passes has a room on both sides of it or on neither
    doors: Object.entries(plan.doors).map(([sign, door], id) => {
      const c = letters.indexOf(sign);
      return { ...door, id, cell: c, along: /[A-Z]/.test(letters[c - 1]) ? 'x' : 'z' };
    }),
    // Stryker restore ArithmeticOperator
    things: plan.things.map((thing, i) => ({ ...thing, i, cell: cell(thing.at) })),
    foes: plan.foes.map(foe => ({ ...foe, round: spotsOf(foe).map(cell) })),
    lamps: plan.lamps.map(lamp => ({ high: 2, ...lamp, cell: cell(lamp.at) })),
    start: cell(plan.start),
    yaw: yawOf(plan.face),
  };
  for (const door of house.doors) house.door[door.cell] = door.id;
  for (const thing of house.things) if (thing.block) house.block[thing.cell] = true;
  return house;
}

// The cells on either side of a door.
export const sidesOf = (house, door) => (door.along === 'x' ? [door.cell - 1, door.cell + 1] : [door.cell - house.w, door.cell + house.w]);
// The cells a thing is used from: round something that stands on the floor, and right in front of what hangs on a wall.
export const beside = (house, thing) =>
  (thing.block ? WAYS.map(([a, b]) => thing.cell + a + b * house.w) : [thing.cell]).filter(
    c => !house.solid[c] && !house.block[c] && house.door[c] < 0,
  );

// Everything that can be picked up from these things.
export const givenBy = things => things.filter(thing => thing.gives).flatMap(thing => thing.gives);

// What is wrong with a plan, in words for whoever made it. An empty list means that it can be read.
export function faults(plan) {
  const out = [];
  const w = plan.rows[0].length;
  const h = plan.rows.length;
  const floor = ([x, y]) => /[A-Z]/.test(plan.rows[y]?.[x] ?? '');
  if (plan.rows.some(row => row.length !== w)) return ['the rows are not equally long'];
  plan.rows.forEach((row, y) =>
    [...row].forEach((letter, x) => {
      if (letter === '#') return;
      if (!x || !y || x === w - 1 || y === h - 1) out.push(`open at the edge: ${x},${y}`);
      if (/[A-Z]/.test(letter)) {
        if (!plan.rooms[letter]) out.push(`no room ${letter}: ${x},${y}`);
        return;
      }
      if (!plan.doors[letter]) {
        out.push(`no door ${letter}: ${x},${y}`);
        return;
      }
      const open = [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1],
      ].map(floor);
      if (open.join() !== 'true,true,false,false' && open.join() !== 'false,false,true,true')
        out.push(`door ${letter} does not stand between two rooms`);
    }),
  );
  const given = new Set(givenBy(plan.things));
  const ids = plan.things.map(thing => thing.id).filter(Boolean);
  for (const [sign, door] of Object.entries(plan.doors)) {
    if (String(plan.rows).split(sign).length !== 2) out.push(`door ${sign} is not there exactly once`);
    if (door.kind === 'key' && !given.has(door.needs)) out.push(`nothing gives ${door.needs}`);
    if (door.kind === 'bolt' && !plan.rooms[door.from]) out.push(`door ${sign} is bolted from nowhere`);
  }
  for (const need of plan.settle.needs) if (!given.has(need)) out.push(`nothing gives ${need}`);
  if (!ids.includes(plan.settle.at)) out.push(`there is no ${plan.settle.at}`);
  if (!plan.things.some(thing => thing.exit)) out.push('no way out');
  ids.forEach((id, i) => {
    if (ids.indexOf(id) !== i) out.push(`two things are called ${id}`);
  });
  for (const [what, list] of [
    ['thing', plan.things],
    ['foe', plan.foes.flatMap(foe => spotsOf(foe).map(spot => ({ at: spot })))],
    ['lamp', plan.lamps],
    ['start', [{ at: plan.start }]],
  ])
    for (const { at: spot } of list) if (!floor(spot)) out.push(`${what} in the earth: ${spot}`);
  const blocked = new Set(plan.things.filter(thing => thing.block).map(thing => `${thing.at}`));
  for (const spot of [plan.start, ...plan.foes.flatMap(spotsOf)]) if (blocked.has(`${spot}`)) out.push(`something stands on ${spot}`);
  return out;
}
