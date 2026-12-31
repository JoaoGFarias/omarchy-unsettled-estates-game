// ---- The solver: walks a house from its door and says whether it can be entered, settled and left -------------------
// Doors stay open and what is found is kept, so nothing done can close a way: going on until nothing new turns up is a proof.
import { beside, givenBy, sidesOf } from './estate.js';
import { FAR, flood } from './space.js';

// without: something that is taken away first, to see whether it is needed.
export function solve(house, without = null) {
  const open = house.doors.map(() => 0);
  const has = new Set();
  const done = [];
  const { settle } = house.plan;
  let map;
  let news = true;
  let settled = false;
  let steps = 0;
  let at = house.start;
  const near = thing => beside(house, thing).filter(c => map[c] < FAR);
  const go = c => {
    steps += flood(house, open, at)[c];
    at = c;
  };
  while (news) {
    news = false;
    map = flood(house, open, house.start);
    const from = flood(house, open, at);
    const left = house.things
      .filter(t => t.tells && !done.includes(t.id) && near(t).length)
      .sort((a, b) => from[near(a)[0]] - from[near(b)[0]]);
    if (left.length) {
      const [thing] = left;
      go(near(thing)[0]);
      done.push(thing.id);
      news = true;
      for (const what of givenBy([thing])) if (what !== without) has.add(what);
      continue;
    }
    for (const door of house.doors) {
      if (open[door.id]) continue;
      const side = sidesOf(house, door).find(c => map[c] < FAR && (door.kind !== 'bolt' || house.room[c] === door.from));
      if (side === undefined || (door.kind === 'key' && !has.has(door.needs))) continue;
      open[door.id] = 1;
      go(side);
      done.push(`door ${door.id}`);
      news = true;
      break;
    }
  }
  const bell = house.things.find(t => t.id === settle.at);
  const out = house.things.find(t => t.exit);
  if (near(bell).length && settle.needs.every(what => has.has(what))) {
    settled = true;
    go(near(bell)[0]);
    done.push('settle');
    if (near(out).length) {
      go(near(out)[0]);
      done.push('leave');
    }
  }
  return {
    settled,
    left: done.at(-1) === 'leave',
    order: done,
    steps,
    missed: house.things.filter(t => t.tells && !done.includes(t.id)).map(t => t.id),
    shut: house.doors.filter(d => !open[d.id]).map(d => d.id),
  };
}

// Everything that must hold before a house is given to a player. An empty list means that it is fit.
export function unfit(house) {
  const all = solve(house);
  const out = [];
  if (!all.settled) out.push('cannot be settled');
  else if (!all.left) out.push('cannot be left');
  for (const id of all.missed) out.push(`${id} cannot be reached`);
  for (const id of all.shut) out.push(`door ${id} never opens`);
  for (const what of new Set([...house.plan.settle.needs, ...house.doors.flatMap(d => d.needs ?? [])]))
    if (solve(house, what).settled) out.push(`${what} is not needed`);
  return out;
}
