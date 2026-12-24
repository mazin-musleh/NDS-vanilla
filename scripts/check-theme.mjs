// Theme: the user's choice over the page's own data-theme, palette and brand stylesheet; event packs; Back; a failed script.
//   node scripts/check-theme.mjs            ENGINE=webkit for Safari
//   Serves its own pages with the bundles in assets/js and the head script in _includes. No server or build needed.
//   OLD_JS=<dir> serves the bundles (and head-inline-scripts.html, if there) in <dir>; OLD_HEAD=1 pairs the new JS with the head script before 2026-12-24
import { launch, ENGINE } from './lib/browser.mjs';
import { existsSync, readFileSync } from 'node:fs';

const JS = process.env.OLD_JS || 'assets/js';
const OLD_HEAD = `<script>(function(){var saved;try{saved=localStorage.getItem('nds-theme')}catch(e){}if(saved){var root=document.documentElement;
root.setAttribute('data-theme',((root.getAttribute('data-theme')||'')+' '+saved).split(/\\s+/).filter(function(t,i,all){return t&&all.indexOf(t)===i}).join(' '))}})();</script>`;
const headFile = [`${JS}/head-inline-scripts.html`, '_includes/head-inline-scripts.html'].find((f) => existsSync(f));
const HEAD = process.env.OLD_HEAD ? OLD_HEAD : readFileSync(headFile, 'utf8');
const HOST = 'http://nds.test';

const button = (id, attributes) => `<button id="${id}" class="nds-btn" ${attributes}><i class="nds-icon"></i></button>`;
const option = (id, attributes = '') => button(id, `data-theme-value="${id === 'default' ? '' : id}" ${attributes}`);
const TOGGLE = button('toggle', 'data-theme-toggle');
const MENU = option('default') + option('crimson') + option('sheet', 'data-theme-css="/sheet.css"') +
  option('pack', 'data-theme-js="/pack.js"') + option('violet', 'data-seed-primary="#7c3aed"');
const BRAND = '<link id="nds-theme-stylesheet" rel="stylesheet" href="/brand.css">';
// What an event pack does on load: its own hooks, token and style.
const PACK_JS = `(function(){var root=document.documentElement,name='pack';window.log=window.log||[];window.runs=(window.runs||0)+1;
var words=function(){return (root.getAttribute('data-theme')||'').split(/\\s+/).filter(Boolean)};
var hook={inject:function(){log.push('inject');if(words().indexOf(name)<0)root.setAttribute('data-theme',words().concat(name).join(' '));
if(document.getElementById('nds-theme-stylesheet')||document.querySelector('[data-nds-event-style]'))return;
var s=document.createElement('style');s.setAttribute('data-nds-event-style',name);document.head.appendChild(s)},
teardown:function(){log.push('teardown');root.setAttribute('data-theme',words().filter(function(w){return w!==name}).join(' '));
var s=document.querySelector('[data-nds-event-style]');if(s)s.remove()}};
(window.__NDS_THEME_HOOKS=window.__NDS_THEME_HOOKS||{})[name]=hook;var active=window.__NDS_THEME_ACTIVE;
if(active===undefined||active===name){window.__NDS_THEME_ACTIVE=name;hook.inject()}})();`;
const PACK_TAG = '<script src="/pack.js"></script>';

