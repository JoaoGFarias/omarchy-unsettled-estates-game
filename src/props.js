// ---- What stands in the rooms, built from boxes and turned shapes ---------------------------------------------------------
// Each piece is drawn with its back to the wall at -z, its front toward +z, and the floor at 0. done: how it looks once
// the matter is settled.
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const place_ = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) =>
  new THREE.Matrix4().compose(V(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)).clone(), typeof s === 'number' ? V(s, s, s) : V(...s));
const box_ = (e, w, h, d, x, y, z, color, o = {}, rx = 0, ry = 0, rz = 0) =>
  e.put(new THREE.BoxGeometry(w, h, d), color, { ...o, at: place_(x, y, z, rx, ry, rz) });
const tube = (e, r0, r1, h, x, y, z, color, o = {}, rx = 0, ry = 0, rz = 0) =>
  e.put(new THREE.CylinderGeometry(r0, r1, h, o.n ?? 12), color, { ...o, at: place_(x, y, z, rx, ry, rz) });
const spun = (e, outline, x, y, z, color, o = {}, rx = 0, ry = 0, rz = 0) =>
  e.put(
    new THREE.LatheGeometry(
      outline.map(([r, h]) => new THREE.Vector2(r, h)),
      o.n ?? 14,
    ),
    color,
    { ...o, at: place_(x, y, z, rx, ry, rz) },
  );
const ball = (e, r, x, y, z, color, o = {}, s = 1) =>
  e.put(new THREE.SphereGeometry(r, o.n ?? 12, 9), color, { ...o, at: place_(x, y, z, 0, 0, 0, s) });
const T_ = TINT;

const stoolAt = (e, x, z, turn = 0, y = 0) => {
  tube(e, 0.2, 0.21, 0.06, x, y + 0.6, z, T_.oak, { n: 14 });
  for (let i = 0; i < 3; i++) {
    const a = turn + i * 2.09;
    tube(
      e,
      0.022,
      0.03,
      0.6,
      x + Math.cos(a) * 0.15,
      y + 0.29,
      z + Math.sin(a) * 0.15,
      T_.dark,
      { n: 7 },
      Math.sin(a) * 0.17,
      0,
      -Math.cos(a) * 0.17,
    );
  }
};

const candleAt = (e, x, y, z, tall = 0.18) => {
  spun(
    e,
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
    T_.brass,
    { kind: 'plain' },
  );
  tube(e, 0.022, 0.026, tall, x, y + 0.07 + tall / 2, z, T_.linen, { kind: 'plain', n: 8 });
  spun(
    e,
    [
      [0, 0],
      [0.018, 0.02],
      [0.012, 0.05],
      [0, 0.085],
    ],
    x,
    y + tall + 0.08,
    z,
    T_.flame,
    { kind: 'plain', glow: 1, n: 8 },
  );
};

const mugAt = (e, x, y, z, color = T_.stone) => {
  tube(e, 0.045, 0.05, 0.11, x, y + 0.055, z, color, { kind: 'plain', n: 10 });
  e.put(new THREE.TorusGeometry(0.035, 0.01, 5, 9), color, { kind: 'plain', at: place_(x + 0.06, y + 0.055, z) });
};

const bottleAt = (e, x, y, z, color, s = 1) =>
  spun(
    e,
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
const paperAt = (e, w, h, x, y, z, rx = 0, ry = 0, rz = 0) => box_(e, w, h, 0.012, x, y, z, T_.paper, { kind: 'script' }, rx, ry, rz);
const roundTable = (e, r = 0.62) => {
  tube(e, r, r, 0.06, 0, 0.8, 0, T_.oak, { n: 22 });
  tube(e, r - 0.05, r - 0.05, 0.05, 0, 0.75, 0, T_.dark, { n: 22 });
  spun(
    e,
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
    T_.dark,
    {},
  );
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.78;
    box_(e, 0.42, 0.07, 0.09, Math.cos(a) * 0.2, 0.06, Math.sin(a) * 0.2, T_.dark, {}, 0, -a);
  }
};

const legs = (e, w, d, h, color = T_.dark, t = 0.07) => {
  for (const x of [-1, 1]) for (const z of [-1, 1]) box_(e, t, h, t, x * (w / 2 - t / 2), h / 2, z * (d / 2 - t / 2), color);
};

