// ---- The last moment of a house: it comes up again and stands in its street, a little crooked ------------------------------------
// A street of its own, far from the rooms, drawn with the same ink. Only for show: everything is settled and saved by then.
const street = { root: null, t: 0, house: null, hole: null, puffs: 0, thud: false, grand: false };
const STREET = { x: 0, z: -300 };
// How long a house is on its way up, and how long the moment lasts. The last house takes its time.
const RISE = { short: 2.5, grand: 3.4 };
const lastMoment = () => (calm() ? 2.5 : street.grand ? 5 : 3.7);

const pane = (etching, x, y, z, w = 0.7, h = 1.05, lit = true) => {
  box_(etching, w + 0.16, h + 0.16, 0.08, x, y, z, COLORS.dark, { kind: 'plain' });
  box_(etching, w, h, 0.04, x, y, z + 0.04, lit ? COLORS.flame : COLORS.slate, { kind: 'plain', glow: lit ? 0.85 : 0 });
  box_(etching, 0.045, h, 0.03, x, y, z + 0.07, COLORS.dark, { kind: 'plain' });
  box_(etching, w, 0.045, 0.03, x, y + h * 0.12, z + 0.07, COLORS.dark, { kind: 'plain' });
  box_(etching, w + 0.3, 0.07, 0.2, x, y - h / 2 - 0.1, z + 0.06, COLORS.stone, { kind: 'plain' });
};

const frontDoor = (etching, x, z, color = COLORS.wine, open = false) => {
  box_(etching, 1.24, 2.24, 0.1, x, 1.22, z, COLORS.dark);
  box_(etching, 1, 2.05, 0.06, x, 1.12, z + 0.04, open ? COLORS.flame : color, open ? { kind: 'plain', glow: 0.8 } : {});
  if (open) box_(etching, 0.06, 2.05, 0.9, x - 0.5, 1.12, z + 0.48, color);
  else ball(etching, 0.05, x + 0.36, 1.1, z + 0.1, COLORS.brass, { kind: 'plain' });
  box_(etching, 1.6, 0.16, 0.5, x, 0.08, z + 0.25, COLORS.stone, { kind: 'stone' });
};

// Walls, and a roof with its gable to the street. The front stands at z = 0.
function hull(etching, w, h, deep, x, tint, kind, roof = COLORS.wine, peak = w * 0.42) {
  box_(etching, w, h, deep, x, h / 2, -deep / 2, tint, { kind });
  const gable = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, peak)]);
  etching.put(new THREE.ExtrudeGeometry(gable, { depth: deep, bevelEnabled: false }), tint, { kind, at: place_(x, h, -deep) });
  const long = Math.hypot(w / 2, peak) + 0.35;
  const lean = Math.atan2(peak, w / 2);
  for (const s of [-1, 1])
    box_(
      etching,
      long,
      0.16,
      deep + 0.6,
      x + s * (w / 4 + 0.08),
      h + peak / 2 + 0.02,
      -deep / 2 + 0.1,
      roof,
      { kind: 'slats' },
      0,
      0,
      -s * lean,
    );
}

const chimney = (etching, x, y, z, h = 1.5) => {
  box_(etching, 0.6, h, 0.6, x, y, z, COLORS.stone, { kind: 'stone' });
  box_(etching, 0.76, 0.14, 0.76, x, y + h / 2, z, COLORS.dark, { kind: 'plain' });
};