const browser = await launch();
const pageErrors = [];
async function open(context, content, path = '/a.html') {
  const page = await context.newPage();
  page.content_ = content;
  page.on('pageerror', (e) => pageErrors.push(e.message));
  await page.route('**/*', (r) => {
    const file = new URL(r.request().url()).pathname;
    const { html = '', head = '', body = '' } = page.content_;
    if (file.endsWith('.html')) return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en" ${html}><head><meta charset="utf-8">${head}${HEAD}<script>window.first=document.documentElement.getAttribute('data-theme')||''</script></head><body style="background:#fff">${body}<script src="/assets/js/nds-main.min.js"></script></body></html>` });
    if (file === '/pack.js') return page.blockPack ? r.abort() : r.fulfill({ contentType: 'text/javascript', body: PACK_JS });
    if (/^\/(sheet|brand)\.css$/.test(file)) return r.fulfill({ contentType: 'text/css', body: ':root{--from:1}' });
    const source = [`${JS}/${file.split('/').pop()}`, file.slice(1)].find((f) => file.endsWith('.js') && existsSync(f));
    return source ? r.fulfill({ contentType: 'text/javascript', body: readFileSync(source) }) : r.fulfill({ status: 200, contentType: 'text/css', body: '' });
  });
  await page.goto(HOST + path);
  await ready(page);
  return page;
}
async function ready(page) {
  await page.waitForFunction(() => window.NDS?.init?.ready && window.NDS.Theme);
  await page.evaluate(() => NDS.init.ready);
  await page.waitForFunction(() => !document.querySelector('[data-theme-toggle]:not([aria-pressed]), [data-theme-value]:not([aria-current])'));
  await settle(page);
}
// Two frames and a timer: past the view transition's callback and a script load.
const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 200)))));
const pick = async (page, id) => { await page.evaluate((id) => document.getElementById(id).click(), id); await settle(page); };
const reload = async (page) => { await page.reload(); await ready(page); };
const look = (page) => page.evaluate(() => {
  const root = document.documentElement;
  return [
    (root.getAttribute('data-theme') || '').split(' ').filter(Boolean).sort().join('+') || '-',
    document.getElementById('nds-theme-stylesheet')?.getAttribute('href') || '-',
    root.hasAttribute('data-palette') ? root.style.getPropertyValue('--brand-primary') || 'palette' : '-',
    [...document.querySelectorAll('[aria-current="true"]')].map((el) => el.id).join() || '-',
  ].join(' ');
});

const cases = [];
// Each case returns [got, want] pairs; the look is "tokens stylesheet palette current-option".
const check = (name, run) => cases.push({ name, run });

