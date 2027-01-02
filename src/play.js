// ---- Playing: input, the view, screens, and showing what the rules say happened ------------------------------------------------
for (const [key, value] of Object.entries({ way: 'flow', turnBy: 1, mouse: 1, captions: true })) comfort[key] ??= value;
let visit = null;
let made = null;
let half = false;
let spin = 0;
let asked = null;
let heldFor = 0;
let open_ = null;
let day = 0;
let dayGoal = 0;
let falling = 0;
let quiet = 0;
let shownHurt = 0;
let wasState = 'title';
let stride = 0;
let choosing = 0;
let spinRate = 0;
let aimAt = null;
const look = { x: 0, z: 0, yaw: 0, pitch: 0, high: 1.62 };
const before = { x: 0, z: 0, yaw: 0, foes: [] };
const mouse = { on: false, letGo: false, drag: null };
const ease = { ahead: 0, side: 0 };
const wants = { use: false, strike: false };
const splashes = [];
const EYE = 1.62;
const HOUSES = [CLOCKLESS, HALVED, BORROWED, OWN];
const clues = () => house.plan.things.filter(t => t.tells && !t.exit).length;
const pausesAway = () => true;
const damp_ = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));
const stepping = () => comfort.way === 'steps';
const bestKey = () => `notes-${chosen}`;
// The casebook: which houses are settled, and how, and the one to enter next.
let book = FIXED_SEED ? {} : settledIn(saved.get('book', null), HOUSES);
let chosen = houseFor(
  launchParam('house') ?? (FIXED_SEED ? null : saved.get('house', null)),
  launchParam('house') ? Object.fromEntries(HOUSES.map(h => [h.id, 1])) : book,
  HOUSES,
).id;

function build() {
  buildPaper();
  moveTo(chosen);
  buildCrew();
  buildHands();
  buildAir();
  for (const [i, name] of ['flow', 'steps'].entries()) {
    const b = document.createElement('button');
    b.textContent = say(['flowing', 'steps'][i]);
    b.onclick = () => chooseWay(name);
    $('ways').append(b);
  }
  $('ways').setAttribute('aria-label', say('wayLabel'));
  chooseWay(comfort.way);
  for (const [name, text, sign] of STEPPAD) {
    const b = document.createElement('button');
    b.id = `pad-${name}`;
    b.textContent = sign;
    b.setAttribute('aria-label', say(text));
    b.title = say(text);
    b.onclick = () => {
      asked = name;
    };
    $('steppad').append(b);
  }
  $('note-close').onclick = () => closeNote();
  $('anew').onclick = anew;
  offer();
}

const STEPPAD = [
  ['turnLeft', 'stTurnLeft', '↶'],
  ['ahead', 'stAhead', '↑'],
  ['turnRight', 'stTurnRight', '↷'],
  ['left', 'stLeft', '←'],
  ['back', 'stBack', '↓'],
  ['right', 'stRight', '→'],
  ['use', 'stUse', 'E'],
  ['strike', 'stStrike', '●'],
  ['wait', 'stWait', '…'],
];
function chooseWay(name) {
  comfort.way = name;
  if (!FIXED_SEED) saved.set('comfort', comfort);
  [...$('ways').children].forEach((b, i) => {
    const on = (i === 1) === (name === 'steps');
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on);
  });
  put_('way-says', say(name === 'steps' ? 'stepsSays' : 'flowingSays'));
  document.body.classList.toggle('stepwise', name === 'steps');
  if (visit) {
    if (name === 'steps') {
      align(visit, house);
      spin = 0;
      letGo();
    }
    visit.act = null;
    asked = null;
  }
}

// Another house in place of this one. A visit in it is taken up again when it is entered.
function moveTo(id) {
  chosen = id;
  if (made?.plan.id === id) return;
  made = readPlan(HOUSES.find(h => h.id === id));
  raiseHouse(made);
  if (!visit) return;
  visit = enter(made, 1);
  day = dayGoal = 0;
  splashes.length = 0;
  relight(visit.open, false);
  dress(false);
  buildCrew();
  remember(true);
  hudText = '';
}

function choose(id) {
  if (state !== 'title') return;
  moveTo(id);
  if (!FIXED_SEED) saved.set('house', id);
  offer();
  tell(say(house.plan.says.estate));
}

function resized() {
  fitPixels();
  fitSheet();
  eye.fov = (2 * Math.atan(Math.tan((47 * Math.PI) / 180) / Math.max(1.25, eye.aspect)) * 180) / Math.PI;
  eye.updateProjectionMatrix();
}

function reset() {
  closeStreet();
  moveTo(chosen);
  const old = fresh ? null : kept();
  fresh = false;
  visit = old ?? enter(made, FIXED_SEED ? _seed : Date.now());
  keptAt = 0;
  spin = 0;
  asked = null;
  falling = 0;
  day = dayGoal = visit.settled ? 1 : 0;
  score = 0;
  look.pitch = 0;
  splashes.length = 0;
  Object.assign(ease, { ahead: 0, side: 0 });
  captions.length = 0;
  hands.blow = 0;
  relight(visit.open, !!visit.settled);
  dress(!!visit.settled);
  for (const [id, mesh] of Object.entries(built.loose))
    mesh.visible = !visit.read.includes(id) || !house.things.find(t => t.id === id).gives;
  buildCrew();
  remember(true);
  if (stepping()) align(visit, house);
  closeNote(true);
  hudNow();
}

