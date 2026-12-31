// ---- What stands in the rooms, built from boxes and turned shapes ---------------------------------------------------------
// Each piece is drawn with its back to the wall at -z, its front toward +z, and the floor at 0. done: how it looks once
// the matter is settled.
const matrix = new THREE.Matrix4();
const turned = new THREE.Quaternion();
const angles = new THREE.Euler();
const place_ = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) =>
  new THREE.Matrix4().compose(
    V(x, y, z),
    turned.setFromEuler(angles.set(rx, ry, rz)).clone(),
    typeof s === 'number' ? V(s, s, s) : V(...s),
  );
const box_ = (etching, w, h, d, x, y, z, color, o = {}, rx = 0, ry = 0, rz = 0) =>
  etching.put(new THREE.BoxGeometry(w, h, d), color, { ...o, at: place_(x, y, z, rx, ry, rz) });
const tube = (etching, r0, r1, h, x, y, z, color, o = {}, rx = 0, ry = 0, rz = 0) =>
  etching.put(new THREE.CylinderGeometry(r0, r1, h, o.n ?? 12), color, { ...o, at: place_(x, y, z, rx, ry, rz) });
const spun = (etching, outline, x, y, z, color, o = {}, rx = 0, ry = 0, rz = 0) =>
  etching.put(
    new THREE.LatheGeometry(
      outline.map(([r, h]) => new THREE.Vector2(r, h)),
      o.n ?? 14,
    ),
    color,
    { ...o, at: place_(x, y, z, rx, ry, rz) },
  );
const ball = (etching, r, x, y, z, color, o = {}, s = 1) =>
  etching.put(new THREE.SphereGeometry(r, o.n ?? 12, 9), color, { ...o, at: place_(x, y, z, 0, 0, 0, s) });
const COLORS = TINT;

const stoolAt = (etching, x, z, turn = 0, y = 0) => {
  tube(etching, 0.2, 0.21, 0.06, x, y + 0.6, z, COLORS.oak, { n: 14 });
  for (let i = 0; i < 3; i++) {
    const a = turn + i * 2.09;
    tube(
      etching,
      0.022,
      0.03,
      0.6,
      x + Math.cos(a) * 0.15,
      y + 0.29,
      z + Math.sin(a) * 0.15,
      COLORS.dark,
      { n: 7 },
      Math.sin(a) * 0.17,
      0,
      -Math.cos(a) * 0.17,
    );
  }
};

const candleAt = (etching, x, y, z, tall = 0.18) => {
  spun(
    etching,
    [
      [0, 0],
      [0.085, 0],
      [0.09, 0.02],
      [0.03, 0.03],
      [0.025, 0.07],
      [0.04, 0.08],
      [0, 0.08],
    ],
    x,
    y,
    z,
    COLORS.brass,
    { kind: 'plain' },
  );
  tube(etching, 0.022, 0.026, tall, x, y + 0.07 + tall / 2, z, COLORS.linen, { kind: 'plain', n: 8 });
  spun(
    etching,
    [
      [0, 0],
      [0.018, 0.02],
      [0.012, 0.05],
      [0, 0.085],
    ],
    x,
    y + tall + 0.08,
    z,
    COLORS.flame,
    { kind: 'plain', glow: 1, n: 8 },
  );
};

const mugAt = (etching, x, y, z, color = COLORS.stone) => {
  tube(etching, 0.045, 0.05, 0.11, x, y + 0.055, z, color, { kind: 'plain', n: 10 });
  etching.put(new THREE.TorusGeometry(0.035, 0.01, 5, 9), color, { kind: 'plain', at: place_(x + 0.06, y + 0.055, z) });
};

const bottleAt = (etching, x, y, z, color, s = 1) =>
  spun(
    etching,
    [
      [0, 0],
      [0.05, 0],
      [0.052, 0.17],
      [0.018, 0.25],
      [0.018, 0.32],
      [0, 0.32],
    ].map(([r, h]) => [r * s, h * s]),
    x,
    y,
    z,
    color,
    { kind: 'plain', n: 10 },
  );
const paperAt = (etching, w, h, x, y, z, rx = 0, ry = 0, rz = 0) =>
  box_(etching, w, h, 0.012, x, y, z, COLORS.paper, { kind: 'script' }, rx, ry, rz);
const roundTable = (etching, r = 0.62) => {
  tube(etching, r, r, 0.06, 0, 0.8, 0, COLORS.oak, { n: 22 });
  tube(etching, r - 0.05, r - 0.05, 0.05, 0, 0.75, 0, COLORS.dark, { n: 22 });
  spun(
    etching,
    [
      [0.07, 0],
      [0.1, 0.12],
      [0.06, 0.3],
      [0.09, 0.5],
      [0.06, 0.73],
    ],
    0,
    0.03,
    0,
    COLORS.dark,
    {},
  );
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.78;
    box_(etching, 0.42, 0.07, 0.09, Math.cos(a) * 0.2, 0.06, Math.sin(a) * 0.2, COLORS.dark, {}, 0, -a);
  }
};

const legs = (etching, w, d, h, color = COLORS.dark, t = 0.07) => {
  for (const x of [-1, 1]) for (const z of [-1, 1]) box_(etching, t, h, t, x * (w / 2 - t / 2), h / 2, z * (d / 2 - t / 2), color);
};

// A clock's face: on a disc of paper, twelve strokes and two hands. at: hours, as a number.
function faceAt(etching, r, x, y, z, hours, turn = 0) {
  const m = place_(x, y, z, 0, turn);
  const old = etching.from;
  etching.from = old.clone().multiply(m);
  etching.put(new THREE.CylinderGeometry(r, r, 0.02, 26), COLORS.paper, { kind: 'plain', at: place_(0, 0, 0, Math.PI / 2) });
  etching.put(new THREE.TorusGeometry(r, r * 0.09, 6, 26), COLORS.brass, { kind: 'plain', at: place_(0, 0, 0.005) });
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    box_(
      etching,
      r * (i % 3 ? 0.03 : 0.07),
      r * 0.16,
      0.006,
      Math.sin(a) * r * 0.78,
      Math.cos(a) * r * 0.78,
      0.013,
      INK_,
      { kind: 'plain' },
      0,
      0,
      -a,
    );
  }
  for (const [a, l, w] of [
    [(hours / 12) * Math.PI * 2, 0.48, 0.08],
    [(hours % 1) * Math.PI * 2, 0.72, 0.05],
  ])
    box_(etching, r * w, r * l, 0.008, (Math.sin(a) * r * l) / 2, (Math.cos(a) * r * l) / 2, 0.018, INK_, { kind: 'plain' }, 0, 0, -a);
  etching.from = old;
}

const INK_ = blend(DARK ? PALETTE.background : PALETTE.foreground, '#000000', 0.5);
const LATE = 11 - 1 / 60;
const bedAt = (etching, done, w = 1.05) => {
  box_(etching, w, 0.28, 1.9, 0, 0.3, 0, COLORS.dark);
  box_(etching, w - 0.04, 0.2, 1.8, 0, 0.53, 0, COLORS.linen, { kind: 'cloth' });
  for (const [z, h] of [
    [-0.95, 1.15],
    [0.95, 0.72],
  ]) {
    box_(etching, w + 0.08, h, 0.07, 0, h / 2, z, COLORS.oak);
    for (const x of [-1, 1]) ball(etching, 0.06, x * (w / 2 + 0.02), h + 0.03, z, COLORS.oak);
  }
  etching.put(new THREE.SphereGeometry(0.3, 12, 8), COLORS.linen, {
    kind: 'cloth',
    at: place_(0, 0.68, -0.66, 0, 0, 0, [1.25, done ? 0.2 : 0.38, 0.75]),
  });
  if (done) {
    box_(etching, w + 0.05, 0.1, 0.95, 0, 0.67, 0.45, COLORS.sea, { kind: 'cloth' });
    box_(etching, w * 0.75, 0.08, 0.5, 0.14, 0.73, -0.12, COLORS.linen, { kind: 'cloth' }, 0.05, 0.35, 0.06);
  } else {
    box_(etching, w + 0.05, 0.12, 1.32, 0, 0.66, 0.27, COLORS.sea, { kind: 'cloth' });
    box_(etching, w + 0.06, 0.03, 0.24, 0, 0.73, -0.3, COLORS.linen, { kind: 'cloth' });
  }
};

