// Feedback: one message per place, hints, hidden targets, dismiss from onDismiss or late, roles, and the messages of a filter's and a form's fields.
//   node scripts/check-feedback.mjs       ENGINE=webkit for Safari
//   Serves one page of its own with the bundles in assets/js. No server or build needed.
//   OLD_JS=<dir> serves old bundles from <dir>
import { launch, ENGINE } from './lib/browser.mjs';
import { existsSync, readFileSync } from 'node:fs';

const JS = process.env.OLD_JS || 'assets/js';
const field = (id, control = '') => `<div class="nds-form-container" id="${id}"><label class="nds-form-label" for="${id}-i">Label</label><div class="nds-form-control"><input id="${id}-i" class="nds-form-input" ${control}></div></div>`;
const FILTER = `<div class="nds-filter" data-filter-target="items" id="flt">${field('fx', 'data-filter="fee"')}<label><input type="checkbox" id="ck" data-filter="sector" value="a">a</label></div><ul id="items" data-filter-items="nds-card"><li class="nds-card"><span data-filter="sector" data-filter-value="a">a</span></li></ul>`;

const browser = await launch();
const pageErrors = [];
const page = await (await browser.newContext()).newPage();
page.on('pageerror', (e) => pageErrors.push(e.message));
await page.route('**/*', (r) => {
  const file = new URL(r.request().url()).pathname, name = file.split('/').pop();
  if (name === 'a.html') return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><head><meta charset="utf-8"></head><body><main id="root"></main>${FILTER}<script src="/assets/js/nds-main.min.js"></script></body></html>` });
  const source = [`${JS}/${name}`, file.slice(1)].find((f) => existsSync(f));
  return source ? r.fulfill({ contentType: name.endsWith('.js') ? 'text/javascript' : 'application/json', body: readFileSync(source) }) : r.fulfill({ body: '' });
});
await page.goto('http://nds.test/a.html');
await page.waitForFunction(() => window.NDS?.init?.ready);
await page.evaluate(async () => {
  await NDS.init.ready;
  window.log = [];
  document.addEventListener('nds:feedback:dismiss', (e) => log.push(e.detail.feedback.textContent.trim()));
  window.make = (message, target, options) => NDS.Feedback.create({ message, target, ...options });
  // The messages in an element, hidden ones in brackets.
  window.read = (el) => [...el.querySelectorAll('.nds-feedback')].map((m) => (m.hidden ? `(${m.textContent.trim()})` : m.textContent.trim())).join(',');
});

let failed = 0, total = 0;
// Runs fn in the page with the markup in #root; fn returns a string.
async function check(name, html, want, fn) {
  total++;
  const got = await page.evaluate(async ([html, code]) => {
    root.innerHTML = html; log.length = 0;
    try { return String(await (0, eval)(`(${code})`)()); } catch (e) { return `threw ${e.message}`; }
  }, [html, fn.toString()]);
  const ok = got === want;
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : `\n       got  ${got}\n       want ${want}`}`);
}
const T = '<div id="t"></div>';

await check('a new message replaces the old one', T, 'b|a', () => { make('a', '#t'); make('b', '#t'); return `${read(t)}|${log}`; });
await check('a hint hides under messages and shows after the last', T, '(hint),a|(hint),b|hint', () => {
  make('hint', '#t', { permanent: true }); make('a', '#t'); const first = read(t); const b = make('b', '#t'); const second = read(t); NDS.Feedback.dismiss(b); return [first, second, read(t)].join('|'); });
await check('a late dismiss of a gone message does nothing', T, 'false|(hint),b|', () => {
  make('hint', '#t', { permanent: true }); const a = make('a', '#t'); NDS.Feedback.dismiss(a); make('b', '#t'); log.length = 0; return [NDS.Feedback.dismiss(a), read(t), log].join('|'); });
for (const position of ['before', 'after']) await check(`${position} a hidden element: it stays hidden, its parent stays shown`, '<div id="box"><p id="p" hidden>x</p><button>Save</button></div>', `true,false,true,false,`, new Function(`
  const m = make('m', '#p', { position: '${position}' }); const during = [p.hidden, box.hidden]; NDS.Feedback.dismiss(m); return [...during, p.hidden, box.hidden, read(box)];`));
await check('a hidden target shows with its message, hides after it', '<div id="t" hidden></div>', 'false,false,true', () => { make('a', '#t'); const a = t.hidden; make('b', '#t'); const b = t.hidden; NDS.Feedback.dismissAll('#t'); return [a, b, t.hidden]; });
await check('a hidden target with a status icon hides again', '<div id="t" hidden><span class="nds-feedback" data-status="success"><span class="nds-feedback-icon"></span></span></div>', 'true', () => { NDS.Feedback.dismiss(make('a', '#t')); return t.hidden; });
await check('a hidden target its hint opened stays open for the hint', '<div id="t" hidden></div>', 'hint,false|true', () => { const h = make('hint', '#t', { permanent: true }); make('a', '#t'); NDS.Feedback.dismissAll('#t'); const kept = [read(t), t.hidden]; NDS.Feedback.dismiss(h); return `${kept}|${t.hidden}`; });
await check('onDismiss can dismiss the message again', T, 'true||a', () => { const m = make('a', '#t', { onDismiss() { NDS.Feedback.dismiss(m); NDS.Feedback.dismissAll('#t'); } }); return [NDS.Feedback.dismiss(m), read(t), log].join('|'); });
await check('onDismiss can show the next message, over the hint', T, '(hint),next|hint', () => {
  make('hint', '#t', { permanent: true }); let runs = 0; const m = make('a', '#t', { onDismiss() { if (runs++ < 5) window.next = make('next', '#t'); } }); NDS.Feedback.dismiss(m); const after = read(t); NDS.Feedback.dismiss(next); return `${after}|${read(t)}`; });
