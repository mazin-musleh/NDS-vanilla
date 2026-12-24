// FAB: the tuck near the page end and over heroes, keyboard focus, direction changes, dock order, edge thumbs and their panel, destroy.
//   node scripts/check-fab.mjs       ENGINE=webkit for Safari
//   Serves its own pages with the bundles in assets/js and the CSS of a built site. No server needed.
//   SITE=<build dir>, default _site. OLD=<dir> serves old bundles from <dir> and old CSS from <dir>/css
import { launch, ENGINE } from './lib/browser.mjs';
import { existsSync, readFileSync } from 'node:fs';

const OLD = process.env.OLD;
const CSS = OLD ? `${OLD}/css` : `${process.env.SITE || '_site'}/assets/css`;
const TYPES = { js: 'text/javascript', css: 'text/css', json: 'application/json' };
const fab = (id, attributes = '', classes = '') => `<button type="button" id="${id}" class="nds-btn nds-fab nds-primary nds-icon-only ${classes}" ${attributes} aria-label="${id}" hidden><i class="nds-icon"></i></button>`;
const thumb = (id) => fab(id, 'data-panel-toggle="pn"', 'nds-fab-thumb');
const tall = (height, id = 'tall') => `<div id="${id}" style="height:${height}px"></div>`;
const hero = (height, id = 'hero') => `<section id="${id}" class="nds-hero-section" style="height:${height}px;min-height:0;margin:0"></section>`;
const PANEL = '<dialog id="pn" class="nds-panel" aria-label="Panel"><div class="nds-panel-header"><button type="button" class="nds-btn" data-panel-close>Close</button></div><div class="nds-panel-body">Body</div></dialog>';

