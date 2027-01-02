// ---- Sound: the house, made as it plays --------------------------------------------------------------------------------------------
// The inn has no clocks, so nothing here keeps time: fire, a pot, drops, cloth, wood, and somebody's tune that never
// reaches its last note. When the matter is settled the tune ends, and every clock in the house begins to tick.
const heard = { fire: null, room: null, next: 0, tune: 0, drop: 0, tick: 0 };
const TUNE = [0, 4, 7, 9, 7, 4, 5, 2];
const LAST = 0;
const NOTE = n => 293.66 * 2 ** (n / 12);
const sounding = () => !_muted && _audio?.state === 'running';
// A sound at a place: quieter with distance, and from its side. Hearing is not stopped by walls, only dulled.
function placeOf(at) {
  if (!at) return { k: 1, pan: 0 };
  const dx = at.x - eye.position.x;
  const dz = at.z - eye.position.z;
  const d = Math.hypot(dx, dz);
  const a = Math.atan2(dz, dx) - look.yaw;
  return { k: 1 / (1 + (d / 4) ** 2), pan: d < 0.5 ? 0 : Math.sin(a) * 0.8 };
}

function out_(at, volume) {
  const { k, pan } = placeOf(at);
  const gain = _audio.createGain();
  const p = _audio.createStereoPanner();
  gain.gain.value = volume * k;
  p.pan.value = pan;
  gain.connect(p).connect(speakers());
  return gain;
}

function tone_(at, freq, seconds, { type = 'triangle', to = freq, volume = 0.15, wait = 0, soft: soft_ = 0.004 } = {}) {
  if (!sounding()) return;
  const t = _audio.currentTime + wait;
  const o = _audio.createOscillator();
  const g_ = _audio.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + seconds);
  g_.gain.setValueAtTime(0.0001, t);
  g_.gain.exponentialRampToValueAtTime(volume, t + soft_);
  g_.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  o.connect(g_).connect(out_(at, 1));
  o.start(t);
  o.stop(t + seconds + 0.02);
}

function rush_(at, seconds, { volume = 0.2, tone = 1200, band = false, wait = 0, soft: soft_ = 0.004, to = tone } = {}) {
  if (!sounding()) return;
  if (!_hiss) noise(0.001, 0.0001);
  const start = _audio.currentTime + wait;
  const source = _audio.createBufferSource();
  const filter = _audio.createBiquadFilter();
  const gain = _audio.createGain();
  source.buffer = _hiss;
  source.loop = true;
  filter.type = band ? 'bandpass' : 'lowpass';
  filter.frequency.setValueAtTime(tone, start);
  filter.frequency.exponentialRampToValueAtTime(to, start + seconds);
  filter.Q.value = band ? 2.5 : 0.5;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + soft_);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  source.connect(filter).connect(gain).connect(out_(at, 1));
  source.start(start, Math.random() * 0.8);
  source.stop(start + seconds + 0.02);
}

const wood = (at, pitch = 1, volume = 0.22) => {
  tone_(at, 190 * pitch, 0.09, { to: 120 * pitch, volume });
  tone_(at, 510 * pitch, 0.045, { type: 'sine', to: 380 * pitch, volume: volume * 0.6 });
  rush_(at, 0.03, { volume: volume * 0.7, tone: 2600 * pitch });
};

const strikeBell = (at, freq, volume, wait = 0) => {
  for (const [k, v, s] of [
    [1, 1, 2.6],
    [2.02, 0.5, 1.7],
    [2.76, 0.35, 1.1],
    [5.4, 0.16, 0.5],
  ])
    tone_(at, freq * k, s, { type: 'sine', volume: volume * v, wait });
};