// A clock's face: on a disc of paper, twelve strokes and two hands. at: hours, as a number.
function faceAt(e, r, x, y, z, hours, turn = 0) {
  const m = place_(x, y, z, 0, turn);
  const old = e.from;
  e.from = old.clone().multiply(m);
  e.put(new THREE.CylinderGeometry(r, r, 0.02, 26), T_.paper, { kind: 'plain', at: place_(0, 0, 0, Math.PI / 2) });
  e.put(new THREE.TorusGeometry(r, r * 0.09, 6, 26), T_.brass, { kind: 'plain', at: place_(0, 0, 0.005) });
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    box_(
      e,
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
    box_(e, r * w, r * l, 0.008, (Math.sin(a) * r * l) / 2, (Math.cos(a) * r * l) / 2, 0.018, INK_, { kind: 'plain' }, 0, 0, -a);
  e.from = old;
}

const INK_ = blend(DARK ? PALETTE.background : PALETTE.foreground, '#000000', 0.5);
const LATE = 11 - 1 / 60;
const bedAt = (e, done, w = 1.05) => {
  box_(e, w, 0.28, 1.9, 0, 0.3, 0, T_.dark);
  box_(e, w - 0.04, 0.2, 1.8, 0, 0.53, 0, T_.linen, { kind: 'cloth' });
  for (const [z, h] of [
    [-0.95, 1.15],
    [0.95, 0.72],
  ]) {
    box_(e, w + 0.08, h, 0.07, 0, h / 2, z, T_.oak);
    for (const x of [-1, 1]) ball(e, 0.06, x * (w / 2 + 0.02), h + 0.03, z, T_.oak);
  }
  e.put(new THREE.SphereGeometry(0.3, 12, 8), T_.linen, {
    kind: 'cloth',
    at: place_(0, 0.68, -0.66, 0, 0, 0, [1.25, done ? 0.2 : 0.38, 0.75]),
  });
  if (done) {
    box_(e, w + 0.05, 0.1, 0.95, 0, 0.67, 0.45, T_.sea, { kind: 'cloth' });
    box_(e, w * 0.75, 0.08, 0.5, 0.14, 0.73, -0.12, T_.linen, { kind: 'cloth' }, 0.05, 0.35, 0.06);
  } else {
    box_(e, w + 0.05, 0.12, 1.32, 0, 0.66, 0.27, T_.sea, { kind: 'cloth' });
    box_(e, w + 0.06, 0.03, 0.24, 0, 0.73, -0.3, T_.linen, { kind: 'cloth' });
  }
};

const backOf = (e, w, h, d, y) => {
  box_(e, w, h, d, 0, y, 0, T_.dark);
  box_(e, w * 0.72, h * 0.72, 0.02, 0, y, d / 2 + 0.005, T_.pale);
  ball(e, 0.02, w * 0.28, y, d / 2 + 0.02, T_.brass, { kind: 'plain' });
};

const PROPS = {
  stairs(e) {
    for (let i = 0; i < 7; i++) box_(e, 2, 0.3, 0.34, 0, 0.15 + i * 0.3, 0.84 - i * 0.3, T_.stone, { kind: 'flags' });
    for (const x of [-1, 1]) box_(e, 0.12, 0.09, 2.7, x * 0.86, 1.75, 0.02, T_.dark, {}, 0.78);
  },
  notice(e) {
    box_(e, 0.92, 1.16, 0.05, 0, 1.6, -0.96, T_.dark);
    paperAt(e, 0.62, 0.86, 0, 1.6, -0.92, 0, 0, 0.03);
    box_(e, 0.36, 0.05, 0.014, -0.04, 1.93, -0.913, INK_, { kind: 'plain' }, 0, 0, 0.03);
    tube(e, 0.055, 0.055, 0.025, 0.16, 1.29, -0.9, T_.wax, { kind: 'plain' }, Math.PI / 2);
  },
  boots(e) {
    box_(e, 0.9, 0.06, 0.3, 0, 0.22, -0.8, T_.oak);
    for (const [x, c] of [
      [-0.3, T_.leather],
      [-0.12, T_.leather],
      [0.14, T_.slate],
      [0.31, T_.slate],
    ]) {
      tube(e, 0.065, 0.06, 0.32, x, 0.42, -0.84, c, { kind: 'cloth', n: 9 });
      e.put(new THREE.SphereGeometry(0.075, 9, 6), c, { kind: 'plain', at: place_(x, 0.29, -0.74, 0, 0, 0, [0.85, 0.7, 1.5]) });
    }
  },
  // The inn's sign over the front door: a clock's face without hands.
  sign(e) {
    box_(e, 0.07, 0.07, 1.1, 0, 3.5, -0.45, T_.iron, { kind: 'plain' });
    for (const z of [-0.25, 0.02]) box_(e, 0.015, 0.25, 0.015, 0, 3.35, z, T_.iron, { kind: 'plain' });
    box_(e, 0.05, 0.78, 0.78, 0, 2.86, -0.12, T_.night, { kind: 'wood' }, 0.03);
    e.put(new THREE.CylinderGeometry(0.3, 0.3, 0.065, 24), T_.paper, { kind: 'plain', at: place_(0, 2.86, -0.12, 0, 0, Math.PI / 2) });
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      for (const x of [-0.036, 0.036])
        box_(e, 0.006, 0.05, 0.02, x, 2.86 + Math.cos(a) * 0.24, -0.12 + Math.sin(a) * 0.24, INK_, { kind: 'plain' }, a);
    }
  },
  bell(e, t, done) {
    box_(e, 1.3, 1.08, 0.62, 0, 0.54, 0, T_.oak, { kind: 'panel' });
    box_(e, 1.6, 0.08, 0.8, 0, 1.12, 0, T_.dark);
    for (const x of [-0.42, 0.42]) box_(e, 0.09, 1.0, 0.09, x, 1.66, 0, T_.dark);
    box_(e, 1.06, 0.11, 0.12, 0, 2.18, 0, T_.dark);
    spun(
      e,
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
      T_.brass,
      { kind: 'plain', n: 20 },
    );
    if (done) {
      tube(e, 0.012, 0.012, 0.3, 0.02, 1.8, 0, T_.iron, { kind: 'plain', n: 6 });
      ball(e, 0.05, 0.03, 1.64, 0, T_.iron, { kind: 'plain' });
    } else ball(e, 0.02, 0, 1.92, 0, T_.iron, { kind: 'plain' });
    tube(e, 0.01, 0.01, 0.55, 0.32, 1.86, 0.02, T_.linen, { kind: 'plain', n: 6 });
  },
  counter(e, t) {
    box_(e, 2, 1.08, 0.62, 0, 0.54, 0, T_.oak, { kind: 'panel' });
    box_(e, 2, 0.08, 0.8, 0, 1.12, 0, T_.dark);
    box_(e, 2, 0.05, 0.05, 0, 0.2, -0.42, T_.brass, { kind: 'plain' });
    box_(e, 2, 0.05, 0.05, 0, 0.2, 0.42, T_.brass, { kind: 'plain' });
    const k = t.at[0];
    for (let i = 0; i < 3; i++)
      if (dice(k, i) > 0.35)
        mugAt(e, -0.7 + i * 0.5 + dice(k, i + 9) * 0.2, 1.16, 0.12 - dice(i, k) * 0.3, dice(k + 1, i) > 0.5 ? T_.stone : T_.copper);
    if (k === 16) {
      tube(e, 0.16, 0.16, 0.36, 0.2, 1.42, -0.12, T_.oak, { n: 14 }, 0, 0, Math.PI / 2);
      box_(e, 0.3, 0.1, 0.26, 0.2, 1.21, -0.12, T_.dark);
    }
  },
  bottles(e, t) {
    box_(e, 1.9, 0.9, 0.36, 0, 0.45, -0.8, T_.oak, { kind: 'wood' });
    for (const y of [1.25, 1.7, 2.15]) {
      box_(e, 1.94, 0.045, 0.28, 0, y, -0.84, T_.dark);
      for (let i = 0; i < 9; i++) {
        const k = dice(t.at[0] * 7 + i, y);
        if (k > 0.2)
          bottleAt(
            e,
            -0.8 + i * 0.2,
            y + 0.02,
            -0.84,
            [T_.bottle, T_.wine, T_.copper, T_.sea, T_.linen][Math.floor(k * 25) % 5],
            0.8 + dice(i, y) * 0.35,
          );
      }
    }
    for (const x of [-0.95, 0.95]) box_(e, 0.05, 1.5, 0.3, x, 1.6, -0.84, T_.dark);
    box_(e, 2, 0.1, 0.38, 0, 2.62, -0.82, T_.dark);
  },
  hearth(e, t, done) {
    for (const x of [-0.82, 0.82]) box_(e, 0.42, 1.5, 0.95, x, 0.75, -0.52, T_.stone, { kind: 'stone' });
    box_(e, 2.2, 0.3, 1.05, 0, 1.6, -0.5, T_.dark);
    e.put(new THREE.CylinderGeometry(0.62, 1.36, 2.6, 4, 1), T_.plaster, {
      kind: 'plaster',
      at: place_(0, 3.05, -0.72, 0, Math.PI / 4, 0, [1, 1, 0.55]),
    });
    box_(e, 1.3, 1.5, 0.08, 0, 0.75, -0.96, INK_, { kind: 'stone' });
    box_(e, 2.1, 0.07, 1.3, 0, 0.035, -0.3, T_.stone, { kind: 'flags' });
    for (const [x, y, r] of [
      [-0.12, 0.17, 0.3],
      [0.14, 0.18, -0.35],
      [0, 0.3, 0.1],
    ])
      tube(e, 0.075, 0.08, 0.72, x, y, -0.5, T_.dark, { n: 8 }, 0, r, Math.PI / 2);
    for (const x of [-0.42, 0.42]) box_(e, 0.04, 0.42, 0.05, x, 0.24, -0.28, T_.iron, { kind: 'plain' });
    if (!done)
      for (const [x, z, h] of [
        [-0.17, -0.5, 0.5],
        [0.03, -0.55, 0.72],
        [0.2, -0.48, 0.44],
        [0.08, -0.4, 0.32],
      ])
        spun(
          e,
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
          h > 0.6 ? T_.flame : HEXES.fire,
          { kind: 'plain', glow: 1, n: 7 },
        );
    else ball(e, 0.2, 0, 0.22, -0.5, HEXES.fire, { kind: 'plain', glow: 0.7 }, [1.5, 0.35, 0.8]);
    for (const [x, k] of [
      [-0.75, 0],
      [-0.5, 1],
      [0.62, 2],
    ])
      bottleAt(e, x, 1.75, -0.35, [T_.copper, T_.sea, T_.brass][k], 0.8);
    tube(e, 0.09, 0.09, 0.04, 0.2, 1.88, -0.4, T_.brass, { kind: 'plain' }, 1.3);
  },
  settee(e) {
    box_(e, 1.8, 0.1, 0.55, 0, 0.46, -0.6, T_.oak);
    box_(e, 1.8, 1.0, 0.07, 0, 0.98, -0.9, T_.oak, { kind: 'panel' });
    for (const x of [-0.88, 0.88]) box_(e, 0.07, 0.75, 0.6, x, 0.38, -0.62, T_.dark);
    box_(e, 1.7, 0.09, 0.5, 0, 0.55, -0.6, T_.wine, { kind: 'cloth' });
  },
  laidTable(e, t, done) {
    roundTable(e, 0.66);
    tube(e, 0.7, 0.7, 0.012, 0, 0.838, 0, T_.linen, { kind: 'cloth', n: 26 });
    spun(
      e,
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
      T_.paper,
      { kind: 'plain', n: 20 },
    );
    if (!done) tube(e, 0.105, 0.1, 0.012, 0, 0.872, 0.28, T_.copper, { kind: 'plain', n: 18 });
    box_(e, 0.02, 0.01, 0.2, 0.24, 0.852, 0.28, T_.brass, { kind: 'plain' });
    box_(e, 0.02, 0.01, 0.2, -0.24, 0.852, 0.28, T_.brass, { kind: 'plain' });
    mugAt(e, 0.33, 0.85, 0.02, T_.copper);
    paperAt(e, 0.17, 0.11, -0.28, 0.9, -0.02, -0.5, 0.3);
    e.put(new THREE.ConeGeometry(0.07, 0.13, 4), T_.linen, { kind: 'cloth', at: place_(-0.36, 0.91, 0.25) });
    // The lamp that was kept burning.
    spun(
      e,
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
      T_.brass,
      { kind: 'plain', n: 16 },
    );
    spun(
      e,
      [
        [0.045, 0],
        [0.085, 0.09],
        [0.05, 0.2],
        [0.04, 0.32],
      ],
      0,
      1.07,
      -0.3,
      done ? T_.stone : T_.flame,
      { kind: 'plain', glow: done ? 0 : 0.95 },
    );
    box_(e, 0.42, 0.05, 0.42, 0, 0.5, 0.86, T_.oak);
    box_(e, 0.42, 0.55, 0.05, 0, 0.85, 1.05, T_.oak);
    legs2(e, 0.38, 0.5, 0.86);
    if (done) paperAt(e, 0.18, 0.12, 0.2, 0.855, 0.05, -Math.PI / 2, 0, 0.3);
  },
  window(e, t, done) {
    const y = 1.75;
    for (const x of [-0.62, 0.62]) box_(e, 0.09, 1.5, 0.12, x, y, -0.94, T_.dark);
    for (const s of [-0.75, 0.75]) box_(e, 1.42, 0.1, 0.16, 0, y + s, -0.92, T_.dark);
    box_(e, 1.16, 1.42, 0.02, 0, y, -0.985, done ? T_.day : T_.earth, { kind: done ? 'plain' : 'earth', glow: done ? 0.96 : 0 });
    box_(e, 0.045, 1.42, 0.05, 0, y, -0.95, T_.dark);
    for (const s of [-0.24, 0.24]) box_(e, 1.16, 0.045, 0.05, 0, y + s, -0.95, T_.dark);
    box_(e, 1.5, 0.05, 0.3, 0, y - 0.8, -0.86, T_.oak);
    for (const x of [-0.72, 0.72]) box_(e, 0.24, 1.62, 0.09, x, y - 0.03, -0.87, T_.wine, { kind: 'cloth' }, 0, 0, x * 0.03);
    box_(e, 1.9, 0.05, 0.05, 0, y + 0.86, -0.84, T_.brass, { kind: 'plain' });
  },
  table(e, t) {
    roundTable(e);
    const k = t.at[0] * 3 + t.at[1];
    for (let i = 0; i < 3; i++) {
      const a = dice(k, i) * 1.2 + i * 2.1;
      stoolAt(e, Math.cos(a) * 0.72, Math.sin(a) * 0.72, a);
      if (dice(k + 3, i) > 0.3) mugAt(e, Math.cos(a) * 0.38, 0.83, Math.sin(a) * 0.38, dice(k, i + 4) > 0.5 ? T_.copper : T_.stone);
    }
    candleAt(e, 0.02, 0.83, 0, 0.1);
  },
  coats(e) {
    box_(e, 1.5, 0.12, 0.05, 0, 1.85, -0.96, T_.dark);
    for (let i = 0; i < 4; i++) {
      const x = -0.6 + i * 0.4;
      tube(e, 0.012, 0.012, 0.12, x, 1.87, -0.89, T_.brass, { kind: 'plain', n: 6 }, Math.PI / 2 - 0.4);
      if (i % 2 === 0)
        spun(
          e,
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
          i ? T_.moss : T_.plum,
          { kind: 'cloth', n: 9 },
        );
      else
        spun(
          e,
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
          T_.leather,
          { kind: 'cloth' },
          Math.PI / 2 - 0.2,
        );
    }
  },
  patch(e, t, done) {
    const r = 0.3;
    if (done) {
      box_(e, 0.1, 0.4, 0.1, 0, 1.75, -0.93, T_.dark);
      faceAt(e, r, 0, 2.05, -0.9, 11.02);
      e.put(new THREE.TorusGeometry(r + 0.05, 0.05, 8, 26), T_.dark, { at: place_(0, 2.05, -0.92) });
    } else {
      e.put(new THREE.CylinderGeometry(r + 0.05, r + 0.05, 0.008, 28), blend(T_.plaster, '#ffffff', 0.5), {
        kind: 'plain',
        at: place_(0, 2.05, -0.993, Math.PI / 2),
      });
      tube(e, 0.012, 0.012, 0.06, 0, 2.32, -0.97, T_.iron, { kind: 'plain', n: 6 }, Math.PI / 2 - 0.3);
    }
  },
  slate(e, t, done) {
    box_(e, 1.2, 1.35, 0.05, 0, 1.75, -0.96, T_.oak);
    box_(e, 1.05, 1.2, 0.02, 0, 1.75, -0.93, T_.slate, { kind: 'plain' });
    const c = blend(T_.linen, T_.slate, 0.15);
    for (const [y, w, x] of [
      [2.18, 0.5, 0],
      [1.98, 0.34, -0.25],
      [1.85, 0.28, -0.28],
      [1.72, 0.44, -0.2],
      [1.42, 0.42, -0.21],
    ])
      for (let i = 0; i < w / 0.045; i++)
        if (dice(i, y * 9) > 0.16)
          box_(e, 0.012, 0.045 + dice(y, i) * 0.035, 0.004, x - w / 2 + i * 0.045, y, -0.918, c, { kind: 'plain' }, 0, 0, dice(i, y) - 0.5);
    if (done) for (const x of [0.12, 0.2]) box_(e, 0.02, 0.12, 0.004, x, 1.42, -0.918, c, { kind: 'plain' });
    else box_(e, 0.36, 0.14, 0.004, 0.26, 1.42, -0.918, blend(T_.slate, '#ffffff', 0.16), { kind: 'plain' });
  },
  stove(e, t, done) {
    box_(e, 1.7, 0.9, 0.95, 0, 0.45, -0.45, T_.stone, { kind: 'tile' });
    box_(e, 1.8, 0.07, 1.05, 0, 0.93, -0.45, T_.iron, { kind: 'plain' });
    box_(e, 0.5, 0.34, 0.03, -0.3, 0.42, 0.04, INK_, { kind: 'plain' });
    box_(e, 0.36, 0.2, 0.02, -0.3, 0.4, 0.056, HEXES.fire, { kind: 'plain', glow: done ? 0.4 : 1 });
    for (const x of [-0.42, -0.3, -0.18]) box_(e, 0.025, 0.24, 0.02, x, 0.4, 0.07, T_.iron, { kind: 'plain' });
    tube(e, 0.13, 0.13, 2.4, 0.55, 2.1, -0.7, T_.iron, { kind: 'plain' });
    spun(
      e,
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
      T_.copper,
      { kind: 'plain', n: 20 },
    );
    tube(e, 0.25, 0.25, 0.01, -0.3, 1.24, -0.4, HEXES.soup, { kind: 'plain', n: 18 });
    tube(e, 0.015, 0.015, 0.5, -0.2, 1.42, -0.32, T_.oak, { n: 6 }, 0.3, 0, -0.4);
    box_(e, 0.12, 0.2, 0.02, 0.35, 0.65, 0.05, T_.iron, { kind: 'plain' });
    spun(
      e,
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
      T_.paper,
      { kind: 'plain' },
    );
  },
  worktable(e, t) {
    box_(e, 1.0, 0.09, 2.02, 0, 0.88, 0, T_.pale);
    for (const x of [-0.42, 0.42]) box_(e, 0.1, 0.84, 0.1, x, 0.42, t.at[0] % 2 ? 0.8 : -0.8, T_.oak);
    box_(e, 0.86, 0.04, 1.9, 0, 0.3, 0, T_.oak);
    const k = t.at[0];
    if (k === 3) {
      ball(e, 0.17, 0.1, 1.02, 0.3, T_.pale, { kind: 'plaster' }, [1.3, 0.75, 1]);
      ball(e, 0.15, -0.2, 1.0, 0.6, T_.pale, { kind: 'plaster' }, [1, 0.7, 1.4]);
      box_(e, 0.5, 0.03, 0.34, 0.1, 0.94, -0.4, T_.oak);
      for (let i = 0; i < 4; i++)
        ball(e, 0.05, 0.0 + i * 0.09, 1.0, -0.42 + (i % 2) * 0.09, i % 2 ? T_.copper : T_.moss, { kind: 'plain' });
    } else {
      for (let i = 0; i < 5; i++)
        spun(
          e,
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
          T_.paper,
          { kind: 'plain' },
        );
      tube(e, 0.1, 0.08, 0.2, -0.2, 1.03, 0.3, T_.sea, { kind: 'plain' });
    }
    tube(e, 0.13, 0.12, 0.26, 0.05, 0.45, 0.1, T_.copper, { kind: 'plain' });
  },
  dresser(e, t) {
    box_(e, 1.96, 0.95, 0.5, 0, 0.475, -0.7, T_.sea);
    for (const x of [-0.48, 0.48]) {
      box_(e, 0.84, 0.62, 0.03, x, 0.45, -0.44, blend(T_.sea, '#ffffff', 0.12));
      ball(e, 0.03, x * 0.4, 0.5, -0.41, T_.brass, { kind: 'plain' });
    }
    box_(e, 2, 0.05, 0.56, 0, 0.97, -0.7, T_.pale);
    for (const y of [1.45, 1.9, 2.35]) {
      box_(e, 1.94, 0.04, 0.26, 0, y, -0.85, T_.pale);
      if (y < 2.3)
        for (let i = 0; i < 6; i++)
          if (dice(i, y + t.at[0]) > 0.15)
            e.put(new THREE.CylinderGeometry(0.14, 0.09, 0.025, 18), i % 3 ? T_.paper : T_.wallpaper, {
              kind: 'plain',
              at: place_(-0.78 + i * 0.31, y + 0.17, -0.9, Math.PI / 2 - 0.2),
            });
    }
    for (const x of [-0.97, 0.97]) box_(e, 0.05, 1.45, 0.28, x, 1.68, -0.85, T_.pale);
  },
  sink(e) {
    box_(e, 1.5, 0.75, 0.6, 0, 0.375, -0.66, T_.oak);
    box_(e, 1.5, 0.24, 0.62, 0, 0.86, -0.65, T_.stone, { kind: 'plaster' });
    box_(e, 1.2, 0.02, 0.42, 0, 0.985, -0.62, T_.sea, { kind: 'plain' });
    tube(e, 0.04, 0.05, 0.7, 0.5, 1.3, -0.88, T_.iron, { kind: 'plain' });
    tube(e, 0.03, 0.03, 0.3, 0.5, 1.55, -0.75, T_.iron, { kind: 'plain' }, Math.PI / 2);
    tube(e, 0.02, 0.02, 0.6, 0.66, 1.5, -0.88, T_.iron, { kind: 'plain' }, 0, 0, 0.4);
  },
  pans(e) {
    box_(e, 0.08, 0.06, 3.4, 0, 2.28, 1, T_.iron, { kind: 'plain' });
    for (const z of [-0.4, 2.4]) box_(e, 0.02, 1.1, 0.02, 0, 2.8, z, T_.iron, { kind: 'plain' });
    for (let i = 0; i < 7; i++) {
      const z = -0.45 + i * 0.48;
      const r = 0.12 + dice(i, 3) * 0.08;
      if (i % 3 === 2) {
        for (let k = 0; k < 6; k++)
          ball(e, 0.05, Math.cos(k) * 0.05, 2.1 - k * 0.07, z + Math.sin(k) * 0.05, i > 4 ? T_.pale : T_.wine, { kind: 'plain', n: 8 });
        continue;
      }
      box_(e, 0.025, 0.3, 0.03, 0, 2.1, z, T_.iron, { kind: 'plain' });
      e.put(new THREE.CylinderGeometry(r, r * 0.86, 0.09, 18), i % 2 ? T_.copper : T_.iron, {
        kind: 'plain',
        at: place_(0, 1.96 - r, z, 0, 0, Math.PI / 2),
      });
    }
  },
  sacks(e) {
    for (const [x, z, s, c] of [
      [-0.4, -0.5, 1, T_.linen],
      [0.25, -0.55, 1.1, T_.pale],
      [-0.05, 0, 0.85, T_.linen],
    ])
      spun(
        e,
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
  barrel(e, t) {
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
      const old = e.from;
      e.from = old.clone().multiply(place_(x, y, z, rx, ry, 0, s));
      spun(e, o, 0, 0, 0, T_.oak, { n: 16 });
      for (const h of [0.17, 0.42, 0.7, 0.94]) {
        const r = h > 0.3 && h < 0.8 ? 0.473 : 0.425;
        tube(e, r, r, 0.045, 0, h, 0, T_.iron, { kind: 'plain', n: 16 });
      }
      e.from = old;
    };
    const k = dice(t.at[0], t.at[1]);
    if (k > 0.45) cask(0, 0, -0.1, 0, k * 6);
    else {
      cask(-0.48, 0.47, -0.65, Math.PI / 2, 0, 0.98);
      cask(0.48, 0.47, -0.65, Math.PI / 2, 0, 0.98);
      cask(0, 1.27, -0.65, Math.PI / 2, 0, 0.98);
    }
    if (k > 0.8) mugAt(e, 0.1, 1.1, 0, T_.copper);
  },
  rack(e, t) {
    for (const x of [-0.9, 0, 0.9]) box_(e, 0.07, 1.7, 0.6, x, 0.85, 0, T_.dark);
    for (let j = 0; j < 4; j++) {
      box_(e, 1.86, 0.05, 0.62, 0, 0.18 + j * 0.42, 0, T_.dark);
      for (let i = 0; i < 8; i++)
        if (dice(i * 3 + j, t.at[0]) > 0.25)
          for (const s of [1])
            bottleAt(e, -0.79 + i * 0.22 + (i > 3 ? 0.04 : 0), 0.27 + j * 0.42, 0.24 * s, dice(j, i) > 0.4 ? T_.bottle : T_.wine, 1.1, e);
    }
    box_(e, 1.95, 0.06, 0.68, 0, 1.72, 0, T_.dark);
  },
  // One mark for each night, in fives: thousands of them, lower and lower.
  chalk(e) {
    const c = blend(T_.linen, '#ffffff', 0.4);
    for (let j = 0; j < 13; j++)
      for (let i = 0; i < 26; i++) {
        const x = -2.75 + i * 0.215;
        const sag = 0.5 * (i / 26) ** 2;
        const y = 2.35 - j * 0.135 - sag;
        if (y < 0.4) continue;
        for (let k = 0; k < 4; k++)
          if (k % 2 === 0 || j < 9)
            box_(
              e,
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
        box_(e, 0.15, 0.011, 0.004, x + 0.05, y, -0.99, c, { kind: 'plain', id: 0.31 }, 0, 0, 0.5);
      }
    box_(e, 0.34, 0.3, 0.34, 2.45, 0.15, -0.6, T_.oak);
  },
  keepsake(e) {
    box_(e, 0.8, 0.05, 0.6, 0, 0.8, 0, T_.dark);
    legs(e, 0.7, 0.5, 0.78, T_.dark, 0.05);
    box_(e, 0.62, 0.012, 0.75, 0, 0.832, 0, T_.linen, { kind: 'cloth' });
  },
  tallClock(e, t, done) {
    const old = e.from;
    e.from = old.clone().multiply(place_(0, 0, -0.55, 0, done ? 0 : Math.PI + (dice(t.at[1], 3) - 0.5) * 0.3));
    box_(e, 0.62, 0.45, 0.42, 0, 0.225, 0, T_.dark);
    box_(e, 0.46, 1.1, 0.34, 0, 1.0, 0, T_.oak);
    box_(e, 0.62, 0.62, 0.42, 0, 1.86, 0, T_.dark);
    e.put(new THREE.CylinderGeometry(0.31, 0.31, 0.42, 18, 1, false, 0, Math.PI), T_.dark, {
      at: place_(0, 2.17, 0, Math.PI / 2, 0, Math.PI / 2),
    });
    box_(e, 0.26, 0.84, 0.02, 0, 1.0, 0.175, INK_, { kind: 'plain' });
    tube(e, 0.075, 0.075, 0.02, 0.04, 0.78, 0.19, T_.brass, { kind: 'plain', n: 16 }, Math.PI / 2);
    box_(e, 0.014, 0.6, 0.01, 0.02, 1.1, 0.19, T_.brass, { kind: 'plain' }, 0, 0, 0.06);
    faceAt(e, 0.23, 0, 1.9, 0.215, done ? 11.02 : LATE);
    box_(e, 0.36, 0.95, 0.012, 0, 1.0, -0.175, T_.pale);
    box_(e, 0.48, 0.5, 0.012, 0, 1.86, -0.215, T_.pale);
    ball(e, 0.018, 0.12, 1.9, -0.225, T_.brass, { kind: 'plain' });
    e.from = old;
  },
  wallClocks(e, t, done) {
    const k = t.at[0] + t.at[1] * 5;
    for (let i = 0; i < 5; i++) {
      const x = -0.72 + (i % 3) * 0.7 + (i > 2 ? 0.36 : 0) + (dice(k, i) - 0.5) * 0.12;
      const y = (i > 2 ? 3.05 : 1.75) + (dice(i, k) - 0.5) * 0.7;
      const r = 0.17 + dice(k + i, 2) * 0.11;
      const old = e.from;
      e.from = old.clone().multiply(place_(x, y, -0.9));
      if (i % 2) box_(e, r * 2.3, r * 2.9, 0.16, 0, -r * 0.25, 0, i > 2 ? T_.oak : T_.dark);
      else e.put(new THREE.CylinderGeometry(r * 1.2, r * 1.2, 0.14, 20), T_.oak, { at: place_(0, 0, 0, Math.PI / 2) });
      if (done) faceAt(e, r, 0, 0, 0.09, 11.02 + (dice(i, k + 2) - 0.5) * 0.06);
      else {
        box_(e, r * 1.3, r * 1.3, 0.012, 0, 0, 0.085, T_.pale, {}, 0, 0, i % 2 ? 0 : 0.78);
        ball(e, 0.016, r * 0.3, 0, 0.1, T_.brass, { kind: 'plain' });
      }
      e.from = old;
    }
  },
  mantelClocks(e, t, done) {
    box_(e, 1.8, 0.06, 0.5, 0, 0.9, -0.68, T_.oak);
    box_(e, 1.74, 0.05, 0.46, 0, 0.35, -0.68, T_.oak);
    for (const x of [-0.85, 0.85]) box_(e, 0.06, 0.9, 0.46, x, 0.45, -0.68, T_.oak);
    for (let i = 0; i < 6; i++) {
      const y = i < 3 ? 0.93 : 0.375;
      const x = -0.55 + (i % 3) * 0.55;
      const r = 0.12;
      const old = e.from;
      e.from = old.clone().multiply(place_(x, y, -0.64, 0, done ? 0 : Math.PI + (dice(i, 7) - 0.5) * 0.5));
      if (i % 2) {
        e.put(new THREE.CylinderGeometry(0.19, 0.19, 0.16, 18, 1, false, 0, Math.PI), T_.dark, {
          at: place_(0, 0.13, 0, Math.PI / 2, 0, Math.PI / 2),
        });
        box_(e, 0.42, 0.13, 0.17, 0, 0.065, 0, T_.dark);
      } else {
        box_(e, 0.3, 0.34, 0.16, 0, 0.17, 0, [T_.wine, T_.sea, T_.brass][i % 3]);
      }
      faceAt(e, r, 0, 0.18, 0.09, done ? 11 : LATE);
      e.from = old;
    }
  },
  cabinet(e) {
    box_(e, 1.7, 2.0, 0.5, 0, 1.0, -0.72, T_.moss);
    for (const y of [0.3, 0.85, 1.4]) {
      box_(e, 1.56, 0.42, 0.02, 0, y + 0.18, -0.465, INK_, { kind: 'plain' });
      for (let i = 0; i < 9; i++)
        if (dice(i, y) > 0.18) {
          const x = -0.68 + i * 0.17;
          e.put(new THREE.SphereGeometry(0.062, 8, 6), [T_.wine, T_.sea, T_.leather, T_.plum, T_.linen][Math.floor(dice(y, i) * 5)], {
            kind: 'cloth',
            at: place_(x, y + 0.1, -0.42, 0, 0, (dice(i, 2) - 0.5) * 0.5, [0.8, 1.5, 0.5]),
          });
          box_(e, 0.045, 0.06, 0.006, x + 0.02, y + 0.03, -0.38, T_.paper, { kind: 'plain' });
        }
    }
    box_(e, 1.8, 0.08, 0.58, 0, 2.03, -0.7, T_.dark);
    for (const [x, c] of [
      [-0.6, T_.night],
      [-0.48, T_.wine],
    ])
      tube(e, 0.05, 0.015, 0.95, x, 0.5, -0.33, c, { kind: 'cloth', n: 8 }, -0.1, 0, 0.06);
  },
  numbers(e) {
    box_(e, 0.05, 0.05, 0.02, 0, 1.9, -0.98, T_.brass, { kind: 'plain' });
    paperAt(e, 0.3, 0.4, 0, 1.6, -0.97);
  },
  picture(e, t) {
    const k = t.at[1];
    box_(e, 0.9, 0.7, 0.05, 0, 1.6, -0.95, T_.brass, {}, 0.05, 0, k % 2 ? 0.04 : -0.03);
    box_(e, 0.76, 0.56, 0.02, 0, 1.6, -0.918, k > 8 ? T_.day : T_.sea, { kind: 'cloth' }, 0.05, 0, k % 2 ? 0.04 : -0.03);
    e.put(new THREE.ConeGeometry(0.1, 0.16, 3), T_.linen, { kind: 'plain', at: place_(0.05, 1.64, -0.9, 0, 0, 0, [1, 1, 0.06]) });
    box_(e, 0.26, 0.035, 0.01, 0.03, 1.53, -0.9, T_.dark, { kind: 'plain' });
  },
  planter(e) {
    spun(
      e,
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
      T_.copper,
      { kind: 'plain' },
    );
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4;
      const r = 0.14 + dice(i, 1) * 0.22;
      e.put(new THREE.SphereGeometry(0.2, 7, 5), T_.leaf, {
        kind: 'plain',
        at: place_(Math.cos(a) * r, 0.7 + dice(i, 2) * 0.7, -0.45 + Math.sin(a) * r, dice(i, 3), a, 0.6, [0.35, 1.2, 0.12]),
      });
    }
  },
  guestBook(e) {
    box_(e, 0.8, 0.95, 0.5, 0, 0.475, -0.6, T_.dark, { kind: 'panel' });
    box_(e, 0.9, 0.05, 0.62, 0, 1.0, -0.58, T_.oak, {}, 0.25);
    for (const x of [-1, 1]) box_(e, 0.27, 0.02, 0.36, x * 0.135, 1.05, -0.56, T_.paper, { kind: 'script' }, 0.25, 0, x * 0.05);
    tube(e, 0.04, 0.05, 0.07, 0.36, 1.09, -0.68, T_.night, { kind: 'plain' });
  },
  bed(e, t, done) {
    bedAt(e, done && t.slept);
    if (t.papers) {
      box_(e, 0.4, 0.035, 0.26, 0, 0.75, 0.25, T_.linen, { kind: 'cloth' });
      paperAt(e, 0.16, 0.1, 0, 0.82, 0.28, -0.6);
    }
  },
  nightstand(e) {
    box_(e, 0.55, 0.7, 0.45, 0, 0.35, -0.7, T_.oak);
    box_(e, 0.6, 0.04, 0.5, 0, 0.72, -0.7, T_.dark);
    box_(e, 0.42, 0.2, 0.02, 0, 0.52, -0.47, T_.pale);
    ball(e, 0.022, 0, 0.52, -0.45, T_.brass, { kind: 'plain' });
  },
  washstand(e) {
    box_(e, 0.9, 0.05, 0.5, 0, 0.8, -0.7, T_.linen, { kind: 'plaster' });
    legs(e, 0.8, 0.5, 0.78, T_.oak, 0.05);
    spun(
      e,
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
      T_.paper,
      { kind: 'plain', n: 18 },
    );
    spun(
      e,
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
      T_.wallpaper,
      { kind: 'plain' },
    );
    box_(e, 0.5, 0.65, 0.03, 0, 1.6, -0.95, T_.brass);
    box_(e, 0.42, 0.57, 0.02, 0, 1.6, -0.93, blend(T_.day, T_.slate, 0.35), { kind: 'plain' });
  },
  desk(e) {
    box_(e, 1.8, 0.07, 0.95, 0, 0.82, 0, T_.dark);
    for (const x of [-0.66, 0.66]) {
      box_(e, 0.42, 0.78, 0.8, x, 0.39, 0, T_.oak);
      for (const y of [0.2, 0.45, 0.68]) {
        box_(e, 0.34, 0.18, 0.02, x, y, -0.41, T_.pale);
        ball(e, 0.02, x, y, -0.43, T_.brass, { kind: 'plain' });
      }
    }
    for (const s of [-1, 1]) box_(e, 0.36, 0.05, 0.5, s * 0.185, 0.885, -0.12, T_.paper, { kind: 'script' }, 0, Math.PI, s * -0.05);
    box_(e, 0.8, 0.03, 0.56, 0, 0.86, -0.12, T_.wine, { kind: 'cloth' });
    for (let i = 0; i < 7; i++)
      box_(
        e,
        0.36 - i * 0.012,
        0.07,
        0.28,
        -0.62,
        0.89 + i * 0.072,
        0.15,
        [T_.wine, T_.leather, T_.sea][i % 3],
        { kind: 'plain' },
        0,
        (dice(i, 5) - 0.5) * 0.4,
      );
    box_(e, 0.5, 0.06, 0.5, 0, 0.5, -0.85, T_.leather, { kind: 'cloth' });
    box_(e, 0.5, 0.6, 0.06, 0, 0.85, -1.08, T_.oak);
    legs2(e, 0.44, 0.5, -0.85);
  },
  strongbox(e) {
    box_(e, 0.9, 0.55, 0.6, 0, 0.3, -0.5, T_.iron, { kind: 'plain' });
    for (const x of [-0.32, 0.32]) box_(e, 0.09, 0.58, 0.63, x, 0.3, -0.5, T_.slate, { kind: 'plain' });
    box_(e, 0.9, 0.06, 0.6, 0, 0.88, -0.76, T_.iron, { kind: 'plain' }, -1.25);
    for (let i = 0; i < 8; i++)
      tube(
        e,
        0.055,
        0.055,
        0.1 + dice(i, 3) * 0.09,
        -0.3 + (i % 4) * 0.19,
        0.62,
        -0.62 + Math.floor(i / 4) * 0.2,
        i % 3 ? T_.brass : T_.stone,
        { kind: 'plain', n: 10 },
      );
    box_(e, 0.22, 0.02, 0.26, 0.05, 0.71, -0.42, T_.paper, { kind: 'script' }, 0, 0.3);
  },
  shelves(e, t) {
    box_(e, 1.9, 2.3, 0.06, 0, 1.15, -0.95, T_.dark);
    for (const x of [-0.95, 0.95]) box_(e, 0.06, 2.3, 0.36, x, 1.15, -0.8, T_.oak);
    for (let i = 0; i < 6; i++) {
      const y = 0.05 + i * 0.44;
      box_(e, 1.9, 0.045, 0.36, 0, y, -0.8, T_.oak);
      if (i < 5) {
        const w = 1.15 + dice(i, t.at[1]) * 0.65;
        box_(e, w, 0.33, 0.24, -0.9 + w / 2, y + 0.19, -0.8, T_.wine, { kind: 'books' });
        if (w < 1.4)
          for (let k = 0; k < 3; k++)
            box_(
              e,
              0.36,
              0.06,
              0.26,
              0.65,
              y + 0.055 + k * 0.062,
              -0.78,
              [T_.sea, T_.leather, T_.paper][k],
              { kind: 'plain' },
              0,
              (dice(k, i) - 0.5) * 0.4,
            );
      }
    }
  },
  armchair(e, t, done) {
    const turn = Math.PI;
    const old = e.from;
    e.from = old.clone().multiply(place_(0, 0, 0, 0, turn));
    box_(e, 0.86, 0.3, 0.8, 0, 0.32, 0, T_.plum, { kind: 'cloth' });
    box_(e, 0.62, 0.14, 0.7, 0, 0.52, 0.06, blend(T_.plum, '#ffffff', 0.18), { kind: 'cloth' });
    box_(e, 0.86, 0.95, 0.2, 0, 0.88, -0.38, T_.plum, { kind: 'cloth' }, -0.14);
    for (const x of [-0.42, 0.42]) {
      box_(e, 0.17, 0.32, 0.8, x, 0.6, 0.02, T_.plum, { kind: 'cloth' });
      tube(e, 0.1, 0.1, 0.8, x, 0.77, 0.02, T_.plum, { kind: 'cloth' }, Math.PI / 2);
    }
    if (!done) {
      box_(e, 0.7, 0.06, 0.55, 0.05, 0.63, 0.12, T_.moss, { kind: 'cloth' }, 0.1, 0.2, 0.05);
      box_(e, 0.68, 0.5, 0.05, 0.05, 0.38, 0.44, T_.moss, { kind: 'cloth' }, 0, 0.1);
    }
    e.from = old;
    tube(e, 0.15, 0.15, 0.07, 0.72, 0.03, -0.35, T_.wine, { kind: 'cloth' });
  },
  // Three hooks for hats. The one in the middle stays empty until the matter is settled.
  hatHooks(e, t, done) {
    box_(e, 1.5, 0.14, 0.05, 0, 1.75, -0.96, T_.dark);
    [-0.5, 0, 0.5].forEach((x, i) => {
      tube(e, 0.014, 0.014, 0.14, x, 1.78, -0.88, i === 1 ? T_.brass : T_.iron, { kind: 'plain', n: 6 }, Math.PI / 2 - 0.4);
      if (i !== 1 || done)
        spun(
          e,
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
          i === 1 ? T_.dark : i ? T_.moss : T_.plum,
          { kind: 'cloth' },
          Math.PI / 2 - 0.25,
        );
    });
  },
  cradle(e) {
    box_(e, 0.95, 0.05, 0.5, 0, 0.3, 0, T_.oak);
    for (const z of [-0.25, 0.25]) box_(e, 0.95, 0.3, 0.04, 0, 0.46, z, T_.oak);
    for (const [x, h] of [
      [-0.48, 0.52],
      [0.48, 0.34],
    ]) {
      box_(e, 0.04, h, 0.54, x, 0.28 + h / 2, 0, T_.oak);
      tube(e, 0.03, 0.03, 0.7, x, 0.05, 0, T_.dark, { n: 6 }, Math.PI / 2);
      box_(e, 0.05, 0.24, 0.05, x, 0.17, 0, T_.dark);
    }
    box_(e, 0.85, 0.08, 0.42, 0, 0.4, 0, T_.linen, { kind: 'cloth' });
  },
  oars(e) {
    for (const [x, lean] of [
      [-0.2, 0.09],
      [0.22, -0.07],
    ]) {
      tube(e, 0.025, 0.025, 1.7, x, 1.1, -0.84, T_.pale, { n: 8 }, 0.08, 0, lean);
      box_(e, 0.17, 0.6, 0.03, x - lean * 0.9, 0.31, -0.76, T_.pale, {}, 0.08, 0, lean);
    }
  },
  keyHook(e) {
    box_(e, 0.3, 0.42, 0.03, 0, 1.55, -0.975, T_.oak);
    tube(e, 0.01, 0.01, 0.09, 0, 1.68, -0.93, T_.brass, { kind: 'plain', n: 6 }, Math.PI / 2 - 0.4);
    paperAt(e, 0.22, 0.12, 0, 1.4, -0.95);
  },
  // Other people's things, piled up, each with its label. No two piles are alike.
  hoard(e, t) {
    const k = t.at[0] * 7 + t.at[1] * 3;
    const d = i => dice(k, i);
    const tag = (x, y, z, ry = 0) => {
      paperAt(e, 0.13, 0.08, x, y, z, 0, ry, 0.12);
    };
    const pick = i => [T_.oak, T_.pale, T_.sea, T_.leather, T_.moss, T_.wine][Math.floor(d(i) * 6)];
    const tops = [-0.56, 0.06, 0.62].map((x, i) => {
      const w = 0.5 + d(i) * 0.12;
      const h = 0.42 + d(i + 3) * 0.5;
      const z = -0.6 + d(i + 6) * 0.14;
      const ry = (d(i + 9) - 0.5) * 0.3;
      box_(e, w, h, 0.56, x, h / 2, z, pick(i + 12), {}, 0, ry);
      box_(e, w + 0.03, 0.05, 0.59, x, h - 0.05, z, T_.dark, {}, 0, ry);
      tag(x + 0.05, h * 0.55, z + 0.31, ry);
      return [x, h, z];
    });
    const on = [
      (x, y, z) => {
        spun(
          e,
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
          T_.copper,
          { kind: 'plain' },
        );
        tube(e, 0.02, 0.03, 0.2, x + 0.2, y + 0.16, z, T_.copper, { kind: 'plain', n: 7 }, 0, 0, -0.7);
        tag(x, y + 0.1, z + 0.19);
      },
      (x, y, z) => {
        const old = e.from;
        e.from = old.clone().multiply(place_(x, y + 0.63, z, Math.PI, d(20) * 3));
        stoolAt(e, 0, 0);
        e.from = old;
        tag(x + 0.1, y + 0.05, z + 0.22);
      },
      (x, y, z) => {
        box_(e, 0.4, 0.62, 0.24, x, y + 0.31, z, T_.dark);
        faceAt(e, 0.13, x, y + 0.42, z + 0.13, 3 + d(21) * 8);
        tag(x, y + 0.12, z + 0.13);
      },
      (x, y, z) => {
        for (let i = 0; i < 6; i++)
          box_(
            e,
            0.36 - i * 0.015,
            0.07,
            0.27,
            x,
            y + 0.035 + i * 0.071,
            z,
            [T_.wine, T_.leather, T_.sea, T_.plum][i % 4],
            { kind: 'plain' },
            0,
            (dice(k + i, 5) - 0.5) * 0.5,
          );
        mugAt(e, x, y + 0.43, z, T_.paper);
      },
      (x, y, z) => {
        box_(e, 0.52, 0.16, 0.36, x, y + 0.08, z, T_.leather, { kind: 'cloth' });
        box_(e, 0.42, 0.14, 0.32, x + 0.03, y + 0.23, z, T_.sea, { kind: 'cloth' }, 0, 0.2);
        tag(x, y + 0.09, z + 0.19);
      },
      (x, y, z) => {
        spun(
          e,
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
          T_.wallpaper,
          { kind: 'plain' },
        );
        bottleAt(e, x + 0.14, y, z + 0.06, T_.bottle, 1.1);
        tag(x - 0.08, y + 0.14, z + 0.14);
      },
    ];
    tops.forEach(([x, y, z], i) => on[(Math.floor(d(30) * 6) + i * (d(31) > 0.5 ? 1 : 5)) % 6](x, y, z));
    // Behind and before the boxes: a rug rolled up, a wheel, umbrellas.
    if (d(40) > 0.5) {
      tube(e, 0.11, 0.11, 1.9, -0.86, 0.95, -0.84, T_.plum, { kind: 'cloth', n: 10 }, 0, 0, -0.06);
      tag(-0.84, 1.2, -0.71);
    } else {
      e.put(new THREE.TorusGeometry(0.42, 0.035, 6, 22), T_.oak, { at: place_(0.3, 0.43, -0.2, -0.22) });
      for (let i = 0; i < 4; i++) box_(e, 0.03, 0.82, 0.03, 0.3, 0.43, -0.2, T_.oak, {}, -0.22, 0, (i * Math.PI) / 4);
      tag(0.3, 0.43, -0.16);
    }
  },
  wardrobe(e) {
    box_(e, 1.3, 2.2, 0.62, 0, 1.1, -0.66, T_.oak);
    for (const x of [-0.32, 0.32]) {
      box_(e, 0.56, 1.7, 0.03, x, 1.2, -0.34, T_.pale);
      ball(e, 0.028, x * 0.25, 1.15, -0.31, T_.brass, { kind: 'plain' });
    }
    box_(e, 1.44, 0.12, 0.72, 0, 2.24, -0.64, T_.dark);
    box_(e, 0.8, 0.25, 0.42, -0.1, 2.42, -0.66, T_.leather, { kind: 'cloth' });
  },
};

const HEXES = { fire: blend(PALETTE.orange, '#ff8a3a', 0.55), soup: blend('#d8a24a', PALETTE.yellow, 0.2) };
function legs2(e, w, h, z) {
  for (const x of [-1, 1]) for (const d of [-1, 1]) box_(e, 0.04, h, 0.04, (x * w) / 2, h / 2, z + (d * w) / 2, T_.dark);
}

// What is taken along when it is found, and so is a piece of its own.
const LOOSE = {
  key(e) {
    tube(e, 0.012, 0.012, 0.2, 0, 1.55, -0.92, T_.iron, { kind: 'plain', n: 8 });
    e.put(new THREE.TorusGeometry(0.035, 0.011, 6, 14), T_.iron, { kind: 'plain', at: place_(0, 1.67, -0.92) });
    box_(e, 0.06, 0.05, 0.012, 0.035, 1.47, -0.92, T_.iron, { kind: 'plain' });
  },
  keepsake(e) {
    tube(e, 0.016, 0.02, 0.24, -0.1, 0.88, 0.05, T_.iron, { kind: 'plain', n: 8 }, 0, 0.4, Math.PI / 2 - 0.1);
    ball(e, 0.055, 0.03, 0.885, 0, T_.brass, { kind: 'plain' });
    box_(e, 0.3, 0.014, 0.2, 0.16, 0.846, 0.15, T_.paper, { kind: 'plain' }, 0, 0.35);
    tube(e, 0.032, 0.035, 0.014, 0.16, 0.86, 0.15, T_.wax, { kind: 'plain' });
  },
};

// The lamps that are pieces of their own. high is where the flame is.
const LAMPS = {
  none() {},
  candle(e, lamp) {
    candleAt(e, 0, lamp.high - 0.24, 0, 0.14);
  },
  bracket(e, lamp) {
    const y = lamp.high;
    const s = lamp.off[0] > 0 ? 1 : -1;
    box_(e, 0.04, 0.3, 0.12, s * 0.2, y - 0.1, 0, T_.iron, { kind: 'plain' });
    tube(e, 0.012, 0.012, 0.25, s * 0.1, y - 0.16, 0, T_.iron, { kind: 'plain', n: 6 }, 0, 0, Math.PI / 2);
    tube(e, 0.07, 0.03, 0.07, 0, y - 0.13, 0, T_.brass, { kind: 'plain' });
    spun(
      e,
      [
        [0, 0],
        [0.03, 0.03],
        [0.02, 0.09],
        [0, 0.15],
      ],
      0,
      y - 0.09,
      0,
      T_.flame,
      { kind: 'plain', glow: 1, n: 8 },
    );
  },
  wheel(e, lamp, room) {
    const y = lamp.high;
    e.put(new THREE.TorusGeometry(0.72, 0.05, 6, 28), T_.dark, { at: place_(0, y - 0.18, 0, Math.PI / 2) });
    for (const a of [0, Math.PI / 2]) box_(e, 1.44, 0.06, 0.08, 0, y - 0.18, 0, T_.dark, {}, 0, a);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      candleAt(e, Math.cos(a) * 0.72, y - 0.16, Math.sin(a) * 0.72, 0.08);
    }
    for (const a of [0.5, 2.6, 4.7])
      tube(
        e,
        0.012,
        0.012,
        1.0,
        Math.cos(a) * 0.35,
        y + 0.27,
        Math.sin(a) * 0.35,
        T_.iron,
        { kind: 'plain', n: 5 },
        Math.sin(a) * -0.8,
        0,
        Math.cos(a) * 0.8,
      );
    tube(e, 0.02, 0.02, room.high - y - 0.6, 0, y + 0.6 + (room.high - y - 0.6) / 2, 0, T_.iron, { kind: 'plain', n: 6 });
  },
};
