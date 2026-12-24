// Accordion and Tabs: keys, repeated calls, destroy(), nested and missing parts, page and strip scrolling.
// Then both, Filter and Pagination without the browser's ariaX properties, as in Firefox before 119.
//   node scripts/check-accordion-tabs.mjs [baseUrl]    ENGINE=webkit for Safari
//   Serves the bundles in assets/js; OLD_JS=<dir> serves those in <dir>, to prove a case fails on an older build
import { launch, ENGINE } from './lib/browser.mjs';
import { existsSync, readFileSync } from 'node:fs';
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
await page.goto(`${BASE}/components/accordion.html`, { waitUntil: 'load' });
await page.waitForFunction(() => window.NDS?.init?.mount);
await page.evaluate(async () => {
  await NDS.loadBundle('delegated'); await NDS.loadBundle('extras');
  await NDS.init.ready;
  window.nap = (ms) => new Promise((r) => setTimeout(r, ms));
  window.$ = (s) => document.querySelector('#at ' + s);
  window.item = (i, open, attrs = '') => `<div class="nds-accordion-item"><h3 class="nds-accordion-header"><button type="button" class="nds-btn nds-subtle nds-menu-btn nds-accordion-btn" ${attrs} aria-expanded="${!!open}" ${open ? 'data-state="open"' : ''}><span class="nds-accordion-title">T${i}</span></button></h3><div class="nds-accordion-collapse" ${open ? 'data-state="open"' : ''}><div class="nds-accordion-content"><div class="nds-accordion-body">Body ${i}</div></div></div></div>`;
  window.acc = (...items) => `<div class="nds-accordion">${items.join('')}</div>`;
  window.tabs = (n, { disabled = -1, panels = n, bare = false, first = 'P0' } = {}) => `<div class="nds-tabs"><div class="${bare ? '' : 'nds-tab-list-container nds-scroll-more'}"><nav class="nds-tab-list nds-scroll-more-content" role="tablist">${[...Array(n)].map((_, i) => `<button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="${!i}" ${i === disabled ? 'disabled' : ''}><span class="nds-label">Long tab ${i}</span></button>`).join('')}</nav></div><div class="nds-tab-content">${[...Array(panels)].map((_, i) => `<div class="nds-tab-panel" role="tabpanel" ${i ? 'hidden' : ''}><div>${i ? 'P' + i : first}</div></div>`).join('')}</div></div>`;
  window.setup = async (html) => {
    document.querySelector('#at')?.remove();
    const host = document.createElement('div');
    host.id = 'at'; host.innerHTML = html;
    window.ev = [];
    ['nds:accordion:opened', 'nds:accordion:closed', 'nds:tabs:change'].forEach((n) => host.addEventListener(n, (e) => ev.push(n.split(':')[2] + (e.detail.index ?? e.detail.tabIndex))));
    host.addEventListener('click', () => ev.push('click'));
    document.querySelector('main').prepend(host);
    scrollTo({ top: 0, behavior: 'instant' });
    await NDS.init.mount(host); await nap(150);
  };
});

