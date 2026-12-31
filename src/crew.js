// ---- The household and Ivo's two hands: what moves -----------------------------------------------------------------------------
const crew = []; // for each foe: its meshes, and how it moves just now. Only for show.
const waxAt = (e, x, y, z, rx = 0, ry = 0, rz = 0) => {
  e.from = place_(x, y, z, rx, ry, rz);
  e.put(new THREE.CylinderGeometry(0.075, 0.085, 0.03, 13), T_.wax, { kind: 'plain' });
  e.put(new THREE.CylinderGeometry(0.05, 0.05, 0.036, 13), blend(T_.wax, '#ffffff', 0.2), { kind: 'plain' });
  e.from = new THREE.Matrix4();
};

const one = (material, draw_) => {
  const e = new Etching();
  draw_(e);
  return e.mesh(material);
};

function buildCrew() {
  for (const c of crew) {
    world.remove(c.root);
    c.root.traverse(o => o.geometry?.dispose());
  }
  crew.length = 0;
  for (const spec of house.foes) {
    const root = new THREE.Group();
    const body = new THREE.Group();
    const skin = inkMaterial({ side: THREE.DoubleSide });
    const cloth = inkMaterial({ side: THREE.DoubleSide, sway: 1 });
    const c = { root, body, skin, cloth, legs: [], arms: [], seals: [], phase: crew.length * 1.7, pose: {}, flash: 0, x: 0, z: 0, pace: 0 };
    root.add(body);
    world.add(root);
    crew.push(c);
    if (spec.kind === 'stool') {
      body.add(
        one(skin, e => {
          tube(e, 0.27, 0.28, 0.075, 0, 0.78, 0, T_.oak, { n: 18 });
          spun(
            e,
            [
              [0.27, 0],
              [0.25, 0.06],
              [0.14, 0.09],
              [0, 0.095],
            ],
            0,
            0.815,
            0,
            T_.wine,
            { kind: 'cloth', n: 18 },
          );
          tube(e, 0.035, 0.035, 0.03, 0, 0.915, 0, T_.brass, { kind: 'plain' });
          for (let i = 0; i < 14; i++) {
            const a = (i * Math.PI) / 7;
            ball(e, 0.013, Math.cos(a) * 0.282, 0.8, Math.sin(a) * 0.282, T_.brass, { kind: 'plain', n: 6 });
          }
        }),
      );
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + (i * Math.PI) / 2;
        const leg = new THREE.Group();
        leg.position.set(Math.cos(a) * 0.19, 0.74, Math.sin(a) * 0.19);
        leg.add(
          one(skin, e => {
            spun(
              e,
              [
                [0, -0.75],
                [0.03, -0.75],
                [0.024, -0.6],
                [0.04, -0.5],
                [0.026, -0.4],
                [0.034, -0.1],
                [0.045, 0],
                [0, 0],
              ],
              0,
              0,
              0,
              T_.dark,
              { n: 9 },
              Math.sin(a) * -0.16,
              0,
              Math.cos(a) * 0.16,
            );
          }),
        );
        body.add(leg);
        c.legs.push(leg);
      }
      body.add(
        one(skin, e => {
          for (const a of [Math.PI / 4, Math.PI * 0.75]) box_(e, 0.5, 0.03, 0.03, 0, a < 1 ? 0.3 : 0.36, 0, T_.dark, {}, 0, a);
        }),
      );
      c.spots = [
        [0.24, 0.86, 0.04, 0, 0, -0.9],
        [-0.05, 0.92, 0.13, 0.25, 0, 0],
        [0.08, 0.92, -0.13, -0.25, 0, -0.1],
      ];
    } else {
      body.add(
        one(skin, e => {
          spun(
            e,
            [
              [0.03, 0.2],
              [0.05, 0.3],
              [0.03, 0.5],
              [0.03, 1.75],
              [0.045, 1.85],
              [0.03, 1.95],
              [0.06, 2.05],
              [0, 2.1],
            ],
            0,
            0,
            0,
            T_.dark,
          );
          for (let i = 0; i < 3; i++) {
            const a = i * 2.09;
            tube(
              e,
              0.028,
              0.035,
              0.5,
              Math.cos(a) * 0.19,
              0.13,
              Math.sin(a) * 0.19,
              T_.dark,
              { n: 8 },
              Math.sin(a) * 1.1,
              0,
              -Math.cos(a) * 1.1,
            );
            ball(e, 0.045, Math.cos(a) * 0.4, 0.045, Math.sin(a) * 0.4, T_.dark);
          }
          for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2 + 0.6;
            tube(
              e,
              0.014,
              0.018,
              0.28,
              Math.cos(a) * 0.13,
              1.93,
              Math.sin(a) * 0.13,
              T_.brass,
              { kind: 'plain', n: 7 },
              Math.sin(a) * 0.9,
              0,
              -Math.cos(a) * 0.9,
            );
          }
          spun(
            e,
            [
              [0.21, 0],
              [0.2, 0.02],
              [0.115, 0.03],
              [0.11, 0.17],
              [0.06, 0.2],
              [0, 0.2],
            ],
            0.02,
            2.0,
            0,
            T_.leather,
            { kind: 'cloth' },
            0.12,
            0,
            -0.16,
          );
        }),
      );
      body.add(
        one(cloth, e => {
          const o = [
            [0.07, 1.8],
            [0.2, 1.74],
            [0.24, 1.55],
            [0.2, 1.2],
            [0.27, 0.8],
            [0.34, 0.42],
            [0.33, 0.4],
          ];
          const g = new THREE.LatheGeometry(
            o.map(([r, h]) => new THREE.Vector2(r, h)),
            18,
            0.35,
            Math.PI * 2 - 0.7,
          );
          const p = g.attributes.position;
          for (let i = 0; i < p.count; i++) {
            const a = Math.atan2(p.getZ(i), p.getX(i));
            const k = 1 + Math.sin(a * 7) * 0.05 * (1.8 - p.getY(i));
            p.setX(i, p.getX(i) * k * 0.8);
            p.setZ(i, p.getZ(i) * k);
          }
          g.computeVertexNormals();
          e.put(g, T_.night, { kind: 'cloth', at: place_(0, 0, 0, 0, Math.PI / 2) });
          box_(e, 0.02, 0.75, 0.36, 0.215, 0.86, 0, T_.linen, { kind: 'cloth' }, 0, 0, 0.1);
          for (const s of [-1, 1])
            box_(e, 0.02, 0.24, 0.09, 0.17, 1.62, s * 0.09, blend(T_.night, '#ffffff', 0.15), { kind: 'cloth' }, s * 0.35, 0, -0.1);
          for (let i = 0; i < 3; i++) ball(e, 0.018, 0.215 - i * 0.004, 1.5 - i * 0.12, 0.07, T_.brass, { kind: 'plain', n: 7 });
        }),
      );
      for (const s of [-1, 1]) {
        const arm = new THREE.Group();
        arm.position.set(0, 1.68, s * 0.23);
        arm.add(
          one(cloth, e => {
            spun(
              e,
              [
                [0.1, -0.78],
                [0.085, -0.77],
                [0.075, -0.4],
                [0.095, -0.05],
                [0.05, 0.03],
                [0, 0.03],
              ],
              0,
              0,
              0,
              T_.night,
              { kind: 'cloth' },
            );
            tube(e, 0.105, 0.108, 0.1, 0, -0.74, 0, blend(T_.night, '#ffffff', 0.18), { kind: 'cloth' });
          }),
        );
        if (s > 0)
          arm.add(
            one(skin, e => {
              box_(e, 0.02, 0.42, 0.26, 0.05, -0.92, 0, T_.linen, { kind: 'cloth' });
            }),
          );
        body.add(arm);
        c.arms.push(arm);
      }
      c.spots = [
        [0.26, 1.35, 0.03, 0, 0, -1.45],
        [0.23, 1.58, -0.06, 0, 0, -1.4],
        [0.28, 1.05, -0.08, 0, 0, -1.5],
        [0.24, 1.2, 0.12, 0.2, 0, -1.45],
        [0.27, 0.9, 0.05, 0, 0, -1.5],
      ];
    }
    c.spots.forEach(spot => {
      const seal_ = one(skin, e => waxAt(e, ...spot));
      seal_.visible = false;
      body.add(seal_);
      c.seals.push(seal_);
    });
  }
}

