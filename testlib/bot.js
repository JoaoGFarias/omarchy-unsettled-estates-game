// A player who follows the solver's order through a house and fights what it meets, by the same inputs a person has.
import { cellAt, middle, beside, sidesOf } from '../src/estate.js';
import { AJAR, clear, downhill, flood } from '../src/space.js';
import { KINDS, guarded, lively } from '../src/foes.js';
import { LANDS, settle, spotOf, tick, wake } from '../src/visit.js';
import { act, follow } from '../src/steps.js';
import { solve } from '../src/solve.js';

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function player(g, house, { care = 1, way = 'readOut' } = {}) {
  const list = solve(house).order.filter(o => !/^door/.test(o));
  const events = [];
  let there = null;
  let idle = 0;
  const goal = () => {
    while (list.length && (list[0] === 'settle' ? g.settled : list[0] === 'leave' ? g.left : g.read.includes(list[0]))) list.shift();
    if (!list.length) return null;
    return list[0] === 'settle'
      ? house.things.find(t => t.id === house.plan.settle.at)
      : list[0] === 'leave'
        ? house.things.find(t => t.exit)
        : house.things.find(t => t.id === list[0]);
  };
  // The next door that has to be opened on the way, or the thing itself.
  const next = thing => {
    const map = flood(house, g.open, cellAt(house, g.me.x, g.me.z));
    const spots = beside(house, thing)
      .filter(c => map[c] < 65535)
      .sort((a, b) => map[a] - map[b]);
    if (spots.length) return { cell: spots[0], face: spotOf(house, thing) };
    const pushed = house.doors
      .filter(d => g.open[d.id] < AJAR && (d.kind !== 'key' || g.has.includes(d.needs)))
      .flatMap(d =>
        sidesOf(house, d)
          .filter(c => map[c] < 65535 && (d.kind !== 'bolt' || house.room[c] === d.from))
          .map(c => ({ cell: c, face: middle(house, d.cell), n: map[c] })),
      );
    const whole = flood(
      house,
      g.open.map((v, i) => (house.doors[i].kind === 'plain' || g.has.includes(house.doors[i].needs) || v >= AJAR ? 1 : 0)),
      beside(house, thing)[0],
    );
    return pushed.sort((a, b) => whole[a.cell] - whole[b.cell])[0];
  };
  const danger = () =>
    g.foes
      .filter(f => lively(f) && !['work', 'home'].includes(f.mode) && far(f, g.me) < 9 && clear(house, g.open, f.x, f.z, g.me.x, g.me.z))
      .sort((a, b) => far(a, g.me) - far(b, g.me));
  const threat = () => danger().find(f => f.mode === 'warn' && far(f, g.me) < (KINDS[f.kind].sweep ?? KINDS[f.kind].near) + 0.4) ?? null;
  // Sideways round a mirror, the other way where a wall stops him.
  let hand = 1;
  let was = { x: 0, z: 0 };
  const round = (f, input) => {
    if (far(was, g.me) < 0.01) hand = -hand;
    was = { x: g.me.x, z: g.me.z };
    input.side = hand;
    input.ahead = Math.max(-1, Math.min(1, (far(f, g.me) - 1.5) * 2));
  };
  // Whether a seal can still be put on an open lid before it bites.
  const open = f => KINDS[f.kind].lid && f.mode === 'warn' && far(f, g.me) - f.r < 2.05 && g.me.cool + LANDS + 0.05 < f.left;
  // Nobody who has learned it strikes a shut lid. One who takes no care does.
  const guardedGlass = f => KINDS[f.kind].glass && guarded(f, g.me);
  const waits = f => care && KINDS[f.kind].lid && f.mode !== 'warn';
  return {
    events,
    goal,
    next,
    danger,
    threat,
    note(out) {
      events.push(...out);
      for (const e of out) {
        if (e.type === 'decide') events.push(...settle(g, house, way));
        if (e.type === 'fall') wake(g, house);
      }
    },
    // One action, step by step.
    act() {
      const { me } = g;
      const aim = at => wrap(Math.atan2(at.z - me.z, at.x - me.x) - me.yaw);
      const go = name => {
        const no = act(g, house, name);
        if (no) return no;
        for (let i = 0; g.act && i < 400; i++) this.note(follow(g, house));
        return null;
      };
      const face = at => {
        const a = aim(at);
        if (Math.abs(a) < Math.PI / 4 + 0.05) return false;
        go(a > 0 ? 'turnRight' : 'turnLeft');
        return true;
      };
      const step = to => {
        const m = middle(house, to);
        const a = aim(m);
        return go(Math.abs(a) < 0.8 ? 'ahead' : Math.abs(a) > 2.3 ? 'back' : a > 0 ? 'right' : 'left');
      };
      const bad = threat();
      if (bad && care && open(bad)) {
        if (!face(bad)) go('strike');
        return;
      }
      if (bad && care) {
        const here = cellAt(house, me.x, me.z);
        const free = [1, -1, house.w, -house.w]
          .map(d => here + d)
          .filter(c => !house.solid[c] && !house.block[c] && (house.door[c] < 0 || g.open[house.door[c]] >= AJAR));
        const lane = c => {
          const m = middle(house, c);
          return KINDS[bad.kind].rush ? Math.abs((m.x - bad.x) * -bad.dz + (m.z - bad.z) * bad.dx) : far(m, bad);
        };
        for (const c of free.sort((a, b) => lane(b) - lane(a))) if (lane(c) > lane(here) && !step(c)) return;
      }
      // Furniture now and then can't get to him round a table: after a while he goes on.
      const [foe] = danger();
      idle = foe ? idle : 0;
      if (foe && idle % 30 < 24) {
        // Round the mirror: the free cell nearby from where its glass is not seen, by the shortest way.
        if (guardedGlass(foe) && foe.mode === 'rest' && far(foe, me) < 4.5) {
          const round_ = { ...house, block: house.block.map((b, c) => b || far(middle(house, c), foe) < foe.r + 0.5) };
          const map = flood(round_, g.open, cellAt(house, me.x, me.z));
          const [best] = map
            .map((n, c) => ({ n, c, ...middle(house, c) }))
            .filter(c => c.n > 0 && c.n < 6 && !guarded(foe, c) && far(c, foe) < 2.3 && far(c, foe) > 0.9)
            .sort((a, b) => a.n - b.n);
          if (best) {
            const back = flood(round_, g.open, best.c);
            if (!step(downhill(round_, back, cellAt(house, me.x, me.z)))) return;
          }
        }
        if (face(foe)) return;
        if (!waits(foe) && !guardedGlass(foe) && far(foe, me) - foe.r < 2.05) {
          idle = 0;
          go('strike');
          return;
        }
        idle++;
        go('wait');
        return;
      }
      if (foe) idle++;
      const thing = goal();
      if (!thing) return;
      const to = next(thing);
      const here = cellAt(house, me.x, me.z);
      if (here === to.cell) {
        if (!face(to.face)) go('use');
        return;
      }
      if (step(downhill(house, flood(house, g.open, to.cell), here))) go('wait');
    },
    // One tick of flowing play.
    flow() {
      const { me } = g;
      const aim = at => wrap(Math.atan2(at.z - me.z, at.x - me.x) - me.yaw);
      const input = { ahead: 0, side: 0, turn: 0 };
      const look = at => {
        const a = aim(at);
        input.turn = Math.max(-1, Math.min(1, a * 8));
        return Math.abs(a);
      };
      const bad = threat();
      const [foe] = danger();
      if (bad && care) {
        const off = look(bad);
        if (open(bad)) input.strike = off < 0.5;
        else if (KINDS[bad.kind].glass) round(bad, input);
        else if (KINDS[bad.kind].rush) {
          const side = (me.x - bad.x) * -bad.dz + (me.z - bad.z) * bad.dx;
          input.side = side > 0 ? -1 : 1;
        } else input.ahead = -1;
      } else if (foe) {
        const off = look(foe);
        if (guardedGlass(foe) && foe.mode !== 'hunt' && far(foe, me) < 2.8) round(foe, input);
        else if (waits(foe)) {
          if (far(foe, me) < 1.4) input.ahead = -1;
        } else if (far(foe, me) > 1.9) {
          if (foe.mode === 'rest') input.ahead = 1;
        } else input.strike = off < 0.5;
      } else {
        const thing = goal();
        if (thing) {
          const to = next(thing);
          const here = cellAt(house, me.x, me.z);
          const at = here === to.cell ? middle(house, here) : middle(house, downhill(house, flood(house, g.open, to.cell), here));
          if (here === to.cell && far(me, at) < 0.4) there = to.cell;
          else if (here !== to.cell || far(me, at) > 0.7) there = null; // pushed away: go there again
          if (there === to.cell) {
            if (look(to.face) < 0.15 && Math.floor(g.t * 60) % 10 === 0) input.use = true;
          } else if (look(at) < 0.5) input.ahead = 1;
        }
      }
      this.note(tick(g, house, input));
    },
  };
}
