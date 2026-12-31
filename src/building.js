// ---- The building: a house made into meshes, two for each room --------------------------------------------------------------
let house = null;
let built = null;
const LOOKS = {
  stone: ['stone', T_.stone],
  panel: ['panel', T_.oak],
  tile: ['tile', T_.sea],
  plaster: ['plaster', T_.plaster],
  paper: ['paper', T_.wallpaper],
};

const GROUNDS = { flags: ['flags', T_.stone], boards: ['boards', T_.oak], runner: ['runner', T_.oak] };
const LINTEL = 2.3;
const flat = (w, h) => new THREE.PlaneGeometry(w, h);

function raiseHouse(made) {
  if (built) {
    world.remove(built.root);
    built.root.traverse(o => o.geometry?.dispose());
  }
  house = made;
  const root = new THREE.Group();
  const { w } = house;
  const plans = house.plan.rooms;
  const solid = inkMaterial();
  const both = inkMaterial({ side: THREE.DoubleSide });
  built = { root, doors: [], before: [], after: [], loose: {}, flames: [], solid };
  world.add(root);
  ink.uSize.value.set(w * CELL, house.h * CELL);
  const parts_ = {};
  const of = letter => (parts_[letter] ??= { fixed: new Etching(), before: new Etching(), after: new Etching() });
  for (let c = 0; c < house.n; c++) {
    if (house.solid[c]) continue;
    const { x, z } = middle(house, c);
    const k = house.door[c];
    const room = k < 0 ? house.room[c] : house.room[sidesOf(house, house.doors[k])[0]];
    const look = plans[room];
    const e = of(room).fixed;
    const high = k < 0 ? look.high : LINTEL;
    const [wall, wallTint] = LOOKS[k < 0 ? look.wall : 'stone'];
    const [ground, groundTint] = GROUNDS[k < 0 ? look.floor : 'flags'];
    const mid = ground === 'runner' ? runnerAt(c) : 0;
    e.put(flat(CELL, CELL), groundTint, { kind: ground, param: mid, id: 0.11, at: place_(x, 0, z, -Math.PI / 2) });
    e.put(
      flat(CELL, CELL),
      look.ceil === 'earth' ? T_.earth : look.ceil === 'vault' ? T_.stone : look.ceil === 'plain' ? T_.plaster : T_.dark,
      {
        kind: look.ceil === 'earth' ? 'earth' : look.ceil === 'vault' ? 'stone' : look.ceil === 'plain' ? 'plaster' : 'slats',
        id: 0.13,
        at: place_(x, high, z, Math.PI / 2),
      },
    );
    WAYS.forEach(([a, b], way) => {
      const next = c + a + b * w;
      const turn = [-Math.PI / 2, Math.PI, Math.PI / 2, 0][way];
      const face = (y0, y1) =>
        e.put(flat(CELL, y1 - y0), wallTint, { kind: wall, id: 0.17 + way * 0.02, at: place_(x + a, (y0 + y1) / 2, z + b, 0, turn) });
      if (house.solid[next]) {
        face(0, high);
        if (k < 0) {
          const s = [0.045, 0.16];
          box_(e, a ? s[0] : CELL, s[1], a ? CELL : s[0], x + a * 0.977, s[1] / 2, z + b * 0.977, T_.dark, { id: 0.27 });
          box_(
            e,
            a ? 0.08 : CELL,
            0.1,
            a ? CELL : 0.08,
            x + a * 0.96,
            high - 0.05,
            z + b * 0.96,
            look.wall === 'stone' ? T_.stone : T_.dark,
            { kind: 'plain', id: 0.29 },
          );
        }
      } else if (k < 0 && house.door[next] >= 0) {
        face(LINTEL, high);
        for (const s of [-1, 1])
          box_(e, a ? 0.16 : 0.16, LINTEL, 0.16, x + a * 0.97 + (a ? 0 : s * 0.95), LINTEL / 2, z + b * 0.97 + (a ? s * 0.95 : 0), T_.dark);
        box_(e, a ? 0.18 : CELL + 0.1, 0.2, a ? CELL + 0.1 : 0.18, x + a * 0.97, LINTEL + 0.06, z + b * 0.97, T_.dark);
      }
    });
  }
  // Beams under the ceilings, across the shorter way.
  for (const [letter, look] of Object.entries(plans)) {
    const cells = house.room.flatMap((r, c) => (r === letter ? [c] : []));
    if (look.ceil !== 'beams' && look.ceil !== 'vault') continue;
    const xs = cells.map(c => c % w);
    const zs = cells.map(c => Math.floor(c / w));
    const x0 = Math.min(...xs) * CELL;
    const x1 = (Math.max(...xs) + 1) * CELL;
    const z0 = Math.min(...zs) * CELL;
    const z1 = (Math.max(...zs) + 1) * CELL;
    const e = of(letter).fixed;
    const along = x1 - x0 >= z1 - z0;
    const size = look.ceil === 'vault' ? 0.34 : 0.24;
    const tint = look.ceil === 'vault' ? T_.stone : T_.dark;
    const kind = look.ceil === 'vault' ? 'stone' : 'wood';
    for (let at = (along ? x0 : z0) + CELL; at < (along ? x1 : z1) - 0.5; at += CELL)
      box_(
        e,
        along ? size : x1 - x0,
        size,
        along ? z1 - z0 : size,
        along ? at : (x0 + x1) / 2,
        look.high - size / 2,
        along ? (z0 + z1) / 2 : at,
        tint,
        { kind },
      );
    if (look.high > 4) {
      const s = 0.3;
      box_(e, along ? x1 - x0 : s, s, along ? s : z1 - z0, (x0 + x1) / 2, look.high - 0.24 - s / 2, (z0 + z1) / 2, tint);
    }
  }
  for (const thing of house.things) {
    const { x, z } = middle(house, thing.cell);
    const at = place_(x, 0, z, 0, { n: 0, e: -Math.PI / 2, s: Math.PI, w: Math.PI / 2 }[thing.face]);
    const set = of(house.room[thing.cell]);
    const draw_ = PROPS[thing.look];
    const twice = [
      'patch',
      'slate',
      'laidTable',
      'tallClock',
      'wallClocks',
      'mantelClocks',
      'bed',
      'bell',
      'window',
      'hearth',
      'stove',
      'armchair',
      'hatHooks',
    ].includes(thing.look);
    for (const [e, done] of twice
      ? [
          [set.before, false],
          [set.after, true],
        ]
      : [[set.fixed, false]]) {
      e.from = at;
      draw_(e, thing, done);
      e.from = new THREE.Matrix4();
    }
    const loose = LOOSE[thing.loose ?? thing.id];
    if (loose) {
      const e = new Etching();
      loose(e);
      const mesh = e.mesh(solid);
      mesh.applyMatrix4(at);
      root.add(mesh);
      built.loose[thing.id] = mesh;
    }
  }
  for (const lamp of house.lamps) {
    const { x, z } = middle(house, lamp.cell);
    const [a, b] = lamp.off ?? [0, 0];
    const room = house.room[lamp.cell];
    const e = of(room).fixed;
    e.from = place_(x + a, 0, z + b);
    LAMPS[lamp.look](e, lamp, plans[room]);
    e.from = new THREE.Matrix4();
    if (lamp.hue !== 'day')
      built.flames.push({ x: x + a, y: lamp.high, z: z + b, power: lamp.power, hue: HUES[lamp.hue], fire: lamp.hue === 'fire' });
  }
  for (const { fixed, before, after } of Object.values(parts_)) {
    root.add(fixed.mesh(both));
    if (before.at.length) {
      const m = before.mesh(both);
      root.add(m);
      built.before.push(m);
    }
    if (after.at.length) {
      const m = after.mesh(both);
      m.visible = false;
      root.add(m);
      built.after.push(m);
    }
  }
  house.doors.forEach(door => {
    const { x, z } = middle(house, door.cell);
    const group = new THREE.Group();
    const e = new Etching();
    const keyed = door.kind !== 'plain';
    group.position.set(x, 0, z);
    if (door.along === 'x') group.rotation.y = Math.PI / 2;
    const hinge = new THREE.Group();
    hinge.position.set(-0.92, 0, 0);
    box_(e, 1.84, 2.22, 0.09, 0.92, 1.12, 0, keyed ? T_.dark : T_.oak);
    for (const s of [-1, 1]) {
      for (const y of [0.6, 1.66]) box_(e, 1.4, y > 1 ? 0.78 : 0.7, 0.02, 0.92, y, s * 0.05, keyed ? T_.oak : T_.pale);
      for (const y of [0.35, 1.95]) box_(e, 0.6, 0.07, 0.025, 0.32, y, s * 0.06, T_.iron, { kind: 'plain' });
      ball(e, 0.05, 1.68, 1.08, s * 0.1, T_.brass, { kind: 'plain' });
      if (door.kind === 'key') {
        box_(e, 0.2, 0.3, 0.03, 1.66, 0.86, s * 0.06, T_.iron, { kind: 'plain' });
        box_(e, 0.03, 0.08, 0.01, 1.66, 0.84, s * 0.08, INK_, { kind: 'plain' });
      }
    }
    if (door.kind === 'bolt') {
      const side = sidesOf(house, door).findIndex(c => house.room[c] === door.from) ? 1 : -1;
      box_(e, 0.8, 0.09, 0.06, 1.4, 1.35, side * 0.1, T_.iron, { kind: 'plain' });
    }
    const mesh = e.mesh(both);
    hinge.add(mesh);
    group.add(hinge);
    root.add(group);
    built.doors.push(hinge);
  });
  relight(
    house.doors.map(() => 0),
    false,
  );
}