// The visit is kept every few seconds, when something happens, and when the window goes. A finished one is not.
let fresh = false;
let keptAt = 0;
const visitKey = () => (chosen === 'clockless' ? 'visit' : `visit-${chosen}`);
const kept = () => (FIXED_SEED ? null : unbundle(saved.get(visitKey(), null), made));
const keepVisit = () => {
  keptAt = performance.now();
  if (!FIXED_SEED && visit && !['title', 'over', 'won'].includes(state) && !visit.left) saved.set(visitKey(), bundle(visit, house));
};

addEventListener('pagehide', keepVisit);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) keepVisit();
});

function offer() {
  const waits = !!kept();
  $('resume').hidden = $('anew-line').hidden = !waits;
  $('begin').hidden = waits;
  const open = openIn(book, HOUSES);
  const name = h => (h.id in book ? say('houseDone', { house: say(h.says.estate) }) : say(h.says.estate));
  $('estate').hidden = open.length > 1;
  $('estate').textContent = name(open[0]);
  $('houses').hidden = open.length < 2;
  $('houses').setAttribute('aria-label', say('houses'));
  $('houses').replaceChildren(
    ...(open.length < 2 ? [] : open).map(h => {
      const b = document.createElement('button');
      b.textContent = name(h);
      b.classList.toggle('on', h.id === chosen);
      b.setAttribute('aria-pressed', h.id === chosen);
      b.onclick = () => {
        choose(h.id);
        $('houses').children[HOUSES.indexOf(h)].focus();
      };
      return b;
    }),
  );
}

function anew() {
  fresh = true;
  startRound();
}

const screenInput = key => {
  const nth = state === 'title' ? openIn(book, HOUSES)[[1, 2, 3, 4].findIndex(n => key === String(n) || key === `Digit${n}`)] : null;
  if (nth) {
    choose(nth.id);
    return true;
  }
  if (state !== 'title' || $('anew-line').hidden || (key !== 'n' && key !== 'KeyN')) return false;
  anew();
  return true;
};

const dress = done => {
  for (const m of built.before) m.visible = !done;
  for (const m of built.after) m.visible = done;
};

function remember(all = false) {
  const { me } = visit;
  if (all) {
    look.x = me.x;
    look.z = me.z;
  }
  before.x = me.x;
  before.z = me.z;
  before.yaw = me.yaw;
  visit.foes.forEach((f, i) => {
    const b = (before.foes[i] ??= {});
    b.x = f.x;
    b.z = f.z;
    b.yaw = f.yaw;
  });
}

// ---- Hands on the keys --------------------------------------------------------------------------------------------------------------
// The mouse is taken with a click in the picture; Esc gives it back, and that pauses. Where a frame forbids it, dragging turns.
function capture() {
  if (document.pointerLockElement || stepping()) return;
  const failed = error => log('info', 'mouse not taken', error?.name);
  try {
    renderer.domElement
      .requestPointerLock({ unadjustedMovement: true })
      ?.catch(() => renderer.domElement.requestPointerLock()?.catch?.(failed));
  } catch (error) {
    failed(error);
  }
}

function letGo() {
  if (document.pointerLockElement) {
    mouse.letGo = true;
    document.exitPointerLock();
  }
}

document.addEventListener('pointerlockchange', () => {
  mouse.on = document.pointerLockElement === renderer.domElement;
  log('info', 'mouse', mouse.on);
  if (!mouse.on && state === 'playing' && !mouse.letGo) show('paused');
  mouse.letGo = false;
});

const turnView = (dx, dy) => {
  spin += clamp(dx, -400, 400) * 0.0021 * comfort.mouse;
  look.pitch = clamp(look.pitch - clamp(dy, -400, 400) * 0.0018 * comfort.mouse, -0.85, 0.75);
};

addEventListener('mousemove', event => {
  if (state !== 'playing' || open_ || stepping()) return;
  if (mouse.on) turnView(event.movementX, event.movementY);
  else if (mouse.drag) {
    turnView((event.clientX - mouse.drag.x) * 1.6, (event.clientY - mouse.drag.y) * 1.6);
    mouse.drag.far += Math.abs(event.clientX - mouse.drag.x);
    mouse.drag.x = event.clientX;
    mouse.drag.y = event.clientY;
  }
});

renderer.domElement.addEventListener('mousedown', event => {
  if (state !== 'playing') return;
  if (open_) {
    if (!open_.ways) closeNote();
    return;
  }
  if (stepping()) {
    const at = target(visit, house);
    const foe = visit.foes.some(f => lively(f) && Math.hypot(f.x - visit.me.x, f.z - visit.me.z) < 3);
    asked = event.button === 0 && (foe || !at) ? 'strike' : 'use';
    return;
  }
  if (mouse.on) {
    if (event.button === 0) wants.strike = true;
    else if (event.button === 2) wants.use = true;
  } else {
    mouse.drag = { x: event.clientX, y: event.clientY, far: 0 };
  }
});

addEventListener('mouseup', () => {
  const { drag } = mouse;
  mouse.drag = null;
  if (drag && drag.far < 6 && state === 'playing' && !open_) capture();
});