let fails = 0;
const check = async (name, want, run) => {
  let got;
  try { got = await run(); } catch (e) { got = e.message.split('\n')[0]; }
  const pass = JSON.stringify(got) === JSON.stringify(want);
  if (!pass) fails++;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `\n      want ${JSON.stringify(want)}, got ${JSON.stringify(got)}`}`);
};
const inPage = (fn) => page.evaluate(fn);
const focusText = () => inPage(() => document.activeElement.textContent.trim());

await check('accordion: a click opens, a second one closes', ['click', 'opened1', 'click', 'closed1'], async () => {
  await inPage(() => setup(acc(item(0), item(1))));
  const btn = page.locator('#at .nds-accordion-btn').nth(1);
  await btn.click(); await page.waitForTimeout(400); await btn.click(); await page.waitForTimeout(400);
  return inPage(() => ev);
});
await check('accordion: openItem() closes the open one, and all stay open with always-open', [['closed0', 'opened1'], ['opened1']], () => inPage(async () => {
  await setup(acc(item(0, 1), item(1))); $('.nds-accordion').ndsAccordion.openItem(1); await nap(400);
  const one = [...ev].sort();
  await setup(acc(item(0, 1), item(1)).replace('class="nds-accordion"', 'class="nds-accordion" data-state="always-open"')); $('.nds-accordion').ndsAccordion.openItem(1); await nap(400);
  return [one, ev];
}));
await check('accordion: opening an open item or closing a closed one does nothing', ['open', null, []], () => inPage(async () => {
  await setup(acc(item(0, 1), item(1)));
  const a = $('.nds-accordion').ndsAccordion, c = document.querySelectorAll('#at .nds-accordion-collapse');
  a.openItem(0); a.closeItem(1);
  const now = [c[0].getAttribute('data-state'), c[1].getAttribute('data-state')];
  await nap(400); return [...now, ev];
}));
await check('accordion: destroy() during a close leaves no findable item', null, () => inPage(async () => {
  await setup(acc(item(0, 1))); const a = $('.nds-accordion').ndsAccordion;
  a.closeItem(0); a.destroy(); await nap(400);
  return $('.nds-accordion-collapse').getAttribute('hidden');
}));
await check('accordion: openAll() leaves the page where it is', [0, 12], () => inPage(async () => {
  await setup(acc(...[...Array(12)].map((_, i) => item(i))) + '<div style="height:2000px"></div>');
  document.querySelectorAll('#at .nds-accordion-btn')[8].scrollIntoView({ block: 'start', behavior: 'instant' }); await nap(150);
  // Scroll calls, not scrollY: scroll anchoring moves that by itself.
  let calls = 0; const real = window.scrollTo; window.scrollTo = () => { calls++; };
  $('.nds-accordion').ndsAccordion.openAll(); await nap(500); window.scrollTo = real;
  return [calls, $('.nds-accordion').ndsAccordion.getOpenItems().length];
}));
await check('accordion: a heading pulled above the nav still scrolls back', 1, () => inPage(async () => {
  await setup(acc(item(0), item(1)) + '<div style="height:3000px"></div>');
  scrollTo({ top: 1200, behavior: 'instant' }); await nap(150);
  let calls = 0; const real = window.scrollTo; window.scrollTo = () => { calls++; };
  $('.nds-accordion').ndsAccordion.openItem(0); await nap(500); window.scrollTo = real; return calls;
}));
await check('accordion in a closed tab: openItem() does not scroll the page', [0, 'opened0'], () => inPage(async () => {
  await setup(tabs(2).replace('<div>P1</div>', acc(item(0))) + '<div style="height:3000px"></div>');
  scrollTo({ top: 900, behavior: 'instant' }); await nap(150);
  let calls = 0; const real = window.scrollTo; window.scrollTo = () => { calls++; };
  $('.nds-accordion').ndsAccordion.openItem(0); await nap(500); window.scrollTo = real; return [calls, ev[0]];
}));
await check('accordion: arrows step over a disabled button and a hidden item, and wrap', ['T3', 'T0', 'T3'], async () => {
  await inPage(async () => { await setup(acc(item(0), item(1, 0, 'disabled'), item(2), item(3), item(4))); const all = document.querySelectorAll('#at .nds-accordion-item'); all[2].hidden = all[4].hidden = true; });
  await page.focus('#at .nds-accordion-btn');
  const got = [];
  for (const key of ['ArrowDown', 'ArrowDown', 'End']) { await page.keyboard.press(key); got.push(await focusText()); }
  return got;
});
await check('both: browser shortcuts pass, plain keys do not', [false, false, false, true, true], () => inPage(async () => {
  await setup(acc(item(0), item(1)) + tabs(3));
  const sent = (el, key, opts) => { const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...opts }); el.dispatchEvent(e); return e.defaultPrevented; };
  const a = $('.nds-accordion-btn'), t = $('.nds-tab');
  return [sent(a, 'End', { ctrlKey: true }), sent(t, 'ArrowLeft', { altKey: true }), sent(t, 'ArrowLeft', { metaKey: true }), sent(a, 'End'), sent(t, 'ArrowLeft')];
}));
for (const key of ['Enter', 'Space']) await check(`both: ${key} opens once and sends a click`, ['click', 'opened0', 'click', 'change1'], async () => {
  await inPage(() => setup(acc(item(0)) + tabs(2)));
  await page.focus('#at .nds-accordion-btn'); await page.keyboard.press(key); await page.waitForTimeout(400);
  await inPage(() => document.querySelectorAll('#at .nds-tab')[1].focus()); await page.keyboard.press(key);
  // The tab switches in its own click listener, before the click reaches the host.
  return inPage(() => { const [a, b, ...rest] = ev; return [a, b, ...rest.sort().reverse()]; });
});
await page.emulateMedia({ reducedMotion: 'reduce' });
await check('accordion: a held Enter toggles once with reduced motion', ['opened0'], async () => {
  await inPage(() => setup(acc(item(0))));
  await page.focus('#at .nds-accordion-btn');
  for (let i = 0; i < 4; i++) await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  return inPage(() => ev.filter((e) => e !== 'click'));
});
await page.emulateMedia({ reducedMotion: 'no-preference' });

await check('tabs: a click switches', ['change1', 1, 'P1'], async () => {
  await inPage(() => setup(tabs(3))); await page.locator('#at .nds-tab').nth(1).click();
  return inPage(() => { const t = $('.nds-tabs').ndsTabs; return [ev.find((e) => e !== 'click'), t.getActiveTabIndex(), t.getActivePanel().textContent]; });
});
await check('tabs: destroy() keeps the look, init() starts them again', [true, 'change1'], () => inPage(async () => {
  await setup(tabs(3)); const root = $('.nds-tabs'), look = () => getComputedStyle($('.nds-label')).color + getComputedStyle($('.nds-tab-panel > div')).color;
  const before = look(); root.ndsTabs.destroy(); await nap(300);
  const same = before === look(); NDS.Tabs.init(); document.querySelectorAll('#at .nds-tab')[1].click();
  return [same, ev.filter((e) => e !== 'click').join()];
}));
await check('tabs: a second destroy() on the old instance leaves the new one', true, () => inPage(async () => {
  await setup(tabs(3)); const root = $('.nds-tabs'), old = root.ndsTabs; old.destroy(); const next = NDS.Tabs.create(root); old.destroy();
  return root.ndsTabs === next;
}));
await check('tabs: no panel or a bad index keeps the open tab', [0, 1, []], () => inPage(async () => {
  await setup(tabs(3, { panels: 2 })); const t = $('.nds-tabs').ndsTabs;
  [2, NaN, 1.5, -1, 9].forEach((i) => t.goTo(i));
  return [t.getActiveTabIndex(), document.querySelectorAll('#at .nds-tab[aria-selected="true"]').length, ev];
}));
await check('tabs: a selected tab with no panel falls back to the first', [0, 1], () => inPage(async () => {
  await setup(tabs(3, { panels: 2 }).replace('aria-selected="true"', 'aria-selected="x"').replace(/aria-selected="false"(?![\s\S]*aria-selected="false")/, 'aria-selected="true"'));
  return [$('.nds-tabs').ndsTabs.getActiveTabIndex(), document.querySelectorAll('#at .nds-tab[aria-selected="true"]').length];
}));
await check('tabs: arrows step over a disabled tab', 'Long tab 2', async () => {
  await inPage(() => setup(tabs(4, { disabled: 1 }))); await page.focus('#at .nds-tab');
  await page.keyboard.press(await inPage(() => (NDS.isRtl ? 'ArrowLeft' : 'ArrowRight')));
  return focusText();
});
await check('tabs: one tab stop after goTo()', [-1, 0, -1, -1], async () => {
  await inPage(() => setup(tabs(4))); await page.focus('#at .nds-tab');
  await page.keyboard.press('End');
  return inPage(() => { $('.nds-tabs').ndsTabs.goTo(1); return [...document.querySelectorAll('#at .nds-tab')].map((t) => t.tabIndex); });
});
for (const dir of ['ltr', 'rtl']) await check(`tabs: goTo() scrolls the strip to the tab, not the page (${dir})`, [true, 0], async () => {
  await page.evaluate((d) => { document.documentElement.dir = d; }, dir);
  const got = await inPage(async () => {
    await setup('<div style="height:2000px"></div><div style="width:400px">' + tabs(14) + '</div>');
    $('.nds-tabs').ndsTabs.goTo(12); await nap(900);
    const list = $('.nds-tab-list').getBoundingClientRect(), tab = $('.nds-tabs').ndsTabs.getActiveTab().getBoundingClientRect();
    return [tab.left >= list.left && tab.right <= list.right, scrollY];
  });
  await inPage(() => { document.documentElement.dir = 'ltr'; });
  return got;
});
await check('tabs: a scrolling strip in a panel does not hold the wheel of a bare outer strip', [false, true], () => inPage(async () => {
  await setup('<div style="width:400px">' + tabs(2, { bare: true, first: tabs(14) }) + '</div>');
  const wheel = (el) => { const e = new WheelEvent('wheel', { deltaY: 50, bubbles: true, cancelable: true }); el.dispatchEvent(e); return e.defaultPrevented; };
  const lists = document.querySelectorAll('#at .nds-tab-list'); return [wheel(lists[0]), wheel(lists[1])];
}));

// Last: the page loses the properties for good, as Firefox before 119 has none.
await check('both: without the ariaExpanded and ariaSelected properties', ['open', 'closed0', 1], () => inPage(async () => {
  for (const p of ['ariaExpanded', 'ariaSelected', 'ariaCurrent']) delete Element.prototype[p];
  await setup(acc(item(0, 1)) + tabs(2).replace('aria-selected="true"', 'aria-selected="x"').replace('aria-selected="false"', 'aria-selected="true"'));
  const start = $('.nds-accordion-collapse').getAttribute('data-state');
  $('.nds-accordion-btn').click(); await nap(400);
  return [start, ev.filter((e) => e !== 'click').join(), $('.nds-tabs').ndsTabs.getActiveTabIndex()];
}));

await check('pagination: Next moves the current page', ['2', 1, '3', 1], () => inPage(async () => {
  const button = (inner, attrs = '') => `<button type="button" class="nds-btn nds-subtle nds-indicator" ${attrs}><span class="nds-label">${inner}</span></button>`;
  await setup(`<nav class="nds-pagination" aria-label="t"><ul class="nds-pagination-list">
    <li class="nds-pagination-item nds-pagination-prev">${button('Prev')}</li>
    ${[1, 2, 3].map((n) => `<li class="nds-pagination-item">${button(n, n === 1 ? 'aria-current="page"' : '')}</li>`).join('')}
    <li class="nds-pagination-item nds-pagination-next">${button('Next')}</li></ul></nav>`);
  const got = [];
  for (let i = 0; i < 2; i++) {
    $('.nds-pagination-next button').click(); await nap(100);
    const now = document.querySelectorAll('#at [aria-current="page"]'); got.push(now[0]?.textContent.trim(), now.length);
  }
  return got;
}));
await check('filter: clearing the option search keeps a group the user opened', [['true', 'true'], ['true', 'false']], () => inPage(async () => {
  const group = (n) => `<div data-filter="${n}" data-filter-type="checkbox" data-filter-accordion data-filter-legend="${n}"></div>`;
  await setup(`<div class="nds-dropmenu nds-filter" data-search data-filter-target="at-items"><button class="nds-btn nds-dropmenu-trigger" type="button"><span class="nds-label">Filter</span></button>
    <div class="nds-dropmenu-menu" hidden><div class="nds-dropmenu-scroll">${group('sector')}${group('city')}</div></div></div>
    <ul id="at-items" class="nds-list" data-filter-items="nds-card">${['one', 'two'].map((v) => `<li class="nds-card"><span data-filter="sector">sector ${v}</span><span data-filter="city">city ${v}</span></li>`).join('')}</ul>`);
  $('.nds-dropmenu-trigger').click(); await nap(900);
  const heads = [...document.querySelectorAll('#at .nds-accordion-btn')], look = () => heads.map((h) => h.getAttribute('aria-expanded'));
  heads[0].click(); await nap(400);
  const box = $('.nds-dropmenu-search input'), type = async (v) => { box.value = v; box.dispatchEvent(new Event('input', { bubbles: true })); await nap(400); return look(); };
  return [await type('one'), await type('')];
}));

if (errors.length) { fails++; console.log('FAIL  no page errors\n      ' + errors.join('\n      ')); }
console.log(`${ENGINE}: ${fails ? fails + ' failed' : 'all passed'}`);
await browser.close();
process.exit(fails ? 1 : 0);