const backOf = (etching, w, h, d, y) => {
  box_(etching, w, h, d, 0, y, 0, COLORS.dark);
  box_(etching, w * 0.72, h * 0.72, 0.02, 0, y, d / 2 + 0.005, COLORS.pale);
  ball(etching, 0.02, w * 0.28, y, d / 2 + 0.02, COLORS.brass, { kind: 'plain' });
};

const PROPS = {
  stairs(etching) {
    for (let i = 0; i < 7; i++) box_(etching, 2, 0.3, 0.34, 0, 0.15 + i * 0.3, 0.84 - i * 0.3, COLORS.stone, { kind: 'flags' });
    for (const x of [-1, 1]) box_(etching, 0.12, 0.09, 2.7, x * 0.86, 1.75, 0.02, COLORS.dark, {}, 0.78);
  },
  notice(etching) {
    box_(etching, 0.92, 1.16, 0.05, 0, 1.6, -0.96, COLORS.dark);
    paperAt(etching, 0.62, 0.86, 0, 1.6, -0.92, 0, 0, 0.03);
    box_(etching, 0.36, 0.05, 0.014, -0.04, 1.93, -0.913, INK_, { kind: 'plain' }, 0, 0, 0.03);
    tube(etching, 0.055, 0.055, 0.025, 0.16, 1.29, -0.9, COLORS.wax, { kind: 'plain' }, Math.PI / 2);
  },
  boots(etching) {
    box_(etching, 0.9, 0.06, 0.3, 0, 0.22, -0.8, COLORS.oak);
    for (const [x, c] of [
      [-0.3, COLORS.leather],
      [-0.12, COLORS.leather],
      [0.14, COLORS.slate],
      [0.31, COLORS.slate],
    ]) {
      tube(etching, 0.065, 0.06, 0.32, x, 0.42, -0.84, c, { kind: 'cloth', n: 9 });
      etching.put(new THREE.SphereGeometry(0.075, 9, 6), c, { kind: 'plain', at: place_(x, 0.29, -0.74, 0, 0, 0, [0.85, 0.7, 1.5]) });
    }
  },
  // The inn's sign over the front door: a clock's face without hands.
  sign(etching) {
    box_(etching, 0.07, 0.07, 1.1, 0, 3.5, -0.45, COLORS.iron, { kind: 'plain' });
    for (const z of [-0.25, 0.02]) box_(etching, 0.015, 0.25, 0.015, 0, 3.35, z, COLORS.iron, { kind: 'plain' });
    box_(etching, 0.05, 0.78, 0.78, 0, 2.86, -0.12, COLORS.night, { kind: 'wood' }, 0.03);
    etching.put(new THREE.CylinderGeometry(0.3, 0.3, 0.065, 24), COLORS.paper, {
      kind: 'plain',
      at: place_(0, 2.86, -0.12, 0, 0, Math.PI / 2),
    });
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      for (const x of [-0.036, 0.036])
        box_(etching, 0.006, 0.05, 0.02, x, 2.86 + Math.cos(a) * 0.24, -0.12 + Math.sin(a) * 0.24, INK_, { kind: 'plain' }, a);
    }
  },
  bell(etching, thing, done) {
    box_(etching, 1.3, 1.08, 0.62, 0, 0.54, 0, COLORS.oak, { kind: 'panel' });
    box_(etching, 1.6, 0.08, 0.8, 0, 1.12, 0, COLORS.dark);
    for (const x of [-0.42, 0.42]) box_(etching, 0.09, 1.0, 0.09, x, 1.66, 0, COLORS.dark);
    box_(etching, 1.06, 0.11, 0.12, 0, 2.18, 0, COLORS.dark);
    spun(
      etching,
      [
        [0, 0.4],
        [0.07, 0.4],
        [0.13, 0.35],
        [0.16, 0.2],
        [0.2, 0.07],
        [0.26, 0],
        [0.24, 0],
        [0.17, 0.09],
        [0, 0.32],
      ],
      0,
      1.68,
      0,
      COLORS.brass,
      { kind: 'plain', n: 20 },
    );
    if (done) {
      tube(etching, 0.012, 0.012, 0.3, 0.02, 1.8, 0, COLORS.iron, { kind: 'plain', n: 6 });
      ball(etching, 0.05, 0.03, 1.64, 0, COLORS.iron, { kind: 'plain' });
    } else ball(etching, 0.02, 0, 1.92, 0, COLORS.iron, { kind: 'plain' });
    tube(etching, 0.01, 0.01, 0.55, 0.32, 1.86, 0.02, COLORS.linen, { kind: 'plain', n: 6 });
  },
  counter(etching, thing) {
    box_(etching, 2, 1.08, 0.62, 0, 0.54, 0, COLORS.oak, { kind: 'panel' });
    box_(etching, 2, 0.08, 0.8, 0, 1.12, 0, COLORS.dark);
    box_(etching, 2, 0.05, 0.05, 0, 0.2, -0.42, COLORS.brass, { kind: 'plain' });
    box_(etching, 2, 0.05, 0.05, 0, 0.2, 0.42, COLORS.brass, { kind: 'plain' });
    const k = thing.at[0];
    for (let i = 0; i < 3; i++)
      if (dice(k, i) > 0.35)
        mugAt(
          etching,
          -0.7 + i * 0.5 + dice(k, i + 9) * 0.2,
          1.16,
          0.12 - dice(i, k) * 0.3,
          dice(k + 1, i) > 0.5 ? COLORS.stone : COLORS.copper,
        );
    if (k === 16) {
      tube(etching, 0.16, 0.16, 0.36, 0.2, 1.42, -0.12, COLORS.oak, { n: 14 }, 0, 0, Math.PI / 2);
      box_(etching, 0.3, 0.1, 0.26, 0.2, 1.21, -0.12, COLORS.dark);
    }
  },
  bottles(etching, thing) {
    box_(etching, 1.9, 0.9, 0.36, 0, 0.45, -0.8, COLORS.oak, { kind: 'wood' });
    for (const y of [1.25, 1.7, 2.15]) {
      box_(etching, 1.94, 0.045, 0.28, 0, y, -0.84, COLORS.dark);
      for (let i = 0; i < 9; i++) {
        const k = dice(thing.at[0] * 7 + i, y);
        if (k > 0.2)
          bottleAt(
            etching,
            -0.8 + i * 0.2,
            y + 0.02,
            -0.84,
            [COLORS.bottle, COLORS.wine, COLORS.copper, COLORS.sea, COLORS.linen][Math.floor(k * 25) % 5],
            0.8 + dice(i, y) * 0.35,
          );
      }
    }
    for (const x of [-0.95, 0.95]) box_(etching, 0.05, 1.5, 0.3, x, 1.6, -0.84, COLORS.dark);
    box_(etching, 2, 0.1, 0.38, 0, 2.62, -0.82, COLORS.dark);
  },
  hearth(etching, thing, done) {
    for (const x of [-0.82, 0.82]) box_(etching, 0.42, 1.5, 0.95, x, 0.75, -0.52, COLORS.stone, { kind: 'stone' });
    box_(etching, 2.2, 0.3, 1.05, 0, 1.6, -0.5, COLORS.dark);
    etching.put(new THREE.CylinderGeometry(0.62, 1.36, 2.6, 4, 1), COLORS.plaster, {
      kind: 'plaster',
      at: place_(0, 3.05, -0.72, 0, Math.PI / 4, 0, [1, 1, 0.55]),
    });
    box_(etching, 1.3, 1.5, 0.08, 0, 0.75, -0.96, INK_, { kind: 'stone' });
    box_(etching, 2.1, 0.07, 1.3, 0, 0.035, -0.3, COLORS.stone, { kind: 'flags' });
    for (const [x, y, r] of [
      [-0.12, 0.17, 0.3],
      [0.14, 0.18, -0.35],
      [0, 0.3, 0.1],
    ])
      tube(etching, 0.075, 0.08, 0.72, x, y, -0.5, COLORS.dark, { n: 8 }, 0, r, Math.PI / 2);
    for (const x of [-0.42, 0.42]) box_(etching, 0.04, 0.42, 0.05, x, 0.24, -0.28, COLORS.iron, { kind: 'plain' });
    if (!done)
      for (const [x, z, h] of [
        [-0.17, -0.5, 0.5],
        [0.03, -0.55, 0.72],
        [0.2, -0.48, 0.44],
        [0.08, -0.4, 0.32],
      ])
        spun(
          etching,
          [
            [0, 0],
            [0.09, 0.08],
            [0.075, 0.35 * h],
            [0.02, 0.75 * h],
            [0, h],
          ],
          x,
          0.28,
          z,
          h > 0.6 ? COLORS.flame : HEXES.fire,
          { kind: 'plain', glow: 1, n: 7 },
        );
    else ball(etching, 0.2, 0, 0.22, -0.5, HEXES.fire, { kind: 'plain', glow: 0.7 }, [1.5, 0.35, 0.8]);
    for (const [x, k] of [
      [-0.75, 0],
      [-0.5, 1],
      [0.62, 2],
    ])
      bottleAt(etching, x, 1.75, -0.35, [COLORS.copper, COLORS.sea, COLORS.brass][k], 0.8);
    tube(etching, 0.09, 0.09, 0.04, 0.2, 1.88, -0.4, COLORS.brass, { kind: 'plain' }, 1.3);
  },
  settee(etching) {
    box_(etching, 1.8, 0.1, 0.55, 0, 0.46, -0.6, COLORS.oak);
    box_(etching, 1.8, 1.0, 0.07, 0, 0.98, -0.9, COLORS.oak, { kind: 'panel' });
    for (const x of [-0.88, 0.88]) box_(etching, 0.07, 0.75, 0.6, x, 0.38, -0.62, COLORS.dark);
    box_(etching, 1.7, 0.09, 0.5, 0, 0.55, -0.6, COLORS.wine, { kind: 'cloth' });
  },
  laidTable(etching, thing, done) {
    roundTable(etching, 0.66);
    tube(etching, 0.7, 0.7, 0.012, 0, 0.838, 0, COLORS.linen, { kind: 'cloth', n: 26 });
    spun(
      etching,
      [
        [0, 0.012],
        [0.1, 0.01],
        [0.17, 0.035],
        [0.175, 0.03],
        [0.1, 0],
        [0, 0],
      ],
      0,
      0.85,
      0.28,
      COLORS.paper,
      { kind: 'plain', n: 20 },
    );
    if (!done) tube(etching, 0.105, 0.1, 0.012, 0, 0.872, 0.28, COLORS.copper, { kind: 'plain', n: 18 });
    box_(etching, 0.02, 0.01, 0.2, 0.24, 0.852, 0.28, COLORS.brass, { kind: 'plain' });
    box_(etching, 0.02, 0.01, 0.2, -0.24, 0.852, 0.28, COLORS.brass, { kind: 'plain' });
    mugAt(etching, 0.33, 0.85, 0.02, COLORS.copper);
    paperAt(etching, 0.17, 0.11, -0.28, 0.9, -0.02, -0.5, 0.3);
    etching.put(new THREE.ConeGeometry(0.07, 0.13, 4), COLORS.linen, { kind: 'cloth', at: place_(-0.36, 0.91, 0.25) });
    // The lamp that was kept burning.
    spun(
      etching,
      [
        [0, 0],
        [0.13, 0],
        [0.12, 0.03],
        [0.05, 0.05],
        [0.09, 0.12],
        [0.09, 0.18],
        [0.04, 0.22],
        [0, 0.22],
      ],
      0,
      0.85,
      -0.3,
      COLORS.brass,
      { kind: 'plain', n: 16 },
    );
    spun(
      etching,
      [
        [0.045, 0],
        [0.085, 0.09],
        [0.05, 0.2],
        [0.04, 0.32],
      ],
      0,
      1.07,
      -0.3,
      done ? COLORS.stone : COLORS.flame,
      { kind: 'plain', glow: done ? 0 : 0.95 },
    );
    box_(etching, 0.42, 0.05, 0.42, 0, 0.5, 0.86, COLORS.oak);
    box_(etching, 0.42, 0.55, 0.05, 0, 0.85, 1.05, COLORS.oak);
    legs2(etching, 0.38, 0.5, 0.86);
    if (done) paperAt(etching, 0.18, 0.12, 0.2, 0.855, 0.05, -Math.PI / 2, 0, 0.3);
  },
  window(etching, thing, done) {
    const y = 1.75;
    for (const x of [-0.62, 0.62]) box_(etching, 0.09, 1.5, 0.12, x, y, -0.94, COLORS.dark);
    for (const s of [-0.75, 0.75]) box_(etching, 1.42, 0.1, 0.16, 0, y + s, -0.92, COLORS.dark);
    box_(etching, 1.16, 1.42, 0.02, 0, y, -0.985, done ? COLORS.day : COLORS.earth, {
      kind: done ? 'plain' : 'earth',
      glow: done ? 0.96 : 0,
    });
    box_(etching, 0.045, 1.42, 0.05, 0, y, -0.95, COLORS.dark);
    for (const s of [-0.24, 0.24]) box_(etching, 1.16, 0.045, 0.05, 0, y + s, -0.95, COLORS.dark);
    box_(etching, 1.5, 0.05, 0.3, 0, y - 0.8, -0.86, COLORS.oak);
    for (const x of [-0.72, 0.72]) box_(etching, 0.24, 1.62, 0.09, x, y - 0.03, -0.87, COLORS.wine, { kind: 'cloth' }, 0, 0, x * 0.03);
    box_(etching, 1.9, 0.05, 0.05, 0, y + 0.86, -0.84, COLORS.brass, { kind: 'plain' });
  },
  table(etching, thing) {
    roundTable(etching);
    const k = thing.at[0] * 3 + thing.at[1];
    for (let i = 0; i < 3; i++) {
      const a = dice(k, i) * 1.2 + i * 2.1;
      stoolAt(etching, Math.cos(a) * 0.72, Math.sin(a) * 0.72, a);
      if (dice(k + 3, i) > 0.3)
        mugAt(etching, Math.cos(a) * 0.38, 0.83, Math.sin(a) * 0.38, dice(k, i + 4) > 0.5 ? COLORS.copper : COLORS.stone);
    }
    candleAt(etching, 0.02, 0.83, 0, 0.1);
  },
  coats(etching) {
    box_(etching, 1.5, 0.12, 0.05, 0, 1.85, -0.96, COLORS.dark);
    for (let i = 0; i < 4; i++) {
      const x = -0.6 + i * 0.4;
      tube(etching, 0.012, 0.012, 0.12, x, 1.87, -0.89, COLORS.brass, { kind: 'plain', n: 6 }, Math.PI / 2 - 0.4);
      if (i % 2 === 0)
        spun(
          etching,
          [
            [0.05, 0.95],
            [0.14, 0.86],
            [0.17, 0.4],
            [0.22, 0],
            [0, 0],
          ],
          x,
          0.92,
          -0.85,
          i ? COLORS.moss : COLORS.plum,
          { kind: 'cloth', n: 9 },
        );
      else
        spun(
          etching,
          [
            [0.17, 0],
            [0.16, 0.015],
            [0.08, 0.02],
            [0.075, 0.1],
            [0, 0.11],
          ],
          x,
          1.72,
          -0.84,
          COLORS.leather,
          { kind: 'cloth' },
          Math.PI / 2 - 0.2,
        );
    }
  },
  patch(etching, thing, done) {
    const r = 0.3;
    if (done) {
      box_(etching, 0.1, 0.4, 0.1, 0, 1.75, -0.93, COLORS.dark);
      faceAt(etching, r, 0, 2.05, -0.9, 11.02);
      etching.put(new THREE.TorusGeometry(r + 0.05, 0.05, 8, 26), COLORS.dark, { at: place_(0, 2.05, -0.92) });
    } else {
      etching.put(new THREE.CylinderGeometry(r + 0.05, r + 0.05, 0.008, 28), blend(COLORS.plaster, '#ffffff', 0.5), {
        kind: 'plain',
        at: place_(0, 2.05, -0.993, Math.PI / 2),
      });
      tube(etching, 0.012, 0.012, 0.06, 0, 2.32, -0.97, COLORS.iron, { kind: 'plain', n: 6 }, Math.PI / 2 - 0.3);
    }
  },
  slate(etching, thing, done) {
    box_(etching, 1.2, 1.35, 0.05, 0, 1.75, -0.96, COLORS.oak);
    box_(etching, 1.05, 1.2, 0.02, 0, 1.75, -0.93, COLORS.slate, { kind: 'plain' });
    const c = blend(COLORS.linen, COLORS.slate, 0.15);
    for (const [y, w, x] of [
      [2.18, 0.5, 0],
      [1.98, 0.34, -0.25],
      [1.85, 0.28, -0.28],
      [1.72, 0.44, -0.2],
      [1.42, 0.42, -0.21],
    ])
      for (let i = 0; i < w / 0.045; i++)
        if (dice(i, y * 9) > 0.16)
          box_(
            etching,
            0.012,
            0.045 + dice(y, i) * 0.035,
            0.004,
            x - w / 2 + i * 0.045,
            y,
            -0.918,
            c,
            { kind: 'plain' },
            0,
            0,
            dice(i, y) - 0.5,
          );
    if (done) for (const x of [0.12, 0.2]) box_(etching, 0.02, 0.12, 0.004, x, 1.42, -0.918, c, { kind: 'plain' });
    else box_(etching, 0.36, 0.14, 0.004, 0.26, 1.42, -0.918, blend(COLORS.slate, '#ffffff', 0.16), { kind: 'plain' });
  },
  stove(etching, thing, done) {
    box_(etching, 1.7, 0.9, 0.95, 0, 0.45, -0.45, COLORS.stone, { kind: 'tile' });
    box_(etching, 1.8, 0.07, 1.05, 0, 0.93, -0.45, COLORS.iron, { kind: 'plain' });
    box_(etching, 0.5, 0.34, 0.03, -0.3, 0.42, 0.04, INK_, { kind: 'plain' });
    box_(etching, 0.36, 0.2, 0.02, -0.3, 0.4, 0.056, HEXES.fire, { kind: 'plain', glow: done ? 0.4 : 1 });
    for (const x of [-0.42, -0.3, -0.18]) box_(etching, 0.025, 0.24, 0.02, x, 0.4, 0.07, COLORS.iron, { kind: 'plain' });
    tube(etching, 0.13, 0.13, 2.4, 0.55, 2.1, -0.7, COLORS.iron, { kind: 'plain' });
    spun(
      etching,
      [
        [0, 0],
        [0.25, 0],
        [0.28, 0.05],
        [0.28, 0.3],
        [0.31, 0.33],
        [0.26, 0.33],
        [0.26, 0.26],
        [0, 0.26],
      ],
      -0.3,
      0.97,
      -0.4,
      COLORS.copper,
      { kind: 'plain', n: 20 },
    );
    tube(etching, 0.25, 0.25, 0.01, -0.3, 1.24, -0.4, HEXES.soup, { kind: 'plain', n: 18 });
    tube(etching, 0.015, 0.015, 0.5, -0.2, 1.42, -0.32, COLORS.oak, { n: 6 }, 0.3, 0, -0.4);
    box_(etching, 0.12, 0.2, 0.02, 0.35, 0.65, 0.05, COLORS.iron, { kind: 'plain' });
    spun(
      etching,
      [
        [0, 0.02],
        [0.08, 0.02],
        [0.13, 0.08],
        [0.12, 0.08],
        [0, 0.04],
      ],
      0.2,
      0.97,
      -0.15,
      COLORS.paper,
      { kind: 'plain' },
    );
  },
  worktable(etching, thing) {
    box_(etching, 1.0, 0.09, 2.02, 0, 0.88, 0, COLORS.pale);
    for (const x of [-0.42, 0.42]) box_(etching, 0.1, 0.84, 0.1, x, 0.42, thing.at[0] % 2 ? 0.8 : -0.8, COLORS.oak);
    box_(etching, 0.86, 0.04, 1.9, 0, 0.3, 0, COLORS.oak);
    const k = thing.at[0];
    if (k === 3) {
      ball(etching, 0.17, 0.1, 1.02, 0.3, COLORS.pale, { kind: 'plaster' }, [1.3, 0.75, 1]);
      ball(etching, 0.15, -0.2, 1.0, 0.6, COLORS.pale, { kind: 'plaster' }, [1, 0.7, 1.4]);
      box_(etching, 0.5, 0.03, 0.34, 0.1, 0.94, -0.4, COLORS.oak);
      for (let i = 0; i < 4; i++)
        ball(etching, 0.05, 0.0 + i * 0.09, 1.0, -0.42 + (i % 2) * 0.09, i % 2 ? COLORS.copper : COLORS.moss, { kind: 'plain' });
    } else {
      for (let i = 0; i < 5; i++)
        spun(
          etching,
          [
            [0, 0],
            [0.07, 0],
            [0.13, 0.04],
            [0.12, 0.04],
            [0, 0.02],
          ],
          0.2,
          0.93 + i * 0.022,
          0.55,
          COLORS.paper,
          { kind: 'plain' },
        );
      tube(etching, 0.1, 0.08, 0.2, -0.2, 1.03, 0.3, COLORS.sea, { kind: 'plain' });
    }
    tube(etching, 0.13, 0.12, 0.26, 0.05, 0.45, 0.1, COLORS.copper, { kind: 'plain' });
  },
  dresser(etching, thing) {
    box_(etching, 1.96, 0.95, 0.5, 0, 0.475, -0.7, COLORS.sea);
    for (const x of [-0.48, 0.48]) {
      box_(etching, 0.84, 0.62, 0.03, x, 0.45, -0.44, blend(COLORS.sea, '#ffffff', 0.12));
      ball(etching, 0.03, x * 0.4, 0.5, -0.41, COLORS.brass, { kind: 'plain' });
    }
    box_(etching, 2, 0.05, 0.56, 0, 0.97, -0.7, COLORS.pale);
    for (const y of [1.45, 1.9, 2.35]) {
      box_(etching, 1.94, 0.04, 0.26, 0, y, -0.85, COLORS.pale);
      if (y < 2.3)
        for (let i = 0; i < 6; i++)
          if (dice(i, y + thing.at[0]) > 0.15)
            etching.put(new THREE.CylinderGeometry(0.14, 0.09, 0.025, 18), i % 3 ? COLORS.paper : COLORS.wallpaper, {
              kind: 'plain',
              at: place_(-0.78 + i * 0.31, y + 0.17, -0.9, Math.PI / 2 - 0.2),
            });
    }
    for (const x of [-0.97, 0.97]) box_(etching, 0.05, 1.45, 0.28, x, 1.68, -0.85, COLORS.pale);
  },
  sink(etching) {
    box_(etching, 1.5, 0.75, 0.6, 0, 0.375, -0.66, COLORS.oak);
    box_(etching, 1.5, 0.24, 0.62, 0, 0.86, -0.65, COLORS.stone, { kind: 'plaster' });
    box_(etching, 1.2, 0.02, 0.42, 0, 0.985, -0.62, COLORS.sea, { kind: 'plain' });
    tube(etching, 0.04, 0.05, 0.7, 0.5, 1.3, -0.88, COLORS.iron, { kind: 'plain' });
    tube(etching, 0.03, 0.03, 0.3, 0.5, 1.55, -0.75, COLORS.iron, { kind: 'plain' }, Math.PI / 2);
    tube(etching, 0.02, 0.02, 0.6, 0.66, 1.5, -0.88, COLORS.iron, { kind: 'plain' }, 0, 0, 0.4);
  },
  pans(etching) {
    box_(etching, 0.08, 0.06, 3.4, 0, 2.28, 1, COLORS.iron, { kind: 'plain' });
    for (const z of [-0.4, 2.4]) box_(etching, 0.02, 1.1, 0.02, 0, 2.8, z, COLORS.iron, { kind: 'plain' });
    for (let i = 0; i < 7; i++) {
      const z = -0.45 + i * 0.48;
      const r = 0.12 + dice(i, 3) * 0.08;
      if (i % 3 === 2) {
        for (let k = 0; k < 6; k++)
          ball(etching, 0.05, Math.cos(k) * 0.05, 2.1 - k * 0.07, z + Math.sin(k) * 0.05, i > 4 ? COLORS.pale : COLORS.wine, {
            kind: 'plain',
            n: 8,
          });
        continue;
      }
      box_(etching, 0.025, 0.3, 0.03, 0, 2.1, z, COLORS.iron, { kind: 'plain' });
      etching.put(new THREE.CylinderGeometry(r, r * 0.86, 0.09, 18), i % 2 ? COLORS.copper : COLORS.iron, {
        kind: 'plain',
        at: place_(0, 1.96 - r, z, 0, 0, Math.PI / 2),
      });
    }
  },
  sacks(etching) {
    for (const [x, z, s, c] of [
      [-0.4, -0.5, 1, COLORS.linen],
      [0.25, -0.55, 1.1, COLORS.pale],
      [-0.05, 0, 0.85, COLORS.linen],
    ])
      spun(
        etching,
        [
          [0, 0],
          [0.27, 0.02],
          [0.32, 0.22],
          [0.26, 0.5],
          [0.09, 0.62],
          [0.14, 0.72],
          [0, 0.68],
        ].map(([r, h]) => [r * s, h * s]),
        x,
        0,
        z,
        c,
        { kind: 'cloth' },
      );
  },
  barrel(etching, thing) {
    const o = [
      [0, 0],
      [0.36, 0],
      [0.46, 0.35],
      [0.47, 0.55],
      [0.46, 0.75],
      [0.36, 1.1],
      [0.32, 1.1],
      [0.32, 1.05],
      [0, 1.05],
    ];
    const cask = (x, y, z, rx, ry, s = 1) => {
      const old = etching.from;
      etching.from = old.clone().multiply(place_(x, y, z, rx, ry, 0, s));
      spun(etching, o, 0, 0, 0, COLORS.oak, { n: 16 });
      for (const h of [0.17, 0.42, 0.7, 0.94]) {
        const r = h > 0.3 && h < 0.8 ? 0.473 : 0.425;
        tube(etching, r, r, 0.045, 0, h, 0, COLORS.iron, { kind: 'plain', n: 16 });
      }
      etching.from = old;
    };
    const k = dice(thing.at[0], thing.at[1]);
    if (k > 0.45) cask(0, 0, -0.1, 0, k * 6);
    else {
      cask(-0.48, 0.47, -0.65, Math.PI / 2, 0, 0.98);
      cask(0.48, 0.47, -0.65, Math.PI / 2, 0, 0.98);
      cask(0, 1.27, -0.65, Math.PI / 2, 0, 0.98);
    }
    if (k > 0.8) mugAt(etching, 0.1, 1.1, 0, COLORS.copper);
  },
  rack(etching, thing) {
    for (const x of [-0.9, 0, 0.9]) box_(etching, 0.07, 1.7, 0.6, x, 0.85, 0, COLORS.dark);
    for (let j = 0; j < 4; j++) {
      box_(etching, 1.86, 0.05, 0.62, 0, 0.18 + j * 0.42, 0, COLORS.dark);
      for (let i = 0; i < 8; i++)
        if (dice(i * 3 + j, thing.at[0]) > 0.25)
          for (const s of [1])
            bottleAt(
              etching,
              -0.79 + i * 0.22 + (i > 3 ? 0.04 : 0),
              0.27 + j * 0.42,
              0.24 * s,
              dice(j, i) > 0.4 ? COLORS.bottle : COLORS.wine,
              1.1,
              etching,
            );
    }
    box_(etching, 1.95, 0.06, 0.68, 0, 1.72, 0, COLORS.dark);
  },
  // One mark for each night, in fives: thousands of them, lower and lower.
  chalk(etching) {
    const c = blend(COLORS.linen, '#ffffff', 0.4);
    for (let j = 0; j < 13; j++)
      for (let i = 0; i < 26; i++) {
        const x = -2.75 + i * 0.215;
        const sag = 0.5 * (i / 26) ** 2;
        const y = 2.35 - j * 0.135 - sag;
        if (y < 0.4) continue;
        for (let k = 0; k < 4; k++)
          if (k % 2 === 0 || j < 9)
            box_(
              etching,
              0.011,
              0.085,
              0.004,
              x + k * 0.032,
              y + (dice(i + k, j) - 0.5) * 0.014,
              -0.992,
              c,
              { kind: 'plain', id: 0.31, glow: 0 },
              0,
              0,
              (dice(i, j + k) - 0.5) * 0.25,
            );
        box_(etching, 0.15, 0.011, 0.004, x + 0.05, y, -0.99, c, { kind: 'plain', id: 0.31 }, 0, 0, 0.5);
      }
    box_(etching, 0.34, 0.3, 0.34, 2.45, 0.15, -0.6, COLORS.oak);
  },
  keepsake(etching) {
    box_(etching, 0.8, 0.05, 0.6, 0, 0.8, 0, COLORS.dark);
    legs(etching, 0.7, 0.5, 0.78, COLORS.dark, 0.05);
    box_(etching, 0.62, 0.012, 0.75, 0, 0.832, 0, COLORS.linen, { kind: 'cloth' });
  },
  tallClock(etching, thing, done) {
    const old = etching.from;
    etching.from = old.clone().multiply(place_(0, 0, -0.55, 0, done ? 0 : Math.PI + (dice(thing.at[1], 3) - 0.5) * 0.3));
    box_(etching, 0.62, 0.45, 0.42, 0, 0.225, 0, COLORS.dark);
    box_(etching, 0.46, 1.1, 0.34, 0, 1.0, 0, COLORS.oak);
    box_(etching, 0.62, 0.62, 0.42, 0, 1.86, 0, COLORS.dark);
    etching.put(new THREE.CylinderGeometry(0.31, 0.31, 0.42, 18, 1, false, 0, Math.PI), COLORS.dark, {
      at: place_(0, 2.17, 0, Math.PI / 2, 0, Math.PI / 2),
    });
    box_(etching, 0.26, 0.84, 0.02, 0, 1.0, 0.175, INK_, { kind: 'plain' });
    tube(etching, 0.075, 0.075, 0.02, 0.04, 0.78, 0.19, COLORS.brass, { kind: 'plain', n: 16 }, Math.PI / 2);
    box_(etching, 0.014, 0.6, 0.01, 0.02, 1.1, 0.19, COLORS.brass, { kind: 'plain' }, 0, 0, 0.06);
    faceAt(etching, 0.23, 0, 1.9, 0.215, done ? 11.02 : LATE);
    box_(etching, 0.36, 0.95, 0.012, 0, 1.0, -0.175, COLORS.pale);
    box_(etching, 0.48, 0.5, 0.012, 0, 1.86, -0.215, COLORS.pale);
    ball(etching, 0.018, 0.12, 1.9, -0.225, COLORS.brass, { kind: 'plain' });
    etching.from = old;
  },
  wallClocks(etching, thing, done) {
    const k = thing.at[0] + thing.at[1] * 5;
    for (let i = 0; i < 5; i++) {
      const x = -0.72 + (i % 3) * 0.7 + (i > 2 ? 0.36 : 0) + (dice(k, i) - 0.5) * 0.12;
      const y = (i > 2 ? 3.05 : 1.75) + (dice(i, k) - 0.5) * 0.7;
      const r = 0.17 + dice(k + i, 2) * 0.11;
      const old = etching.from;
      etching.from = old.clone().multiply(place_(x, y, -0.9));
      if (i % 2) box_(etching, r * 2.3, r * 2.9, 0.16, 0, -r * 0.25, 0, i > 2 ? COLORS.oak : COLORS.dark);
      else etching.put(new THREE.CylinderGeometry(r * 1.2, r * 1.2, 0.14, 20), COLORS.oak, { at: place_(0, 0, 0, Math.PI / 2) });
      if (done) faceAt(etching, r, 0, 0, 0.09, 11.02 + (dice(i, k + 2) - 0.5) * 0.06);
      else {
        box_(etching, r * 1.3, r * 1.3, 0.012, 0, 0, 0.085, COLORS.pale, {}, 0, 0, i % 2 ? 0 : 0.78);
        ball(etching, 0.016, r * 0.3, 0, 0.1, COLORS.brass, { kind: 'plain' });
      }
      etching.from = old;
    }
  },
  mantelClocks(etching, thing, done) {
    box_(etching, 1.8, 0.06, 0.5, 0, 0.9, -0.68, COLORS.oak);
    box_(etching, 1.74, 0.05, 0.46, 0, 0.35, -0.68, COLORS.oak);
    for (const x of [-0.85, 0.85]) box_(etching, 0.06, 0.9, 0.46, x, 0.45, -0.68, COLORS.oak);
    for (let i = 0; i < 6; i++) {
      const y = i < 3 ? 0.93 : 0.375;
      const x = -0.55 + (i % 3) * 0.55;
      const r = 0.12;
      const old = etching.from;
      etching.from = old.clone().multiply(place_(x, y, -0.64, 0, done ? 0 : Math.PI + (dice(i, 7) - 0.5) * 0.5));
      if (i % 2) {
        etching.put(new THREE.CylinderGeometry(0.19, 0.19, 0.16, 18, 1, false, 0, Math.PI), COLORS.dark, {
          at: place_(0, 0.13, 0, Math.PI / 2, 0, Math.PI / 2),
        });
        box_(etching, 0.42, 0.13, 0.17, 0, 0.065, 0, COLORS.dark);
      } else {
        box_(etching, 0.3, 0.34, 0.16, 0, 0.17, 0, [COLORS.wine, COLORS.sea, COLORS.brass][i % 3]);
      }
      faceAt(etching, r, 0, 0.18, 0.09, done ? 11 : LATE);
      etching.from = old;
    }
  },
  cabinet(etching) {
    box_(etching, 1.7, 2.0, 0.5, 0, 1.0, -0.72, COLORS.moss);
    for (const y of [0.3, 0.85, 1.4]) {
      box_(etching, 1.56, 0.42, 0.02, 0, y + 0.18, -0.465, INK_, { kind: 'plain' });
      for (let i = 0; i < 9; i++)
        if (dice(i, y) > 0.18) {
          const x = -0.68 + i * 0.17;
          etching.put(
            new THREE.SphereGeometry(0.062, 8, 6),
            [COLORS.wine, COLORS.sea, COLORS.leather, COLORS.plum, COLORS.linen][Math.floor(dice(y, i) * 5)],
            {
              kind: 'cloth',
              at: place_(x, y + 0.1, -0.42, 0, 0, (dice(i, 2) - 0.5) * 0.5, [0.8, 1.5, 0.5]),
            },
          );
          box_(etching, 0.045, 0.06, 0.006, x + 0.02, y + 0.03, -0.38, COLORS.paper, { kind: 'plain' });
        }
    }
    box_(etching, 1.8, 0.08, 0.58, 0, 2.03, -0.7, COLORS.dark);
    for (const [x, c] of [
      [-0.6, COLORS.night],
      [-0.48, COLORS.wine],
    ])
      tube(etching, 0.05, 0.015, 0.95, x, 0.5, -0.33, c, { kind: 'cloth', n: 8 }, -0.1, 0, 0.06);
  },
  numbers(etching) {
    box_(etching, 0.05, 0.05, 0.02, 0, 1.9, -0.98, COLORS.brass, { kind: 'plain' });
    paperAt(etching, 0.3, 0.4, 0, 1.6, -0.97);
  },
  picture(etching, thing) {
    const k = thing.at[1];
    box_(etching, 0.9, 0.7, 0.05, 0, 1.6, -0.95, COLORS.brass, {}, 0.05, 0, k % 2 ? 0.04 : -0.03);
    box_(etching, 0.76, 0.56, 0.02, 0, 1.6, -0.918, k > 8 ? COLORS.day : COLORS.sea, { kind: 'cloth' }, 0.05, 0, k % 2 ? 0.04 : -0.03);
    etching.put(new THREE.ConeGeometry(0.1, 0.16, 3), COLORS.linen, { kind: 'plain', at: place_(0.05, 1.64, -0.9, 0, 0, 0, [1, 1, 0.06]) });
    box_(etching, 0.26, 0.035, 0.01, 0.03, 1.53, -0.9, COLORS.dark, { kind: 'plain' });
  },
  planter(etching) {
    spun(
      etching,
      [
        [0, 0],
        [0.22, 0],
        [0.3, 0.42],
        [0.33, 0.44],
        [0.27, 0.44],
        [0, 0.38],
      ],
      0,
      0,
      -0.45,
      COLORS.copper,
      { kind: 'plain' },
    );
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4;
      const r = 0.14 + dice(i, 1) * 0.22;
      etching.put(new THREE.SphereGeometry(0.2, 7, 5), COLORS.leaf, {
        kind: 'plain',
        at: place_(Math.cos(a) * r, 0.7 + dice(i, 2) * 0.7, -0.45 + Math.sin(a) * r, dice(i, 3), a, 0.6, [0.35, 1.2, 0.12]),
      });
    }
  },
  guestBook(etching) {
    box_(etching, 0.8, 0.95, 0.5, 0, 0.475, -0.6, COLORS.dark, { kind: 'panel' });
    box_(etching, 0.9, 0.05, 0.62, 0, 1.0, -0.58, COLORS.oak, {}, 0.25);
    for (const x of [-1, 1]) box_(etching, 0.27, 0.02, 0.36, x * 0.135, 1.05, -0.56, COLORS.paper, { kind: 'script' }, 0.25, 0, x * 0.05);
    tube(etching, 0.04, 0.05, 0.07, 0.36, 1.09, -0.68, COLORS.night, { kind: 'plain' });
  },
  bed(etching, thing, done) {
    bedAt(etching, done && thing.slept);
    if (thing.papers) {
      box_(etching, 0.4, 0.035, 0.26, 0, 0.75, 0.25, COLORS.linen, { kind: 'cloth' });
      paperAt(etching, 0.16, 0.1, 0, 0.82, 0.28, -0.6);
    }
  },
  nightstand(etching) {
    box_(etching, 0.55, 0.7, 0.45, 0, 0.35, -0.7, COLORS.oak);
    box_(etching, 0.6, 0.04, 0.5, 0, 0.72, -0.7, COLORS.dark);
    box_(etching, 0.42, 0.2, 0.02, 0, 0.52, -0.47, COLORS.pale);
    ball(etching, 0.022, 0, 0.52, -0.45, COLORS.brass, { kind: 'plain' });
  },
  washstand(etching) {
    box_(etching, 0.9, 0.05, 0.5, 0, 0.8, -0.7, COLORS.linen, { kind: 'plaster' });
    legs(etching, 0.8, 0.5, 0.78, COLORS.oak, 0.05);
    spun(
      etching,
      [
        [0, 0.03],
        [0.12, 0.03],
        [0.24, 0.12],
        [0.23, 0.12],
        [0.11, 0],
        [0, 0],
      ],
      -0.1,
      0.83,
      -0.68,
      COLORS.paper,
      { kind: 'plain', n: 18 },
    );
    spun(
      etching,
      [
        [0, 0],
        [0.09, 0],
        [0.12, 0.12],
        [0.06, 0.24],
        [0.08, 0.32],
        [0, 0.3],
      ],
      0.28,
      0.83,
      -0.72,
      COLORS.wallpaper,
      { kind: 'plain' },
    );
    box_(etching, 0.5, 0.65, 0.03, 0, 1.6, -0.95, COLORS.brass);
    box_(etching, 0.42, 0.57, 0.02, 0, 1.6, -0.93, blend(COLORS.day, COLORS.slate, 0.35), { kind: 'plain' });
  },
  desk(etching) {
    box_(etching, 1.8, 0.07, 0.95, 0, 0.82, 0, COLORS.dark);
    for (const x of [-0.66, 0.66]) {
      box_(etching, 0.42, 0.78, 0.8, x, 0.39, 0, COLORS.oak);
      for (const y of [0.2, 0.45, 0.68]) {
        box_(etching, 0.34, 0.18, 0.02, x, y, -0.41, COLORS.pale);
        ball(etching, 0.02, x, y, -0.43, COLORS.brass, { kind: 'plain' });
      }
    }
    for (const s of [-1, 1])
      box_(etching, 0.36, 0.05, 0.5, s * 0.185, 0.885, -0.12, COLORS.paper, { kind: 'script' }, 0, Math.PI, s * -0.05);
    box_(etching, 0.8, 0.03, 0.56, 0, 0.86, -0.12, COLORS.wine, { kind: 'cloth' });
    for (let i = 0; i < 7; i++)
      box_(
        etching,
        0.36 - i * 0.012,
        0.07,
        0.28,
        -0.62,
        0.89 + i * 0.072,
        0.15,
        [COLORS.wine, COLORS.leather, COLORS.sea][i % 3],
        { kind: 'plain' },
        0,
        (dice(i, 5) - 0.5) * 0.4,
      );
    box_(etching, 0.5, 0.06, 0.5, 0, 0.5, -0.85, COLORS.leather, { kind: 'cloth' });
    box_(etching, 0.5, 0.6, 0.06, 0, 0.85, -1.08, COLORS.oak);
    legs2(etching, 0.44, 0.5, -0.85);
  },
  strongbox(etching) {
    box_(etching, 0.9, 0.55, 0.6, 0, 0.3, -0.5, COLORS.iron, { kind: 'plain' });
    for (const x of [-0.32, 0.32]) box_(etching, 0.09, 0.58, 0.63, x, 0.3, -0.5, COLORS.slate, { kind: 'plain' });
    box_(etching, 0.9, 0.06, 0.6, 0, 0.88, -0.76, COLORS.iron, { kind: 'plain' }, -1.25);
    for (let i = 0; i < 8; i++)
      tube(
        etching,
        0.055,
        0.055,
        0.1 + dice(i, 3) * 0.09,
        -0.3 + (i % 4) * 0.19,
        0.62,
        -0.62 + Math.floor(i / 4) * 0.2,
        i % 3 ? COLORS.brass : COLORS.stone,
        { kind: 'plain', n: 10 },
      );
    box_(etching, 0.22, 0.02, 0.26, 0.05, 0.71, -0.42, COLORS.paper, { kind: 'script' }, 0, 0.3);
  },
  shelves(etching, thing) {
    box_(etching, 1.9, 2.3, 0.06, 0, 1.15, -0.95, COLORS.dark);
    for (const x of [-0.95, 0.95]) box_(etching, 0.06, 2.3, 0.36, x, 1.15, -0.8, COLORS.oak);
    for (let i = 0; i < 6; i++) {
      const y = 0.05 + i * 0.44;
      box_(etching, 1.9, 0.045, 0.36, 0, y, -0.8, COLORS.oak);
      if (i < 5) {
        const w = 1.15 + dice(i, thing.at[1]) * 0.65;
        box_(etching, w, 0.33, 0.24, -0.9 + w / 2, y + 0.19, -0.8, COLORS.wine, { kind: 'books' });
        if (w < 1.4)
          for (let k = 0; k < 3; k++)
            box_(
              etching,
              0.36,
              0.06,
              0.26,
              0.65,
              y + 0.055 + k * 0.062,
              -0.78,
              [COLORS.sea, COLORS.leather, COLORS.paper][k],
              { kind: 'plain' },
              0,
              (dice(k, i) - 0.5) * 0.4,
            );
      }
    }
  },
  armchair(etching, thing, done) {
    const turn = Math.PI;
    const old = etching.from;
    etching.from = old.clone().multiply(place_(0, 0, 0, 0, turn));
    box_(etching, 0.86, 0.3, 0.8, 0, 0.32, 0, COLORS.plum, { kind: 'cloth' });
    box_(etching, 0.62, 0.14, 0.7, 0, 0.52, 0.06, blend(COLORS.plum, '#ffffff', 0.18), { kind: 'cloth' });
    box_(etching, 0.86, 0.95, 0.2, 0, 0.88, -0.38, COLORS.plum, { kind: 'cloth' }, -0.14);
    for (const x of [-0.42, 0.42]) {
      box_(etching, 0.17, 0.32, 0.8, x, 0.6, 0.02, COLORS.plum, { kind: 'cloth' });
      tube(etching, 0.1, 0.1, 0.8, x, 0.77, 0.02, COLORS.plum, { kind: 'cloth' }, Math.PI / 2);
    }
    if (!done) {
      box_(etching, 0.7, 0.06, 0.55, 0.05, 0.63, 0.12, COLORS.moss, { kind: 'cloth' }, 0.1, 0.2, 0.05);
      box_(etching, 0.68, 0.5, 0.05, 0.05, 0.38, 0.44, COLORS.moss, { kind: 'cloth' }, 0, 0.1);
    }
    etching.from = old;
    tube(etching, 0.15, 0.15, 0.07, 0.72, 0.03, -0.35, COLORS.wine, { kind: 'cloth' });
  },
  // Three hooks for hats. The one in the middle stays empty until the matter is settled.
  hatHooks(etching, thing, done) {
    box_(etching, 1.5, 0.14, 0.05, 0, 1.75, -0.96, COLORS.dark);
    [-0.5, 0, 0.5].forEach((x, i) => {
      tube(etching, 0.014, 0.014, 0.14, x, 1.78, -0.88, i === 1 ? COLORS.brass : COLORS.iron, { kind: 'plain', n: 6 }, Math.PI / 2 - 0.4);
      if (i !== 1 || done)
        spun(
          etching,
          [
            [0.2, 0],
            [0.19, 0.015],
            [0.1, 0.02],
            [0.095, 0.13],
            [0, 0.14],
          ],
          x,
          1.66,
          -0.82,
          i === 1 ? COLORS.dark : i ? COLORS.moss : COLORS.plum,
          { kind: 'cloth' },
          Math.PI / 2 - 0.25,
        );
    });
  },
  cradle(etching) {
    box_(etching, 0.95, 0.05, 0.5, 0, 0.3, 0, COLORS.oak);
    for (const z of [-0.25, 0.25]) box_(etching, 0.95, 0.3, 0.04, 0, 0.46, z, COLORS.oak);
    for (const [x, h] of [
      [-0.48, 0.52],
      [0.48, 0.34],
    ]) {
      box_(etching, 0.04, h, 0.54, x, 0.28 + h / 2, 0, COLORS.oak);
      tube(etching, 0.03, 0.03, 0.7, x, 0.05, 0, COLORS.dark, { n: 6 }, Math.PI / 2);
      box_(etching, 0.05, 0.24, 0.05, x, 0.17, 0, COLORS.dark);
    }
    box_(etching, 0.85, 0.08, 0.42, 0, 0.4, 0, COLORS.linen, { kind: 'cloth' });
  },
  oars(etching) {
    for (const [x, lean] of [
      [-0.2, 0.09],
      [0.22, -0.07],
    ]) {
      tube(etching, 0.025, 0.025, 1.7, x, 1.1, -0.84, COLORS.pale, { n: 8 }, 0.08, 0, lean);
      box_(etching, 0.17, 0.6, 0.03, x - lean * 0.9, 0.31, -0.76, COLORS.pale, {}, 0.08, 0, lean);
    }
  },
  keyHook(etching) {
    box_(etching, 0.3, 0.42, 0.03, 0, 1.55, -0.975, COLORS.oak);
    tube(etching, 0.01, 0.01, 0.09, 0, 1.68, -0.93, COLORS.brass, { kind: 'plain', n: 6 }, Math.PI / 2 - 0.4);
    paperAt(etching, 0.22, 0.12, 0, 1.4, -0.95);
  },
  // Other people's things, piled up, each with its label. No two piles are alike.
  hoard(etching, thing) {
    const k = thing.at[0] * 7 + thing.at[1] * 3;
    const roll = i => dice(k, i);
    const tag = (x, y, z, ry = 0) => {
      paperAt(etching, 0.13, 0.08, x, y, z, 0, ry, 0.12);
    };
    const pick = i => [COLORS.oak, COLORS.pale, COLORS.sea, COLORS.leather, COLORS.moss, COLORS.wine][Math.floor(roll(i) * 6)];
    const tops = [-0.56, 0.06, 0.62].map((x, i) => {
      const w = 0.5 + roll(i) * 0.12;
      const h = 0.42 + roll(i + 3) * 0.5;
      const z = -0.6 + roll(i + 6) * 0.14;
      const ry = (roll(i + 9) - 0.5) * 0.3;
      box_(etching, w, h, 0.56, x, h / 2, z, pick(i + 12), {}, 0, ry);
      box_(etching, w + 0.03, 0.05, 0.59, x, h - 0.05, z, COLORS.dark, {}, 0, ry);
      tag(x + 0.05, h * 0.55, z + 0.31, ry);
      return [x, h, z];
    });
    const on = [
      (x, y, z) => {
        spun(
          etching,
          [
            [0, 0],
            [0.16, 0],
            [0.18, 0.1],
            [0.12, 0.22],
            [0.04, 0.24],
            [0.03, 0.29],
            [0, 0.29],
          ],
          x,
          y,
          z,
          COLORS.copper,
          { kind: 'plain' },
        );
        tube(etching, 0.02, 0.03, 0.2, x + 0.2, y + 0.16, z, COLORS.copper, { kind: 'plain', n: 7 }, 0, 0, -0.7);
        tag(x, y + 0.1, z + 0.19);
      },
      (x, y, z) => {
        const old = etching.from;
        etching.from = old.clone().multiply(place_(x, y + 0.63, z, Math.PI, roll(20) * 3));
        stoolAt(etching, 0, 0);
        etching.from = old;
        tag(x + 0.1, y + 0.05, z + 0.22);
      },
      (x, y, z) => {
        box_(etching, 0.4, 0.62, 0.24, x, y + 0.31, z, COLORS.dark);
        faceAt(etching, 0.13, x, y + 0.42, z + 0.13, 3 + roll(21) * 8);
        tag(x, y + 0.12, z + 0.13);
      },
      (x, y, z) => {
        for (let i = 0; i < 6; i++)
          box_(
            etching,
            0.36 - i * 0.015,
            0.07,
            0.27,
            x,
            y + 0.035 + i * 0.071,
            z,
            [COLORS.wine, COLORS.leather, COLORS.sea, COLORS.plum][i % 4],
            { kind: 'plain' },
            0,
            (dice(k + i, 5) - 0.5) * 0.5,
          );
        mugAt(etching, x, y + 0.43, z, COLORS.paper);
      },
      (x, y, z) => {
        box_(etching, 0.52, 0.16, 0.36, x, y + 0.08, z, COLORS.leather, { kind: 'cloth' });
        box_(etching, 0.42, 0.14, 0.32, x + 0.03, y + 0.23, z, COLORS.sea, { kind: 'cloth' }, 0, 0.2);
        tag(x, y + 0.09, z + 0.19);
      },
      (x, y, z) => {
        spun(
          etching,
          [
            [0, 0],
            [0.09, 0],
            [0.13, 0.12],
            [0.07, 0.26],
            [0.1, 0.36],
            [0, 0.34],
          ],
          x - 0.08,
          y,
          z,
          COLORS.wallpaper,
          { kind: 'plain' },
        );
        bottleAt(etching, x + 0.14, y, z + 0.06, COLORS.bottle, 1.1);
        tag(x - 0.08, y + 0.14, z + 0.14);
      },
    ];
    tops.forEach(([x, y, z], i) => on[(Math.floor(roll(30) * 6) + i * (roll(31) > 0.5 ? 1 : 5)) % 6](x, y, z));
    // Behind and before the boxes: a rug rolled up, a wheel, umbrellas.
    if (roll(40) > 0.5) {
      tube(etching, 0.11, 0.11, 1.9, -0.86, 0.95, -0.84, COLORS.plum, { kind: 'cloth', n: 10 }, 0, 0, -0.06);
      tag(-0.84, 1.2, -0.71);
    } else {
      etching.put(new THREE.TorusGeometry(0.42, 0.035, 6, 22), COLORS.oak, { at: place_(0.3, 0.43, -0.2, -0.22) });
      for (let i = 0; i < 4; i++) box_(etching, 0.03, 0.82, 0.03, 0.3, 0.43, -0.2, COLORS.oak, {}, -0.22, 0, (i * Math.PI) / 4);
      tag(0.3, 0.43, -0.16);
    }
  },
  wardrobe(etching) {
    box_(etching, 1.3, 2.2, 0.62, 0, 1.1, -0.66, COLORS.oak);
    for (const x of [-0.32, 0.32]) {
      box_(etching, 0.56, 1.7, 0.03, x, 1.2, -0.34, COLORS.pale);
      ball(etching, 0.028, x * 0.25, 1.15, -0.31, COLORS.brass, { kind: 'plain' });
    }
    box_(etching, 1.44, 0.12, 0.72, 0, 2.24, -0.64, COLORS.dark);
    box_(etching, 0.8, 0.25, 0.42, -0.1, 2.42, -0.66, COLORS.leather, { kind: 'cloth' });
  },
};

