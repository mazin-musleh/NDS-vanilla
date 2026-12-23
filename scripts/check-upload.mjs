// File Upload: one request per file, disabled, data-max-files, retry, reset, destroy, error text.
// The upload server is faked here, so every request is counted.
//   node scripts/check-upload.mjs [baseUrl]    ENGINE=webkit for Safari
//   Serves the bundles in assets/js; OLD_JS=<dir> serves those in <dir>, to prove a case fails on an older build
import { launch, ENGINE } from './lib/browser.mjs';
import { existsSync, readFileSync } from 'fs';
import { createServer } from 'http';
const BASE = (process.argv[2] || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const JS = process.env.OLD_JS || 'assets/js';

const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on('pageerror', (e) => { if (!/ResizeObserver loop/.test(e.message)) errors.push(e.message); });
await page.route('**/assets/js/*.min.js*', (r) => {
  const name = new URL(r.request().url()).pathname.split('/').pop();
  if (name.startsWith('nds-cookies')) return r.fulfill({ body: '', contentType: 'text/javascript' });
  const file = `${JS}/${name}`;
  return existsSync(file) ? r.fulfill({ body: readFileSync(file), contentType: 'text/javascript' }) : r.continue();
});
// /up/ok answers after 150 ms, /up/object fails with an object as its error, /up/text with a string, /up/hang never answers.
let sent = 0;
await page.route('**/up/*', async (r) => {
  sent++;
  const kind = r.request().url().split('/').pop();
  if (kind === 'hang') return;
  await new Promise((done) => setTimeout(done, 150));
  const error = { object: { code: 'X' }, text: 'Too large' }[kind];
  await r.fulfill({ status: error ? 422 : 200, contentType: 'application/json', body: JSON.stringify(error ? { error } : { id: 1 }) }).catch(() => {});
});
// WebKit never times out a request the route holds: the timeout case needs a real server that stays silent.
const silent = createServer((request, response) => {
  if (request.method === 'OPTIONS') response.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }).end();
});
await new Promise((done) => silent.listen(0, '127.0.0.1', done));
await page.addInitScript((url) => { window.silentUrl = url; }, `http://127.0.0.1:${silent.address().port}/`);
await page.goto(`${BASE}/components/upload.html`, { waitUntil: 'load' });
await page.waitForFunction(() => window.NDS?.init?.mount);
await page.evaluate(async () => {
  const canon = document.getElementById('upload-field').textContent;
  // A fresh field in its own form and group, built from the doc page's canon.
  window.make = async (attributes = {}) => {
    document.querySelector('#up-host')?.remove();
    const host = document.createElement('div');
    host.id = 'up-host';
    host.innerHTML = `<form class="nds-form"><fieldset class="nds-form-group">${canon.replaceAll('upload-files', 'up-test')}</fieldset></form><form id="other"></form>`;
    host.addEventListener('submit', (e) => e.preventDefault());
    const el = host.querySelector('.nds-upload');
    Object.entries(attributes).forEach(([k, v]) => el.setAttribute(k, v));
    document.querySelector('main').prepend(host);
    await NDS.init.mount(host);
    return { host, el, up: await NDS.Upload.create(el) };
  };
  window.file = (name) => new File(['x'], name, { type: name.endsWith('.pdf') ? 'application/pdf' : 'text/plain' });
  window.wait = (ms) => new Promise((done) => setTimeout(done, ms));
  window.give = (el, type, ...names) => {
    const data = new DataTransfer();
    names.forEach((n) => data.items.add(file(n)));
    if (type === 'drop') return el.querySelector('.nds-form-control').dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: data }));
    const input = el.querySelector('input[type="file"]');
    input.files = data.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  };
});