// The four houses from outside. Each shows what its owner was known for.
const FRONTS = {
  clockless(etching) {
    hull(etching, 6.4, 5, 6, 0, COLORS.plaster, 'plaster');
    for (const y of [2.72, 4.95]) box_(etching, 6.5, 0.2, 0.1, 0, y, 0.03, COLORS.dark);
    for (const x of [-3.1, -1.1, 1.1, 3.1]) box_(etching, 0.18, 5, 0.1, x, 2.5, 0.03, COLORS.dark);
    frontDoor(etching, 0, 0.02, COLORS.moss);
    for (const x of [-2.1, 2.1]) for (const y of [1.45, 3.85]) pane(etching, x, y, 0.02);
    pane(etching, 0, 3.85, 0.02);
    faceAt(etching, 0.55, 0, 5.95, 0.06, 11);
    chimney(etching, 1.9, 7, -3);
    // The sign, with the board on it that nobody had seen before.
    box_(etching, 0.08, 0.08, 1.3, 1.1, 3, 0.65, COLORS.iron, { kind: 'plain' });
    box_(etching, 1, 0.62, 0.07, 1.1, 2.55, 1.1, COLORS.oak, {}, 0, 0.5);
    paperAt(etching, 0.55, 0.34, 0, 1.55, 0.13);
  },
  halved(etching) {
    hull(etching, 3.3, 4.9, 6, -1.65, COLORS.wallpaper, 'plaster', COLORS.slate);
    hull(etching, 3.3, 4.9, 6, 1.65, COLORS.pale, 'plaster', COLORS.wine);
    box_(etching, 0.1, 4.9, 0.08, 0, 2.45, 0.02, COLORS.linen, { kind: 'plain' });
    frontDoor(etching, -1.5, 0.02, COLORS.sea, true);
    frontDoor(etching, 1.5, 0.02, COLORS.wine);
    for (const x of [-1.65, 1.65]) pane(etching, x, 3.7, 0.02, 0.9);
    chimney(etching, -2.2, 6.2, -3);
    chimney(etching, 2.2, 6.2, -3);
    // Their father's hat, over both doors.
    const at = [0, 3.1, 0.3];
    tube(etching, 0.62, 0.62, 0.07, ...at, COLORS.night, { kind: 'cloth', n: 22 });
    tube(etching, 0.38, 0.34, 0.62, at[0], at[1] + 0.33, at[2], COLORS.night, { kind: 'cloth', n: 22 });
    tube(etching, 0.37, 0.37, 0.12, at[0], at[1] + 0.12, at[2], COLORS.wine, { kind: 'cloth', n: 22 });
  },
  borrowed(etching) {
    hull(etching, 5.2, 5.6, 6, 0, COLORS.sea, 'slats', COLORS.dark, 2.6);
    // As high as the water stood.
    box_(etching, 5.24, 1.3, 0.06, 0, 0.65, 0.01, COLORS.slate, { kind: 'slats' });
    box_(etching, 5.26, 0.06, 0.1, 0, 1.33, 0.02, COLORS.linen, { kind: 'plain' });
    frontDoor(etching, -0.9, 0.05, COLORS.oak, true);
    pane(etching, 1.35, 2.2, 0.02, 1.1, 0.9);
    for (const x of [-1.4, 1.4]) pane(etching, x, 4.3, 0.02);
    for (const [x, r] of [
      [2.1, 0.12],
      [2.35, 0.2],
    ]) {
      tube(etching, 0.035, 0.035, 3, x, 1.5, 0.35, COLORS.pale, { n: 7 }, -0.14, 0, r);
      box_(etching, 0.24, 0.7, 0.04, x - r * 1.5, 2.9, 0.14, COLORS.pale, {}, -0.14, 0, r);
    }
    // Other people's things, by the door, with their labels.
    for (let i = 0; i < 5; i++) {
      const x = 0.35 + i * 0.42;
      box_(
        etching,
        0.36,
        0.3 + dice(i, 4) * 0.35,
        0.36,
        x,
        0.2 + dice(i, 4) * 0.17,
        0.75,
        [COLORS.wine, COLORS.oak, COLORS.moss][i % 3],
        {},
        0,
        dice(i, 8),
      );
      paperAt(etching, 0.16, 0.11, x, 0.3, 1);
    }
    chimney(etching, 1.5, 7.2, -3);
  },
  own(etching) {
    hull(etching, 5.4, 6, 6, 0, COLORS.stone, 'stone', COLORS.slate, 2.5);
    box_(etching, 5.5, 0.2, 0.12, 0, 3.2, 0.03, COLORS.dark, { kind: 'plain' });
    frontDoor(etching, 0, 0.02, COLORS.night);
    for (const x of [-1.75, 1.75]) pane(etching, x, 1.6, 0.02, 0.8, 1.2);
    for (const x of [-1.75, 0]) pane(etching, x, 4.6, 0.02, 0.8, 1.2);
    pane(etching, 1.75, 4.6, 0.02, 0.8, 1.2, false); // her room: see LATE_LIGHT
    pane(etching, 0, 7, 0.02, 0.5, 0.6);
    chimney(etching, -1.7, 8, -3, 1.8);
    paperAt(etching, 0.3, 0.4, 0, 1.6, 0.1);
    // The step is still broken.
    box_(etching, 0.5, 0.14, 0.45, -1.15, 0.07, 0.55, COLORS.stone, { kind: 'stone' }, 0, 0.5, 0.25);
  },
};

const plainHouse = (etching, x, i) => {
  const w = 5.4;
  const h = 4.4 + dice(i, 21) * 1.6;
  hull(
    etching,
    w,
    h,
    6,
    x,
    [COLORS.plaster, COLORS.stone, COLORS.pale, COLORS.wallpaper][i % 4],
    ['plaster', 'stone'][i % 2],
    [COLORS.slate, COLORS.wine, COLORS.dark][i % 3],
  );
  frontDoor(etching, x - 1.1, 0.02, [COLORS.moss, COLORS.night, COLORS.wine][i % 3]);
  pane(etching, x + 1.2, 1.5, 0.02, 0.8, 1, dice(i, 5) > 0.6);
  for (const s of [-1.2, 1.2]) pane(etching, x + s, 3.5, 0.02, 0.7, 1, dice(i, s) > 0.7);
  chimney(etching, x + 1.3, h + 1.5, -3);
};