const NOISES = {
  step(at) {
    const flags = ['flags'].includes(house.plan.rooms[visit.room].floor);
    const carpet = house.plan.rooms[visit.room].floor === 'runner';
    rush_(null, carpet ? 0.07 : 0.05, { volume: carpet ? 0.05 : 0.09, tone: flags ? 1500 : 620 });
    if (!carpet) tone_(null, flags ? 240 : 105 + Math.random() * 18, 0.05, { to: 80, volume: flags ? 0.035 : 0.1 });
    if (!flags && Math.random() < 0.1) tone_(null, 330 + Math.random() * 120, 0.22, { type: 'sawtooth', to: 260, volume: 0.012 });
  },
  swing() {
    rush_(null, 0.17, { volume: 0.32, tone: 500, to: 1500, band: true, soft: 0.08 });
  },
  miss() {
    rush_(null, 0.08, { volume: 0.05, tone: 700, band: true });
  },
  // Wax, brass and paper: the stamp comes down.
  seal(at) {
    tone_(null, 130, 0.16, { to: 55, volume: 0.42 });
    rush_(null, 0.06, { volume: 0.32, tone: 1900 });
    tone_(null, 880, 0.12, { type: 'sine', to: 800, volume: 0.05 });
    rush_(null, 0.13, { volume: 0.09, tone: 3800, wait: 0.05, band: true });
  },
  served(at) {
    for (let i = 0; i < 4; i++) setTimeout(() => wood(at, 1.1 - i * 0.12, 0.26 - i * 0.05), i * 85);
    tone_(at, NOTE(-12), 1.1, { volume: 0.1, wait: 0.25 });
    tone_(at, NOTE(-5), 1.3, { volume: 0.08, wait: 0.4 });
  },
  noticeStool(at) {
    for (let i = 0; i < 5; i++) setTimeout(() => wood(at, 1.5 + (i % 2) * 0.2, 0.3), i * 70);
  },
  warnStool(at) {
    tone_(at, 150, 0.6, { type: 'sawtooth', to: 330, volume: 0.09, soft: 0.3 });
    for (let i = 0; i < 3; i++) setTimeout(() => wood(at, 1 + i * 0.25, 0.22), 120 + i * 170);
  },
  strikeStool(at) {
    for (let i = 0; i < 5; i++) setTimeout(() => wood(at, 0.9, 0.4), i * 48);
    rush_(at, 0.3, { volume: 0.22, tone: 420 });
  },
  workStool(at) {
    wood(at, 1.3, 0.16);
    setTimeout(() => wood(at, 1.15, 0.12), 130);
  },
  noticeCoat(at) {
    rush_(at, 0.4, { volume: 0.7, tone: 2300, band: true, soft: 0.12 });
    tone_(at, 300, 0.12, { type: 'square', to: 290, volume: 0.03, wait: 0.2 });
  },
  warnCoat(at) {
    rush_(at, 0.9, { volume: 0.9, tone: 500, to: 2600, band: true, soft: 0.7 });
    tone_(at, 98, 0.9, { type: 'sawtooth', to: 131, volume: 0.13, soft: 0.6 });
  },
  strikeCoat(at) {
    rush_(at, 0.32, { volume: 1.1, tone: 2400, to: 500, band: true, soft: 0.03 });
  },
  workCoat(at) {
    rush_(at, 0.25, { volume: 0.12, tone: 3000, band: true, soft: 0.1 });
  },
  noticeTrunk(at) {
    for (let i = 0; i < 4; i++) tone_(at, 900 + (i % 2) * 260, 0.05, { type: 'square', to: 700, volume: 0.05, wait: i * 0.075 });
    for (let i = 0; i < 2; i++) setTimeout(() => wood(at, 0.8, 0.25), 60 + i * 150);
  },
  // Hinges, going up as long as the lid does.
  warnTrunk(at) {
    tone_(at, 210, 0.9, { type: 'sawtooth', to: 620, volume: 0.085, soft: 0.25 });
    tone_(at, 317, 0.9, { type: 'square', to: 905, volume: 0.03, soft: 0.4 });
  },
  strikeTrunk(at) {
    wood(at, 0.55, 0.6);
    rush_(at, 0.12, { volume: 0.5, tone: 1500 });
    tone_(at, 88, 0.3, { to: 45, volume: 0.35 });
  },
  workTrunk(at) {
    wood(at, 0.75, 0.16);
    tone_(at, 1100, 0.04, { type: 'square', to: 900, volume: 0.02, wait: 0.12 });
  },
  noticeMirror(at) {
    for (const k of [1, 2.76]) tone_(at, 660 * k, 1.1, { type: 'sine', volume: 0.07 / k, soft: 0.3 });
  },
  warnMirror(at) {
    for (const k of [1, 1.5, 2.76]) tone_(at, 440 * k, 0.95, { type: 'sine', to: 880 * k, volume: 0.1 / k, soft: 0.7 });
  },
  strikeMirror(at) {
    rush_(at, 0.25, { volume: 0.5, tone: 5200, to: 1800, band: true });
    for (const k of [1, 1.34, 2.1]) tone_(at, 1320 * k, 0.5, { type: 'sine', volume: 0.1 / k });
  },
  workMirror(at) {
    tone_(at, 1760, 0.5, { type: 'sine', volume: 0.03, soft: 0.05 });
  },
  // A whole house on its way up: the ground, then every beam in it.
  rise() {
    const long = street.grand ? 3.6 : 2.7;
    rush_(null, long, { volume: 0.5, tone: 90, to: 420, soft: long * 0.6 });
    tone_(null, 41, long, { type: 'sawtooth', to: 62, volume: 0.16, soft: long * 0.5 });
    for (let i = 0; i < long * 3; i++)
      tone_(null, 150 + Math.random() * 190, 0.3, {
        type: 'sawtooth',
        to: 120,
        volume: 0.02 + Math.random() * 0.02,
        wait: 0.4 + i * 0.3,
        soft: 0.1,
      });
  },
  stands() {
    wood(null, 0.45, 0.7);
    tone_(null, 70, 0.5, { to: 34, volume: 0.5 });
    rush_(null, 0.9, { volume: 0.22, tone: 700, to: 200 });
    for (const [i, n] of [0, 4, 7].entries()) tone_(null, NOTE(n), 1.6, { volume: 0.06, wait: 0.35 + i * 0.14, soft: 0.02 });
  },
  // The last one: the tune comes to its last note, and bells answer from the other houses.
  standsLast() {
    NOISES.stands();
    for (const [i, n] of [-5, 0, 7, 12].entries()) strikeBell(null, NOTE(n), 0.07, 0.6 + i * 0.35);
  },
  // No wax, only the knock: iron and wood, or glass.
  slipsTrunk(at) {
    wood(at, 0.9, 0.35);
    tone_(at, 1240, 0.3, { type: 'triangle', to: 1180, volume: 0.14 });
  },
  slipsMirror(at) {
    strikeBell(at, 1180, 0.12);
    tone_(null, 200, 0.2, { to: 90, volume: 0.15 });
  },
  hurt() {
    tone_(null, 170, 0.25, { type: 'sawtooth', to: 70, volume: 0.2 });
    rush_(null, 0.14, { volume: 0.35, tone: 700 });
  },
  fall() {
    tone_(null, 220, 1.6, { to: 55, volume: 0.22, soft: 0.05 });
    rush_(null, 1.6, { volume: 0.18, tone: 900, to: 120, soft: 0.3 });
  },
  wake() {
    tone_(null, NOTE(-12), 1.4, { volume: 0.09, soft: 0.2 });
    tone_(null, NOTE(-5), 1.6, { volume: 0.07, soft: 0.3, wait: 0.2 });
  },
  door(at) {
    tone_(at, 120, 0.7, { type: 'sawtooth', to: 210, volume: 0.05, soft: 0.2 });
    rush_(at, 0.5, { volume: 0.12, tone: 600, soft: 0.1 });
    wood(at, 0.7, 0.3);
  },
  locked(at) {
    wood(at, 1.9, 0.18);
    setTimeout(() => wood(at, 1.7, 0.16), 110);
  },
  read() {
    rush_(null, 0.22, { volume: 0.1, tone: 4200, band: true, soft: 0.05 });
    rush_(null, 0.12, { volume: 0.08, tone: 5200, band: true, wait: 0.18 });
  },
  close() {
    rush_(null, 0.14, { volume: 0.07, tone: 3600, band: true });
  },
  note() {
    tone_(null, NOTE(12), 0.5, { volume: 0.05, wait: 0.15 });
    tone_(null, NOTE(16), 0.6, { volume: 0.045, wait: 0.27 });
  },
  found() {
    for (const [i, n] of [0, 7, 12, 16].entries()) tone_(null, NOTE(n), 0.7, { volume: 0.07, wait: 0.1 + i * 0.1 });
  },
  heal() {
    tone_(null, NOTE(4), 0.8, { volume: 0.07, soft: 0.1 });
    tone_(null, NOTE(9), 1, { volume: 0.06, soft: 0.15, wait: 0.15 });
  },
  bump() {
    rush_(null, 0.06, { volume: 0.1, tone: 380 });
  },
  bell() {
    const at = bellSpot();
    for (let i = 0; i < 3; i++) strikeBell(at, 523, 0.3, i * 0.95);
    for (let i = 0; i < 11; i++)
      for (let k = 0; k < 3; k++) strikeBell({ x: 24 + k * 3, z: 5 }, [392, 330, 494][k], 1.6, 3.1 + i * (0.62 + k * 0.035) + k * 0.13);
    [...TUNE, LAST].forEach((n, i) => tone_(null, NOTE(n), i === 8 ? 3 : 0.9, { volume: 0.09, wait: 10.6 + i * 0.42 }));
  },
};