const sticks = () => {
  let pads = [];
  try {
    pads = [...navigator.getGamepads()].filter(Boolean);
  } catch {}
  const pad = pads.find(p => p.axes.length > 2);
  if (!pad) return null;
  const bend = v => (Math.abs(v) < 0.18 ? 0 : (v - Math.sign(v) * 0.18) / 0.82);
  return { side: bend(pad.axes[0]), ahead: -bend(pad.axes[1]), turn: bend(pad.axes[2]), tilt: -bend(pad.axes[3] ?? 0) };
};

const byKey = (action, stick) =>
  [..._held].some(([code, key]) => ACTIONS[action].includes(key) && !(stick && String(code).startsWith('pad Arrow'))) ? 1 : 0;
const STEPKEYS = [
  ['up', 'ahead'],
  ['down', 'back'],
  ['stepLeft', 'left'],
  ['stepRight', 'right'],
  ['left', 'turnLeft'],
  ['right', 'turnRight'],
  ['wait', 'wait'],
];

// What the keys and the stick ask for while time flows. Walking takes a moment to start and to stop.
function flowInput() {
  const stick = sticks();
  const k = 0.16;
  const goal = {
    ahead: clamp(byKey('up', stick) - byKey('down', stick) + (stick?.ahead ?? 0), -1, 1),
    side: clamp(byKey('stepRight', stick) - byKey('stepLeft', stick) + (stick?.side ?? 0), -1, 1),
  };
  for (const way of ['ahead', 'side']) {
    ease[way] += clamp(goal[way] - ease[way], -k, k);
    if (Math.abs(ease[way]) < 0.01) ease[way] = 0;
  }
  if (stick) look.pitch = clamp(look.pitch + stick.tilt * 1.4 * TICK, -0.85, 0.75);
  const input = {
    ...ease,
    turn: clamp(byKey('right', stick) - byKey('left', stick) + (stick?.turn ?? 0), -1, 1) * comfort.turnBy,
    spin,
    use: wants.use,
    strike: wants.strike || (visit.me.cool > 0 && visit.me.cool < 0.12 && byKey('strike', null) === 1),
  };
  spin = 0;
  wants.use = wants.strike = false;
  return input;
}

function update() {
  if (wasPressed('info')) urge(standing());
  if (wasPressed('way')) {
    chooseWay(stepping() ? 'flow' : 'steps');
    herald(say(stepping() ? 'steps' : 'flowing'), 1.4);
    urge(say(stepping() ? 'stepsSays' : 'flowingSays'));
    remember();
  }
  if (open_) {
    reading_();
    return;
  }
  if (wasPressed('notes')) {
    const lines = visit.read.map(id => say(house.things.find(t => t.id === id).tells));
    openNote(say('yourNotes'), lines.length ? lines : [say('noNotes')]);
    return;
  }
  if (falling) {
    if (falling > 0.3 && ['use', 'strike', 'action'].some(wasPressed)) falling = 0.999;
    return;
  }
  for (const [key, name] of STEPKEYS) if (wasPressed(key)) asked = name;
  for (const key of ['use', 'strike'])
    if (wasPressed(key)) {
      wants[key] = true;
      asked = key;
    }
  half = !half;
  if (!half) return;
  let out = [];
  if (stepping()) {
    wants.use = wants.strike = false;
    if (visit.act) {
      if (quiet > 0) quiet -= TICK;
    } else begin_();
    if (!visit.act) {
      remember();
      return;
    }
    remember();
    out = follow(visit, house);
  } else {
    asked = null;
    const input = flowInput();
    remember();
    out = tick(visit, house, input);
  }
  for (const e of out) react(e);
  if (out.some(e => ['door', 'read', 'heal', 'served', 'room', 'hurt'].includes(e.type)) || performance.now() - keptAt > 5000) keepVisit();
}

// The next action, step by step: what was asked for last, or the key that is still held.
function begin_() {
  if (quiet > 0) {
    quiet -= TICK;
    if (!asked) return;
  }
  const stick = null;
  const held = STEPKEYS.find(([key]) => byKey(key, stick));
  let name = asked;
  asked = null;
  if (!held) heldFor = 0;
  else heldFor += TICK;
  if (!name && held && (!held[1].startsWith('turn') || heldFor > 0.28)) name = held[1];
  if (!name) return;
  if (held?.[1].startsWith('turn')) heldFor = 0;
  const no = act(visit, house, name);
  if (!no) return;
  quiet = 0.35;
  noise_('bump');
  if (heard.said !== no + house.w * visit.me.x + visit.me.z + visit.me.yaw) urge(say(no === 'wall' ? 'noWay' : 'inTheWay'));
  heard.said = no + house.w * visit.me.x + visit.me.z + visit.me.yaw;
}

// ---- Papers: what Ivo reads, and the one decision -----------------------------------------------------------------------------------------
function openNote(title, lines, { ways = null, then = null, found = null } = {}) {
  open_ = { ways, then };
  $('note-title').textContent = title;
  $('note-text').replaceChildren(
    ...lines.map(line => {
      const p = document.createElement('p');
      p.textContent = line;
      return p;
    }),
  );
  $('note-found').textContent = found ?? '';
  $('note').classList.add('show');
  $('note').scrollTop = 0;
  fill($('note-close'), then?.key ?? 'close');
  $('note-close').hidden = !!ways;
  $('note-ways').replaceChildren(
    ...(ways ?? []).map(([key, act_]) => {
      const b = document.createElement('button');
      b.textContent = say(key);
      b.onclick = act_;
      return b;
    }),
  );
  $('note-ways').hidden = !ways;
  _stepPressed.clear();
  _stepClicks.clear();
  quiet = 0.25;
  if (ways) {
    choosing = ways.length - 1;
    letGo();
    $('note-ways').children[choosing].focus();
  }
  urge(
    sentences(
      [
        title,
        ...lines,
        found ?? '',
        ways
          ? listed(
              ways.map(([key]) => say(key)),
              LANG,
            )
          : '',
      ],
      LANG,
    ),
  );
}

