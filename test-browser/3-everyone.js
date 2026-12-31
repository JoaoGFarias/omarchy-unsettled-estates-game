async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 100 && !window.T; i++) await wait(100);
  const out = {};
  const errs = [];
  const $ = id => document.getElementById(id);
  const key = (k, c = k) => {
    for (const type of ['keydown', 'keyup'])
      (document.activeElement ?? window).dispatchEvent(new KeyboardEvent(type, { key: k, code: c, bubbles: true, cancelable: true }));
  };
  const until = async f => {
    for (let i = 0; i < 100 && !f(); i++) await wait(30);
    return !!f();
  };
  addEventListener('error', e => errs.push(e.message));
  T.forget();
  const cut = () =>
    [...document.querySelectorAll('.screen.show > div, .screen.show button, #hud > span, #panel button')]
      .filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1)
      .map(e => e.id || e.textContent.slice(0, 20));
  out.titleFocus = document.activeElement.closest('#title') !== null;
  $('ways').children[0].click();
  const button = document.querySelector('#title .row button:not(.on)') ?? $('to-options');
  button.focus();
  key('Enter');
  await wait(100);
  out.enterStaysOnButton = T.state === 'title';
  document.activeElement.blur();
  key('o', 'KeyO');
  out.options = await until(() => T.state === 'options');
  out.optionsFocus = document.activeElement.closest('#options') !== null;
  out.behindIsShut = $('title').inert;
  const rows = [...document.querySelectorAll('#settings .row')];
  rows.find(r => r.querySelectorAll('button').length === 3).children[2].click();
  out.calm = T.calm();
  rows.at(-1).children[1].click();
  out.log = $('log').value.includes('screen') && !/file:|\/home\//.test($('log').value);
  if (cut().length) errs.push(`options cut off: ${cut()}`);
  key('Escape');
  await until(() => T.state === 'title');
  if (cut().length) errs.push(`title cut off: ${cut()}`);
  $('begin').click();
  out.started = await until(() => T.state === 'playing');
  await wait(300);
  T.put(13, 12, 270);
  out.told = $('live').textContent.length > 3;
  key('i', 'KeyI');
  T.tick(2);
  await wait(250);
  out.info = $('alert').textContent.length > 60;
  key('t', 'KeyT');
  out.way = await until(() => document.body.classList.contains('stepwise'));
  await wait(100);
  out.pad =
    [...$('steppad').children].length === 9 &&
    [...$('steppad').children].every(b => {
      const r = b.getBoundingClientRect();
      return b.getAttribute('aria-label') && r.width >= 24 && r.left >= 0 && r.bottom <= innerHeight;
    });
  const turned = T.g.me.yaw;
  $('pad-turnLeft').click();
  out.padTurns = await until(() => T.g.me.yaw !== turned && !T.g.act);
  key('t', 'KeyT');
  await wait(100);
  key('Escape');
  await until(() => T.state === 'paused');
  await wait(100);
  out.pauseFocus = document.activeElement.closest('#paused') !== null;
  if (cut().length) errs.push(`pause cut off: ${cut()}`);
  return JSON.stringify({ ok: !errs.length && Object.values(out).every(Boolean), out, lang: document.documentElement.lang, errs });
};
