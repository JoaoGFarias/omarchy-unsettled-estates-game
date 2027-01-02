async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 100 && !window.T; i++) await wait(100);
  // All four houses, one after another: each opens when the one before is settled, is played to its end, and is remembered.
  const out = {};
  const errs = [];
  const $ = id => document.getElementById(id);
  const key = (k, c = k) => {
    for (const type of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(type, { key: k, code: c, bubbles: true }));
  };
  const until = async (f, n = 100) => {
    for (let i = 0; i < n && !f(); i++) await wait(30);
    return !!f();
  };
  addEventListener('error', e => errs.push(e.message));
  T.forget();
  T.chooseWay('steps');
  const order = ['clockless', 'halved', 'borrowed', 'own'];
  const shown = () => [...$('houses').children].length;
  out.oneAtFirst = $('houses').hidden && $('estate').textContent.length > 5;
  key(' ', 'Space');
  await until(() => T.state === 'playing');
  for (const [i, id] of order.entries()) {
    if (T.house.plan.id !== id) errs.push(`in ${T.house.plan.id}, not ${id}`);
    const player = T.player(T.g, T.house, { care: 1, way: T.house.plan.settle.ways[i % 2] });
    let seen = 0;
    for (let n = 0; n < 20000 && !T.g.left; n++) {
      player.act();
      while (seen < player.events.length) {
        const e = player.events[seen++];
        if (e.type === 'leave') continue;
        T.react(e);
        if (T.note) {
          if (!$('note-text').textContent.trim() || /undefined|\{/.test($('note').textContent)) errs.push(`${id}: empty note ${e.id}`);
          T.closeNote(true);
        }
      }
      if (n % 20 === 0) await new Promise(requestAnimationFrame);
    }
    if (!T.g.left) errs.push(`${id} was not left`);
    T.finish();
    await until(() => T.state === 'won', 600);
    if (/undefined|\{/.test($('over').textContent)) errs.push(`${id}: ${$('over').textContent.slice(0, 80)}`);
    if ($('after').children.length !== (id === 'own' ? 3 : 0)) errs.push(`${id} looks back at ${$('after').children.length}`);
    if (id === 'own') break;
    await wait(500);
    key(' ', 'Space');
    await until(() => T.state === 'playing');
  }
  out.kept = Object.keys(T.book).join() === order.join();
  T.show('title');
  await wait(100);
  out.all = shown() === 4 && !$('houses').hidden;
  key('2', 'Digit2');
  await wait(150);
  out.chosen = T.house.plan.id === 'halved' && $('houses').children[1].getAttribute('aria-pressed') === 'true';
  // A visit in one house is still there after a look into another.
  key(' ', 'Space');
  await until(() => T.state === 'playing');
  T.g.me.hp = 33;
  T.keepVisit();
  T.show('title');
  key('3', 'Digit3');
  await wait(100);
  out.other = $('resume').hidden;
  key('2', 'Digit2');
  await wait(100);
  out.waits = !$('resume').hidden;
  key(' ', 'Space');
  await until(() => T.state === 'playing');
  out.goesOn = T.g.me.hp === 33;
  T.show('title');
  T.forget();
  T.chooseWay('flow');
  return JSON.stringify({ ok: !errs.length && Object.values(out).every(Boolean), out, errs: errs.slice(0, 6) });
}