const browser = await launch();
const pageErrors = [];
async function open(body, { dir = 'ltr' } = {}) {
  const context = await browser.newContext({ viewport: { width: 1000, height: 700 } });
  const page = await context.newPage();
  page.on('pageerror', (e) => { if (!/ResizeObserver loop/.test(e.message)) pageErrors.push(e.message); });
  await page.route('**/*', (r) => {
    const file = new URL(r.request().url()).pathname, name = file.split('/').pop();
    if (name === 'a.html') return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="${dir === 'rtl' ? 'ar' : 'en'}" dir="${dir}"><head><meta charset="utf-8"><link rel="stylesheet" href="/nds.critical.min.css"><link rel="stylesheet" href="/nds-main.min.css"><style>body{margin:0}</style></head><body><main>${body}</main><script src="/assets/js/nds-main.min.js"></script></body></html>` });
    const source = [name.endsWith('.css') ? `${CSS}/${name}` : `${OLD || 'assets/js'}/${name}`, file.slice(1)].find((f) => existsSync(f));
    return source ? r.fulfill({ contentType: TYPES[source.split('.').pop()], body: readFileSync(source) }) : r.fulfill({ body: '' });
  });
  await page.addInitScript(() => {
    window.rect = (id) => document.getElementById(id).getBoundingClientRect();
    window.shown = (id) => { const el = document.getElementById(id); if (!el || el.hidden) return false; const r = rect(id); return r.width > 0 && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; };
    window.docks = () => [...document.querySelectorAll('.nds-fab-dock')].filter((d) => d.children.length).map((d) => `${d.dataset.fabDockSide}:${[...d.children].map((el) => el.id)}`).sort().join(' ');
    window.make = (id, attributes = {}) => { const el = document.createElement('button'); el.type = 'button'; el.id = id; el.className = 'nds-btn nds-fab nds-primary'; el.textContent = id; for (const name in attributes) el.setAttribute(name, attributes[name]); return el; };
    window.flip = (dir) => { document.documentElement.dir = dir; };
  });
  await page.goto('http://nds.test/a.html');
  await page.waitForFunction(() => window.NDS?.init?.ready);
  await page.evaluate(async () => { await NDS.init.ready; await NDS.Fab.init(); });
  await settle(page);
  return page;
}
// Past the observers, the 150ms resize debounce and the slide.
const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 650))));
const run = async (page, fn, arg) => { const result = await page.evaluate(fn, arg); await settle(page); return result; };
const shown = (page, id = 'f') => page.evaluate((id) => shown(id), id);
const docks = (page) => page.evaluate(() => docks());
// Distance between the thumb and the open panel's edge: 0 when they touch.
const gap = (page, id = 'f') => page.evaluate((id) => { const t = rect(id), p = rect('pn'); return Math.round(document.getElementById(id).closest('.nds-fab-dock').dataset.fabDockSide === 'left' ? t.left - p.right : p.left - t.right); }, id);

const cases = [];
const check = (name, fn) => cases.push({ name, fn }); // fn returns [got, want] pairs

check('a long page: shown, hidden near the end, shown again', async () => {
  const page = await open(tall(3000) + fab('f'));
  const top = await shown(page); await run(page, () => scrollTo(0, 99999)); const end = await shown(page); await run(page, () => scrollTo(0, 0));
  return [[top, true], [end, false], [await shown(page), true]];
});
for (const height of [600, 750, 815]) check(`a ${height}px page in a 700px window shows the FAB`, async () => {
  const page = await open(tall(height) + fab('f')); const top = await shown(page); await run(page, () => scrollTo(0, 99999));
  return [[top, true], [await shown(page), true]];
});
check('a page that gets short shows it, one that grows hides it at its end', async () => {
  const page = await open(tall(3000) + fab('f'));
  await run(page, () => scrollTo(0, 99999)); await run(page, () => { tall.style.height = '100px'; }); const short = await shown(page);
  await run(page, () => { tall.style.height = '3000px'; }); await run(page, () => scrollTo(0, 99999));
  return [[short, true], [await shown(page), false]];
});
check('a page that shrinks a little near its top shows it', async () => {
  const page = await open(tall(860) + fab('f'));
  await run(page, () => scrollTo(0, 60)); const before = await shown(page);
  await run(page, () => { tall.style.height = '800px'; });
  return [[before, false], [await shown(page), true]];
});
check('content that lands after a tall hero hides it, and shows it when the content goes', async () => {
  const page = await open(hero(690) + '<div id="late"></div>' + fab('f')); const alone = await shown(page);
  await run(page, () => { late.style.height = '3000px'; }); const long = await shown(page);
  await run(page, () => { late.style.height = '30px'; });
  return [[alone, true], [long, false], [await shown(page), true]];
});
check('a height a ResizeObserver callback changes raises no loop error', async () => {
  const page = await open('<div id="box" style="height:50px"></div><div id="pad"></div>' + tall(900) + fab('f'));
  return [[await page.evaluate(async () => {
    let errors = 0; addEventListener('error', (e) => { if (/ResizeObserver loop/.test(e.message)) errors++; });
    NDS.onElementResize(box, () => { pad.style.height = box.offsetHeight + 'px'; });
    for (const height of [90, 140, 60]) { box.style.height = `${height}px`; await new Promise((r) => setTimeout(r, 80)); }
    return errors;
  }), 0]];
});
check('a hero that cannot scroll away does not hide it', async () => {
  const page = await open(hero(690) + fab('f'));
  return [[await shown(page), true]];
});
check('a hero hides it only while it is under the docks', async () => {
  const page = await open(hero(690) + tall(3000) + fab('f')); const under = await shown(page); await run(page, () => scrollTo(0, 400));
  return [[under, false], [await shown(page), true]];
});
check('a second hero, and a hero added or removed later, count too', async () => {
  const page = await open(hero(200) + tall(1000) + hero(690, 'h2') + tall(3000, 'rest') + '<div id="late"></div>' + tall(3000, 'more') + fab('f'));
  await run(page, () => scrollTo(0, 1200)); const second = await shown(page);
  await run(page, (html) => { late.innerHTML = html; scrollTo(0, late.offsetTop); }, hero(690, 'h3')); const added = await shown(page);
  await run(page, () => h3.remove());
  return [[second, false], [added, false], [await shown(page), true]];
});
check('an open modal keeps the FAB as it was', async () => {
  const page = await open(tall(3000) + fab('f') + '<dialog id="md" class="nds-modal" aria-label="m"><div class="nds-modal-content"><button type="button" class="nds-btn" data-modal-close>x</button></div></dialog>');
  await run(page, () => scrollTo(0, 99999)); await run(page, () => NDS.Modal.open(md)); const during = await page.evaluate(() => [md.open, document.documentElement.hasAttribute('data-fab-tucked')].join());
  return [[during, 'true,true']];
});
check('Tab to a hidden FAB brings it back, and away hides it', async () => {
  const page = await open(tall(3000) + '<button id="last">last</button>' + fab('f'));
  await page.focus('#last'); await settle(page); await page.keyboard.press('Tab'); await settle(page);
  const focused = await page.evaluate(() => [document.activeElement.id, shown('f')].join()); await page.focus('#last'); await settle(page);
  return [[focused, 'f,true'], [await shown(page), false]];
});
check('a direction change keeps the edge given to register()', async () => {
  const page = await open(tall(3000) + fab('auto'));
  await run(page, async () => { for (const side of ['left', 'right', 'bottom', 'start']) await NDS.Fab.register(make(side), side); });
  await run(page, () => flip('rtl')); const rtl = await docks(page); await run(page, () => flip('ltr'));
  return [[rtl, 'bottom:bottom left:left,auto right:right,start'], [await docks(page), 'bottom:bottom left:left,start right:right,auto']];
});
check('register() again without an edge follows data-fab-side', async () => {
  const page = await open(tall(3000) + fab('f'));
  await run(page, async () => { await NDS.Fab.register(f, 'left'); f.dataset.fabSide = 'bottom'; await NDS.Fab.register(f); });
  return [[await docks(page), 'bottom:f']];
});
check('a direction change leaves hidden and destroyed FABs alone', async () => {
  const page = await open(tall(3000) + fab('f') + fab('g') + fab('k'));
  await run(page, async () => { f.hidden = true; await NDS.Fab.destroy(g); flip('rtl'); });
  return [[await page.evaluate(() => [f.hidden, g.hidden, g.closest('.nds-fab-dock'), shown('k')].join()), 'true,true,,true']];
});
check('destroy() removes a script-made FAB, and sends an authored one home', async () => {
  const page = await open(tall(3000) + '<div id="view">' + fab('f') + '</div>');
  return [[await page.evaluate(async () => { const n = make('n'); await NDS.Fab.register(n, 'end'); return [await NDS.Fab.destroy(n), !!document.getElementById('n'), await NDS.Fab.destroy(view), f.parentElement.id, f.hidden, document.querySelectorAll('.nds-fab-dock,.nds-fab-sentinel').length].join(); }), '1,false,1,view,true,0']];
});
check('destroy() removes a script-made FAB after a direction change', async () => {
  const page = await open(tall(3000) + fab('f'));
  await run(page, async () => { await NDS.Fab.register(make('n'), 'end'); flip('rtl'); });
  return [[await page.evaluate(async () => [await NDS.Fab.destroy(n), !!document.getElementById('n')].join()), '1,false']];
});
check('a hero at the end of the page hides it', async () => {
  const page = await open(tall(2000) + hero(690) + fab('f')); await run(page, () => scrollTo(0, 1800));
  return [[await shown(page), false]];
});
check('a thumb group with two panels stays on the open one', async () => {
  const group = `<div id="f" class="nds-btn-group nds-fab nds-fab-thumb nds-vertical" hidden>${['p2', 'pn'].map((id) => `<button type="button" id="to-${id}" class="nds-btn nds-primary" data-panel-toggle="${id}">${id}</button>`).join('')}</div>`;
  const page = await open(tall(3000) + group + PANEL + PANEL.replace('id="pn"', 'id="p2"'));
  await page.click('#to-pn'); await settle(page); await run(page, () => flip('rtl')); const flipped = await gap(page);
  await run(page, () => p2.remove());
  return [[flipped, 0], [await gap(page), 0]];
});
check('docking another FAB keeps focus and the order', async () => {
  const page = await open(tall(3000) + fab('f', 'data-fab-order="2"') + fab('g', 'data-fab-order="4"'));
  await run(page, async () => { f.focus(); for (const order of [3, 1, 9, 2]) await NDS.Fab.register(make('n' + order, { 'data-fab-order': order })); });
  return [[await page.evaluate(() => document.activeElement.id), 'f'], [await docks(page), 'right:n1,f,n2,n3,g,n9']];
});
check('FABs in a dock you wrote: ordered, and back after two direction changes', async () => {
  const page = await open(tall(3000) + `<div class="nds-fab-dock" data-fab-dock-side="right">${fab('a', 'data-fab-order="5"')}${fab('b', 'data-fab-order="1"')}</div>`);
  const first = await docks(page); await run(page, () => flip('rtl')); const rtl = await docks(page); await run(page, () => flip('ltr'));
  return [[first, 'right:b,a'], [rtl, 'left:b,a'], [await docks(page), 'right:b,a']];
});
check('after a new <body>, it still hides near the end', async () => {
  const page = await open(tall(3000) + fab('f'));
  await run(page, async (html) => { const body = document.createElement('body'); body.innerHTML = html; document.body.replaceWith(body); await NDS.Fab.init(); }, tall(3000) + fab('g'));
  const top = await shown(page, 'g'); await run(page, () => scrollTo(0, 99999));
  return [[top, true], [await shown(page, 'g'), false]];
});
check('a thumb stays on its open panel: resized, direction changed, closed', async () => {
  const page = await open(tall(3000) + thumb('f') + PANEL);
  await page.click('#f'); await settle(page); const opened = await gap(page);
  await run(page, () => { pn.style.width = '600px'; pn.style.maxWidth = 'none'; }); const resized = await gap(page);
  await run(page, () => flip('rtl')); const flipped = await gap(page);
  await page.click('[data-panel-close]'); await settle(page);
  return [[opened, 0], [resized, 0], [flipped, 0], [await page.evaluate(() => Math.round(rect('f').left)), 0]];
});
check('a thumb docked while its panel is open moves aside, and back when the panel is removed', async () => {
  const page = await open(tall(3000) + PANEL + thumb('f'));
  await page.click('#f'); await settle(page);
  await run(page, async () => { const n = make('n', { 'data-panel-toggle': 'pn' }); n.classList.add('nds-fab-thumb'); await NDS.Fab.register(n); });
  const late = await gap(page, 'n'); await run(page, () => pn.remove());
  return [[late, 0], [await page.evaluate(() => Math.round(innerWidth - rect('n').right)), 0]];
});
check('a thumb on another edge than its panel stays', async () => {
  const page = await open(tall(3000) + PANEL);
  await run(page, async () => { const n = make('n', { 'data-panel-toggle': 'pn' }); n.classList.add('nds-fab-thumb'); await NDS.Fab.register(n, 'bottom'); });
  const before = await page.evaluate(() => rect('n').left); await page.click('#n'); await settle(page);
  return [[await page.evaluate(() => rect('n').left), before]];
});
check('Arabic: text and groups run right to left, the badge stays on the inner corner', async () => {
  const group = `<div id="grp" class="nds-btn-group nds-fab" data-fab-side="bottom" hidden>${['g1', 'g2'].map((id) => `<button type="button" id="${id}" class="nds-btn nds-primary nds-icon-only" aria-label="${id}"><i class="nds-icon"></i></button>`).join('')}</div>`;
  const page = await open(tall(3000) + '<button type="button" id="f" class="nds-btn nds-fab nds-primary" hidden><i class="nds-icon" id="icon"></i><span id="text">طلب جديد</span></button>' + group +
    ['left', 'right'].map((side) => fab(side, `data-fab-side="${side}"`, 'nds-fab-thumb').replace('</i>', `<span class="nds-badge" id="badge-${side}" data-count="3"></span></i>`)).join(''), { dir: 'rtl' });
  return [[await page.evaluate(() => [rect('icon').left > rect('text').left, rect('g1').left > rect('g2').left].join()), 'true,true'],
    [await page.evaluate(() => [shown('badge-left') && rect('badge-left').left > rect('left').left + rect('left').width / 2, shown('badge-right') && rect('badge-right').right < rect('right').left + rect('right').width / 2].join()), 'true,true']];
});
check('the gap in the bottom dock is on the left in both directions', async () => {
  const result = [];
  for (const dir of ['ltr', 'rtl']) {
    const page = await open(tall(3000) + fab('a', 'data-fab-side="bottom"') + fab('b', 'data-fab-side="bottom" data-fab-gap="lg"'), { dir });
    result.push([await page.evaluate(() => Math.round(rect('b').left - rect('a').right) > 32), true]);
  }
  return result;
});
check('register() takes an id', async () => {
  const page = await open(tall(3000) + fab('f'));
  await run(page, () => NDS.Fab.register('f', 'left'));
  return [[await docks(page), 'left:f']];
});

let next = 0, failed = 0;
await Promise.all([1, 2, 3, 4].map(async () => {
  while (next < cases.length) {
    const item = cases[next++];
    try { item.pairs = await item.fn(); } catch (e) { item.pairs = [[e.message.split('\n')[0], 'no error']]; }
  }
}));
for (const { name, pairs } of cases) {
  const bad = pairs.filter(([got, want]) => got !== want);
  if (bad.length) failed++;
  console.log(`${bad.length ? 'FAIL' : 'ok  '} ${name}${bad.map(([got, want]) => `\n       got  ${got}\n       want ${want}`).join('')}`);
}
if (pageErrors.length) console.log('PAGE ERRORS', [...new Set(pageErrors)].join(' | '));
console.log(`${ENGINE}: ${cases.length - failed}/${cases.length} pass`);
await browser.close();
process.exit(failed || pageErrors.length ? 1 : 0);