function closeNote(silent = false) {
  if (!open_) {
    $('note').classList.remove('show');
    return;
  }
  const { then } = open_;
  open_ = null;
  $('note').classList.remove('show');
  document.activeElement?.blur();
  wants.use = wants.strike = false;
  asked = null;
  _stepPressed.clear();
  if (silent) return;
  noise_('close');
  then?.act?.();
}

function reading_() {
  if (quiet > 0) {
    quiet -= 1 / 120;
    return;
  }
  if (!open_.ways) {
    if (['use', 'strike', 'action'].some(wasPressed)) closeNote();
    else {
      const by = (wasPressed('down') ? 1 : 0) - (wasPressed('up') ? 1 : 0);
      if (by) $('note').firstElementChild.scrollBy(0, by * 80);
    }
    return;
  }
  const all = $('note-ways').children;
  const by = (wasPressed('down') || wasPressed('right') ? 1 : 0) - (wasPressed('up') || wasPressed('left') ? 1 : 0);
  if (by) {
    choosing = (Math.max(0, [...all].indexOf(document.activeElement)) + by + all.length) % all.length;
    all[choosing].focus();
    urge(all[choosing].textContent);
  } else if (['use', 'strike'].some(wasPressed)) (all[[...all].indexOf(document.activeElement)] ?? all[choosing]).click();
}

const nameOf = id => say(`n${id[0].toUpperCase()}${id.slice(1)}`);

// ---- What happened, shown and heard ------------------------------------------------------------------------------------------------------------
const captions = [];
function herald(text, seconds = 1.8) {
  $('herald').textContent = text;
  $('herald').className = 'show';
  clearTimeout(herald.timer);
  herald.timer = setTimeout(() => {
    $('herald').className = '';
  }, seconds * 1000);
}

const sideOf = at => {
  const a = Math.atan2(at.z - visit.me.z, at.x - visit.me.x) - visit.me.yaw;
  const b = Math.atan2(Math.sin(a), Math.cos(a));
  return Math.abs(b) < 0.79 ? 'ahead' : Math.abs(b) > 2.36 ? 'behind' : b > 0 ? 'right' : 'left';
};

const ARROWS = { ahead: '↑', behind: '↓', left: '←', right: '→' };
function caption(key, at) {
  const side = sideOf(at);
  const text = say('heard', { what: say(key), side: say(side) });
  tell(text);
  if (!comfort.captions) return;
  const old = captions.find(c => c.key === key && c.side === side);
  if (old) {
    old.left = 2.2;
    return;
  }
  captions.push({ key, side, text: `${ARROWS[side]} ${text}`, left: 2.2 });
  if (captions.length > 3) captions.shift();
}

function splash(x, y, z, hue, n = 10, power = 2) {
  for (let i = 0; i < n && splashes.length < 90; i++)
    splashes.push({
      x,
      y,
      z,
      vx: (Math.random() - 0.5) * power,
      vy: Math.random() * power,
      vz: (Math.random() - 0.5) * power,
      size: 0.018 + Math.random() * 0.03,
      left: 0.5 + Math.random() * 0.4,
      hue,
    });
}