// How one of them stands and moves at this moment. at: its place between two ticks.
function poseCrew(c, foe, at, dt, now) {
  const kind = KINDS[foe.kind];
  const moved = Math.hypot(at.x - c.x, at.z - c.z) / Math.max(dt, 1e-3);
  c.pace = damp_(c.pace, Math.min(moved, 9), 12, dt);
  c.x = at.x;
  c.z = at.z;
  if (dt > 0) c.phase += dt * (2 + c.pace * 3.4);
  const { pose } = c;
  const near = (key, want, rate) => (pose[key] = damp_(pose[key] ?? 0, want, rate, dt));
  const still_ = foe.mode === 'served' || foe.mode === 'still';
  const left = foe.mode === 'warn' ? 1 - foe.left / kind.warn : 0;
  const gait = still_ ? 0 : Math.min(1, c.pace / 2.2);
  c.root.position.set(at.x, 0, at.z);
  c.root.rotation.y = -at.yaw;
  c.flash = Math.max(0, c.flash - dt * 4);
  c.skin.uniforms.uFlash.value = c.cloth.uniforms.uFlash.value = c.flash;
  const n = Math.round((kind.health - foe.hp) / HIT);
  c.seals.forEach((s, i) => {
    s.visible = foe.mode === 'served' || i < n;
  });
  if (foe.kind === 'stool') {
    const tip = near(
      'tip',
      foe.mode === 'warn'
        ? 0.55 * Math.min(1, left * 2.5)
        : foe.mode === 'strike'
          ? -0.55
          : foe.mode === 'rest'
            ? -0.3 * Math.min(1, foe.left)
            : foe.mode === 'notice'
              ? 0.2
              : 0,
      16,
    );
    const shake_ = foe.mode === 'warn' ? Math.sin(now * 50) * 0.02 * left : foe.mode === 'rest' ? Math.sin(now * 9) * 0.07 * foe.left : 0;
    c.body.rotation.z = tip + shake_;
    c.body.rotation.x = Math.sin(c.phase) * 0.05 * gait + shake_;
    c.body.position.y =
      Math.abs(Math.sin(c.phase)) * 0.09 * gait +
      Math.max(0, tip) * 0.2 +
      (foe.mode === 'notice' ? Math.max(0, Math.sin((0.55 - foe.left) * 11)) * 0.12 : 0);
    c.legs.forEach((leg, i) => {
      leg.rotation.z =
        Math.sin(c.phase + (i % 3 ? Math.PI : 0)) * 0.42 * gait +
        (i === 0 || i === 3 ? tip * 0.9 : 0) +
        (foe.mode === 'strike' ? (i % 3 ? -0.5 : 0.5) : 0);
    });
  } else {
    const lift = near(
      'lift',
      foe.mode === 'warn' ? 2.5 : foe.mode === 'strike' ? 1.55 : foe.mode === 'notice' ? 0.6 : 0.08 + gait * 0.12,
      foe.mode === 'warn' ? 6 : 22,
    );
    const sag = near('sag', foe.mode === 'rest' ? 0.22 : 0, 7);
    near('spin', foe.mode === 'warn' ? -0.7 : 0, 7);
    if (foe.mode === 'strike') c.whirl = Math.PI * 2 * (1 - foe.left / kind.strike);
    else c.whirl = damp_(c.whirl ?? 0, c.whirl > 3 ? Math.PI * 2 : 0, 14, dt);
    if (foe.mode !== 'strike' && c.whirl > 6.2) c.whirl = 0;
    c.body.rotation.set(
      Math.sin(c.phase * 0.7) * 0.07 * (gait + 0.15) * (still_ ? 0 : 1),
      -(pose.spin + c.whirl),
      -sag - (still_ ? 0 : 0.04),
    );
    c.body.position.y = Math.abs(Math.sin(c.phase * 0.7)) * 0.05 * gait;
    c.cloth.uniforms.uSway.value = still_ ? 0 : 0.4 + gait + (foe.mode === 'strike' ? 1.5 : 0);
    c.arms.forEach((arm, i) => {
      const s = i ? 1 : -1;
      arm.rotation.set(
        -s * lift * (foe.mode === 'warn' ? 0.95 : 1),
        0,
        Math.sin(c.phase * 0.7 + i * 3) * 0.3 * gait + (foe.mode === 'work' && i ? 0.75 + Math.sin(now * 3) * 0.18 : 0),
      );
    });
  }
}