let fails = 0;
// Each case returns what it saw; requests are counted around it.
const check = async (name, want, run) => {
  sent = 0;
  let got;
  try { got = await page.evaluate(run); } catch (e) { got = 'threw: ' + e.message.split('\n')[0]; }
  if (want.sent !== undefined) got = { ...got, sent };
  const pass = JSON.stringify(got) === JSON.stringify(want);
  if (!pass) fails++;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `\n      want ${JSON.stringify(want)}\n      got  ${JSON.stringify(got)}`}`);
};

await check('auto-upload sends a picked file', { status: 'complete', sent: 1 }, async () => {
  const { el, up } = await make({ 'data-upload-url': '/up/ok', 'data-auto-upload': 'true' });
  give(el, 'pick', 'a.pdf'); await wait(500);
  return { status: up.getAllFiles()[0].status };
});
await check('startUpload() in a select listener with auto-upload: one request', { success: 1, sent: 1 }, async () => {
  const { el, up } = await make({ 'data-upload-url': '/up/ok', 'data-auto-upload': 'true' });
  let success = 0;
  el.addEventListener('nds:upload:select', () => up.startUpload());
  el.addEventListener('nds:upload:success', () => success++);
  give(el, 'pick', 'a.pdf'); await wait(500);
  return { success };
});
await check('startUpload() in a start listener: one request per file', { success: 2, sent: 2 }, async () => {
  const { el, up } = await make({ 'data-upload-url': '/up/ok' });
  let success = 0, again = true;
  el.addEventListener('nds:upload:start', () => { if (again) { again = false; up.startUpload(); } });
  el.addEventListener('nds:upload:success', () => success++);
  up.addFile(file('a.pdf')); up.addFile(file('b.pdf')); up.startUpload(); await wait(600);
  return { success };
});
for (const scope of ['field', 'group', 'fieldset']) {
  await check(`disabled by its ${scope}: X and drop do nothing, then work again`, { pressed: 1, off: 1, late: 2, on: 1, dropped: 2 }, `(async () => {
    const { host, el, up } = await make();
    const target = '${scope}' === 'field' ? el : host.querySelector('fieldset');
    const set = (on) => '${scope}' === 'fieldset' ? (target.disabled = on) : NDS.state[on ? 'add' : 'remove'](target, 'disabled');
    up.addFile(file('a.pdf')); await wait(30);
    set(true); await wait(60);
    // Clicked on the icon too: a dispatched event reaches the list even when the button is disabled.
    const press = () => { const b = el.querySelector('.nds-upload-remove'); b.click(); b.firstElementChild.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); };
    press();
    const pressed = up.getAllFiles().length;
    give(el, 'drop', 'b.pdf');
    const off = up.getAllFiles().length;
    up.addFile(file('c.pdf')); [...el.querySelectorAll('.nds-upload-remove')].pop()?.click();
    const late = up.getAllFiles().length;
    set(false); await wait(60);
    [...el.querySelectorAll('.nds-upload-remove')].pop()?.click();
    const on = up.getAllFiles().length;
    give(el, 'drop', 'd.pdf');
    return { pressed, off, late, on, dropped: up.getAllFiles().length };
  })()`);
}
await check('input disabled by script while a row is added: X works after', { left: 0 }, async () => {
  const { el, up } = await make();
  const input = el.querySelector('input[type="file"]');
  input.disabled = true; up.addFile(file('a.pdf')); input.disabled = false; await wait(60);
  el.querySelector('.nds-upload-remove').click();
  return { left: up.getAllFiles().length };
});
await check('max files: a rejected file takes no place', { first: 2, count: 3, after: 3, bad: 2 }, async () => {
  const { el, up } = await make({ 'data-max-files': '3' });
  let count;
  el.addEventListener('nds:upload:max-files', (e) => { count = e.detail.currentCount; });
  const good = () => up.getAllFiles().filter((f) => f.status === 'ready').length;
  give(el, 'pick', 'bad.txt', 'a.pdf', 'b.pdf');
  const first = good();
  give(el, 'pick', 'c.pdf', 'd.pdf');
  up.removeFile(up.getAllFiles().find((f) => f.status === 'ready').id);
  give(el, 'pick', 'e.pdf');
  return { first, count, after: good(), bad: up.getFilesByStatus('error').length };
});
await check('single: a new pick replaces the file', { names: 'b.pdf' }, async () => {
  const { el, up } = await make({ 'data-state': 'dropbox single' });
  give(el, 'pick', 'a.pdf'); give(el, 'pick', 'b.pdf', 'c.pdf');
  return { names: up.getAllFiles().map((f) => f.file.name).join() };
});
await check('retry() on a live request stops it first', { stopped: 1, aborted: true, sent: 2 }, async () => {
  const { el, up } = await make({ 'data-upload-url': '/up/hang' });
  const requests = [];
  let stopped = 0;
  el.addEventListener('nds:upload:start', (e) => { requests.push(e.detail.xhr); e.detail.xhr.addEventListener('abort', () => stopped++); });
  const id = up.addFile(file('a.pdf'));
  up.startUpload(id); await wait(150);
  up.setFileStatus(id, 'error', { error: 'x' }); up.retry(id); await wait(150);
  const first = stopped;
  return { stopped: first, aborted: up.abort(id) };
});
await check('a file that leaves error drops its reason and reply', { error: null, response: null, next: null }, async () => {
  const { up } = await make();
  const id = up.addFile(file('a.pdf'));
  up.setFileStatus(id, 'error', { error: 'Network error' }); up.setFileStatus(id, 'complete');
  const { error, response } = up.getFile(id);
  up.setFileStatus(id, 'error', { error: 'again' }); up.setFileProgress(id, 10);
  return { error, response, next: up.getFile(id).error };
});
await check('a 200 after an error set by hand: no reason, the reply kept', { status: 'complete', error: null, response: '{"id":1}' }, async () => {
  const { up } = await make({ 'data-upload-url': '/up/ok' });
  const id = up.addFile(file('a.pdf'));
  up.startUpload(id); up.setFileStatus(id, 'error', { error: 'x' }); await wait(500);
  const { status, error, response } = up.getFile(id);
  return { status, error, response };
});
await check('server error: text shows, an object does not', { text: 'Too large', object: 'string', bad: false }, async () => {
  const fail = async (kind) => {
    const { el, up } = await make({ 'data-upload-url': `/up/${kind}` });
    up.startUpload(up.addFile(file('a.pdf'))); await wait(500);
    return { error: up.getAllFiles()[0].error, shown: el.querySelector('.nds-upload-error').textContent };
  };
  const text = await fail('text'), object = await fail('object');
  return { text: text.shown, object: typeof object.error, bad: object.shown.includes('[object') };
});
await check('a timeout set in a start listener works', { status: 'error', timeout: 200 }, async () => {
  const { el, up } = await make({ 'data-upload-url': silentUrl });
  let xhr;
  el.addEventListener('nds:upload:start', (e) => { xhr = e.detail.xhr; xhr.timeout = 200; });
  const id = up.addFile(file('a.pdf')); up.startUpload(id); await wait(700);
  return { status: up.getFile(id).status, timeout: xhr.timeout };
});
await check('reset: own form clears, after a move only the new form', { own: 0, old: 1, moved: 0 }, async () => {
  const { host, el, up } = await make();
  const [first, other] = host.querySelectorAll('form');
  up.addFile(file('a.pdf')); first.reset(); await wait(50);
  const own = up.getAllFiles().length;
  other.append(el); await wait(50);
  up.addFile(file('b.pdf')); first.reset(); await wait(50);
  const old = up.getAllFiles().length;
  other.reset(); await wait(50);
  return { own, old, moved: up.getAllFiles().length };
});
await check('destroy(): a late call leaves the new field alone', { late: false, rows: 'new.pdf' }, async () => {
  const { el, up } = await make();
  const id = up.addFile(file('old.pdf'));
  up.destroy();
  (await NDS.Upload.create(el)).addFile(file('new.pdf'));
  const late = up.setFileStatus(id, 'complete');
  return { late, rows: [...el.querySelectorAll('.nds-file-name')].map((n) => n.textContent).join() };
});
await check('destroy() in a start listener sends nothing', { sent: 0 }, async () => {
  const { el, up } = await make({ 'data-upload-url': '/up/ok' });
  el.addEventListener('nds:upload:start', () => up.destroy());
  up.startUpload(up.addFile(file('a.pdf'))); await wait(300);
  return {};
});

if (errors.length) { fails++; console.log('FAIL  page errors\n      ' + errors.join('\n      ')); }
console.log(fails ? `\n${ENGINE}: ${fails} failed` : `\n${ENGINE}: all passed`);
await browser.close();
silent.closeAllConnections();
silent.close();
process.exit(fails ? 1 : 0);
