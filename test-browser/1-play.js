async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 100 && !window.T; i++) await wait(100);
  // Real keys through the start, then the whole house by the player of the unit tests, first flowing, then step by step (repeat 2).
  const out = {};
  const errs = [];
  const $ = id => document.getElementById(id);
  const key = (k, c = k, types = ['keydown', 'keyup']) => {
    for (const type of types) window.dispatchEvent(new KeyboardEvent(type, { key: k, code: c, bubbles: true }));
  };
  const until = async (f, n = 100) => {
    for (let i = 0; i < n && !f(); i++) await wait(30);
    return !!f();
  };
  addEventListener('error', e => errs.push(e.message));
  T.forget();
  const steps = localStorage.getItem('second') === 'yes';
  if (steps) localStorage.removeItem('second');
  else localStorage.setItem('second', 'yes');
  $('ways').children[steps ? 1 : 0].click();
  key(' ', 'Space');
  out.started = await until(() => T.state === 'playing');
  const { z } = T.g.me;
  key('w', 'KeyW', ['keydown']);
  out.walks = await until(() => T.g.me.z < z - 1.5);
  key('w', 'KeyW', ['keyup']);
  await until(() => !T.g.act);
  await wait(200);
  T.put(12, 16, 180);
  key('e', 'KeyE');
  out.reads = await until(() => T.note && $('note').classList.contains('show'));
  await wait(350);
  // A note takes no key in its first quarter of a second of the game's own time, which goes slower than ours on a slow computer.
  for (let n = 0; n < 8 && T.note; n++) {
    key('e', 'KeyE');
    await until(() => !T.note, 15);
  }
  out.shuts = !T.note;
  key('Escape', 'Escape');
  out.paused = await until(() => T.state === 'paused');
  const { t } = T.g;
  await wait(200);
  out.stands = T.g.t === t;
  key('Escape', 'Escape');
  out.resumed = await until(() => T.state === 'playing');
  const player = T.player(T.g, T.house, { care: 0 });
  let seen = 0;
  let notes = 0;
  for (let n = 0; n < 60000 && !T.g.left; n++) {
    player[steps ? 'act' : 'flow']();
    while (seen < player.events.length) {
      const e = player.events[seen++];
      if (e.type === 'decide' || e.type === 'leave') continue;
      T.react(e);
      if (T.note) {
        notes++;
        if (!$('note-text').textContent.trim() || /undefined|\{/.test($('note').textContent)) errs.push(`empty note: ${e.id}`);
        T.closeNote(true);
      }
    }
    if (n % (steps ? 8 : 400) === 0) await new Promise(requestAnimationFrame);
  }
  out.left = T.g.left;
  out.settled = !!T.g.settled;
  out.notes = notes >= 15;
  T.finish();
  out.moment = T.state === 'ending';
  out.ended = await until(() => T.state === 'won', 600);
  out.ticket = $('ticket').rows.length === 4;
  out.titled = $('over-title').textContent.length > 3;
  await wait(500);
  key(' ', 'Space');
  out.again = await until(() => T.state === 'playing' && T.g.read.length === 0 && T.g.t < 1);
  T.chooseWay('flow');
  return JSON.stringify({ ok: !errs.length && Object.values(out).every(Boolean), steps, out, errs: errs.slice(0, 5) });
}