// Ivo from behind, looking on, with the lantern in his left hand.
function onlooker(etching, x, z) {
  etching.from = place_(x, 0, z);
  const coat = [
    [0.1, 1.5],
    [0.25, 1.42],
    [0.24, 1.0],
    [0.34, 0.35],
    [0.33, 0.33],
  ];
  spun(etching, coat, 0, 0, 0, COLORS.night, { kind: 'cloth' });
  for (const s of [-1, 1]) {
    tube(etching, 0.07, 0.06, 0.4, s * 0.11, 0.2, 0, COLORS.dark, { kind: 'plain' });
    tube(etching, 0.07, 0.075, 0.66, s * 0.29, 1.12, 0, COLORS.night, { kind: 'cloth' }, 0, 0, s * 0.16);
  }
  ball(etching, 0.15, 0, 1.63, 0, COLORS.skin, { kind: 'plain' });
  ball(etching, 0.16, 0, 1.67, 0.03, COLORS.dark, { kind: 'plain' });
  tube(etching, 0.07, 0.07, 0.03, -0.35, 0.7, 0, COLORS.brass, { kind: 'plain' });
  tube(etching, 0.055, 0.055, 0.15, -0.35, 0.6, 0, COLORS.flame, { kind: 'plain', glow: 1 });
  tube(etching, 0.07, 0.07, 0.03, -0.35, 0.51, 0, COLORS.brass, { kind: 'plain' });
  etching.from = new THREE.Matrix4();
}

// The street with a gap in it. id: the house that comes up. The last one finds the other three there already.
function openStreet(id) {
  closeStreet();
  const both = inkMaterial({ side: THREE.DoubleSide });
  const draw_ = (into, paint) => {
    const mesh = one(both, paint);
    into.add(mesh);
    return mesh;
  };
  const root = new THREE.Group();
  root.position.set(STREET.x, 0, STREET.z);
  const grand = id === HOUSES.at(-1).id;
  draw_(root, etching => {
    const wide = 3.6;
    const paving = { kind: 'flags', id: 0.11 };
    etching.put(flat(70, 24), COLORS.stone, { ...paving, at: place_(0, 0, 12, -Math.PI / 2) });
    for (const s of [-1, 1]) etching.put(flat(32, 8), COLORS.stone, { ...paving, at: place_(s * (wide + 16), 0, -4, -Math.PI / 2) });
    etching.put(flat(70, 30), COLORS.earth, { kind: 'earth', at: place_(0, 0, -23, -Math.PI / 2) });
    // The hole, as deep as anybody can see into it.
    for (const s of [-1, 1]) etching.put(flat(8, 9), COLORS.earth, { kind: 'earth', at: place_(s * wide, -4.5, -4, 0, Math.PI / 2) });
    etching.put(flat(wide * 2, 9), COLORS.earth, { kind: 'earth', at: place_(0, -4.5, -8) });
    // Hills, and the sky.
    for (let i = 0; i < 7; i++)
      etching.put(new THREE.SphereGeometry(9, 20, 8), COLORS.moss, {
        kind: 'plain',
        at: place_(-36 + i * 12, -2, -26 - dice(i, 3) * 3, 0, 0, 0, [1.2, 0.55 + dice(i, 2) * 0.25, 0.3]),
      });
    etching.put(flat(150, 60), COLORS.day, { kind: 'plain', glow: 0.02, at: place_(0, 20, -34) });
    for (const x of [-11, 11]) {
      tube(etching, 0.07, 0.11, 3.4, x * 0.38, 1.7, 2.2, COLORS.iron, { kind: 'plain' });
      tube(etching, 0.16, 0.11, 0.4, x * 0.38, 3.5, 2.2, COLORS.flame, { kind: 'plain', glow: 0.9 });
      tube(etching, 0.03, 0.24, 0.2, x * 0.38, 3.8, 2.2, COLORS.iron, { kind: 'plain' });
    }
    onlooker(etching, -1.9, 4.6);
  });
  for (const [i, x] of [-7, 7, -13.6, 13.6, -19.4, 19.4].entries()) {
    const known = grand ? ['borrowed', 'halved', 'clockless'][i] : null;
    const next = draw_(root, etching => (known ? FRONTS[known](etching) : plainHouse(etching, 0, i + HOUSES.findIndex(h => h.id === id))));
    next.position.x = known && x < 0 ? x - 0.2 : x + 0.2;
    if (known) next.rotation.z = (i % 2 ? 1 : -1) * 0.025;
  }
  const risen = new THREE.Group();
  draw_(risen, etching => {
    FRONTS[id](etching);
    // The earth it has lain in still hangs on it.
    for (let i = 0; i < 16; i++)
      ball(etching, 0.1 + dice(i, 1) * 0.16, -2.6 + i * 0.35, 0.06 + dice(i, 2) * 0.1, 0.12, COLORS.earth, { kind: 'earth', n: 7 });
  });
  const late = grand ? draw_(risen, etching => pane(etching, 1.75, 4.6, 0.04, 0.8, 1.2)) : null;
  root.add(risen);
  world.add(root);
  Object.assign(street, {
    root,
    house: risen,
    late,
    grand,
    t: 0,
    thud: false,
    lean: HOUSES.findIndex(h => h.id === id) % 2 ? -0.04 : 0.04,
  });
  built.root.visible = false;
  ink.uFar.value.set(70, 160); // out here one sees as far as the sky
  for (const c of crew) c.root.visible = false;
  hands.root.visible = false;
  noise_('rise');
}