const noise_ = (name, at = null) => {
  if (sounding() && NOISES[name]) NOISES[name](at);
};

// The quiet sounds of the rooms, a little at a time, from draw().
function murmur(dt) {
  if (!sounding() || (state !== 'playing' && state !== 'title')) {
    if (heard.fire) {
      heard.fire.gain.gain.value = 0;
      heard.room.gain.gain.value = 0;
    }
    return;
  }
  if (!heard.fire)
    for (const [name, freq] of [
      ['fire', 420],
      ['room', 130],
    ]) {
      if (!_hiss) noise(0.001, 0.0001);
      const s = _audio.createBufferSource();
      const f = _audio.createBiquadFilter();
      const gain = _audio.createGain();
      s.buffer = _hiss;
      s.loop = true;
      f.type = 'lowpass';
      f.frequency.value = freq;
      gain.gain.value = 0;
      s.connect(f).connect(gain).connect(speakers());
      s.start();
      heard[name] = { gain };
    }
  const fires = built.flames.filter(f => f.fire).map(f => 1 / (1 + (Math.hypot(f.x - eye.position.x, f.z - eye.position.z) / 3) ** 2));
  const k = Math.max(0, ...fires);
  const done = !!visit?.settled;
  heard.fire.gain.gain.value = damp_(heard.fire.gain.gain.value, k * (done ? 0.08 : 0.3), 3, dt);
  heard.room.gain.gain.value = damp_(heard.room.gain.gain.value, 0.05, 2, dt);
  if (Math.random() < dt * 7 * k)
    rush_(
      built.flames.find(f => f.fire && Math.hypot(f.x - eye.position.x, f.z - eye.position.z) < 9),
      0.025,
      { volume: 0.1 + Math.random() * 0.2, tone: 2500 + Math.random() * 3000, band: true },
    );
  heard.drop -= dt;
  if (heard.drop < 0) {
    heard.drop = 1.6 + Math.random() * 3.5;
    if (visit?.room === 'L')
      tone_({ x: 4 + Math.random() * 9, z: 5 + Math.random() * 9 }, 900 + Math.random() * 500, 0.09, {
        type: 'sine',
        to: 1700,
        volume: 0.12,
      });
    else if (visit?.room === 'K')
      for (let i = 0; i < 3; i++)
        tone_({ x: 3, z: 23 }, 240 + Math.random() * 160, 0.07, { type: 'sine', to: 420, volume: 0.07, wait: i * 0.12 });
    else if (Math.random() < 0.35) tone_(null, 70 + Math.random() * 20, 0.9, { type: 'sawtooth', to: 62, volume: 0.02, soft: 0.4 });
  }
  // Her tune, hummed low now and then. It stops one note short.
  heard.tune -= dt;
  if (heard.tune < 0) {
    heard.tune = 26 + Math.random() * 16;
    if (!done && state === 'playing')
      TUNE.forEach((n, i) =>
        tone_(null, NOTE(n - 12), 0.85, { type: 'sine', volume: 0.045, wait: i * 0.46 + (i > 4 ? 0.2 : 0), soft: 0.09 }),
      );
  }
  if (done) {
    heard.tick -= dt;
    if (heard.tick < 0) {
      heard.tick = 0.16 + Math.random() * 0.07;
      const c = house.things.filter(t => /Clock|patch/.test(t.look));
      const t = c[Math.floor(Math.random() * c.length)];
      tone_(spotOf(house, t), 1500 + (t.i % 7) * 170, 0.025, { type: 'square', volume: 0.05 });
    }
  }
}

const bellSpot = () =>
  spotOf(
    house,
    house.things.find(t => t.id === house.plan.settle.at),
  );
