// Main Navigation menus and drawer on a doc page: where each menu opens, what it covers, and how it closes.
// Desktop: the mega menus, the full-width search menu, the .nds-fit menu, a swap, an outside click, page scroll.
// Phone: the pinned search in the minimal bar, the drawer, the accordion inside it.
//   node scripts/check-mainnav.mjs [baseUrl]    ENGINE=webkit for Safari · TIMING=1 adds click cost at CPU x6.6 (Chromium)
import { launch, cdp, ENGINE } from './lib/browser.mjs';
const BASE = (process.argv[2] || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const URL = `${BASE}/templates/content-template.html`; // the placeholder nav: a docs page has no menus
const TIMING = !!process.env.TIMING && ENGINE === 'chromium';
const browser = await launch();
let fails = 0;
const ok = (name, pass, detail = '') => { if (!pass) fails++; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`); };

async function open(dev) {
  const ctx = await browser.newContext(dev);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => { if (!/ResizeObserver loop/.test(e.message)) errors.push(e.message); });
  await page.route('**/nds-cookies.min.js*', (r) => r.fulfill({ body: '', contentType: 'text/javascript' }));
  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForFunction(() => window.NDS?.MainNav);
  await page.waitForTimeout(1500);
  // The first two menus of the primary list.
  await page.evaluate(() => [...document.querySelectorAll('.nds-nav-primary > .nds-has-menu')].slice(0, 2).forEach((li, i) => { li.dataset.check = 'p' + (i + 1); }));
  return { ctx, page, errors, wait: (ms = 600) => page.waitForTimeout(ms) };
}

// The menu of the n-th .nds-has-menu matching sel, and where it sits.
const probe = (page, sel) => page.evaluate((sel) => {
  const dd = document.querySelector(sel);
  const menu = dd?.querySelector('.nds-nav-menu');
  if (!menu) return null;
  const r = menu.getBoundingClientRect(), c = (menu.querySelector('.nds-nav-menu-content') || menu).getBoundingClientRect();
  const nav = document.querySelector('.nds-main-nav').getBoundingClientRect();
  const t = dd.querySelector('.nds-nav-link').getBoundingClientRect();
  const cx = c.left + c.width / 2, cy = c.top + Math.min(c.height / 2, 40);
  const hit = document.elementFromPoint(cx, cy);
  return {
    shown: getComputedStyle(menu).display !== 'none' && c.height > 0,
    top: Math.round(r.top), navBottom: Math.round(nav.bottom), left: Math.round(c.left), right: Math.round(c.right), width: Math.round(c.width),
    vw: document.documentElement.clientWidth, triggerCenter: Math.round(t.left + t.width / 2), center: Math.round(c.left + c.width / 2),
    onTop: !!hit && menu.contains(hit), expanded: dd.querySelector('.nds-nav-link').getAttribute('aria-expanded'),
    dimmed: !!document.querySelector('.nds-backdrop[data-state~="active"]'),
  };
}, sel);

const P1 = '[data-check="p1"]';
const P2 = '[data-check="p2"]';
const SEARCH = '.nds-has-menu.nds-search';
const FIT = '.nds-has-menu:has(> .nds-nav-menu.nds-fit)';
const timings = {};

// The slowest event-timing entry of the next click on sel, at CPU x6.6.
async function timedClick(page, sel, label) {
  if (!TIMING) return page.click(sel);
  const s = await cdp(page);
  await s.send('Emulation.setCPUThrottlingRate', { rate: 6.6 });
  await page.evaluate(() => { window.__ev = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (e.name === 'click' || e.name === 'pointerup') window.__ev = Math.max(window.__ev, e.duration); })).observe({ type: 'event', durationThreshold: 16, buffered: false }); });
  await page.click(sel);
  await page.waitForTimeout(1500);
  timings[label] = Math.round(await page.evaluate(() => window.__ev));
  await s.send('Emulation.setCPUThrottlingRate', { rate: 1 });
}

// ── Desktop ──
{
  const { ctx, page, errors, wait } = await open({ viewport: { width: 1280, height: 800 } });
  await timedClick(page, `${P1} > .nds-nav-link`, 'desktop menu open');
  await wait();
  let m = await probe(page, P1);
  ok('desktop: a mega menu opens under the bar, full width, on top, page dimmed',
    m.shown && Math.abs(m.top - m.navBottom) <= 2 && m.width >= m.vw - 2 && m.onTop && m.expanded === 'true' && m.dimmed, JSON.stringify(m));
  await page.click(`${P2} > .nds-nav-link`);
  await wait(1200);
  const a = await probe(page, P1), b = await probe(page, P2);
  ok('desktop: a second menu replaces the first', !a.shown && b.shown && b.onTop, JSON.stringify({ a: a.shown, b }));
  await page.evaluate(() => scrollBy(0, 300));
  await wait(300);
  m = await probe(page, P2);
  ok('desktop: page scroll keeps the menu under the sticky bar', m.shown && Math.abs(m.top - m.navBottom) <= 2, JSON.stringify(m));
  await page.mouse.click(640, 780);
  await wait();
  m = await probe(page, P2);
  ok('desktop: an outside click closes it and the dim layer', !m.shown && m.expanded === 'false' && !m.dimmed, JSON.stringify(m));
  await page.evaluate(() => scrollTo(0, 0));
  await wait(300);
  await page.click(`${SEARCH} > .nds-nav-link`);
  await wait();
  m = await probe(page, SEARCH);
  ok('desktop: the search menu opens full width', m.shown && m.width >= m.vw - 2 && m.onTop, JSON.stringify(m));
  await page.click(`${SEARCH} input`);
  await wait(300);
  ok('desktop: a click in the search field keeps it open', (await probe(page, SEARCH)).shown);
  await page.click(`${SEARCH} > .nds-nav-link`);
  await wait();
  await page.click(`${FIT} > .nds-nav-link`);
  await wait();
  m = await probe(page, FIT);
  ok('desktop: a .nds-fit menu sits under its trigger, inside the screen',
    m.shown && m.onTop && m.left >= 0 && m.right <= m.vw && (Math.abs(m.center - m.triggerCenter) <= 2 || m.left <= 20 || m.right >= m.vw - 20), JSON.stringify(m));
  await page.click(`${FIT} > .nds-nav-link`);
  await wait();
  ok('desktop: its trigger closes it', !(await probe(page, FIT)).shown);

  await page.click(`${P1} > .nds-nav-link`);
  await wait();
  await page.click(`${P2} > .nds-nav-link`);
  await page.evaluate(() => NDS.MainNav.closeMenus());
  await wait(1200);
  m = await probe(page, P2);
  ok('desktop: closeMenus() during a menu switch leaves both closed, no dim layer', !(await probe(page, P1)).shown && !m.shown && !m.dimmed, JSON.stringify(m));
  await page.click(`${P1} > .nds-nav-link`);
  await wait();
  ok('desktop: destroy() with a menu open leaves nothing in the top layer', await page.evaluate(() => {
    NDS.MainNav.destroy();
    const left = document.querySelectorAll('.nds-main-nav :popover-open').length;
    NDS.MainNav.init();
    return left === 0;
  }));
  ok('desktop: no page errors', !errors.length, errors.join(' | '));
  await ctx.close();
}

// ── Phone ──
{
  const { ctx, page, errors, wait } = await open({ viewport: { width: 390, height: 844 }, isMobile: ENGINE === 'chromium' ? true : undefined, hasTouch: true });
  await timedClick(page, `.nds-nav-minimal ${SEARCH} > .nds-nav-link`, 'phone pinned menu open');
  await wait();
  let m = await probe(page, `.nds-nav-minimal ${SEARCH}`);
  ok('phone: the pinned search opens under the bar, full width, on top', m.shown && Math.abs(m.top - m.navBottom) <= 2 && m.width >= m.vw - 2 && m.onTop, JSON.stringify(m));
  await page.click(`.nds-nav-minimal ${SEARCH} > .nds-nav-link`);
  await wait();
  ok('phone: its trigger closes it', !(await probe(page, `.nds-nav-minimal ${SEARCH}`)).shown);
  await timedClick(page, '.nds-nav-toggler', 'phone drawer open');
  await wait();
  const drawer = await page.evaluate(() => { const c = document.getElementById('nds-nav-collapse'); return c.getAttribute('data-state') || ''; });
  ok('phone: the toggler opens the drawer', /open/.test(drawer), drawer);
  await page.click(`${P1} > .nds-nav-link`);
  await wait();
  m = await page.evaluate((sel) => {
    const menu = document.querySelector(sel + ' .nds-nav-menu'), d = document.getElementById('nds-nav-collapse').getBoundingClientRect(), r = menu.getBoundingClientRect();
    return { h: Math.round(r.height), inDrawer: r.top >= d.top - 1 && r.top < d.bottom, popover: menu.matches(':popover-open') };
  }, P1);
  ok('phone: a drawer sub-menu opens inline, inside the drawer', m.h > 0 && m.inDrawer && !m.popover, JSON.stringify(m));
  await page.click('.nds-nav-toggler');
  await wait(1200);
  ok('phone: the toggler closes the drawer', !/open/.test(await page.evaluate(() => document.getElementById('nds-nav-collapse').getAttribute('data-state') || '')));
  await page.click('.nds-nav-toggler');
  await wait();
  await page.click(`.nds-nav-minimal ${SEARCH} > .nds-nav-link`);
  await page.evaluate(() => NDS.MainNav.closeMenus());
  await wait(1500);
  m = await probe(page, `.nds-nav-minimal ${SEARCH}`);
  ok('phone: closeMenus() while the drawer hands off to a menu leaves it closed, no dim layer', !m.shown && !m.dimmed, JSON.stringify(m));
  ok('phone: no page errors', !errors.length, errors.join(' | '));
  await ctx.close();
}

// ── Calls that land while something still moves: the last one wins, and the dim layer follows what is open ──
// Each case starts on a fresh page. t: the in-page helpers below.
async function sequence(name, dev, run, expect) {
  const { ctx, page, errors } = await open(dev);
  await page.exposeFunction('resizeTo800', () => page.setViewportSize({ width: 800, height: 800 }));
  await page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    window.t = {
      wait: (ms) => new Promise((r) => setTimeout(r, ms)),
      tap: () => q('.nds-nav-toggler button').click(),
      link: (n) => q(`[data-check="p${n}"] > .nds-nav-link`),
      escape: () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })),
      fresh: async () => new DOMParser().parseFromString(await (await fetch(location.href)).text(), 'text/html').querySelector('.nds-main-nav'),
      read: () => ({
        drawer: NDS.state.has(q('#nds-nav-collapse'), 'open'),
        expanded: q('.nds-nav-toggler button').getAttribute('aria-expanded') === 'true',
        menus: [...document.querySelectorAll('.nds-main-nav .nds-has-menu[data-state~="open"]')].map((li) => li.dataset.check || 'other').join(),
        dim: !!q('.nds-backdrop[data-state~="active"]'), lock: document.body.hasAttribute('data-nds-scroll-lock'),
      }),
    };
  });
  const got = await page.evaluate(run);
  const bad = Object.keys(expect).filter((k) => got[k] !== expect[k]);
  ok(name, !bad.length && !errors.length, bad.length || errors.length ? JSON.stringify(got) + errors.join(' | ') : '');
  await ctx.close();
}
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true };
const DESKTOP = { viewport: { width: 1280, height: 800 } };
const DRAWER_OPEN = { drawer: true, expanded: true, dim: true, lock: true };
const ALL_CLOSED = { drawer: false, expanded: false, menus: '', dim: false, lock: false };

await sequence('phone: a double tap on an open drawer reopens it, dimmed', PHONE, async () => {
  t.tap(); await t.wait(700); t.tap(); await t.wait(50); t.tap(); await t.wait(1000); return t.read();
}, DRAWER_OPEN);
await sequence('phone: Escape closes a drawer reopened by a double tap', PHONE, async () => {
  t.tap(); await t.wait(700); t.tap(); await t.wait(50); t.tap(); await t.wait(1000); t.escape(); await t.wait(700); return t.read();
}, ALL_CLOSED);
await sequence('phone: open(), close(), open() ends open', PHONE, async () => {
  NDS.MainNav.open(); NDS.MainNav.close(); NDS.MainNav.open(); await t.wait(1400); return t.read();
}, DRAWER_OPEN);
await sequence('phone: close(), open(), close() ends closed', PHONE, async () => {
  NDS.MainNav.open(); await t.wait(700); NDS.MainNav.close(); NDS.MainNav.open(); NDS.MainNav.close(); await t.wait(1400); return t.read();
}, ALL_CLOSED);
await sequence('phone: open() cancels a close that still waits on a sub-menu', PHONE, async () => {
  t.tap(); await t.wait(700); t.link(1).click(); await t.wait(700); NDS.MainNav.close(); await t.wait(50); NDS.MainNav.open(); await t.wait(1400); return t.read();
}, DRAWER_OPEN);
await sequence('phone: closeMenus() as a pinned menu hands off to the drawer leaves no dim layer', PHONE, async () => {
  NDS.MainNav.openMenu(document.querySelector('.nds-nav-minimal .nds-search')); await t.wait(700);
  NDS.MainNav.open(); await t.wait(50); NDS.MainNav.closeMenus(); await t.wait(1200); return t.read();
}, ALL_CLOSED);
await sequence('phone: close() as a pinned menu hands off to the drawer leaves all closed', PHONE, async () => {
  NDS.MainNav.openMenu(document.querySelector('.nds-nav-minimal .nds-search')); await t.wait(700);
  NDS.MainNav.open(); await t.wait(50); NDS.MainNav.close(); await t.wait(1200); return t.read();
}, ALL_CLOSED);
await sequence('phone: three taps on a pinned menu while the drawer slides shut leave all closed', PHONE, async () => {
  const search = document.querySelector('.nds-nav-minimal .nds-search > .nds-nav-link');
  t.tap(); await t.wait(700); for (let i = 0; i < 3; i++) { search.click(); await t.wait(30); } await t.wait(1400); return t.read();
}, ALL_CLOSED);
await sequence('phone: open() then close() as the drawer hands off to a pinned menu leaves all closed', PHONE, async () => {
  t.tap(); await t.wait(700); NDS.MainNav.openMenu(document.querySelector('.nds-nav-minimal .nds-search')); NDS.MainNav.open(); NDS.MainNav.close(); await t.wait(1400); return t.read();
}, ALL_CLOSED);
await sequence('phone: two taps on a pinned menu that hands off to the drawer leave all closed', PHONE, async () => {
  const search = document.querySelector('.nds-nav-minimal .nds-search > .nds-nav-link');
  search.click(); await t.wait(700); t.tap(); await t.wait(30); search.click(); await t.wait(30); search.click(); await t.wait(1400); return t.read();
}, ALL_CLOSED);
await sequence('phone: open() right after a nav swap opens the new drawer', PHONE, async () => {
  const fresh = await t.fresh(); t.tap(); await t.wait(700); t.link(1).click(); await t.wait(700); NDS.MainNav.close();
  document.querySelector('.nds-main-nav').replaceWith(document.adoptNode(fresh)); NDS.MainNav.init(); NDS.MainNav.open(); await t.wait(1400); return t.read();
}, DRAWER_OPEN);
await sequence('phone: a modal that opens drops a queued reopen of the drawer', PHONE, async () => {
  t.tap(); await t.wait(700); t.tap(); await t.wait(50); t.tap();
  document.dispatchEvent(new CustomEvent('nds:modal:opened')); await t.wait(1200); return t.read();
}, ALL_CLOSED);
await sequence('phone: a nav replaced under an open drawer leaves no dim layer', PHONE, async () => {
  const fresh = await t.fresh(); t.tap(); await t.wait(700);
  document.querySelector('.nds-main-nav').replaceWith(document.adoptNode(fresh)); NDS.MainNav.init(); await t.wait(700); return t.read();
}, ALL_CLOSED);
await sequence('phone: a replaced nav opens its drawer', PHONE, async () => {
  const fresh = await t.fresh(); t.tap(); await t.wait(700);
  document.querySelector('.nds-main-nav').replaceWith(document.adoptNode(fresh)); NDS.MainNav.init(); await t.wait(700); t.tap(); await t.wait(700); return t.read();
}, DRAWER_OPEN);
await sequence('phone: a same-page link under an open sub-menu scrolls to its target', PHONE, async () => {
  const target = document.createElement('div'); target.id = 'nav-check-target'; target.style.height = '2000px'; document.querySelector('main, footer').append(target);
  const a = document.querySelector('.nds-nav-primary > li:not(.nds-has-menu) > a'); a.setAttribute('href', '#nav-check-target');
  t.tap(); await t.wait(700); t.link(1).click(); await t.wait(700); a.click(); await t.wait(3000);
  return { ...t.read(), hash: location.hash, atTarget: Math.abs(target.getBoundingClientRect().top) < 200 };
}, { ...ALL_CLOSED, hash: '#nav-check-target', atTarget: true });
await sequence('phone: a same-page link in a plain drawer scrolls to its target', PHONE, async () => {
  const target = document.createElement('div'); target.id = 'nav-check-target'; target.style.height = '2000px'; document.querySelector('main, footer').append(target);
  const a = document.querySelector('.nds-nav-primary > li:not(.nds-has-menu) > a'); a.setAttribute('href', '#nav-check-target');
  t.tap(); await t.wait(700); a.click(); await t.wait(3000);
  return { ...t.read(), hash: location.hash, atTarget: Math.abs(target.getBoundingClientRect().top) < 200 };
}, { ...ALL_CLOSED, hash: '#nav-check-target', atTarget: true });
await sequence('desktop: a same-page link scrolls with nothing open', DESKTOP, async () => {
  const target = document.createElement('div'); target.id = 'nav-check-target'; target.style.height = '2000px'; document.querySelector('main, footer').append(target);
  const a = document.querySelector('.nds-nav-primary > li:not(.nds-has-menu) > a'); a.setAttribute('href', '#nav-check-target');
  a.click(); await t.wait(2500); return { hash: location.hash, atTarget: Math.abs(target.getBoundingClientRect().top) < 200 };
}, { hash: '#nav-check-target', atTarget: true });
await sequence('desktop: a click with a modifier key on a same-page link stays with the browser', DESKTOP, async () => {
  const target = document.createElement('div'); target.id = 'nav-check-target'; document.querySelector('main, footer').append(target);
  const a = document.querySelector('.nds-nav-primary > li:not(.nds-has-menu) > a'); a.setAttribute('href', '#nav-check-target');
  let taken = 0;
  document.addEventListener('click', (e) => { if (e.defaultPrevented) taken++; e.preventDefault(); }); // no real new tab
  ['ctrlKey', 'metaKey', 'shiftKey', 'altKey'].forEach((key) => a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, [key]: true })));
  await t.wait(300); return { taken, hash: location.hash };
}, { taken: 0, hash: '' });
await sequence('phone: a route change while the drawer closes keeps the link hash off the new address', PHONE, async () => {
  const target = document.createElement('div'); target.id = 'nav-check-target'; document.querySelector('main, footer').append(target);
  const a = document.querySelector('.nds-nav-primary > li:not(.nds-has-menu) > a'); a.setAttribute('href', '#nav-check-target');
  t.tap(); await t.wait(700); a.click(); history.pushState({}, '', '?route=2'); await t.wait(1400);
  return { ...t.read(), hash: location.hash };
}, { ...ALL_CLOSED, hash: '' });
await sequence('desktop to phone: a breakpoint crossing during a menu switch leaves all closed', DESKTOP, async () => {
  t.link(1).click(); await t.wait(700); t.link(2).click(); await resizeTo800(); await t.wait(1400); return t.read();
}, ALL_CLOSED);
await sequence('desktop to phone: a breakpoint crossing drops a menu queued behind a closing one', DESKTOP, async () => {
  t.link(1).click(); await t.wait(700); NDS.MainNav.closeMenus(); t.link(2).click(); await resizeTo800(); await t.wait(1400); return t.read();
}, ALL_CLOSED);
await sequence('desktop: closeMenus() drops a queued menu', DESKTOP, async () => {
  NDS.MainNav.openMenu(t.link(1)); NDS.MainNav.openMenu(t.link(2)); NDS.MainNav.closeMenus(); await t.wait(1200); return t.read();
}, ALL_CLOSED);
await sequence('desktop: Escape during a menu switch leaves both closed', DESKTOP, async () => {
  t.link(1).click(); await t.wait(700); t.link(2).click(); await t.wait(50); t.escape(); await t.wait(1200); return t.read();
}, ALL_CLOSED);
await sequence('desktop: openMenu() reopens a menu that is closing', DESKTOP, async () => {
  NDS.MainNav.openMenu(t.link(1)); await t.wait(700); NDS.MainNav.closeMenus(); NDS.MainNav.openMenu(t.link(1)); await t.wait(1200);
  return { ...t.read(), shown: !document.querySelector('[data-check="p1"] .nds-nav-menu').hidden };
}, { menus: 'p1', dim: true, lock: true, shown: true });
await sequence('desktop: a menu left open by destroy() closes on Escape after init()', DESKTOP, async () => {
  t.link(1).click(); await t.wait(700); NDS.MainNav.destroy(); NDS.MainNav.init(); await t.wait(500);
  const back = t.read(); t.escape(); await t.wait(700); return { ...t.read(), back: back.menus === 'p1' && back.dim };
}, { ...ALL_CLOSED, back: true });
await sequence('NDS.init.destroy(header) releases the nav, mount() starts it again', PHONE, async () => {
  const header = document.querySelector('header'); t.tap(); await t.wait(700);
  NDS.init.destroy(header); await t.wait(500); const freed = t.read();
  t.tap(); await t.wait(700); const dead = t.read().expanded === freed.expanded;
  await NDS.init.mount(header); await t.wait(500); t.tap(); await t.wait(700);
  return { ...t.read(), freed: !freed.dim && !freed.lock, dead };
}, { ...ALL_CLOSED, freed: true, dead: true });

// The cookie notice opens by itself, seconds after the page: it must not take away a menu just opened.
for (const [name, focus, isKept] of [['a notice the page opens leaves the open drawer', false, true], ['a panel that takes focus still closes it', true, false]]) {
  const { ctx, page, wait } = await open(PHONE);
  await page.click('.nds-nav-toggler'); await wait(700);
  await page.evaluate(async (focus) => {
    const panel = document.createElement('dialog');
    panel.id = 'notice'; panel.className = 'nds-panel'; panel.dataset.panelSide = 'bottom'; panel.dataset.panelStatic = '';
    panel.innerHTML = '<div class="nds-panel-header"><button type="button" class="nds-btn" data-panel-close>Close</button></div>';
    document.body.append(panel); await NDS.init.mount(panel); NDS.Panel.open(panel, { focus });
  }, focus);
  await wait(1500);
  const got = await page.evaluate(() => ({ panel: document.getElementById('notice').open, drawer: document.getElementById('nds-nav-collapse').matches('[data-state~="open"]') }));
  ok(name, got.panel && got.drawer === isKept, JSON.stringify(got));
  await ctx.close();
}

if (TIMING) console.log('\nclick cost at CPU x6.6 (ms):', JSON.stringify(timings));
console.log(`\n${ENGINE}: ${fails ? fails + ' failed' : 'all passed'}`);
await browser.close();
process.exit(fails ? 1 : 0);