function closeStreet() {
  if (!street.root) return;
  world.remove(street.root);
  street.root.traverse(o => o.geometry?.dispose());
  street.root = null;
  built.root.visible = true;
  ink.uFar.value.set(15, 34);
}

// One picture of it. It goes on behind the page with the words. With calm(): the house stands there, and nothing moves.
function drawStreet(step) {
  const s = street;
  const still_ = calm();
  s.t += step;
  const whole = s.grand ? RISE.grand : RISE.short;
  const up = still_ ? 1 : clamp((s.t - 0.35) / whole, 0, 1);
  const since = s.t - 0.35 - whole;
  const way = up * up * (3 - 2 * up);
  const moving = up > 0 && up < 1;
  s.house.position.y = (way - 1) * 9.4;
  s.house.position.x = moving ? Math.sin(s.t * 41) * 0.025 : 0;
  // It leans one way while it comes, falls to the other, and stays a little crooked.
  const settle_ = since > 0 && !still_ ? Math.exp(-since * 3.4) * Math.cos(since * 11) : 0;
  s.house.rotation.z = s.lean * (up < 1 ? -way * 1.2 + Math.sin(s.t * 5) * 0.35 * (1 - way) : 1 - settle_ * 2.2);
  if (up === 1 && !s.thud) {
    s.thud = true;
    if (!still_) {
      shake = 0.25;
      noise_(s.grand ? 'standsLast' : 'stands');
    }
  }
  if (s.late) s.late.visible = still_ || since > 0.7;
  const dawn = still_ ? 1 : THREE.MathUtils.smoothstep(s.t, s.grand ? 0.8 : 0.3, whole + (s.grand ? 1.5 : 1));
  ink.uDay.value = 0.16 + dawn * 0.74;
  ink.uLanternPower.value = 0.5 * (1 - dawn * 0.7);
  ink.uFlicker.value = 1;
  paper.uFall.value = paper.uHurt.value = 0;
  // The view: from across the street. For the last house it draws back, until the others are in the picture too.
  const back = s.grand ? (still_ ? 1 : THREE.MathUtils.smoothstep(s.t, 1.2, whole + 1.3)) : 0;
  const narrow = Math.max(1, 1.6 / eye.aspect);
  const far_ = (11.2 + back * 5.2) * narrow;
  const high = 1.75 + back * 1.5;
  const rattle = still_ ? 0 : (moving ? 0.03 : 0) + shake * 0.25;
  eye.position.set(
    STREET.x + (still_ ? 0 : Math.sin(s.t * 0.3) * 0.25) + (Math.random() - 0.5) * rattle,
    high + (Math.random() - 0.5) * rattle,
    STREET.z + far_,
  );
  eye.rotation.set(Math.atan2(3.7 - high, far_), 0, 0);
  caster.position.set(STREET.x - 2.25, 0.7, STREET.z + 4.4);
  caster.rotation.set(0.25, 0, 0);
  // The sun, behind the roofs, and the dust that the house brings up with it.
  float_(STREET.x + 6, 3 + dawn * 9, STREET.z - 30, 9 + dawn * 5, HUES.lamp, 0, dawn * 0.75);
  if (!still_ && since < 1.6)
    for (let i = 0; i < 34; i++) {
      const age = (s.t * (0.7 + dice(i, 6) * 0.5) + dice(i, 7)) % 1;
      const side = dice(i, 8) * 2 - 1;
      const thick = Math.min(1, up * 6) * (since > 0 ? 1 - since / 1.6 : 1);
      float_(
        STREET.x + side * (3.4 + age * 1.1),
        0.1 + age * 1.3,
        STREET.z + 0.25 + dice(i, 9) * 0.5 + age * 0.8,
        0.22 + age * 0.6,
        DUST,
        1,
        thick * (1 - age) * 0.5,
      );
    }
}