const WAX = rgb(TINT.wax);
const DUST = rgb(blend(TINT.paper, TINT.pale, 0.4));
const SEALED = { stool: 0.9, coat: 1.35, trunk: 0.55, mirror: 1.2 }; // how high the wax splashes
const REACTIONS = {
  swing() {
    hands.blow = STRIKE;
    noise_('swing');
  },
  miss() {
    noise_('miss');
  },
  seal(event) {
    const c = crew[event.id];
    c.flash = 0.6;
    noise_('seal');
    const a = visit.me.yaw;
    splash(event.x - Math.cos(a) * 0.3, SEALED[event.kind], event.z - Math.sin(a) * 0.3, WAX, 12, 2.4);
    shake = 0.05;
  },
  // A seal that found no hold says why, every time: it is what there is to learn.
  slips(event) {
    const big = event.kind[0].toUpperCase() + event.kind.slice(1);
    noise_(`slips${big}`, event);
    const a = visit.me.yaw;
    splash(
      event.x - Math.cos(a) * 0.35,
      SEALED[event.kind],
      event.z - Math.sin(a) * 0.35,
      event.kind === 'mirror' ? HUES.lamp : DUST,
      9,
      2,
    );
    shake = 0.09;
    herald(say(`slips${big}`), 2.6);
    urge(say(`slips${big}`));
  },
  served(event) {
    const big = event.kind ? event.kind[0].toUpperCase() + event.kind.slice(1) : '';
    noise_('served', event);
    splash(event.x, 0.6, event.z, DUST, 16, 1.6);
    herald(say(`served${big}`), 2.4);
    tell(say(`served${big}`));
  },
  notice(event) {
    const big = event.kind ? event.kind[0].toUpperCase() + event.kind.slice(1) : '';
    noise_(`notice${big}`, event);
    caption(`h${big}Notice`, event);
  },
  warn(event) {
    const big = event.kind ? event.kind[0].toUpperCase() + event.kind.slice(1) : '';
    noise_(`warn${big}`, event);
    caption(`h${big}Warn`, event);
  },
  strike(event) {
    const big = event.kind ? event.kind[0].toUpperCase() + event.kind.slice(1) : '';
    noise_(`strike${big}`, event);
  },
  work(event) {
    const big = event.kind ? event.kind[0].toUpperCase() + event.kind.slice(1) : '';
    noise_(`work${big}`, event);
  },
  hurt(event) {
    shownHurt = 1;
    noise_('hurt');
    aimAt = { x: event.x, z: event.z };
    tell(`${say('health')} ${Math.ceil(visit.me.hp)}`);
  },
  fall() {
    falling = 0.001;
    noise_('fall');
  },
  door(event) {
    noise_('door', event);
  },
  opened() {
    relight(visit.open, !!visit.settled);
  },
  locked(event) {
    noise_('locked', event);
    const text = event.type === 'bolted' ? say('boltedSays') : say(house.plan.says.locked[event.needs]);
    herald(text, 2.4);
    urge(text);
  },
  bolted(event) {
    REACTIONS.locked(event);
  },
  room(event) {
    const name = say(house.plan.rooms[event.room].name);
    $('room').textContent = name;
    $('room').className = 'show';
    clearTimeout(react.timer);
    react.timer = setTimeout(() => {
      $('room').className = '';
    }, 2600);
    tell(name);
  },
  read(event) {
    noise_('read');
    if (event.first && event.clue) noise_('note');
    if (event.gives.length) noise_('found');
    if (built.loose[event.id] && event.gives.length) built.loose[event.id].visible = false;
    score = visit.read.filter(id => id !== 'stairs').length;
    openNote(nameOf(event.id), [say(event.tells)], {
      found: event.gives.length
        ? say('found', {
            what: listed(
              event.gives.map(what => say(what)),
              LANG,
            ),
          })
        : null,
    });
  },
  heal() {
    noise_('heal');
    herald(say('healed'));
  },
  nothing() {
    quiet = 0.2;
    noise_('bump');
    urge(say('nothing'));
  },
  decide(event) {
    openNote(nameOf(house.plan.settle.at), [say(house.plan.says.decide)], {
      ways: [...event.ways.map(way => [way, () => rest(way)]), ['notYet', () => closeNote()]],
    });
  },
  leave() {
    finish();
  },
};

function react(event) {
  REACTIONS[event.type]?.(event);
}

// The bell. The house lets go: the lamps burn low, day comes in at the windows, and the colours come back everywhere.
function rest(way) {
  closeNote(true);
  settle(visit, house, way);
  keepVisit();
  openNote(say(house.plan.says.paper), [say(`${way}Says`)], {
    then: {
      act() {
        noise_(house.plan.says.sound);
        dayGoal = 1;
        relight(visit.open, true);
        herald(say(house.plan.says.rung), 4);
        keepVisit();
        tell(say('goOut'));
      },
    },
  });
}

function rise() {
  aimAt = null;
  wake(visit, house);
  keepVisit();
  buildCrew();
  remember(true);
  if (stepping()) align(visit, house);
  noise_('wake');
  openNote(say('doorstep'), [say('fell')], {
    then: {
      key: 'getUp',
      act() {
        falling = 0;
      },
    },
  });
}

function finish() {
  const {
    id,
    says,
    settle: { ways },
  } = house.plan;
  if (!FIXED_SEED) saved.remove(visitKey());
  if (ways.includes(visit.settled)) book = settledIn({ ...book, [id]: visit.settled }, HOUSES);
  const read = visit.read.filter(id => id !== 'stairs').length;
  const rows = [
    ['rNotes', say('ofAll', { n: read, all: clues() })],
    ['rServed', say('ofAll', { n: visit.foes.filter(f => f.mode === 'served').length, all: house.foes.length })],
    ['rFalls', say('times', { n: visit.falls })],
    ['rTime', `${Math.floor(visit.t / 60)}:${String(Math.floor(visit.t % 60)).padStart(2, '0')}`],
  ];
  $('ticket').replaceChildren(
    ...rows.map(([key, value]) => {
      const row = document.createElement('tr');
      for (const text of [say(key), value]) {
        const cell = document.createElement('td');
        cell.textContent = text;
        row.append(cell);
      }
      return row;
    }),
  );
  letGo();
  openStreet(id);
  endRound(true, { title: say(says.title ?? 'settledTitle'), detail: say(says.done) });
  // The last house looks back at the others: what became of each, by what was decided there.
  const past = id === HOUSES.at(-1).id ? HOUSES.filter(h => h.id !== id && h.id in book).map(h => say(`end${book[h.id]}`)) : [];
  $('after').replaceChildren(
    ...past.map(text => {
      const p = document.createElement('p');
      p.textContent = text;
      return p;
    }),
  );
  if (past.length) tell(sentences(past, LANG));
  chosen = afterHouse(id, book, HOUSES);
  if (!FIXED_SEED) {
    saved.set('book', book);
    saved.set('house', chosen);
  }
  fill($('again'), chosen === id ? 'again' : 'nextHouse');
  offer();
}

