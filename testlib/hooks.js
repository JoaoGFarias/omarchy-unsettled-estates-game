window.T = {
  keepVisit,
  anew,
  forget() {
    for (const h of HOUSES) {
      chosen = h.id;
      saved.remove(visitKey());
    }
    saved.remove('book');
    saved.remove('house');
    book = {};
    chosen = 'clockless';
    offer();
  },
  choose,
  get book() {
    return book;
  },
  set book(b) {
    book = b;
    offer();
  },
  NOISES,
  noise: noise_,
  get speakers() {
    return speakers();
  },
  get audio() {
    return _audio;
  },
  get lab() {
    return { sheet, castSheet, world, eye, caster, page_, scene, camera };
  },
  tick(n) {
    for (let i = 0; i < n && state === 'playing'; i++) update(1 / 120);
  },
  get g() {
    return visit;
  },
  get house() {
    return house;
  },
  get state() {
    return state;
  },
  get street() {
    return { on: !!street.root, t: street.t };
  },
  // The last moment of this house, held at so many seconds. For pictures.
  hold(t) {
    T.show('playing');
    T.end();
    _momentLeft = 1e6;
    const draw_ = drawStreet;
    drawStreet = () => {
      street.t = t;
      draw_(0);
    };
  },
  get note() {
    return open_;
  },
  get mouse() {
    return mouse.on;
  },
  cost,
  look,
  comfort,
  renderer,
  show,
  calm,
  chooseWay,
  closeNote,
  rest,
  react,
  finish,
  player,
  name: NAME,
  words: WORDS[LANG],
  drawOnce(dt) {
    draw(dt, 0);
    renderer.render(scene, camera);
  },
  put(x, y, face = null, dx = 0, dz = 0) {
    const m = middle(house, y * house.w + x);
    Object.assign(visit.me, { x: m.x + dx, z: m.z + dz });
    if (face !== null) visit.me.yaw = typeof face === 'number' ? (face * Math.PI) / 180 : yawOf(face);
    visit.room = /[A-Z]/.test(house.room[y * house.w + x]) ? house.room[y * house.w + x] : visit.room;
    visit.act = null;
    remember(true);
    look.yaw = visit.me.yaw;
  },
  end() {
    visit.has.push(...house.plan.settle.needs);
    settle(visit, house, house.plan.settle.ways[1]);
    visit.left = true;
    finish();
  },
};

// Scenes for pictures, from the address: #seed=1&at=13,12,270&do=note,settled&foe=stool:3:10:warn&way=steps&open=1
setTimeout(() => {
  const at = launchParam('at');
  if (launchParam('way')) chooseWay(launchParam('way'));
  if (launchParam('screen')) {
    if (launchParam('screen') === 'over') {
      startRound();
      T.end();
    } else if (launchParam('screen') === 'options') $('to-options').click();
    else show(launchParam('screen'));
    return;
  }
  if (!at) return;
  startRound();
  const [x, y, deg, pitch] = at.split(',').map(Number);
  const acts = (launchParam('do') ?? '').split(',');
  if (launchParam('open')) {
    visit.open.fill(1);
    visit.opening = visit.open.map((_, i) => i);
    relight(visit.open, false);
  }
  T.put(x, y, deg);
  look.pitch = (pitch || 0) / 100;
  for (const [i, spec] of (launchParam('foe') ?? '').split(',').filter(Boolean).entries()) {
    const [kind, far, aside, mode] = spec.split(':');
    const f = visit.foes.filter(o => o.kind === kind)[i % 3];
    const a = visit.me.yaw + (Number(aside) * Math.PI) / 180;
    Object.assign(f, {
      x: visit.me.x + Math.cos(a) * far,
      z: visit.me.z + Math.sin(a) * far,
      yaw: a + Math.PI,
      mode: mode ?? 'work',
      left: 0.35,
      dx: 0,
      dz: 0,
    });
    if (mode === 'rest') f.hp -= 28;
    if (mode === 'served') f.hp = 0;
  }
  remember();
  if (acts.includes('settled')) {
    visit.has.push(...house.plan.settle.needs);
    settle(visit, house, house.plan.settle.ways[0]);
    dayGoal = 1;
    day = 0.999;
    relight(visit.open, true);
    dress(true);
  }
  if (acts.includes('blow')) hands.blow = STRIKE - 0.17;
  if (acts.includes('use')) ((wants.use = true), (asked = 'use'));
  if (acts.includes('decide')) react({ type: 'decide', ways: house.plan.settle.ways });
  if (acts.includes('hurt')) react({ type: 'hurt', x: visit.me.x, z: visit.me.z });
  if (acts.includes('still')) {
    update = () => {};
  }
}, 0);