const HEXES = { fire: blend(PALETTE.orange, '#ff8a3a', 0.55), soup: blend('#d8a24a', PALETTE.yellow, 0.2) };
function legs2(etching, w, h, z) {
  for (const x of [-1, 1]) for (const d of [-1, 1]) box_(etching, 0.04, h, 0.04, (x * w) / 2, h / 2, z + (d * w) / 2, COLORS.dark);
}

// What is taken along when it is found, and so is a piece of its own.
const LOOSE = {
  key(etching) {
    tube(etching, 0.012, 0.012, 0.2, 0, 1.55, -0.92, COLORS.iron, { kind: 'plain', n: 8 });
    etching.put(new THREE.TorusGeometry(0.035, 0.011, 6, 14), COLORS.iron, { kind: 'plain', at: place_(0, 1.67, -0.92) });
    box_(etching, 0.06, 0.05, 0.012, 0.035, 1.47, -0.92, COLORS.iron, { kind: 'plain' });
  },
  keepsake(etching) {
    tube(etching, 0.016, 0.02, 0.24, -0.1, 0.88, 0.05, COLORS.iron, { kind: 'plain', n: 8 }, 0, 0.4, Math.PI / 2 - 0.1);
    ball(etching, 0.055, 0.03, 0.885, 0, COLORS.brass, { kind: 'plain' });
    box_(etching, 0.3, 0.014, 0.2, 0.16, 0.846, 0.15, COLORS.paper, { kind: 'plain' }, 0, 0.35);
    tube(etching, 0.032, 0.035, 0.014, 0.16, 0.86, 0.15, COLORS.wax, { kind: 'plain' });
  },
};