check('the user\'s light holds over an authored dark page', async (c) => {
  const p = await open(c, { html: 'data-theme="dark"', body: TOGGLE }); await pick(p, 'toggle'); const now = await look(p); await reload(p);
  return [[now, '- - - -'], [await look(p), '- - - -'], [await p.evaluate(() => NDS.Theme.get()), 'light']];
});
check('before the script loads: no dark for a user who chose light, dark for one who chose dark', async (c) => {
  const p = await open(c, { html: 'data-theme="dark"', body: TOGGLE }); const isDark = () => p.evaluate(() => first.split(' ').includes('dark'));
  await pick(p, 'toggle'); await reload(p); const light = await isDark(); p.content_ = { body: TOGGLE }; await pick(p, 'toggle'); await reload(p);
  return [[light, false], [await isDark(), true]];
});
check('a pick replaces the authored theme, Default and a second click bring it back', async (c) => {
  const p = await open(c, { html: 'data-theme="corporate"', body: MENU + option('corporate') }); const first = await look(p);
  await pick(p, 'crimson'); const now = await look(p); await reload(p); const again = await look(p); await pick(p, 'default');
  const back = await look(p); await reload(p);
  return [[first, 'corporate - - corporate'], [now, 'crimson - - crimson'], [again, 'crimson - - crimson'], [back, 'corporate - - corporate'], [await look(p), 'corporate - - corporate']];
});
check('a mode change keeps the authored theme and saves only the mode', async (c) => {
  const p = await open(c, { html: 'data-theme="corporate"', body: TOGGLE }); await pick(p, 'toggle'); await reload(p); const now = await look(p);
  const other = await open(c, { body: TOGGLE }, '/b.html');
  return [[now, 'corporate+dark - - -'], [await look(other), 'dark - - -']];
});
check('a theme with a script and no stylesheet drops the last theme\'s stylesheet', async (c) => {
  const p = await open(c, { body: MENU }); await pick(p, 'sheet'); const sheet = await look(p); await pick(p, 'pack'); const now = await look(p);
  const styled = await p.evaluate(() => !!document.querySelector('[data-nds-event-style="pack"]')); await reload(p);
  return [[sheet, 'sheet /sheet.css - sheet'], [now, 'pack - - pack'], [styled, true], [await look(p), 'pack - - pack']];
});
check('the brand stylesheet: gone under a pick, also after a reload, back on Default', async (c) => {
  const p = await open(c, { head: BRAND, body: MENU }); const first = await look(p); await pick(p, 'crimson'); const now = await look(p); await reload(p);
  const again = await look(p); await pick(p, 'default'); const back = await look(p); await pick(p, 'pack'); await reload(p); const pack = await look(p);
  const styled = await p.evaluate(() => !!document.querySelector('[data-nds-event-style="pack"]'));
  return [[first, '- /brand.css - default'], [now, 'crimson - - crimson'], [again, 'crimson - - crimson'], [back, '- /brand.css - default'], [pack, 'pack - - pack'], [styled, true]];
});
check('Default on the brand look does not reload its stylesheet', async (c) => {
  const p = await open(c, { head: BRAND, body: MENU }); await p.evaluate(() => { window.link = document.getElementById('nds-theme-stylesheet'); }); await pick(p, 'default');
  return [[await p.evaluate(() => link.isConnected), true]];
});
check('the authored palette: gone under a pick, also after a reload, back on Default', async (c) => {
  const p = await open(c, { html: 'data-palette style="--brand-primary:#111111"', body: MENU }); await pick(p, 'crimson'); const now = await look(p); await reload(p);
  const again = await look(p); await pick(p, 'default'); const back = await look(p); await pick(p, 'violet'); await reload(p);
  return [[now, 'crimson - - crimson'], [again, 'crimson - - crimson'], [back, '- - #111111 default'], [await look(p), '- - #7c3aed violet']];
});
check('get() follows set() at once, and two toggles cancel out', async (c) => {
  const p = await open(c, { body: TOGGLE });
  const got = await p.evaluate(() => { NDS.Theme.set('dark'); const after = NDS.Theme.get(); NDS.Theme.toggle(); NDS.Theme.toggle(); NDS.Theme.toggle(); return [after, NDS.Theme.get()].join(); });
  await settle(p);
  return [[got, 'dark,light'], [await p.evaluate(() => NDS.Theme.get() + document.getElementById('toggle').getAttribute('aria-pressed')), 'lightfalse']];
});
// Chrome 158 crashed the tab here: a transition that starts while the last reveal still animates.
check('quick clicks during the reveal', async (c) => {
  const p = await open(c, { body: TOGGLE + MENU });
  await p.evaluate(async () => { for (const id of ['toggle', 'crimson', 'toggle', 'sheet', 'toggle']) { document.getElementById(id).click(); await new Promise((done) => setTimeout(done, 150)); } });
  await settle(p);
  return [[await look(p), 'dark+sheet /sheet.css - sheet']];
});
check('set() is saved when the page is left at once', async (c) => {
  const p = await open(c, { body: TOGGLE }); await p.evaluate(() => { NDS.Theme.set('dark'); location.href = '/b.html'; });
  await p.waitForURL('**/b.html'); await ready(p);
  return [[await look(p), 'dark - - -']];
});
check('a saved palette shows on a page with no menu, and with no toggle', async (c) => {
  const p = await open(c, { body: MENU }); await pick(p, 'violet');
  const toggle = await open(c, { body: TOGGLE }, '/b.html'), bare = await open(c, {}, '/c.html');
  return [[await look(toggle), '- - #7c3aed -'], [await look(bare), '- - #7c3aed -']];
});
check('a pick replaces a theme this page\'s menu does not list', async (c) => {
  const p = await open(c, { body: MENU }); await pick(p, 'sheet'); const q = await open(c, { body: option('default') + option('crimson') }, '/b.html');
  await pick(q, 'crimson'); const now = await look(q); await pick(q, 'default');
  return [[now, 'crimson - - crimson'], [await look(q), '- - - default']];
});
check('an event pack from its own tag: its token is never saved', async (c) => {
  const p = await open(c, { head: PACK_TAG, body: TOGGLE }); await pick(p, 'toggle'); await reload(p); const now = await look(p);
  p.content_ = { body: TOGGLE }; await reload(p);
  return [[now, 'dark+pack - - -'], [await look(p), 'dark - - -']];
});
check('an event pack from its own tag: another pick tears it down, listed or not', async (c) => {
  const run = async (body) => { const p = await open(await browser.newContext(), { head: PACK_TAG, body }); await pick(p, 'crimson'); const got = await look(p); const log_ = await p.evaluate(() => log.includes('teardown') + ' ' + runs); await p.context().close(); return `${got} ${log_}`; };
  return [[await run(option('default') + option('crimson')), 'crimson - - crimson true 1'], [await run(MENU), 'crimson - - crimson true 1']];
});
check('Default keeps the event the page\'s own tag started, and brings it back', async (c) => {
  const p = await open(c, { head: PACK_TAG, body: MENU }); await pick(p, 'default'); const now = await look(p); const torn = await p.evaluate(() => log.includes('teardown')); await pick(p, 'crimson'); await pick(p, 'default');
  return [[now, 'pack - - pack'], [torn, false], [await look(p), 'pack - - pack'], [await p.evaluate(() => document.querySelectorAll('[data-nds-event-style]').length), 1]];
});
check('a value saved by an older version, with the page\'s and an event\'s word', async (c) => {
  await c.addInitScript(() => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.setItem('nds-theme', 'corporate pack dark'); } });
  const p = await open(c, { html: 'data-theme="corporate"', body: TOGGLE }); const now = await look(p); await pick(p, 'toggle'); await reload(p);
  return [[now, 'corporate+dark - - -'], [await look(p), 'corporate - - -']];
});
check('a theme script that failed loads on the next pick', async (c) => {
  const p = await open(c, { body: MENU }); p.blockPack = true; await pick(p, 'pack'); await pick(p, 'default'); p.blockPack = false; await pick(p, 'pack');
  return [[await p.evaluate(() => window.runs || 0), 1]];
});
check('Back shows the latest choice, not the old address', async (c) => {
  const p = await open(c, { body: MENU }); await pick(p, 'crimson'); await p.goto(`${HOST}/b.html`); await ready(p); await pick(p, 'sheet'); await p.goBack(); await ready(p);
  return [[await look(p), 'sheet /sheet.css - sheet'], [await p.evaluate(() => location.search), '?theme=sheet']];
});
check('a shared link still applies its theme', async (c) => {
  const p = await open(c, { body: MENU }, '/a.html?theme=crimson'); const now = await look(p); await p.goto(`${HOST}/a.html?theme=`); await ready(p);
  return [[now, 'crimson - - crimson'], [await look(p), '- - - default']];
});
check('a page from the back/forward cache takes the newer choice', async (c) => {
  const p = await open(c, { body: MENU + TOGGLE }); await pick(p, 'crimson'); const q = await open(c, { body: MENU + TOGGLE }, '/b.html'); await pick(q, 'sheet'); await pick(q, 'toggle');
  await p.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))); await settle(p);
  const now = await look(p); await pick(p, 'toggle');
  return [[now, 'dark+sheet /sheet.css - sheet'], [await p.evaluate(() => localStorage.getItem('nds-theme')), 'sheet light']];
});
check('the back/forward cache keeps a mode the page\'s own code set', async (c) => {
  const p = await open(c, { body: TOGGLE }); await p.evaluate(() => { document.documentElement.setAttribute('data-theme', 'dark'); window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); }); await settle(p);
  return [[await look(p), 'dark - - -']];
});
check('a menu added later marks and loads the saved theme', async (c) => {
  const p = await open(c, { body: MENU }); await pick(p, 'sheet'); const q = await open(c, { body: option('default') }, '/b.html');
  await q.evaluate(() => { const view = document.createElement('div'); view.innerHTML = '<button id="sheet" data-theme-value="sheet" data-theme-css="/sheet.css"></button>'; document.body.append(view); NDS.init.mount(view); }); await settle(q);
  return [[await look(q), 'sheet /sheet.css - sheet']];
});
check('mode and theme combine, and blocked storage still switches', async (c) => {
  const p = await open(c, { body: MENU + TOGGLE }); await pick(p, 'crimson'); await pick(p, 'toggle'); await reload(p); const now = await look(p);
  const blocked = await browser.newContext(); await blocked.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }));
  const q = await open(blocked, { body: MENU + TOGGLE }); await pick(q, 'crimson'); await pick(q, 'toggle'); const got = await look(q); await blocked.close();
  return [[now, 'crimson+dark - - crimson'], [got, 'crimson+dark - - crimson']];
});

let fails = 0;
const results = [];
let next = 0;
await Promise.all([1, 2, 3, 4].map(async () => {
  while (next < cases.length) {
    const i = next++, context = await browser.newContext({ viewport: { width: 1000, height: 700 } });
    let wrong;
    try { wrong = (await cases[i].run(context)).filter(([got, want]) => got !== want).map(([got, want]) => `got  ${got}\n      want ${want}`); } catch (e) { wrong = [e.message.split('\n')[0]]; }
    if (wrong.length) fails++;
    results[i] = `${wrong.length ? 'FAIL' : 'PASS'}  ${cases[i].name}${wrong.map((w) => `\n      ${w}`).join('')}`;
    await context.close();
  }
}));
console.log(results.join('\n'));
if (pageErrors.length) { fails++; console.log(`FAIL  no page errors\n      ${pageErrors.join(' | ')}`); }
await browser.close();
console.log(`\n${ENGINE}: ${fails ? `${fails} failed` : `all ${cases.length} passed`}`);
process.exit(fails ? 1 : 0);
