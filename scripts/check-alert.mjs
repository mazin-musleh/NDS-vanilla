// Alert: buttons inside a form, focus after a close, a view restored from a copy, toast stacking and offset, a missing target.
//   node scripts/check-alert.mjs [baseUrl]    ENGINE=webkit for Safari
//   Serves the bundles in assets/js; OLD_JS=<dir> serves those in <dir>, to prove a case fails on an older build
import { launch, ENGINE } from './lib/browser.mjs';
import { existsSync, readFileSync } from 'node:fs';
const BASE = (process.argv[2] || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const JS = process.env.OLD_JS || 'assets/js';

const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
let warned = '';
page.on('pageerror', (e) => { if (!/ResizeObserver loop/.test(e.message)) errors.push(e.message); });
page.on('console', (m) => { if (m.type() === 'warning' && m.text().includes('NDS Alert')) warned = m.text(); });
await page.route('**/assets/js/*.min.js*', (r) => {
  const name = new URL(r.request().url()).pathname.split('/').pop();
  if (name.startsWith('nds-cookies')) return r.fulfill({ body: '', contentType: 'text/javascript' });
  const file = `${JS}/${name}`;
  return existsSync(file) ? r.fulfill({ body: readFileSync(file), contentType: 'text/javascript' }) : r.continue();
});
await page.goto(`${BASE}/components/alert.html`, { waitUntil: 'load' });
await page.waitForFunction(() => window.NDS?.init?.mount);
await page.evaluate(async () => {
  await NDS.loadBundle('delegated'); await NDS.loadBundle('extras');
  await NDS.init.ready;
  // A fresh form with a text field, an alert slot and a submit button, at the top of the page.
  window.setup = () => {
    document.querySelector('#alert-test')?.remove();
    document.querySelectorAll('.nds-alert-placeholder').forEach((el) => el.remove());
    const host = document.createElement('div');
    host.id = 'alert-test';
    host.innerHTML = '<form><input id="at-field"><div id="at-slot"></div><button id="at-send">Send</button></form>';
    window.sent = 0;
    host.firstChild.addEventListener('submit', (e) => { e.preventDefault(); window.sent++; });
    document.querySelector('main').prepend(host);
    scrollTo(0, 0);
  };
});

let fails = 0;
const ok = (name, pass, detail = '') => { if (!pass) fails++; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : '\n      ' + detail}`); };
const check = async (name, run) => {
  await page.evaluate(() => setup());
  try { const got = await run(); ok(name, got === true, JSON.stringify(got)); } catch (e) { ok(name, false, e.message.split('\n')[0]); }
};
const wait = (ms) => page.waitForTimeout(ms);
const focused = () => page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);

await check('a click on an action or the close button does not send the form', async () => {
  await page.evaluate(() => { NDS.Alert.create({ title: 'A', target: '#at-slot', actions: [{ label: 'Go', onClick() { window.went = true; } }] }); });
  await page.click('#at-slot .nds-alert-actions button');
  await page.click('#at-slot .nds-alert-close');
  return page.evaluate(() => (sent === 0 && went && !document.querySelector('#at-slot .nds-alert')) || { sent, went });
});
await check('Enter in a field sends the form and leaves the alert', async () => {
  await page.evaluate(() => { document.querySelector('#alert-test form').prepend(document.querySelector('#at-slot')); NDS.Alert.create({ title: 'A', target: '#at-slot' }); });
  await page.focus('#at-field'); await page.keyboard.press('Enter');
  return page.evaluate(() => (sent === 1 && !!document.querySelector('#at-slot .nds-alert')) || { sent });
});
await check('a hand-written close button with no type does not send the form', async () => {
  await page.evaluate(() => {
    document.querySelector('#at-slot').innerHTML = '<div class="nds-alert nds-card"><div class="nds-alert-content"><div class="nds-alert-text"><span class="nds-alert-title">Title</span><p class="nds-alert-description">Text</p></div></div><button class="nds-btn nds-alert-close">x</button></div>';
    NDS.Alert.init();
  });
  await page.click('#at-slot .nds-alert-close');
  return page.evaluate(() => (sent === 0 && !document.querySelector('#at-slot .nds-alert')) || { sent });
});
for (const display of ['default', 'toast']) {
  await check(`closed from the keyboard, focus goes back (${display})`, async () => {
    await page.focus('#at-field');
    await page.evaluate((display) => { window.last = NDS.Alert.create({ title: 'A', target: '#at-slot', display }); }, display);
    if (display === 'toast') { await wait(400); await page.evaluate(() => last.querySelector('button').focus()); } else await page.keyboard.press('Tab');
    await page.keyboard.press('Enter'); await wait(500);
    const at = await focused();
    return (at === 'at-field' && await page.evaluate(() => !last.isConnected)) || at;
  });
}
await check('closed with the pointer, focus is not moved to the field', async () => {
  await page.focus('#at-field');
  await page.evaluate(() => { NDS.Alert.create({ title: 'A', target: '#at-slot' }); });
  await page.click('#at-slot .nds-alert-close');
  const at = await focused();
  return (at !== 'at-field' && await page.evaluate(() => !document.querySelector('#at-slot .nds-alert'))) || at;
});
await check('an alert restored from a copy closes, and init() twice wires once', async () => {
  await page.evaluate(() => {
    const slot = document.querySelector('#at-slot');
    slot.innerHTML = '<div class="nds-alert nds-card"><div class="nds-alert-content"><div class="nds-alert-text"><span class="nds-alert-title">Title</span><p class="nds-alert-description">Text</p></div></div><button type="button" class="nds-btn nds-alert-close">x</button></div>';
    NDS.Alert.init();
    slot.innerHTML = slot.innerHTML;
    NDS.Alert.init(); NDS.Alert.init();
    window.calls = 0;
    const dismiss = NDS.Alert.dismiss;
    NDS.Alert.dismiss = function (el) { calls++; return dismiss.call(this, el); };
    window.unspy = () => { NDS.Alert.dismiss = dismiss; };
  });
  await page.click('#at-slot .nds-alert-close');
  return page.evaluate(() => { unspy(); return (!document.querySelector('#at-slot .nds-alert') && calls === 1) || { calls }; });
});
await check('a close button added to a built alert works after init()', async () => {
  await page.evaluate(() => {
    const el = NDS.Alert.create({ title: 'A', target: '#at-slot', closable: false });
    el.insertAdjacentHTML('beforeend', '<button type="button" class="nds-btn" data-alert-close id="at-own">Close</button>');
    NDS.Alert.init();
  });
  await page.click('#at-own');
  return page.evaluate(() => !document.querySelector('#at-slot .nds-alert'));
});
await check('dismissAll() from the second alert gives focus back to the field', async () => {
  await page.focus('#at-field');
  await page.evaluate(() => { for (const title of ['A', 'B']) NDS.Alert.create({ title, target: '#at-slot', closable: false, actions: [{ label: 'All', onClick: () => NDS.Alert.dismissAll('#at-slot') }] }); });
  await page.evaluate(() => { document.querySelectorAll('#at-slot button').forEach((b) => b.focus({ focusVisible: true })); });
  await page.keyboard.press('Enter');
  const at = await focused();
  return at === 'at-field' || at;
});
for (const edge of ['top', 'bottom']) {
  await check(`${edge} and ${edge}-end toasts do not cover each other`, async () => {
    const boxes = await page.evaluate(async (edge) => {
      const all = [edge, `${edge}-end`, `${edge}-start`].map((position) => NDS.Alert.create({ title: position, display: 'toast', position }));
      await new Promise((done) => setTimeout(done, 400));
      return all.map((el) => { const b = el.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); });
    }, edge);
    const apart = ([a, b, c, d], [e, f, g, h]) => c <= e || g <= a || d <= f || h <= b;
    return (apart(boxes[0], boxes[1]) && apart(boxes[0], boxes[2])) || boxes;
  });
}
await check('a top toast follows the header after a jump down the page', async () => {
  await page.evaluate(() => { window.last = NDS.Alert.create({ title: 'A', display: 'toast' }); });
  await wait(300);
  await page.evaluate(() => scrollTo({ top: 1500, behavior: 'instant' })); await wait(700);
  const [offset, header] = await page.evaluate(() => [Math.round(parseFloat(last.parentElement.style.getPropertyValue('--_toast-top'))), Math.round(NDS.getStickyHeaderBottom())]);
  return offset === header || { offset, header };
});
await check('a target that matches nothing warns and keeps the old alert', async () => {
  warned = '';
  const kept = await page.evaluate(() => {
    NDS.Alert.create({ id: 'at-one', title: 'old', target: '#at-slot' });
    NDS.Alert.create({ id: 'at-one', title: 'new', target: '#nowhere' });
    const kept = document.getElementById('at-one')?.textContent.includes('old');
    NDS.Alert.create({ id: 'at-one', title: 'new', target: '#at-slot' });
    return kept && document.querySelectorAll('#at-slot .nds-alert').length === 1 && document.getElementById('at-one').textContent.includes('new');
  });
  return (kept && warned.includes('#nowhere')) || { kept, warned };
});
await check('a timed toast closes, and a click pins it', async () => {
  await page.evaluate(() => { window.gone = NDS.Alert.create({ title: 'A', display: 'toast', duration: 400 }); window.kept = NDS.Alert.create({ title: 'B', display: 'toast', duration: 400 }); kept.click(); });
  await wait(1300);
  return page.evaluate(() => (!gone.isConnected && kept.isConnected) || [gone.isConnected, kept.isConnected]);
});

if (errors.length) { fails++; console.log('FAIL  page errors\n      ' + errors.join('\n      ')); }
console.log(fails ? `\n${ENGINE}: ${fails} failed` : `\n${ENGINE}: all passed`);
await browser.close();
process.exit(fails ? 1 : 0);