// ---- Ivo's hands: the lantern in the left, the seal in the right --------------------------------------------------------------------
const hands = { root: new THREE.Group(), left: new THREE.Group(), right: new THREE.Group(), blow: 0, bob: 0, fall: 0, turn: 0, wax: 0 };
function buildHands() {
  const m = inkMaterial({ near: true, side: THREE.DoubleSide });
  const fist = (e, s) => {
    e.put(new THREE.SphereGeometry(0.052, 12, 9), T_.skin, { kind: 'plain', at: place_(0, 0, 0, 0, 0, 0, [0.95, 1, 1.1]) });
    for (let i = 0; i < 4; i++)
      e.put(new THREE.CapsuleGeometry(0.0145, 0.03, 3, 8), T_.skin, {
        kind: 'plain',
        at: place_(s * -0.012, 0.034 - i * 0.024, -0.05, 0, 0.2 * s, Math.PI / 2),
      });
    e.put(new THREE.CapsuleGeometry(0.016, 0.035, 3, 8), T_.skin, { kind: 'plain', at: place_(s * -0.045, 0.03, -0.01, 0.9, 0, s * 0.4) });
    tube(e, 0.056, 0.05, 0.05, s * 0.018, -0.025, 0.08, T_.linen, { kind: 'cloth' }, Math.PI / 2 + 0.35, 0, s * -0.12);
    tube(e, 0.088, 0.062, 0.42, s * 0.055, -0.115, 0.3, T_.slate, { kind: 'cloth' }, Math.PI / 2 + 0.35, 0, s * -0.12);
    ball(e, 0.009, s * 0.0, 0.026, 0.135, T_.brass, { kind: 'plain', n: 7 });
  };
  hands.left.add(
    one(m, e => {
      fist(e, -1);
      e.put(new THREE.TorusGeometry(0.05, 0.006, 6, 20), T_.brass, { kind: 'plain', at: place_(0, -0.035, -0.045) });
    }),
  );
  const lamp = (hands.lamp = new THREE.Group());
  lamp.position.set(0, -0.08, -0.045);
  hands.left.add(lamp);
  lamp.add(
    one(m, e => {
      spun(
        e,
        [
          [0, 0],
          [0.025, 0],
          [0.075, -0.05],
          [0.078, -0.06],
          [0, -0.06],
        ],
        0,
        0,
        0,
        T_.brass,
        { kind: 'plain', n: 18 },
      );
      spun(
        e,
        [
          [0, 0],
          [0.085, 0],
          [0.085, 0.018],
          [0.07, 0.035],
          [0, 0.035],
        ],
        0,
        -0.265,
        0,
        T_.brass,
        { kind: 'plain', n: 18 },
      );
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + 0.6;
        tube(e, 0.005, 0.005, 0.18, Math.cos(a) * 0.068, -0.15, Math.sin(a) * 0.068, T_.brass, { kind: 'plain', n: 6 });
      }
      spun(
        e,
        [
          [0, 0],
          [0.028, 0.012],
          [0.03, 0.035],
          [0.012, 0.085],
          [0, 0.115],
        ],
        0,
        -0.225,
        0,
        T_.flame,
        { kind: 'plain', glow: 1, n: 12 },
      );
    }),
  );
  hands.right.add(
    one(m, e => {
      fist(e, 1);
      const o = { kind: 'plain' };
      tube(e, 0.014, 0.017, 0.52, 0, 0.12, -0.012, T_.dark, { n: 10 });
      tube(e, 0.021, 0.021, 0.03, 0, -0.14, -0.012, T_.brass, o);
      tube(e, 0.024, 0.024, 0.06, 0, 0.37, -0.012, T_.brass, o);
      const steel = { kind: 'plain' };
      box_(e, 0.062, 0.062, 0.1, 0, 0.385, -0.02, T_.iron, steel);
      box_(e, 0.072, 0.072, 0.014, 0, 0.385, 0.03, T_.brass, o);
      box_(e, 0.072, 0.072, 0.014, 0, 0.385, -0.068, T_.brass, o);
      tube(e, 0.03, 0.03, 0.03, 0, 0.385, -0.085, T_.iron, { ...o, n: 16 }, Math.PI / 2);
      tube(e, 0.074, 0.06, 0.03, 0, 0.385, -0.112, T_.brass, { ...o, n: 22 }, Math.PI / 2);
      tube(e, 0.068, 0.072, 0.018, 0, 0.385, -0.136, T_.wax, { ...o, n: 22 }, Math.PI / 2);
    }),
  );
  hands.left.scale.setScalar(0.8);
  hands.right.scale.setScalar(0.76);
  hands.root.add(hands.left, hands.right);
  hands.root.traverse(o => o.layers.set(1));
  eye.add(hands.root);
  world.add(eye);
}

