// ---- The household and Ivo's two hands: what moves -----------------------------------------------------------------------------
const crew = []; // for each foe: its meshes, and how it moves just now. Only for show.
const waxAt = (e, x, y, z, rx = 0, ry = 0, rz = 0) => {
  e.from = place_(x, y, z, rx, ry, rz);
  e.put(new THREE.CylinderGeometry(0.075, 0.085, 0.03, 13), COLORS.wax, { kind: 'plain' });
  e.put(new THREE.CylinderGeometry(0.05, 0.05, 0.036, 13), blend(COLORS.wax, '#ffffff', 0.2), { kind: 'plain' });
  e.from = new THREE.Matrix4();
};

const one = (material, draw_) => {
  const e = new Etching();
  draw_(e);
  return e.mesh(material);
};

function buildCrew() {
  for (const member of crew) {
    world.remove(member.root);
    member.root.traverse(o => o.geometry?.dispose());
  }
  crew.length = 0;
  for (const spec of house.foes) {
    const root = new THREE.Group();
    const body = new THREE.Group();
    const skin = inkMaterial({ side: THREE.DoubleSide });
    const cloth = inkMaterial({ side: THREE.DoubleSide, sway: 1 });
    const member = {
      root,
      body,
      skin,
      cloth,
      legs: [],
      arms: [],
      seals: [],
      phase: crew.length * 1.7,
      pose: {},
      flash: 0,
      x: 0,
      z: 0,
      pace: 0,
    };
    root.add(body);
    world.add(root);
    crew.push(member);
    if (spec.kind === 'stool') {
      body.add(
        one(skin, etching => {
          tube(etching, 0.27, 0.28, 0.075, 0, 0.78, 0, COLORS.oak, { n: 18 });
          spun(
            etching,
            [
              [0.27, 0],
              [0.25, 0.06],
              [0.14, 0.09],
              [0, 0.095],
            ],
            0,
            0.815,
            0,
            COLORS.wine,
            { kind: 'cloth', n: 18 },
          );
          tube(etching, 0.035, 0.035, 0.03, 0, 0.915, 0, COLORS.brass, { kind: 'plain' });
          for (let i = 0; i < 14; i++) {
            const a = (i * Math.PI) / 7;
            ball(etching, 0.013, Math.cos(a) * 0.282, 0.8, Math.sin(a) * 0.282, COLORS.brass, { kind: 'plain', n: 6 });
          }
        }),
      );
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + (i * Math.PI) / 2;
        const leg = new THREE.Group();
        leg.position.set(Math.cos(a) * 0.19, 0.74, Math.sin(a) * 0.19);
        leg.add(
          one(skin, etching => {
            spun(
              etching,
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
              COLORS.dark,
              { n: 9 },
              Math.sin(a) * -0.16,
              0,
              Math.cos(a) * 0.16,
            );
          }),
        );
        body.add(leg);
        member.legs.push(leg);
      }
      body.add(
        one(skin, etching => {
          for (const a of [Math.PI / 4, Math.PI * 0.75]) box_(etching, 0.5, 0.03, 0.03, 0, a < 1 ? 0.3 : 0.36, 0, COLORS.dark, {}, 0, a);
        }),
      );
      member.spots = [
        [0.24, 0.86, 0.04, 0, 0, -0.9],
        [-0.05, 0.92, 0.13, 0.25, 0, 0],
        [0.08, 0.92, -0.13, -0.25, 0, -0.1],
      ];
    } else if (spec.kind === 'trunk') {
      body.add(
        one(skin, etching => {
          const iron = { kind: 'plain' };
          box_(etching, 0.56, 0.44, 0.06, 0, 0.36, -0.42, COLORS.oak);
          box_(etching, 0.56, 0.44, 0.06, 0, 0.36, 0.42, COLORS.oak);
          box_(etching, 0.05, 0.44, 0.84, -0.26, 0.36, 0, COLORS.oak);
          box_(etching, 0.05, 0.44, 0.84, 0.26, 0.36, 0, COLORS.oak);
          box_(etching, 0.5, 0.05, 0.8, 0, 0.17, 0, COLORS.dark);
          box_(etching, 0.46, 0.02, 0.78, 0, 0.44, 0, COLORS.wine, { kind: 'cloth' });
          for (const z of [-0.27, 0.27]) box_(etching, 0.6, 0.46, 0.07, 0, 0.36, z, COLORS.iron, iron);
          box_(etching, 0.6, 0.05, 0.92, 0, 0.16, 0, COLORS.iron, iron);
          for (const s of [-1, 1]) box_(etching, 0.16, 0.05, 0.05, 0, 0.42, s * 0.47, COLORS.brass, iron);
          // Nails along the edge: with the lid up they look like teeth.
          for (let i = 0; i < 7; i++) tube(etching, 0.002, 0.03, 0.1, 0.26, 0.62, -0.33 + i * 0.11, COLORS.linen, { kind: 'plain', n: 7 });
          // A sleeve that was packed in a hurry.
          box_(etching, 0.17, 0.02, 0.2, 0.3, 0.585, 0.02, COLORS.wine, { kind: 'cloth' }, 0, 0, -0.35);
          box_(etching, 0.02, 0.2, 0.2, 0.385, 0.46, 0.02, COLORS.wine, { kind: 'cloth' });
        }),
      );
      for (const [x, z] of [
        [0.2, 0.36],
        [-0.2, 0.36],
        [-0.2, -0.36],
        [0.2, -0.36],
      ]) {
        const leg = new THREE.Group();
        leg.position.set(x, 0.16, z);
        leg.add(
          one(skin, etching => {
            tube(etching, 0.05, 0.03, 0.3, 0, -0.12, 0, COLORS.dark);
            ball(etching, 0.06, 0, -0.28, 0, COLORS.brass, { kind: 'plain' });
          }),
        );
        body.add(leg);
        member.legs.push(leg);
      }
      body.scale.setScalar(1.25); // it has to be seen from above, over the edge of the picture
      // The lid turns on its back edge.
      const lid = new THREE.Group();
      lid.position.set(-0.28, 0.59, 0);
      lid.add(
        one(skin, etching => {
          const half = (r, long, color, o) =>
            etching.put(new THREE.CylinderGeometry(r, r, long, 16, 1, false, Math.PI, Math.PI), color, {
              ...o,
              at: place_(0.28, 0, 0, Math.PI / 2, -Math.PI / 2, 0, [1, 1, 0.8]),
            });
          half(0.29, 0.9, COLORS.oak, {});
          box_(etching, 0.56, 0.03, 0.88, 0.28, 0.012, 0, COLORS.dark);
          box_(etching, 0.46, 0.02, 0.78, 0.28, -0.008, 0, COLORS.wine, { kind: 'cloth' });
          for (const z of [-0.27, 0.27])
            etching.put(new THREE.TorusGeometry(0.29, 0.025, 6, 16, Math.PI), COLORS.iron, {
              kind: 'plain',
              at: place_(0.28, 0, z, 0, 0, 0, [1, 0.8, 1.4]),
            });
          box_(etching, 0.05, 0.16, 0.16, 0.57, -0.03, 0, COLORS.brass, { kind: 'plain' });
          for (let i = 0; i < 6; i++)
            tube(etching, 0.03, 0.002, 0.1, 0.52, -0.04, -0.275 + i * 0.11, COLORS.linen, { kind: 'plain', n: 7 });
        }),
      );
      body.add(lid);
      member.arms.push(lid);
      member.spots = [
        [0.3, 0.36, -0.25, 0, 0, -1.57],
        [0.3, 0.34, 0.26, 0.15, 0, -1.57],
        [0.31, 0.28, 0.02, 0, 0, -1.57],
      ];
    } else if (spec.kind === 'mirror') {
      body.add(
        one(skin, etching => {
          for (const s of [-1, 1]) {
            tube(etching, 0.028, 0.034, 1.35, 0, 0.72, s * 0.47, COLORS.dark);
            ball(etching, 0.05, 0, 1.43, s * 0.47, COLORS.brass, { kind: 'plain' });
            box_(etching, 0.56, 0.06, 0.07, 0, 0.07, s * 0.47, COLORS.dark);
            for (const x of [-0.27, 0.27]) ball(etching, 0.045, x, 0.045, s * 0.47, COLORS.dark);
          }
          box_(etching, 0.05, 0.05, 0.94, 0, 0.2, 0, COLORS.dark);
        }),
      );
      const glass = new THREE.Group();
      glass.position.set(0, 1.12, 0);
      glass.add(
        one(skin, etching => {
          const disc = (r, x, color, o = {}, deep = 0.02) =>
            etching.put(new THREE.CylinderGeometry(r, r, deep, 30), color, { ...o, at: place_(x, 0, 0, 0, 0, -Math.PI / 2, [1.85, 1, 1]) });
          disc(0.4, -0.025, COLORS.dark, {}, 0.04);
          disc(0.365, 0.012, COLORS.day, { kind: 'plain', glow: 0.42 });
          etching.put(new THREE.TorusGeometry(0.385, 0.035, 7, 34), COLORS.brass, {
            kind: 'plain',
            at: place_(0, 0, 0, 0, Math.PI / 2, 0, [1, 1.85, 1]),
          });
          // Whoever stands before it: a dark coat, a pale face, and a light, in the other hand.
          const flat_ = { kind: 'plain', glow: 0.3 };
          disc(0.075, 0.018, COLORS.skin, flat_);
          box_(etching, 0.012, 0.42, 0.27, 0.021, -0.34, 0, COLORS.night, flat_);
          box_(etching, 0.012, 0.3, 0.08, 0.021, -0.27, 0.16, COLORS.night, flat_, 0.25);
          ball(etching, 0.045, 0.02, -0.42, 0.2, COLORS.flame, { kind: 'plain', glow: 1 }, [0.3, 1.3, 1]);
          // Its back is only wood.
          for (const y of [-0.3, 0, 0.3]) box_(etching, 0.02, 0.035, 0.6 - Math.abs(y) * 0.5, -0.05, y, 0, COLORS.oak);
        }),
      );
      body.add(glass);
      member.arms.push(glass);
      member.spots = [
        [-0.07, 1.27, 0.06, 0, 0, 1.57],
        [-0.07, 1.0, -0.12, 0.15, 0, 1.57],
        [-0.07, 0.84, 0.13, 0, 0, 1.57],
      ];
    } else {
      body.add(
        one(skin, etching => {
          spun(
            etching,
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
            COLORS.dark,
          );
          for (let i = 0; i < 3; i++) {
            const a = i * 2.09;
            tube(
              etching,
              0.028,
              0.035,
              0.5,
              Math.cos(a) * 0.19,
              0.13,
              Math.sin(a) * 0.19,
              COLORS.dark,
              { n: 8 },
              Math.sin(a) * 1.1,
              0,
              -Math.cos(a) * 1.1,
            );
            ball(etching, 0.045, Math.cos(a) * 0.4, 0.045, Math.sin(a) * 0.4, COLORS.dark);
          }
          for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2 + 0.6;
            tube(
              etching,
              0.014,
              0.018,
              0.28,
              Math.cos(a) * 0.13,
              1.93,
              Math.sin(a) * 0.13,
              COLORS.brass,
              { kind: 'plain', n: 7 },
              Math.sin(a) * 0.9,
              0,
              -Math.cos(a) * 0.9,
            );
          }
          spun(
            etching,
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
            COLORS.leather,
            { kind: 'cloth' },
            0.12,
            0,
            -0.16,
          );
        }),
      );
      body.add(
        one(cloth, etching => {
          const o = [
            [0.07, 1.8],
            [0.2, 1.74],
            [0.24, 1.55],
            [0.2, 1.2],
            [0.27, 0.8],
            [0.34, 0.42],
            [0.33, 0.4],
          ];
          const coat = new THREE.LatheGeometry(
            o.map(([r, h]) => new THREE.Vector2(r, h)),
            18,
            0.35,
            Math.PI * 2 - 0.7,
          );
          const p = coat.attributes.position;
          for (let i = 0; i < p.count; i++) {
            const a = Math.atan2(p.getZ(i), p.getX(i));
            const k = 1 + Math.sin(a * 7) * 0.05 * (1.8 - p.getY(i));
            p.setX(i, p.getX(i) * k * 0.8);
            p.setZ(i, p.getZ(i) * k);
          }
          coat.computeVertexNormals();
          etching.put(coat, COLORS.night, { kind: 'cloth', at: place_(0, 0, 0, 0, Math.PI / 2) });
          box_(etching, 0.02, 0.75, 0.36, 0.215, 0.86, 0, COLORS.linen, { kind: 'cloth' }, 0, 0, 0.1);
          for (const s of [-1, 1])
            box_(
              etching,
              0.02,
              0.24,
              0.09,
              0.17,
              1.62,
              s * 0.09,
              blend(COLORS.night, '#ffffff', 0.15),
              { kind: 'cloth' },
              s * 0.35,
              0,
              -0.1,
            );
          for (let i = 0; i < 3; i++) ball(etching, 0.018, 0.215 - i * 0.004, 1.5 - i * 0.12, 0.07, COLORS.brass, { kind: 'plain', n: 7 });
        }),
      );
      for (const s of [-1, 1]) {
        const arm = new THREE.Group();
        arm.position.set(0, 1.68, s * 0.23);
        arm.add(
          one(cloth, etching => {
            spun(
              etching,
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
              COLORS.night,
              { kind: 'cloth' },
            );
            tube(etching, 0.105, 0.108, 0.1, 0, -0.74, 0, blend(COLORS.night, '#ffffff', 0.18), { kind: 'cloth' });
          }),
        );
        if (s > 0)
          arm.add(
            one(skin, etching => {
              box_(etching, 0.02, 0.42, 0.26, 0.05, -0.92, 0, COLORS.linen, { kind: 'cloth' });
            }),
          );
        body.add(arm);
        member.arms.push(arm);
      }
      member.spots = [
        [0.26, 1.35, 0.03, 0, 0, -1.45],
        [0.23, 1.58, -0.06, 0, 0, -1.4],
        [0.28, 1.05, -0.08, 0, 0, -1.5],
        [0.24, 1.2, 0.12, 0.2, 0, -1.45],
        [0.27, 0.9, 0.05, 0, 0, -1.5],
      ];
    }
    member.spots.forEach(spot => {
      const seal_ = one(skin, etching => waxAt(etching, ...spot));
      seal_.visible = false;
      body.add(seal_);
      member.seals.push(seal_);
    });
  }
}

