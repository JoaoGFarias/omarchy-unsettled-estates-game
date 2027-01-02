async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 100 && !window.T; i++) await wait(100);
  // Fighting, falling, waking and settling with keys alone.
  const out = {};
  const errs = [];
  const $ = id => document.getElementById(id);
  const key = (k, c = k) => {
    for (const type of ['keydown', 'keyup'])
      (document.activeElement ?? window).dispatchEvent(new KeyboardEvent(type, { key: k, code: c, bubbles: true, cancelable: true }));
  };
  const until = async (f, n = 200) => {
    for (let i = 0; i < n && !f(); i++) await wait(30);
    return !!f();
  };
  addEventListener('error', e => errs.push(e.message));
  T.forget();
  // A new note takes no keys for a moment of the game's own time, which is long on a slow computer: press until it does.
  const press = async (k, c, f) => {
    for (let i = 0; i < 40 && !f(); i++) {
      key(k, c);
      for (let j = 0; j < 10 && !f(); j++) await wait(30);
    }
    return !!f();
  };
  $('ways').children[0].click();
  document.activeElement.blur();
  document.activeElement.blur();
  key(' ', 'Space');
  await until(() => T.state === 'playing');
  T.put(13, 11, 270);
  const foe = T.g.foes.find(f => f.kind === 'stool');
  const { x, z } = T.g.me;
  Object.assign(foe, { x, z: z - 1.6, mode: 'rest', left: 60 });
  const had = foe.hp;
  key(' ', 'Space');
  out.seals = await until(() => foe.hp < had);
  Object.assign(foe, { mode: 'hunt', cool: 0 });
  T.g.me.hp = 3;
  out.warned = await until(() => !$('blow').hidden);
  out.captions = $('captions').textContent.length > 3;
  out.falls = await until(() => T.g.me.hp === 0);
  // He sees who struck him before the page comes.
  out.fallSeen = !T.note && T.g.falls === 0;
  out.wakes = await until(() => T.note && T.g.falls === 1 && T.g.me.hp > 60);
  out.up = await press('e', 'KeyE', () => !T.note);
  T.g.has.push('clapper', 'letter');
  T.put(13, 9, 270);
  key('e', 'KeyE');
  out.asked = await until(() => T.note?.ways);
  out.choices = $('note-ways').children.length === 3;
  out.focused = $('note-ways').contains(document.activeElement);
  const first = document.activeElement;
  await press('ArrowDown', 'ArrowDown', () => document.activeElement !== first);
  out.settled = await press('e', 'KeyE', () => T.g.settled);
  await press('e', 'KeyE', () => !T.note);
  T.put(13, 18, 90);
  out.left = await press('e', 'KeyE', () => T.state === 'ending' || T.state === 'won');
  // The house comes up before the words, a key goes on to them, and a new visit is inside again.
  out.rises = T.state === 'ending' && T.street.on && !$('over').classList.contains('show');
  await until(() => T.state !== 'ending' || T.street.t > 0.8);
  const early = T.state === 'ending';
  await press(' ', 'Space', () => T.state === 'won');
  out.skipped = early && T.state === 'won' && T.street.t < 3.5 && $('over').classList.contains('show');
  out.again = await press(' ', 'Space', () => T.state === 'playing');
  out.inside = await until(() => !T.street.on);
  // Left alone, the page comes by itself.
  T.end();
  out.risesAgain = T.state === 'ending';
  out.byItself = await until(() => T.state === 'won', 600);
  T.show('title');
  out.titleInside = await until(() => !T.street.on);
  return JSON.stringify({ ok: !errs.length && Object.values(out).every(Boolean), out, way: T.g.settled, errs });
}
