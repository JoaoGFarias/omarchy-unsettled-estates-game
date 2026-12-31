async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 100 && !window.T; i++) await wait(100);
  // A visit put away by closing the page, gone on with, begun again, and put away settled (repeat 3).
  const out = {};
  const errs = [];
  const $ = id => document.getElementById(id);
  const key = (k, c) => {
    for (const type of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(type, { key: k, code: c, bubbles: true }));
  };
  const until = async f => {
    for (let i = 0; i < 100 && !f(); i++) await wait(30);
    return !!f();
  };
  addEventListener('error', e => errs.push(e.message));
  const turn = Number(localStorage.getItem('saving') ?? 0);
  localStorage.setItem('saving', turn + 1);
  if (turn === 0) {
    T.forget();
    out.begin = !$('begin').hidden && $('resume').hidden;
    key(' ', 'Space');
    await until(() => T.state === 'playing');
    T.put(12, 16, 180);
    key('e', 'KeyE');
    out.reads = await until(() => T.note);
    T.g.me.hp = 41;
    T.g.has.push('clapper');
  }
  if (turn === 1) {
    out.offers = $('begin').hidden && !$('resume').hidden && !$('anew').closest('[hidden]');
    key(' ', 'Space');
    await until(() => T.state === 'playing');
    out.goesOn = T.g.me.hp === 41 && T.g.has.includes('clapper') && T.g.read.length === 1 && Math.abs(T.g.me.x - 25) < 0.6;
    T.show('title');
    key('n', 'KeyN');
    await until(() => T.state === 'playing');
    out.anew = T.g.me.hp > 60 && !T.g.read.length;
    T.g.has.push('clapper', 'letter');
    T.rest('layDown');
  }
  if (turn === 2) {
    localStorage.removeItem('saving');
    $('resume').click();
    await until(() => T.state === 'playing');
    out.settled = T.g.settled === 'layDown' && T.g.foes.every(f => f.mode === 'still');
    T.g.left = true;
    T.finish();
    await until(() => T.state === 'won');
    out.done = $('resume').hidden && !$('begin').hidden;
    key(' ', 'Space');
    await until(() => T.state === 'playing');
    out.again = !T.g.settled;
    T.forget();
    T.show('title');
  }
  return JSON.stringify({ ok: !errs.length && Object.values(out).every(Boolean), turn, out, errs });
};