// How one of them stands and moves at this moment. at: its place between two ticks.
function poseCrew(member, foe, at, dt, now) {
  const kind = KINDS[foe.kind];
  const moved = Math.hypot(at.x - member.x, at.z - member.z) / Math.max(dt, 1e-3);
  member.pace = damp_(member.pace, Math.min(moved, 9), 12, dt);
  member.x = at.x;
  member.z = at.z;
  if (dt > 0) member.phase += dt * (2 + member.pace * 3.4);
  const { pose } = member;
  const near = (key, want, rate) => (pose[key] = damp_(pose[key] ?? 0, want, rate, dt));
  const still_ = foe.mode === 'served' || foe.mode === 'still';
  const left = foe.mode === 'warn' ? 1 - foe.left / kind.warn : 0;
  const gait = still_ ? 0 : Math.min(1, member.pace / 2.2);
  member.root.position.set(at.x, 0, at.z);
  member.root.rotation.y = -at.yaw;
  member.flash = Math.max(0, member.flash - dt * 4);
  member.skin.uniforms.uFlash.value = member.cloth.uniforms.uFlash.value = member.flash;
  const n = Math.round((kind.health - foe.hp) / HIT);
  member.seals.forEach((s, i) => {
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
    member.body.rotation.z = tip + shake_;
    member.body.rotation.x = Math.sin(member.phase) * 0.05 * gait + shake_;
    member.body.position.y =
      Math.abs(Math.sin(member.phase)) * 0.09 * gait +
      Math.max(0, tip) * 0.2 +
      (foe.mode === 'notice' ? Math.max(0, Math.sin((0.55 - foe.left) * 11)) * 0.12 : 0);
    member.legs.forEach((leg, i) => {
      leg.rotation.z =
        Math.sin(member.phase + (i % 3 ? Math.PI : 0)) * 0.42 * gait +
        (i === 0 || i === 3 ? tip * 0.9 : 0) +
        (foe.mode === 'strike' ? (i % 3 ? -0.5 : 0.5) : 0);
    });
  } else if (foe.kind === 'trunk') {
    const [lid] = member.arms;
    const goal = foe.mode === 'warn' ? 1.75 : foe.mode === 'notice' ? 0.22 : 0.05 * gait;
    const wide = near('lid', still_ ? 0 : goal, foe.mode === 'strike' ? 60 : foe.mode === 'warn' ? 13 : 30);
    const rattle = foe.mode === 'notice' ? Math.sin(now * 55) * 0.03 : foe.mode === 'warn' ? Math.sin(now * 42) * 0.05 * left : 0;
    lid.rotation.z = Math.max(0, wide + rattle * 2 + Math.abs(Math.sin(member.phase)) * 0.1 * gait);
    const lunge = near('lunge', foe.mode === 'warn' ? -0.16 : foe.mode === 'strike' ? 0.5 : 0, foe.mode === 'strike' ? 30 : 9);
    member.body.position.set(lunge, 0.22 + Math.abs(Math.sin(member.phase)) * 0.11 * gait, 0);
    member.body.rotation.z =
      (foe.mode === 'warn' ? 0.16 : foe.mode === 'strike' ? -0.2 : 0) * (still_ ? 0 : 1) + Math.sin(member.phase) * 0.07 * gait;
    member.legs.forEach((leg, i) => {
      leg.rotation.z = Math.sin(member.phase + (i % 2 ? Math.PI : 0)) * 0.5 * gait;
    });
    member.body.rotation.x = rattle + Math.cos(member.phase) * 0.05 * gait;
  } else if (foe.kind === 'mirror') {
    const [glass] = member.arms;
    const tip = near(
      'tip',
      foe.mode === 'warn' ? 0.55 : foe.mode === 'strike' ? -0.5 : foe.mode === 'notice' ? 0.12 : 0,
      foe.mode === 'strike' ? 34 : 9,
    );
    const wobble =
      foe.mode === 'rest' ? Math.sin(now * 7) * 0.16 * Math.min(1, foe.left) : foe.mode === 'warn' ? Math.sin(now * 48) * 0.02 * left : 0;
    glass.rotation.z = tip + (calm() ? 0 : wobble) + (still_ ? 0.06 : 0);
    member.body.rotation.x = Math.sin(member.phase) * 0.09 * gait;
    member.body.position.y = Math.abs(Math.sin(member.phase)) * 0.06 * gait;
    // What it is about to give back gathers before the glass.
    if (foe.mode === 'warn' || foe.mode === 'strike') {
      const k = foe.mode === 'warn' ? left : 1;
      float_(at.x + Math.cos(at.yaw) * 0.3, 1.2, at.z + Math.sin(at.yaw) * 0.3, 0.35 + k * 0.5, HUES.lamp, 0, 0.25 + k * 0.7);
    }
  } else {
    const lift = near(
      'lift',
      foe.mode === 'warn' ? 2.5 : foe.mode === 'strike' ? 1.55 : foe.mode === 'notice' ? 0.6 : 0.08 + gait * 0.12,
      foe.mode === 'warn' ? 6 : 22,
    );
    const sag = near('sag', foe.mode === 'rest' ? 0.22 : 0, 7);
    near('spin', foe.mode === 'warn' ? -0.7 : 0, 7);
    if (foe.mode === 'strike') member.whirl = Math.PI * 2 * (1 - foe.left / kind.strike);
    else member.whirl = damp_(member.whirl ?? 0, member.whirl > 3 ? Math.PI * 2 : 0, 14, dt);
    if (foe.mode !== 'strike' && member.whirl > 6.2) member.whirl = 0;
    member.body.rotation.set(
      Math.sin(member.phase * 0.7) * 0.07 * (gait + 0.15) * (still_ ? 0 : 1),
      -(pose.spin + member.whirl),
      -sag - (still_ ? 0 : 0.04),
    );
    member.body.position.y = Math.abs(Math.sin(member.phase * 0.7)) * 0.05 * gait;
    member.cloth.uniforms.uSway.value = still_ ? 0 : 0.4 + gait + (foe.mode === 'strike' ? 1.5 : 0);
    member.arms.forEach((arm, i) => {
      const s = i ? 1 : -1;
      arm.rotation.set(
        -s * lift * (foe.mode === 'warn' ? 0.95 : 1),
        0,
        Math.sin(member.phase * 0.7 + i * 3) * 0.3 * gait + (foe.mode === 'work' && i ? 0.75 + Math.sin(now * 3) * 0.18 : 0),
      );
    });
  }
}

// ---- Ivo's hands: the lantern in the left, the seal in the right --------------------------------------------------------------------
const hands = { root: new THREE.Group(), left: new THREE.Group(), right: new THREE.Group(), blow: 0, bob: 0, fall: 0, turn: 0, wax: 0 };
function buildHands() {
  const material = inkMaterial({ near: true, side: THREE.DoubleSide });
  const fist = (etching, s) => {
    etching.put(new THREE.SphereGeometry(0.052, 12, 9), COLORS.skin, { kind: 'plain', at: place_(0, 0, 0, 0, 0, 0, [0.95, 1, 1.1]) });
    for (let i = 0; i < 4; i++)
      etching.put(new THREE.CapsuleGeometry(0.0145, 0.03, 3, 8), COLORS.skin, {
        kind: 'plain',
        at: place_(s * -0.012, 0.034 - i * 0.024, -0.05, 0, 0.2 * s, Math.PI / 2),
      });
    etching.put(new THREE.CapsuleGeometry(0.016, 0.035, 3, 8), COLORS.skin, {
      kind: 'plain',
      at: place_(s * -0.045, 0.03, -0.01, 0.9, 0, s * 0.4),
    });
    tube(etching, 0.056, 0.05, 0.05, s * 0.018, -0.025, 0.08, COLORS.linen, { kind: 'cloth' }, Math.PI / 2 + 0.35, 0, s * -0.12);
    tube(etching, 0.088, 0.062, 0.42, s * 0.055, -0.115, 0.3, COLORS.slate, { kind: 'cloth' }, Math.PI / 2 + 0.35, 0, s * -0.12);
    ball(etching, 0.009, s * 0.0, 0.026, 0.135, COLORS.brass, { kind: 'plain', n: 7 });
  };
  hands.left.add(
    one(material, etching => {
      fist(etching, -1);
      etching.put(new THREE.TorusGeometry(0.05, 0.006, 6, 20), COLORS.brass, { kind: 'plain', at: place_(0, -0.035, -0.045) });
    }),
  );
  const lamp = (hands.lamp = new THREE.Group());
  lamp.position.set(0, -0.08, -0.045);
  hands.left.add(lamp);
  // Seen from a little above it has to read at once: a ring, a pointed roof, a lit glass between bars, and a foot.
  lamp.add(
    one(material, etching => {
      const brass = { kind: 'plain', n: 20 };
      etching.put(new THREE.TorusGeometry(0.03, 0.006, 6, 18), COLORS.brass, { kind: 'plain', at: place_(0, 0.0, 0) });
      const roof = [
        [0, -0.02],
        [0.016, -0.026],
        [0.02, -0.048],
        [0.034, -0.052],
        [0.07, -0.098],
        [0.074, -0.108],
        [0, -0.108],
      ];
      spun(etching, roof, 0, 0, 0, COLORS.brass, brass);
      // Only the far half of the glass is drawn, so that the flame stands in front of it.
      etching.put(
        new THREE.CylinderGeometry(0.054, 0.054, 0.15, 18, 1, true, Math.PI * 0.5, Math.PI),
        blend(COLORS.flame, COLORS.brass, 0.45),
        {
          kind: 'plain',
          glow: 0.8,
          at: place_(0, -0.183, 0),
        },
      );
      const flame = [
        [0, 0],
        [0.02, 0.014],
        [0.024, 0.036],
        [0.01, 0.075],
        [0, 0.1],
      ];
      spun(etching, flame, 0, -0.238, 0, blend(COLORS.flame, '#ffffff', 0.55), { kind: 'plain', glow: 1, n: 12 });
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + 0.5;
        tube(etching, 0.0042, 0.0042, 0.15, Math.cos(a) * 0.06, -0.183, Math.sin(a) * 0.06, COLORS.brass, { kind: 'plain', n: 6 });
      }
      etching.put(new THREE.TorusGeometry(0.061, 0.005, 6, 22), COLORS.brass, { kind: 'plain', at: place_(0, -0.183, 0, Math.PI / 2) });
      const foot = [
        [0, 0.03],
        [0.064, 0.03],
        [0.066, 0.01],
        [0.078, 0.004],
        [0.078, -0.012],
        [0, -0.012],
      ];
      spun(etching, foot, 0, -0.28, 0, COLORS.brass, brass);
    }),
  );
  hands.right.add(
    one(material, etching => {
      fist(etching, 1);
      const o = { kind: 'plain' };
      tube(etching, 0.014, 0.017, 0.52, 0, 0.12, -0.012, COLORS.dark, { n: 10 });
      tube(etching, 0.021, 0.021, 0.03, 0, -0.14, -0.012, COLORS.brass, o);
      tube(etching, 0.024, 0.024, 0.06, 0, 0.37, -0.012, COLORS.brass, o);
      const steel = { kind: 'plain' };
      box_(etching, 0.062, 0.062, 0.1, 0, 0.385, -0.02, COLORS.iron, steel);
      box_(etching, 0.072, 0.072, 0.014, 0, 0.385, 0.03, COLORS.brass, o);
      box_(etching, 0.072, 0.072, 0.014, 0, 0.385, -0.068, COLORS.brass, o);
      tube(etching, 0.03, 0.03, 0.03, 0, 0.385, -0.085, COLORS.iron, { ...o, n: 16 }, Math.PI / 2);
      tube(etching, 0.074, 0.06, 0.03, 0, 0.385, -0.112, COLORS.brass, { ...o, n: 22 }, Math.PI / 2);
      tube(etching, 0.068, 0.072, 0.018, 0, 0.385, -0.136, COLORS.wax, { ...o, n: 22 }, Math.PI / 2);
    }),
  );
  hands.left.scale.setScalar(0.78);
  hands.right.scale.setScalar(0.76);
  hands.root.add(hands.left, hands.right);
  hands.root.traverse(o => o.layers.set(1));
  eye.add(hands.root);
  world.add(eye);
}

