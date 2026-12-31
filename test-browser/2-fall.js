async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); for (let i = 0; i < 100 && !window.T; i++) await wait(100);
  // Fighting, falling, waking and settling with keys alone.
  const out = {}, errs = [], $ = id => document.getElementById(id), key = (k, c = k) => { for (const type of ['keydown', 'keyup']) (document.activeElement ?? window).dispatchEvent(new KeyboardEvent(type, { key: k, code: c, bubbles: true, cancelable: true })); };
  const until = async (f, n = 200) => { for (let i = 0; i < n && !f(); i++) await wait(30); return !!f(); }; addEventListener('error', e => errs.push(e.message)); document.activeElement.blur();
  key(' ', 'Space'); await until(() => T.state === 'playing'); T.put(13, 11, 270); const foe = T.g.foes.find(f => f.kind === 'stool'), { x, z } = T.g.me; Object.assign(foe, { x, z: z - 1.6, mode: 'rest', left: 60 });
  const had = foe.hp; key(' ', 'Space'); out.seals = await until(() => foe.hp < had); Object.assign(foe, { mode: 'hunt', cool: 0 }); T.g.me.hp = 3; out.warned = await until(() => !$('blow').hidden); out.captions = $('captions').textContent.length > 3; out.falls = await until(() => T.g.me.hp === 0);
  out.wakes = await until(() => T.note && T.g.falls === 1 && T.g.me.hp > 60); await wait(400); key('e', 'KeyE'); out.up = await until(() => !T.note);
  T.g.has.push('clapper', 'letter'); T.put(13, 8, 270); key('e', 'KeyE'); out.asked = await until(() => T.note?.ways); await wait(350); out.choices = $('note-ways').children.length === 3; out.focused = $('note-ways').contains(document.activeElement);
  key('ArrowDown'); await wait(60); key('e', 'KeyE'); out.settled = await until(() => T.g.settled); await wait(350); key('e', 'KeyE'); await until(() => !T.note); T.put(13, 18, 90); await wait(100); key('e', 'KeyE'); out.left = await until(() => T.state === 'won');
  return JSON.stringify({ ok: !errs.length && Object.values(out).every(Boolean), out, way: T.g.settled, errs }); }