const nextAim = () =>
  visit.settled
    ? 'aimOut'
    : ready(visit, house)
      ? house.plan.says.settle
      : visit.read.includes(house.plan.settle.at)
        ? house.plan.says.back
        : 'aimRead';
function standing() {
  if (open_) return sentences([$('note-title').textContent, ...[...$('note-text').children].map(p => p.textContent)], LANG);
  const a = around(visit, house);
  const item = (what, o) => say('metres', { what, side: say(o.side), n: o.far });
  return sentences(
    [
      say('inRoom', { room: say(house.plan.rooms[a.room].name), n: a.hp }),
      ...(a.foes.length ? a.foes.map(f => item(say(f.guarded ? `${f.kind}Shut` : f.kind), f)) : [say('nobody')]),
      ...a.things.slice(0, 4).map(t => item(nameOf(t.what), t)),
      ...a.doors.slice(0, 4).map(d => item(say(d.what === 'open' ? 'doorOpen' : 'doorPlain'), d)),
      a.out.side === 'here' ? say('atDoor') : say('wayOut', { side: say(a.out.side), n: a.out.steps }),
      visit.has.length
        ? say('carrying', {
            what: listed(
              visit.has.map(w => say(w)),
              LANG,
            ),
          })
        : '',
      say('wants', { what: say(nextAim()) }),
    ],
    LANG,
  );
}

function gameOptions(row) {
  const pick_ = (name, key, list, after) =>
    row(
      say(name),
      list.map(([text]) => text),
      list.findIndex(([, v]) => v === comfort[key]),
      n => {
        _comfortable(key, list[n][1]);
        after?.(list[n][1]);
      },
    );
  const three = [
    [say('slow'), 0.6],
    [say('middling'), 1],
    [say('fast'), 1.5],
  ];
  pick_(
    'wayLabel',
    'way',
    [
      [say('flowing'), 'flow'],
      [say('steps'), 'steps'],
    ],
    chooseWay,
  );
  pick_('optTurn', 'turnBy', three);
  pick_('optMouse', 'mouse', three);
  pick_('optCaptions', 'captions', [
    [say('on'), true],
    [say('off'), false],
  ]);
}

// ---- Every picture --------------------------------------------------------------------------------------------------------------------------
let hudText = '';
function hudNow() {
  const { me } = visit;
  const at = !open_ && !falling && state === 'playing' ? target(visit, house) : null;
  const near = visit.foes.some(f => lively(f) && f.mode !== 'work' && !guarded(f, me) && Math.hypot(f.x - me.x, f.z - me.z) < 2.6);
  const text = [
    Math.ceil(me.hp),
    visit.read.length,
    visit.has.length,
    visit.settled,
    near,
    !!falling,
    at?.thing?.id,
    at?.door?.id,
    stepping(),
    state === 'playing',
    nextAim(),
  ].join();
  if (text === hudText) return;
  hudText = text;
  put_('hp', String(Math.ceil(me.hp)));
  $('hp-bar').style.width = `${(me.hp / HEALTH) * 100}%`;
  put_('notes-n', say('notes', { n: visit.read.filter(id => id !== 'stairs').length, all: clues() }));
  const has = visit.settled ? [] : visit.has;
  put_(
    'has',
    has.length
      ? say('carrying', {
          what: listed(
            has.map(w => say(w)),
            LANG,
          ),
        })
      : '',
  );
  put_('aim', say('wants', { what: say(nextAim()) }));
  if (falling) put_('tip', '');
  else if (near) fill($('tip'), 'strikeTip');
  else if (at?.thing) {
    if (at.thing.exit && visit.settled) fill($('tip'), 'goUp');
    else fill($('tip'), 'look', { what: nameOf(at.thing.id) });
  } else if (at?.door) fill($('tip'), 'open');
  else put_('tip', '');
}

let drawnAt = 0;
// What happens once, when the screen changes.
function screenChanged(playing, still_) {
  if (state !== wasState) {
    document.body.classList.toggle('playing', playing || still_);
    if (state === 'paused') {
      letGo();
      keepVisit();
    }
    if (state === 'playing' && wasState === 'title') tell(standing());
    wasState = state;
  }
}

// Moves the look to where Ivo is, or slowly about on the title. Gives back how fast it went.
function followIvo(titled, now, TITLE_VIEW, step, mix, playing) {
  const { me } = visit;
  let pace = 0;
  if (titled) {
    const slow_ = calm() ? 0 : now;
    Object.assign(look, {
      x: TITLE_VIEW.x + Math.sin(slow_ * 0.11) * 0.5,
      z: TITLE_VIEW.z,
      yaw: TITLE_VIEW.yaw + Math.sin(slow_ * 0.09) * 0.07,
      high: TITLE_VIEW.high,
    });
  } else if (stepping()) {
    const old = { x: look.x, z: look.z };
    const k = calm() ? 60 : 17;
    look.x = damp_(look.x, me.x, k, step);
    look.z = damp_(look.z, me.z, k, step);
    look.yaw += Math.atan2(Math.sin(me.yaw - look.yaw), Math.cos(me.yaw - look.yaw)) * (1 - Math.exp(-(calm() ? 60 : 15) * step));
    look.pitch = damp_(look.pitch, open_ ? -0.1 : -0.02, 5, step);
    if (step) pace = Math.hypot(look.x - old.x, look.z - old.z) / step;
    look.high = EYE;
  } else {
    look.x = mix(before.x, me.x);
    look.z = mix(before.z, me.z);
    look.yaw = mix(before.yaw, me.yaw) + spin;
    if (playing && !open_) pace = Math.hypot(me.x - before.x, me.z - before.z) / TICK;
    look.high = EYE;
  }
  return pace;
}