function poseHands(dt, pace, spin_) {
  const held = hands;
  const still_ = calm();
  const wide = Math.min(1, eye.aspect / 1.7);
  held.blow = Math.max(0, held.blow - dt);
  held.bob += dt * pace * 2.1;
  const sway = still_ ? 0 : Math.min(1, pace / 4);
  const bx = Math.sin(held.bob) * 0.011 * sway;
  const by = Math.abs(Math.cos(held.bob)) * 0.012 * sway;
  held.turn = damp_(held.turn, clamp(spin_ * 0.05, -0.07, 0.07), 9, dt);
  // High enough that the whole lantern is in the picture, whatever the shape of the window.
  const edge = Math.tan((eye.fov * Math.PI) / 360) * 0.66;
  held.left.position.set(-0.36 * wide - bx - held.turn * 0.5, 0.3 - edge + by, -0.66);
  held.lamp.rotation.set(Math.sin(held.bob * 0.5) * 0.09 * sway, 0, -held.turn * 3 + Math.sin(held.bob) * 0.06 * sway);
  // The blow: back over the shoulder in the first fifth of a second, then down flat, and slowly back.
  const t = STRIKE - held.blow;
  const k =
    held.blow <= 0
      ? 0
      : t < LANDS * 0.55
        ? -Math.sin(((t / (LANDS * 0.55)) * Math.PI) / 2) * 0.55
        : t < LANDS + 0.03
          ? -0.55 + ((t - LANDS * 0.55) / (LANDS * 0.45 + 0.03)) * 1.85
          : 1.3 * (1 - THREE.MathUtils.smoothstep(t, LANDS + 0.1, STRIKE));
  held.right.position.set(
    0.33 * wide + bx - Math.max(0, k) * 0.17 - held.turn * 0.5,
    -0.32 + by * 0.8 + Math.max(0, -k) * 0.12 + Math.max(0, k) * 0.05,
    -0.5 - Math.max(0, k) * 0.2,
  );
  held.right.rotation.set(0.12 - k * 1.05, 0.3 + Math.max(0, k) * 0.0, -0.2 + Math.max(0, k) * 0.6);
}