// The middle of the passage that a cell belongs to, for its carpet.
function runnerAt(c) {
  let a = c;
  let b = c;
  while (house.room[a - 1] === house.room[c]) a--;
  while (house.room[b + 1] === house.room[c]) b++;
  return (((a % house.w) + (b % house.w) + 1) / 2) * CELL;
}

// Works the light out again: when a door has opened, and when the matter is settled.
function relight(open, settled) {
  const { w, h, glow, way } = lightMap(house, open, HUES, lamp =>
    settled ? (lamp.hue === 'fire' ? 0.4 : lamp.hue === 'day' ? 1.5 : 0.25) : 1,
  );
  const rgba = new Float32Array(w * h * 4);
  const dirs = new Float32Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    rgba.set([glow[i * 3], glow[i * 3 + 1], glow[i * 3 + 2], 1], i * 4);
    dirs.set([way[i * 2], way[i * 2 + 1], 0, 1], i * 4);
  }
  const half = list => Uint16Array.from(list, THREE.DataUtils.toHalfFloat);
  for (const [name, list] of [
    ['uGlow', rgba],
    ['uWay', dirs],
  ]) {
    ink[name].value?.dispose();
    const t = new THREE.DataTexture(half(list), w, h, THREE.RGBAFormat, THREE.HalfFloatType);
    t.minFilter = t.magFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    ink[name].value = t;
  }
}
