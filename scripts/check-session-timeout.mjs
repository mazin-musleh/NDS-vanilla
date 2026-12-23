// Session Timeout: sleep past the deadline, long timeouts, a new sign-in behind Back, modals around the warning,
// a clock set back, failed and lost extends, Stay in the last moment. Each case is its own page and storage.
//   node scripts/check-session-timeout.mjs [baseUrl]    ENGINE=webkit for Safari
//   Serves the bundles in assets/js; OLD_JS=<dir> serves those in <dir>, to prove a case fails on an older build
import { launch, ENGINE } from './lib/browser.mjs';
import { existsSync, readFileSync } from 'node:fs';
const BASE = (process.argv[2] || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const JS = process.env.OLD_JS || 'assets/js';
const browser = await launch();
const cases = [];
const test = (name, run) => cases.push({ name, run });

async function open() {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const seen = { posts: [], logouts: 0, errors: [], answer: () => 200 };
  page.on('pageerror', (e) => { if (!/ResizeObserver loop/.test(e.message)) seen.errors.push(e.message); });
  await page.route('**/assets/js/*.min.js*', (r) => {
    const name = new URL(r.request().url()).pathname.split('/').pop();
    if (name.startsWith('nds-cookies')) return r.fulfill({ body: '', contentType: 'text/javascript' });
    const file = `${JS}/${name}`;
    return existsSync(file) ? r.fulfill({ body: readFileSync(file), contentType: 'text/javascript' }) : r.continue();
  });
  await page.route('**/st/extend', async (r) => { seen.posts.push(Date.now()); await r.fulfill({ status: await seen.answer(seen.posts.length), body: '' }).catch(() => {}); });
  // 204: the browser stays on the page, as a restored page would be.
  await page.route('**/st/logout', (r) => { seen.logouts++; return r.fulfill({ status: 204 }); });
  // skew moves the page's clock, as sleep or a clock change does, and leaves its timers alone.
  await page.addInitScript(() => { const now = Date.now; window.skew = 0; Date.now = () => now() + window.skew; });
  // Not the Session Timeout page: its demo answers the events and holds the Sign in link.
  await page.goto(`${BASE}/components/link.html`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.NDS?.init?.mount);
  await page.evaluate(async () => {
    await NDS.loadBundle('delegated');
    await NDS.init.ready;
    window.log = [];
    document.addEventListener('nds:session:extend', (e) => log.push(e.detail.reason));
    document.addEventListener('nds:session:end', () => log.push('end'));
    window.shown = () => [...document.querySelectorAll('dialog[open]:not([data-state~="closing"])')].map((d) => d.id).join();
    window.addModal = (id) => { document.body.insertAdjacentHTML('beforeend', `<dialog id="${id}" class="nds-modal nds-card"><div class="nds-card-content"><input id="${id}-field"></div></dialog>`); return document.getElementById(id); };
  });
  return { page, seen, context, start: (o) => page.evaluate((o) => NDS.SessionTimeout.init(o), o), read: (fn, arg) => page.evaluate(fn, arg), wait: (ms) => page.waitForTimeout(ms) };
}
const until = (page, id) => page.waitForFunction((id) => shown() === id, id, { timeout: 8000 });

test('activity renews, the warning opens and Stay extends', async ({ page, start, read, wait }) => {
  await start({ timeout: 4, warn: 2 });
  await until(page, 'nds-session-warning');
  await wait(100); await page.keyboard.press('Enter'); await wait(700);
  const got = await read(() => [log.join(), shown()]);
  return (got[0] === 'confirm' && got[1] === '') || got;
});
test('a click after the computer slept ends the session', async ({ page, start, read }) => {
  await start({ timeout: 900, warn: 120 });
  await read(() => { skew = 3 * 3600e3; });
  await page.mouse.click(5, 5);
  const got = await read(() => log.join());
  return got === 'end' || got;
});
test('Stay after the computer slept ends the session', async ({ page, start, read, wait }) => {
  await start({ timeout: 60, warn: 58 });
  await until(page, 'nds-session-warning');
  await wait(400); await read(() => { skew = 3600e3; });
  await page.click('#nds-session-warning [data-modal-close]'); await wait(600);
  const got = await read(() => [log.join(), shown()]);
  return (got[0] === 'end' && got[1] === 'nds-session-ended') || got;
});
test('a 30-day timeout does not spin', async ({ start, read, wait }) => {
  await read(() => { window.reads = 0; const get = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { if (k.startsWith('nds-session:')) reads++; return get.call(this, k); }; });
  await start({ timeout: 2592000, warn: 120 });
  await wait(700);
  const got = await read(() => reads);
  return got < 5 || got;
});
for (const newer of [false, true]) {
  test(newer ? 'Back after a new sign-in reloads, and does not sign it out' : 'Back after the redirect goes to logout again', async ({ page, seen, start, read, wait }) => {
    await start({ timeout: 1.5, warn: 1, logout: '/st/logout', key: 'k' });
    await wait(2000);
    const first = seen.logouts;
    await read((newer) => { window.old = true; if (newer) localStorage.setItem('nds-session:k', String(Date.now())); dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); }, newer);
    await wait(1200);
    const old = await read(() => !!window.old);
    return (first === 1 && (newer ? seen.logouts === 1 && !old : seen.logouts === 2)) || { first, logouts: seen.logouts, old };
  });
}
test("the page's own modal comes back after Stay, with what was typed", async ({ page, start, read, wait }) => {
  await read(() => { NDS.Modal.open(addModal('st-form')); document.querySelector('#st-form-field').value = 'typed'; });
  await start({ timeout: 4, warn: 2 });
  await until(page, 'nds-session-warning');
  await wait(500); await page.click('#nds-session-warning [data-modal-close]'); await wait(800);
  const got = await read(() => [log.join(), shown(), document.querySelector('#st-form-field').value]);
  return JSON.stringify(got) === '["confirm","st-form","typed"]' || got;
});
test('a modal the page opens over the warning extends nothing, and the warning comes back', async ({ page, start, read, wait }) => {
  await start({ timeout: 9, warn: 8 });
  await until(page, 'nds-session-warning');
  await wait(400); await read(() => NDS.Modal.open(addModal('st-saved'))); await wait(700);
  const during = await read(() => [log.join(), shown()]);
  await read(() => NDS.Modal.close()); await wait(700);
  const after = await read(() => [log.join(), shown()]);
  return JSON.stringify([during, after]) === '[["","st-saved"],["","nds-session-warning"]]' || [during, after];
});
test('a warning the host removed does not stop activity', async ({ page, start, read, wait }) => {
  await start({ timeout: 6, warn: 4 });
  await until(page, 'nds-session-warning');
  await wait(300); await read(() => document.querySelector('#nds-session-warning').remove());
  await page.keyboard.press('a'); await wait(100);
  const active = await read(() => log.join());
  // The next warning is a new one, and its Stay works.
  await until(page, 'nds-session-warning'); await wait(500);
  await page.click('#nds-session-warning [data-modal-close]'); await wait(600);
  const stayed = await read(() => [log.join(), shown()]);
  return (active === 'activity' && stayed[0] === 'activity,confirm' && stayed[1] === '') || { active, stayed };
});
test('work in a modal opened over the warning renews, and the next warning shows over it', async ({ page, start, read, wait }) => {
  await start({ timeout: 5, warn: 3 });
  await until(page, 'nds-session-warning'); await wait(300);
  await read(() => NDS.Modal.open(addModal('st-work'))); await wait(500);
  await page.focus('#st-work-field'); await page.keyboard.press('a'); await wait(100);
  const active = await read(() => [log.join(), shown()]);
  await until(page, 'nds-session-warning'); await wait(500);
  await page.click('#nds-session-warning [data-modal-close]'); await wait(700);
  const back = await read(() => [log.join(), shown()]);
  return JSON.stringify([active, back]) === '[["activity","st-work"],["activity,confirm","st-work"]]' || [active, back];
});
test('end with preventDefault(), then reset(): the page modal comes back at once', async ({ page, start, read, wait }) => {
  await read(() => { document.addEventListener('nds:session:end', (e) => e.preventDefault()); NDS.Modal.open(addModal('st-form')); });
  await start({ timeout: 900, warn: 899 });
  await until(page, 'nds-session-warning'); await wait(500);
  await read(() => NDS.SessionTimeout.end()); await wait(600);
  const ended = await read(() => shown());
  await read(() => { NDS.SessionTimeout.reset(); }); await wait(100);
  const after = await read(() => document.querySelector('#st-form').open);
  return (ended === '' && after) || { ended, after };
});
test('a clock set back replaces the stored time; a tab a moment ahead is left alone', async ({ start, read }) => {
  await start({ timeout: 900 });
  const got = await read(() => {
    const show = () => dispatchEvent(new PageTransitionEvent('pageshow'));
    const get = () => +localStorage.getItem('nds-session:') - Date.now();
    localStorage.setItem('nds-session:', String(Date.now() + 5000)); show();
    const ahead = get() > 4000;
    localStorage.setItem('nds-session:', String(Date.now())); skew = -600e3; show();
    return { ahead, back: get() <= 0 };
  });
  return (got.ahead && got.back) || got;
});
test('a page that reopens its own modal over the warning gets it once', async ({ page, start, read, wait }) => {
  await read(() => {
    const form = addModal('st-form');
    form.addEventListener('nds:modal:closed', () => { if (!window.again) { window.again = true; NDS.Modal.open(form); } });
    NDS.Modal.open(form);
  });
  await start({ timeout: 60, warn: 59 });
  await until(page, 'nds-session-warning');
  await until(page, 'st-form'); await wait(500);
  await read(() => NDS.Modal.close()); await until(page, 'nds-session-warning'); await wait(500);
  await page.click('#nds-session-warning [data-modal-close]'); await wait(700);
  const got = await read(() => shown());
  return got === '' || got;
});
test('a clock set back does not hold renewals off', async ({ page, start, read, wait }) => {
  await start({ timeout: 3, warn: 1 });
  await read(() => { skew = -3600e3; });
  await page.keyboard.press('a'); await wait(1300); await page.keyboard.press('a'); await wait(100);
  const got = await read(() => log.join());
  return got === 'activity' || got;
});
for (const hash of ['#main-content', '#']) test(`Sign in on a page address with ${hash} loads the page`, async ({ page, start, read, wait }) => {
  await read((hash) => { location.href = hash; window.old = true; }, hash);
  await start({ timeout: 900 });
  await read(() => NDS.SessionTimeout.end()); await wait(500);
  await page.click('#nds-session-ended a'); await wait(1200);
  return (await read(() => !window.old)) || 'not reloaded';
});
test('two extends that both fail go back to the old deadline', async ({ page, seen, start, read, wait }) => {
  seen.answer = async (n) => { await wait(n === 1 ? 100 : 300); return 500; };
  await start({ timeout: 4, warn: 1, extend: '/st/extend' });
  await wait(1500);
  await read(async () => { NDS.SessionTimeout.extend(); await new Promise((r) => setTimeout(r, 20)); NDS.SessionTimeout.extend(); });
  await wait(2000); // 3.5 s in: inside the first deadline's warning
  const got = await read(() => shown());
  return got === 'nds-session-warning' || got;
});
test('an extend that works, then one that fails: back to the one that worked', async ({ seen, start, read, wait }) => {
  seen.answer = (n) => (n === 1 ? 200 : 500);
  await start({ timeout: 4, warn: 1, extend: '/st/extend' });
  await wait(1500); await read(() => NDS.SessionTimeout.extend()); await wait(700); await read(() => NDS.SessionTimeout.extend()); await wait(1300);
  const early = await read(() => shown()); // 3.5 s: the first deadline's warning must not show
  await wait(1300);
  const late = await read(() => shown());  // 4.8 s: the second one's must
  return (early === '' && late === 'nds-session-warning') || { early, late };
});
test('a 401 ends the session; one older than reset() does not', async ({ seen, start, read, wait }) => {
  seen.answer = async () => { await wait(300); return 401; };
  await start({ timeout: 900, warn: 120, extend: '/st/extend' });
  await read(async () => { NDS.SessionTimeout.extend(); await new Promise((r) => setTimeout(r, 50)); NDS.SessionTimeout.reset(); });
  await wait(700);
  const kept = await read(() => log.join());
  await read(() => NDS.SessionTimeout.extend()); await wait(700);
  const gone = await read(() => log.join());
  return (kept === 'api' && gone === 'api,api,end') || { kept, gone };
});
test('Stay in the last moment is in time', async ({ page, start, read, wait }) => {
  await start({ timeout: 2.2, warn: 1.5 });
  await until(page, 'nds-session-warning');
  // 150 ms before the end, inside the fade that follows the press.
  await read(() => new Promise((done) => { const end = +localStorage.getItem('nds-session:') + 2200; setTimeout(() => { document.querySelector('#nds-session-warning [data-modal-close]').click(); done(); }, end - Date.now() - 150); }));
  await wait(400);
  const got = await read(() => log.join());
  return got === 'confirm' || got;
});
test('an extend survives leaving the page', async ({ page, start, read }) => {
  await read(() => { window.kept = []; const send = window.fetch; window.fetch = (url, o) => { if (String(url).includes('/st/')) kept.push(!!o.keepalive); return send(url, o); }; });
  await start({ timeout: 900, warn: 120, extend: '/st/extend' });
  await read(() => NDS.SessionTimeout.extend());
  return (await read(() => kept.join())) === 'true' || 'no keepalive';
});
test('the built modal follows a language change', async ({ page, start, read, wait }) => {
  await start({ timeout: 900 });
  await read(() => NDS.SessionTimeout.end()); await wait(300);
  const en = await read(() => document.querySelector('#nds-session-ended-title').textContent);
  await read(() => { document.documentElement.lang = 'ar'; }); await wait(1500);
  const ar = await read(() => document.querySelector('#nds-session-ended-title').textContent);
  return (en !== ar && /[؀-ۿ]/.test(ar)) || { en, ar };
});
test('reset() right after end() closes the ended modal; destroy() in the end event stops there', async ({ start, read, wait }) => {
  await start({ timeout: 900 });
  await read(() => { NDS.SessionTimeout.end(); NDS.SessionTimeout.reset(); }); await wait(700);
  const reset = await read(() => shown());
  await read(() => { document.addEventListener('nds:session:end', () => NDS.SessionTimeout.destroy(), { once: true }); NDS.SessionTimeout.end(); }); await wait(500);
  const destroyed = await read(() => shown());
  return (reset === '' && destroyed === '') || { reset, destroyed };
});
test('a renewal in another tab closes the warning and extends nothing', async ({ page, start, read, wait }) => {
  await start({ timeout: 6, warn: 4 });
  await until(page, 'nds-session-warning'); await wait(300);
  await read(() => { localStorage.setItem('nds-session:', String(Date.now())); dispatchEvent(new StorageEvent('storage', { key: 'nds-session:' })); });
  await wait(700);
  const got = await read(() => [log.join(), shown()]);
  return (got[0] === '' && got[1] === '') || got;
});

// Four at a time: the cases are timed, and more would starve each other.
const results = [];
const queue = cases.map((c, i) => ({ ...c, i }));
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let c = queue.shift(); c; c = queue.shift()) {
    let got, tools;
    try { tools = await open(); got = await c.run(tools); if (got === true && tools.seen.errors.length) got = tools.seen.errors; } catch (e) { got = 'threw: ' + e.message.split('\n')[0]; }
    results[c.i] = got;
    await tools?.context.close();
  }
}));
const fails = results.filter((r) => r !== true).length;
cases.forEach((c, i) => console.log(`${results[i] === true ? 'PASS' : 'FAIL'}  ${c.name}${results[i] === true ? '' : '\n      ' + JSON.stringify(results[i])}`));
console.log(fails ? `\n${ENGINE}: ${fails} failed` : `\n${ENGINE}: all passed`);
await browser.close();
process.exit(fails ? 1 : 0);