// Footsteps come from the way walked, so they fit in both ways to move.
function footsteps(playing, pace, step) {
  if (playing) {
    stride += pace * step;
    if (stride > 1.7) {
      stride = 0;
      noise_('step');
    }
    if (pace < 0.2) stride = Math.min(stride, 1.2);
  }
}

// What lies over the whole picture: a fall, the day that breaks when the matter is settled, a wound.
function washSheet(playing, step) {
  const { me } = visit;
  if (falling && !open_ && playing) {
    falling = Math.min(1, falling + step / (calm() ? 1.5 : FALL_LASTS));
    if (falling === 1) rise();
  }
  // First he sees what struck him; then the ink runs over it.
  paper.uFall.value = damp_(
    paper.uFall.value,
    open_ && falling ? 0.55 : THREE.MathUtils.smoothstep(falling, 0.45, 1),
    falling ? 9 : 5,
    step,
  );
  if (!falling && paper.uFall.value < 0.02) paper.uFall.value = 0;
  if (dayGoal && day < 1) {
    const was = day;
    day = Math.min(1, day + step / 4.5);
    if (was < 0.3 && day >= 0.3) dress(true);
  }
  if (!dayGoal) day = 0;
  ink.uDay.value = THREE.MathUtils.smoothstep(day, 0.05, 1) * 0.95;
  shownHurt = Math.max(0, shownHurt - step * 1.6);
  paper.uHurt.value = Math.max(shownHurt * (calm() ? 0.5 : 1), me.hp < 20 && playing ? 0.32 : 0);
}

// Falling, he turns to whoever struck him: how far it is from where he looks.
const FALL_LASTS = 2.4;
function towardBlow() {
  if (!aimAt) return 0;
  const a = Math.atan2(aimAt.z - look.z, aimAt.x - look.x) - look.yaw;
  return Math.atan2(Math.sin(a), Math.cos(a));
}

// The eye, and the lantern that casts the shadows beside it.
function placeEye(titled, pace, TITLE_VIEW) {
  const bob = calm() || titled ? 0 : Math.abs(Math.sin(hands.bob)) * 0.028 * Math.min(1, pace / 4);
  const rattle = calm() ? 0 : shake * 0.4;
  eye.position.set(
    look.x + (Math.random() - 0.5) * rattle,
    look.high + bob - (calm() ? 0 : THREE.MathUtils.smoothstep(falling, 0.05, 0.6) * 0.95),
    look.z + (Math.random() - 0.5) * rattle,
  );
  const down = calm() || !falling ? 0 : THREE.MathUtils.smoothstep(falling, 0, 0.45);
  const pitch = titled ? TITLE_VIEW.pitch : look.pitch + (0.2 - look.pitch) * down;
  eye.rotation.set(pitch, -(look.yaw + towardBlow() * down) - Math.PI / 2, down * 0.3);
  const side = titled ? 0 : 0.27;
  caster.position.set(look.x + Math.sin(look.yaw) * side, look.high - 0.27 + bob, look.z - Math.cos(look.yaw) * side);
  caster.rotation.set(eye.rotation.x * 0.8, eye.rotation.y, 0);
}

// How bright the lantern is at this moment, about 1.
function flickerNow(now, titled) {
  const flick = calm() ? 1 : 1 + Math.sin(now * 9.1) * 0.022 + Math.sin(now * 23.7) * 0.016 + Math.sin(now * 3.3) * 0.02;
  ink.uFlicker.value = flick;
  ink.uLanternPower.value = (titled ? 0.35 : 1) * (1 + (flick - 1) * 0.7) * (1 - day * 0.55);
  return flick;
}

// His hands sway with the steps and lag behind a turn.
function moveHands(titled, step, pace) {
  hands.root.visible = !titled;
  spinRate = step
    ? damp_(
        spinRate,
        Math.atan2(Math.sin(look.yaw - (poseHands.yaw ?? look.yaw)), Math.cos(look.yaw - (poseHands.yaw ?? look.yaw))) / step,
        12,
        step,
      )
    : 0;
  poseHands.yaw = look.yaw;
  poseHands(step, pace, spinRate);
}

function drawCrew(blend_, step) {
  const smooth = stepping() ? 1 : blend_;
  visit.foes.forEach((f, i) => {
    const b = before.foes[i];
    const d = Math.atan2(Math.sin(f.yaw - b.yaw), Math.cos(f.yaw - b.yaw));
    const c = crew[i];
    poseCrew(
      c,
      f,
      { x: b.x + (f.x - b.x) * smooth, z: b.z + (f.z - b.z) * smooth, yaw: b.yaw + d * smooth },
      stepping() && !visit.act ? step * 0.12 : step,
      ink.uTime.value,
    );
    c.root.visible = Math.hypot(f.x - look.x, f.z - look.z) < 34;
  });
}