await check('an onDismiss that throws still removes the message', T, 'boom|hint', () => { make('hint', '#t', { permanent: true }); const m = make('a', '#t', { onDismiss() { throw new Error('boom'); } }); let e = ''; try { NDS.Feedback.dismiss(m); } catch (x) { e = x.message; } return `${e}|${read(t)}`; });
await check('dismissAll() when onDismiss removes a later message', '<div class="nds-form-group" id="g"></div>', '', () => { g.innerHTML = '<p id="a1"></p><p id="b1"></p>'; make('a', '#a1', { position: 'after', onDismiss() { g.querySelectorAll('.nds-feedback')[1].remove(); } }); g.insertAdjacentHTML('beforeend', '<span class="nds-feedback" role="status">c</span>'); NDS.Feedback.dismissAll(g, { own: true }); return read(g); });
await check('two elements in one parent keep a message each', '<div id="w"><input id="a"><input id="b"></div>', 'a2,b1', () => { make('a1', '#a', { position: 'after' }); make('b1', '#b', { position: 'after' }); make('a2', '#a', { position: 'after' }); return read(w); });
await check('a hint the page hid stays hidden', T, '(hint)', () => { make('hint', '#t', { permanent: true }).hidden = true; NDS.Feedback.dismiss(make('a', '#t')); return read(t); });
await check('and after two messages', T, '(hint)', () => { make('hint', '#t', { permanent: true }).hidden = true; make('a', '#t'); NDS.Feedback.dismiss(make('b', '#t')); return read(t); });
await check('a message that replaces one whose onDismiss shows another is alone', T, '(hint),b|hint', () => { make('hint', '#t', { permanent: true }); make('a', '#t', { onDismiss() { make('next', '#t'); } }); const b = make('b', '#t'); const during = read(t); NDS.Feedback.dismiss(b); return `${during}|${read(t)}`; });
await check('a message the app removed itself: dismiss() shows its hint', T, 'false,hint', () => { make('hint', '#t', { permanent: true }); const a = make('a', '#t'); a.remove(); return [NDS.Feedback.dismiss(a), read(t)]; });
await check('a hint hidden under a written error shows after it', '<div id="t"><span class="nds-feedback" data-permanent hidden><span class="nds-feedback-message">hint</span></span><span class="nds-feedback" data-status="error"><span class="nds-feedback-message">old</span></span></div>', '(hint),new|hint', () => { const m = make('new', '#t'); const during = read(t); NDS.Feedback.dismiss(m); return `${during}|${read(t)}`; });
await check('an unknown position appends and replaces', T, 'b', () => { make('a', '#t'); make('b', '#t', { position: null }); return read(t); });
await check('a target with no parent throws nothing', T, 'false', () => make('a', document.createElement('i'), { position: 'after' }).isConnected);
await check('a group message leaves its fields\' messages', '<div class="nds-form-group" id="g"><div class="nds-form-container" id="c"></div></div>', 'field,group', () => { make('field', '#c'); make('old', '#g'); make('group', '#g'); return read(g); });
await check('role and aria-live by status', T, 'alert assertive,alert assertive,alert polite,status polite,status polite', () => ['error', 'critical', 'warning', 'success', 'loading'].map((status) => { const m = make('m', '#t', { status }); return `${m.getAttribute('role')} ${m.getAttribute('aria-live')}`; }));
await check('Form: position append replaces the field\'s message', field('f'), '2|f', () => { NDS.Form.setStatus(f, 'error', { message: '1' }); NDS.Form.setStatus(f, 'error', { message: '2', position: 'append' }); return `${read(f)}|${f.querySelector('.nds-feedback').parentElement.id}`; });
await check('Form: an empty position is the default one', field('f'), '2|f', () => { NDS.Form.setStatus(f, 'error', { message: '1', position: undefined }); NDS.Form.setStatus(f, 'error', { message: '2' }); return `${read(f)}|${f.querySelector('.nds-feedback').parentElement.id}`; });
await check('Filter: a field keeps its error text, and Reset clears it all', '', 'Bad,error|,', async () => {
  const instance = await NDS.Filter.getByTarget('items'); const state = () => [read(fx), fx.dataset.status];
  NDS.Form.setStatus(fx, 'error', { message: 'Bad' }); instance.syncFilters(); const synced = state(); NDS.Form.setStatus(fx, 'error', { message: 'Bad' }); instance.reset(); return `${synced}|${state()}`; });

if (pageErrors.length) console.log('PAGE ERRORS', [...new Set(pageErrors)].join(' | '));
console.log(`${ENGINE}: ${total - failed}/${total} pass`);
await browser.close();
process.exit(failed || pageErrors.length ? 1 : 0);
