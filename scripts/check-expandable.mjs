// Expandable: forms, nested boxes, links into the hidden part, Show Less, print, groups, events, --max-height, destroy.
//   node scripts/check-expandable.mjs       ENGINE=webkit for Safari
//   Serves its own pages with the bundles in assets/js and the CSS of a built site. No server needed.
//   SITE=<build dir>, default _site. OLD=<dir> serves old bundles from <dir> and old CSS from <dir>/css
import { launch, ENGINE } from './lib/browser.mjs';
import { existsSync, readFileSync } from 'node:fs';

const OLD = process.env.OLD;
const CSS = OLD ? `${OLD}/css` : `${process.env.SITE || '_site'}/assets/css`;
const TYPES = { js: 'text/javascript', css: 'text/css', json: 'application/json' };
const lines = (n) => Array.from({ length: n }, (_, i) => `<p style="height:40px;margin:0">line ${i}</p>`).join('');
const box = (id, inner, content = '', attributes = '') => `<div class="nds-expandable" id="${id}" ${attributes}><div class="nds-expandable-content" ${content}>${inner}</div></div>`;
const TARGET = lines(15) + '<input id="t">' + lines(10);

const browser = await launch();
const pageErrors = [];
async function open(body, { css = '', width = 1000, hash = '', wait = true } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 700 } });
  const page = await context.newPage();
  page.on('pageerror', (e) => { if (!/ResizeObserver loop/.test(e.message)) pageErrors.push(e.message); });
  await page.route('**/*', (r) => {
    const file = new URL(r.request().url()).pathname, name = file.split('/').pop();
    if (name === 'a.html') return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="/nds.critical.min.css"><link rel="stylesheet" href="/nds-main.min.css"><style>${css}</style></head><body><main>${body}</main><script src="/assets/js/nds-main.min.js"></script></body></html>` });
    const source = [name.endsWith('.css') ? `${CSS}/${name}` : `${OLD || 'assets/js'}/${name}`, file.slice(1)].find((f) => existsSync(f));
    return source ? r.fulfill({ contentType: TYPES[source.split('.').pop()], body: readFileSync(source) }) : r.fulfill({ body: '' });
  });
  await page.addInitScript(() => {
    window.events = [];
    for (const name of ['expanded', 'collapsed']) document.addEventListener('nds:expandable:' + name, (e) => events.push(`${name}:${e.target.id}`));
    window.instance = (id) => document.getElementById(id).ndsExpandable;
    window.button = (id) => [...document.getElementById(id).children].find((el) => el.matches('.nds-expand-btn'));
    // "open|closed|fits, height of the content, button label"
    window.look = (id) => {
      const el = document.getElementById(id), content = el.querySelector('.nds-expandable-content'), state = el.getAttribute('data-state') || '';
      return [/expanded/.test(state) ? 'open' : /expandable/.test(state) ? 'closed' : 'fits',
        content.clientHeight < content.scrollHeight ? 'cut' : 'whole', button(id)?.checkVisibility() ? button(id).textContent : 'no button'].join(' ');
    };
  });
  await page.goto('http://nds.test/a.html' + hash);
  await page.waitForFunction(() => window.NDS?.init?.ready);
  await page.evaluate(() => NDS.init.ready);
  if (wait) await page.waitForFunction(() => [...document.querySelectorAll('.nds-expandable')].every((el) => el.ndsExpandable?.getState().hasButton));
  await settle(page);
  return page;
}
// Past the 100ms measure debounce and a frame.
const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 250))));
const look = (page, id = 'x') => page.evaluate((id) => look(id), id);
const run = async (page, fn, arg) => { const result = await page.evaluate(fn, arg); await settle(page); return result; };
const inView = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }, id);
const CLOSED = 'closed cut Show More', OPEN = 'open whole Show Less', FITS = 'fits whole no button';

const cases = [];
const check = (name, fn) => cases.push({ name, fn }); // fn returns [got, want] pairs

check('Show More opens, Show Less closes', async () => {
  const page = await open(box('x', lines(20)));
  const first = await look(page);
  await page.click('.nds-expand-btn'); const opened = await look(page);
  await page.click('.nds-expand-btn');
  return [[first, CLOSED], [opened, OPEN], [await look(page), CLOSED], [await page.evaluate(() => events.join()), 'expanded:x,collapsed:x']];
});
check('Enter in a form sends the form', async () => {
  const page = await open(`<form id="f">${box('x', lines(20))}<input id="i"><button type="submit">Send</button></form>`);
  await page.evaluate(() => f.addEventListener('submit', (e) => { e.preventDefault(); events.push('sent'); }));
  await page.focus('#i'); await page.keyboard.press('Enter'); await settle(page);
  return [[await page.evaluate(() => events.join()), 'sent'], [await look(page), CLOSED]];
});
for (const [name, start, end] of [['', '', ''], [' in wrappers', '<div class="nds-block">', '</div>'], [' two wrappers deep', '<div><div>', '</div></div>']]) {
  check(`a nested box opens by itself${name}`, async () => {
    const wrap = (id, inner, content) => box(id, inner, content).replace('<div class="nds-expandable-content"', `${start}$&`).replace(/<\/div><\/div>$/, `</div>${end}</div>`);
    const page = await open(wrap('x', lines(6) + wrap('in', lines(20), 'style="--max-height:150px"') + wrap('fit', lines(2), '') + lines(2), ''));
    const mask = await page.evaluate(() => getComputedStyle(document.querySelector('#fit .nds-expandable-content')).maskImage);
    await run(page, () => instance('x').expand());
    const inner = await look(page, 'in');
    await run(page, () => instance('in').expand());
    return [[mask, 'none'], [await look(page), OPEN], [inner, CLOSED], [await look(page, 'in'), OPEN]];
  });
}
check('a link to the hidden part opens the box, target on screen', async () => {
  const page = await open(`<a id="go" href="#t">go</a>${lines(3)}${box('x', TARGET)}${lines(40)}`);
  await page.click('#go'); await settle(page);
  return [[await look(page), OPEN], [await inView(page, 't'), true], [await page.evaluate(() => events.join()), 'expanded:x']];
});
check('an address with a hash into the hidden part opens it', async () => {
  const page = await open(box('x', TARGET) + lines(40), { hash: '#t' });
  return [[await look(page), OPEN], [await inView(page, 't'), true]];
});
check('a smooth scroll to the hidden part ends on the target', async () => {
  const page = await open(lines(30) + box('x', TARGET) + lines(40));
  await page.evaluate(() => document.getElementById('t').scrollIntoView({ behavior: 'smooth' }));
  await page.waitForTimeout(2500);
  return [[await look(page), OPEN], [await inView(page, 't'), true]];
});
check('a target in a closed box inside a closed box shows', async () => {
  const page = await open(box('x', lines(12) + box('in', TARGET) + lines(4)));
  await run(page, () => document.getElementById('t').scrollIntoView());
  return [[await look(page), OPEN], [await look(page, 'in'), OPEN], [await inView(page, 't'), true]];
});
check('Show More on a tall box leaves the page where it is', async () => {
  const page = await open(box('x', lines(80)));
  await page.click('.nds-expand-btn'); await settle(page);
  return [[await look(page), OPEN], [await page.evaluate(() => scrollY), 0]];
});
check('Tab into the hidden part opens the box', async () => {
  const page = await open(`<button id="s">s</button>${box('x', TARGET)}${lines(40)}`);
  await page.focus('#s'); await page.keyboard.press('Tab'); await settle(page);
  return [[await page.evaluate(() => document.activeElement.id), 't'], [await look(page), OPEN], [await inView(page, 't'), true]];
});
check('inside a scroll area, the area scrolls, not the page', async () => {
  const page = await open(`<div id="area" style="height:400px;overflow-y:auto">${box('x', TARGET)}${lines(20)}</div>${lines(40)}`);
  await run(page, () => document.getElementById('t').scrollIntoView({ block: 'nearest' }));
  return [[await look(page), OPEN], [await inView(page, 't'), true], [await page.evaluate(() => [area.scrollTop > 0, scrollY].join()), 'true,0']];
});
check('Show Less keeps the button on screen', async () => {
  const page = await open(lines(5) + box('x', lines(80)) + lines(60));
  await run(page, () => instance('x').expand());
  await page.locator('.nds-expand-btn').scrollIntoViewIfNeeded(); await page.click('.nds-expand-btn'); await settle(page);
  return [[await page.evaluate(() => { const r = button('x').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), true]];
});
check('Show Less near the top does not move the page', async () => {
  const page = await open(box('x', lines(10)) + lines(60));
  await page.click('.nds-expand-btn'); const y = await page.evaluate(() => scrollY); await page.click('.nds-expand-btn'); await settle(page);
  return [[await page.evaluate(() => scrollY), y]];
});
check('print shows the whole text, no button', async () => {
  const page = await open(box('x', lines(20)));
  await page.emulateMedia({ media: 'print' });
  return [[await look(page), 'closed whole no button'], [await page.evaluate(() => getComputedStyle(document.querySelector('.nds-expandable-content')).maskImage), 'none']];
});
check('a box that fits stays out of its group, and starts closed when it grows', async () => {
  const page = await open(`<div class="nds-expand-all">${box('a', lines(20))}${box('b', lines(20))}${box('c', lines(2))}</div>`);
  await run(page, () => instance('a').expand());
  const group = await page.evaluate(() => [look('a'), look('b'), look('c'), events.sort().join()].join('|'));
  await run(page, () => document.querySelector('#c .nds-expandable-content').insertAdjacentHTML('beforeend', '<div style="height:600px"></div>'));
  return [[group, [OPEN, OPEN, FITS, 'expanded:a,expanded:b'].join('|')], [await look(page, 'c'), CLOSED]];
});
check('open content that shrinks to fit fires collapsed', async () => {
  const page = await open(box('x', lines(20)));
  await run(page, () => { instance('x').expand(); document.querySelectorAll('#x p').forEach((p, i) => i > 1 && p.remove()); });
  return [[await look(page), FITS], [await page.evaluate(() => events.join()), 'expanded:x,collapsed:x']];
});
check('expand() right after create() opens the box', async () => {
  const page = await open('<div id="host"></div>');
  await run(page, async (html) => { host.innerHTML = html; (await NDS.Expandable.create('x')).expand(); }, box('x', lines(20)));
  return [[await look(page), OPEN], [await page.evaluate(() => events.join()), 'expanded:x']];
});
check('expanded in the markup starts open', async () => {
  const page = await open(box('x', lines(20), '', 'data-state="expanded"'));
  const first = await look(page); await page.click('.nds-expand-btn');
  return [[first, OPEN], [await look(page), CLOSED]];
});
check('--max-height in a media query follows the width', async () => {
  const css = '#x{--max-height:600px}@media(max-width:700px){#x{--max-height:150px}}';
  const page = await open(box('x', lines(10)), { css });
  const wide = await look(page);
  await page.setViewportSize({ width: 500, height: 700 }); await settle(page); const narrow = await look(page);
  await page.setViewportSize({ width: 1000, height: 700 }); await settle(page);
  return [[wide, FITS], [narrow, CLOSED], [await look(page), FITS]];
});
check('refresh() puts back a dropped button', async () => {
  const page = await open(box('x', lines(20)));
  await run(page, () => { button('x').remove(); instance('x').refresh(); });
  const back = await look(page); await page.click('.nds-expand-btn');
  return [[back, CLOSED], [await look(page), OPEN]];
});
check('destroy() leaves the authored markup, create() starts it again', async () => {
  const html = box('x', lines(2)).replace('<div class="nds-expandable-content"', '<div class="w">$&') + '</div>';
  const page = await open(html);
  const clean = await page.evaluate(() => { instance('x').destroy(); return [document.querySelector('#x .nds-expandable-content').style.maxHeight, document.querySelector('.w').className, x.querySelector('button')].join('|'); });
  await run(page, async () => { document.querySelector('#x .nds-expandable-content').insertAdjacentHTML('beforeend', '<div style="height:600px"></div>'); await NDS.Expandable.create('x'); });
  return [[clean, '|w|'], [await look(page), CLOSED]];
});
check('create() with no content returns null', async () => {
  const page = await open('<div id="e"></div>' + box('x', lines(2)));
  return [[await page.evaluate(async () => (await NDS.Expandable.create('e')) === null), true]];
});
check('the open button covers no text', async () => {
  const page = await open(box('x', lines(20)));
  await run(page, () => instance('x').expand());
  return [[await page.evaluate(() => [...document.querySelectorAll('#x p')].pop().getBoundingClientRect().bottom <= button('x').getBoundingClientRect().top + 0.5), true]];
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