function drawFlames(flick) {
  for (const f of built.flames)
    if (Math.hypot(f.x - look.x, f.z - look.z) < 20)
      float_(f.x, f.y + (f.fire ? 0.15 : 0), f.z, (f.fire ? 1.15 : 0.62) * flick, f.hue, 0, (0.5 + f.power * 0.22) * (1 - day * 0.7));
}

// Dust in the light of the lantern.
function drawMotes(now) {
  if (!calm())
    for (let i = 0; i < 26; i++) {
      const k = dice(i, 1) * 6 - 3;
      const a = now * 0.05 * (0.5 + dice(i, 2)) + i;
      const x = look.x + Math.cos(look.yaw) * (1.6 + dice(i, 3) * 4) + Math.sin(a) * 1.5 + k * Math.sin(look.yaw);
      const z = look.z + Math.sin(look.yaw) * (1.6 + dice(i, 3) * 4) + Math.cos(a * 1.3) * 1.5 - k * Math.cos(look.yaw);
      float_(x, 0.4 + dice(i, 4) * 2.2 + Math.sin(a * 2) * 0.3, z, 0.008 + dice(i, 5) * 0.008, HUES.lamp, 1, 0.45);
    }
}

function drawSplashes(step) {
  for (let i = splashes.length - 1; i >= 0; i--) {
    const s = splashes[i];
    s.left -= step;
    if (s.left <= 0) {
      splashes.splice(i, 1);
      continue;
    }
    s.vy -= 9 * step;
    s.x += s.vx * step;
    s.y = Math.max(0.02, s.y + s.vy * step);
    s.z += s.vz * step;
    float_(s.x, s.y, s.z, s.size, s.hue, 2, Math.min(0.99, s.left * 3));
  }
}

// A small light over whatever still has something to tell.
function markUnread(playing, now) {
  if (playing && !visit.settled)
    for (const t of house.things)
      if (t.tells && !t.exit && !visit.read.includes(t.id)) {
        const p = spotOf(house, t);
        const d = Math.hypot(p.x - look.x, p.z - look.z);
        if (d < 8 && d > 0.8 && clear(house, visit.open, look.x, look.z, p.x, p.z))
          float_(
            p.x + ((look.x - p.x) / d) * 0.45,
            t.block ? 1.28 : 1.85,
            p.z + ((look.z - p.z) / d) * 0.45,
            0.11 + 0.03 * (calm() ? 0 : Math.sin(now * 2.2 + t.i)),
            WAX,
            3,
            0.95 * THREE.MathUtils.smoothstep(8 - d, 0, 2),
          );
      }
}

function showCaptions(step) {
  for (let i = captions.length - 1; i >= 0; i--) {
    captions[i].left -= stepping() && !visit.act ? step * 0.4 : step;
    if (captions[i].left <= 0) captions.splice(i, 1);
  }
  const lines = captions.map(c => c.text).join('\n');
  if ($('captions').textContent !== lines) $('captions').textContent = lines;
}

// The blow that comes next: which way, and how long until it lands.
function showBlow(playing) {
  const { me } = visit;
  const threat = playing ? visit.foes.filter(f => f.mode === 'warn').sort((a, b) => a.left - b.left)[0] : null;
  $('blow').hidden = !threat;
  if (threat) {
    const a = Math.atan2(threat.z - me.z, threat.x - me.x) - look.yaw;
    const k = 1 - threat.left / KINDS[threat.kind].warn;
    $('blow').style.transform = `rotate(${a}rad)`;
    $('blow').style.setProperty('--full', `${Math.round(k * 100)}%`);
  }
}

function draw(dt, rest_) {
  const now = performance.now() / 1000;
  const playing = state === 'playing';
  const titled = state === 'title' || (state === 'options' && _optionsFrom === 'title') || (state === 'help' && _helpFrom === 'title');
  const still_ = ['paused', 'help', 'options'].includes(state) && !titled && !street.root;
  if (titled) closeStreet();
  screenChanged(playing, still_);
  if (still_ && now - drawnAt < 0.12) return;
  const step = still_ ? 0 : dt;
  drawnAt = now;
  ink.uTime.value += step;
  fitSheet();
  const blend_ = playing ? clamp((half ? 0 : 0.5) + rest_ * 0.5, 0, 1) : 1;
  const mix = (a, b) => a + (b - a) * blend_;
  if (street.root) {
    drawStreet(step);
    airDone();
    murmur(step);
    drawWorld();
    return;
  }
  if (titled && made.plan.id !== chosen) moveTo(chosen);
  const TITLE_VIEW = house.plan.view;
  const pace = followIvo(titled, now, TITLE_VIEW, step, mix, playing);
  footsteps(playing, pace, step);
  washSheet(playing, step);
  placeEye(titled, pace, TITLE_VIEW);
  const flick = flickerNow(now, titled);
  moveHands(titled, step, pace);
  drawCrew(blend_, step);
  built.doors.forEach((hinge, i) => {
    hinge.rotation.y = -THREE.MathUtils.smoothstep(visit.open[i], 0, 1) * 1.62;
  });
  drawFlames(flick);
  drawMotes(now);
  drawSplashes(step);
  markUnread(playing, now);
  airDone();
  murmur(step);
  hudNow();
  showCaptions(step);
  showBlow(playing && !falling);
  drawWorld();
}