function poseHands(dt, pace, spin_) {
  const g_ = hands;
  const still_ = calm();
  const wide = Math.min(1, eye.aspect / 1.7);
  g_.blow = Math.max(0, g_.blow - dt);
  g_.bob += dt * pace * 2.1;
  const sway = still_ ? 0 : Math.min(1, pace / 4);
  const bx = Math.sin(g_.bob) * 0.011 * sway;
  const by = Math.abs(Math.cos(g_.bob)) * 0.012 * sway;
  g_.turn = damp_(g_.turn, clamp(spin_ * 0.05, -0.07, 0.07), 9, dt);
  g_.left.position.set(-0.31 * wide - bx - g_.turn * 0.5, -0.2 + by, -0.55);
  g_.lamp.rotation.set(Math.sin(g_.bob * 0.5) * 0.09 * sway, 0, -g_.turn * 3 + Math.sin(g_.bob) * 0.06 * sway);
  // The blow: back over the shoulder in the first fifth of a second, then down flat, and slowly back.
  const t = STRIKE - g_.blow;
  const k =
    g_.blow <= 0
      ? 0
      : t < LANDS * 0.55
        ? -Math.sin(((t / (LANDS * 0.55)) * Math.PI) / 2) * 0.55
        : t < LANDS + 0.03
          ? -0.55 + ((t - LANDS * 0.55) / (LANDS * 0.45 + 0.03)) * 1.85
          : 1.3 * (1 - THREE.MathUtils.smoothstep(t, LANDS + 0.1, STRIKE));
  g_.right.position.set(
    0.33 * wide + bx - Math.max(0, k) * 0.17 - g_.turn * 0.5,
    -0.32 + by * 0.8 + Math.max(0, -k) * 0.12 + Math.max(0, k) * 0.05,
    -0.5 - Math.max(0, k) * 0.2,
  );
  g_.right.rotation.set(0.12 - k * 1.05, 0.3 + Math.max(0, k) * 0.0, -0.2 + Math.max(0, k) * 0.6);
}