// The lamps that are pieces of their own. high is where the flame is.
const LAMPS = {
  none() {},
  candle(etching, lamp) {
    candleAt(etching, 0, lamp.high - 0.24, 0, 0.14);
  },
  bracket(etching, lamp) {
    const y = lamp.high;
    const s = lamp.off[0] > 0 ? 1 : -1;
    box_(etching, 0.04, 0.3, 0.12, s * 0.2, y - 0.1, 0, COLORS.iron, { kind: 'plain' });
    tube(etching, 0.012, 0.012, 0.25, s * 0.1, y - 0.16, 0, COLORS.iron, { kind: 'plain', n: 6 }, 0, 0, Math.PI / 2);
    tube(etching, 0.07, 0.03, 0.07, 0, y - 0.13, 0, COLORS.brass, { kind: 'plain' });
    spun(
      etching,
      [
        [0, 0],
        [0.03, 0.03],
        [0.02, 0.09],
        [0, 0.15],
      ],
      0,
      y - 0.09,
      0,
      COLORS.flame,
      { kind: 'plain', glow: 1, n: 8 },
    );
  },
  wheel(etching, lamp, room) {
    const y = lamp.high;
    etching.put(new THREE.TorusGeometry(0.72, 0.05, 6, 28), COLORS.dark, { at: place_(0, y - 0.18, 0, Math.PI / 2) });
    for (const a of [0, Math.PI / 2]) box_(etching, 1.44, 0.06, 0.08, 0, y - 0.18, 0, COLORS.dark, {}, 0, a);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      candleAt(etching, Math.cos(a) * 0.72, y - 0.16, Math.sin(a) * 0.72, 0.08);
    }
    for (const a of [0.5, 2.6, 4.7])
      tube(
        etching,
        0.012,
        0.012,
        1.0,
        Math.cos(a) * 0.35,
        y + 0.27,
        Math.sin(a) * 0.35,
        COLORS.iron,
        { kind: 'plain', n: 5 },
        Math.sin(a) * -0.8,
        0,
        Math.cos(a) * 0.8,
      );
    tube(etching, 0.02, 0.02, room.high - y - 0.6, 0, y + 0.6 + (room.high - y - 0.6) / 2, 0, COLORS.iron, { kind: 'plain', n: 6 });
  },
};
