// Core helpers in a browser: the DOM bus (add, move, remove in one batch), the badge name, an aborted
// request, the live region under a modal, Ctrl+wheel, and the scroll position after a reload.
//   node scripts/check-core.mjs [baseUrl]
// Needs the dev server up. One line per case; exit 1 on a miss.
import { createServer } from 'node:http';
import { launch } from './lib/browser.mjs';

const BASE = (process.argv[2] || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const browser = await launch();
let fails = 0;
const check = (name, pass, detail = '') => { if (!pass) fails++; console.log(`${pass ? 'pass' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`); };
async function open(path) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.errors = [];
    page.on('pageerror', (e) => page.errors.push(e.message));
    await page.goto(BASE + path, { waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.hasAttribute('data-nds-loaded'));
    return page;
}

const page = await open('/components/modal');

// DOM bus: what each batch reports for one .probe node
const bus = await page.evaluate(async () => {
    const box = document.createElement('div'), other = document.createElement('div');
    document.body.append(box, other);
    let log = [];
    NDS.onDomAdd('.probe', (nodes) => nodes.forEach(() => log.push('add')));
    NDS.onDomRemove('.probe', (nodes) => nodes.forEach(() => log.push('remove')));
    const run = async (fn) => { log = []; fn(); await new Promise((r) => setTimeout(r, 20)); return log.join(); };
    const make = () => Object.assign(document.createElement('p'), { className: 'probe' });
    const a = make(), b = make(), c = make(), out = {};
    out.sorted = await run(() => { box.append(a, b); box.append(b); box.append(a); });
    out.moved = await run(() => other.append(a));
    out.replaced = await run(() => box.replaceChildren(b));
    out.movedThenRemoved = await run(() => { box.append(a); a.remove(); });
    out.addedThenRemoved = await run(() => { box.append(c); c.remove(); });
    out.inNewParent = await run(() => { const list = document.createElement('div'), d = make(), e = make(); list.append(d, e); box.append(list); list.append(d); });
    const list = document.createElement('div'), old = [make(), make()];
    list.append(...old); box.append(list); await new Promise((r) => setTimeout(r, 20));
    const wrapList = () => { const wrap = document.createElement('div'); list.before(wrap); wrap.append(list); };
    out.oldSorted = await run(() => { wrapList(); list.append(old[0]); });
    out.oldRemoved = await run(() => { wrapList(); old[0].remove(); });
    out.wrapped = await run(() => { const wrap = document.createElement('div'); b.before(wrap); wrap.append(b); });
    return out;
});
check('new rows sorted in the same step are added, once each', bus.sorted === 'add,add', bus.sorted);
check('rows sorted inside a new parent are added, once each', bus.inNewParent === 'add,add', bus.inNewParent);
check('old rows in a list that gets a wrapper stay old', bus.oldSorted === '' && bus.oldRemoved === 'remove', `${bus.oldSorted} / ${bus.oldRemoved}`);
check('a moved node is neither added nor removed', bus.moved === '' && bus.replaced === '' && bus.wrapped === '', JSON.stringify(bus));
check('a node moved, then removed, is removed', bus.movedThenRemoved === 'remove', bus.movedThenRemoved);
check('a node added, then removed, is nothing', bus.addedThenRemoved === '', bus.addedThenRemoved);

// Badge: an icon-only button renamed between two counts
const names = await page.evaluate(() => {
    const btn = document.createElement('button');
    btn.setAttribute('aria-label', 'Filter');
    btn.innerHTML = '<i class="nds-icon"></i>';
    document.body.append(btn);
    const name = () => btn.getAttribute('aria-label'), out = [];
    NDS.setBadge(btn, 1); out.push(name());
    NDS.setBadge(btn, 3); out.push(name());
    NDS.setBadge(btn, 0); out.push(name());
    btn.setAttribute('aria-label', 'تصفية');
    NDS.setBadge(btn, 2); out.push(name());
    NDS.setBadge(btn, 0); out.push(name());
    return out.join('|');
});
check('badge: the count joins the name the button has now', names === 'Filter (1)|Filter (3)|Filter|تصفية (2)|تصفية', names);

// Badge: a counted icon-only button with a marker, through a language change and back
const switched = await page.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms)), root = document.documentElement;
    const btn = document.createElement('button'), start = root.lang;
    btn.setAttribute('aria-label', 'Pause video');
    btn.setAttribute('data-i18n-aria-label', 'hero.pause_video');
    btn.innerHTML = '<i class="nds-icon"></i>';
    document.body.append(btn);
    const to = async (lang) => { root.lang = lang; await wait(600); };
    await to('ar'); await to('en');
    const english = btn.getAttribute('aria-label');
    NDS.setBadge(btn, 2); await to('ar');
    const arabic = btn.getAttribute('aria-label');
    NDS.setBadge(btn, 0); await to('en');
    const back = btn.getAttribute('aria-label');
    root.lang = start; await wait(300);
    return { english, arabic, back };
});
check('badge: the name follows each language change', /[\u0600-\u06ff].*\(2\)/.test(switched.arabic) && switched.back === switched.english, JSON.stringify(switched));

// Request: an error page that never finishes, then an abort
const server = createServer((req, res) => {
    res.writeHead(500, { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'text/plain' });
    if (req.url === '/hang') res.write('half'); else res.end('whole');
}).listen(0);
const origin = `http://localhost:${server.address().port}`;
const errors = await page.evaluate(async (origin) => {
    const controller = new AbortController();
    setTimeout(() => controller.abort(), 400);
    const aborted = await NDS.request(origin + '/hang', { signal: controller.signal }).catch((e) => e);
    const failed = await NDS.request(origin + '/whole', { signal: new AbortController().signal }).catch((e) => e);
    return { aborted: aborted.name, status: failed.status, body: failed.body };
}, origin);
check('request: an abort while the error page loads is an AbortError', errors.aborted === 'AbortError', errors.aborted);
check('request: a plain HTTP error keeps its status and body', errors.status === 500 && errors.body === 'whole', JSON.stringify(errors));
server.closeAllConnections(); server.close();

// Ctrl+wheel (a pinch sends the same) zooms the page
const wheel = await page.evaluate(() => {
    const row = document.createElement('div');
    document.body.append(row);
    NDS.dragScroll(row);
    const taken = (ctrlKey) => !row.dispatchEvent(new WheelEvent('wheel', { deltaY: 40, ctrlKey, cancelable: true }));
    return { plain: taken(false), ctrl: taken(true) };
});
check('drag scroll takes the wheel, not Ctrl+wheel', wheel.plain && !wheel.ctrl, JSON.stringify(wheel));

// The live region under an open modal
const region = await page.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    NDS.announce('before'); await wait(80);
    const el = [...document.querySelectorAll('body > .nds-sr-only[aria-live]')].find((r) => r.textContent === 'before');
    const id = document.querySelector('.nds-modal[id]').id;
    NDS.Modal.open(id); await wait(600);
    const others = [...document.body.children].some((node) => node.inert);
    NDS.announce('inside'); await wait(80);
    const out = { open: others, silent: !!el.closest('[inert]'), text: el.textContent };
    NDS.Modal.close(id); await wait(600);
    return out;
});
check('a modal leaves the live region heard', region.open && !region.silent && region.text === 'inside', JSON.stringify(region));
check('no page errors', !page.errors.length, page.errors.join(' | '));

// A subscriber that throws: reported, and the ones after it still run
const pools = await page.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const ran = [], boom = () => { throw new Error('probe boom'); };
    const el = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'probe-pool' }));
    el.style.height = '10px';
    NDS.onDomAdd('.probe-pool-b', boom); NDS.onDomAdd('.probe-pool-b', () => ran.push('domAdd'));
    NDS.onElementResize(el, boom); NDS.onElementResize(el, () => { ran.push('resize'); });
    NDS.onIntersect(el, boom); NDS.onIntersect(el, () => ran.push('intersect'));
    NDS.state.onAdd('selected', '.probe-pool', boom); NDS.state.onAdd('selected', '.probe-pool', () => ran.push('state'));
    let threw = false;
    try { NDS.state.add(el, 'selected'); } catch { threw = true; }
    document.body.append(Object.assign(document.createElement('p'), { className: 'probe-pool-b' }));
    await wait(200);
    return { ran: [...new Set(ran)].sort().join(), threw };
});
check('a throwing subscriber leaves the rest running', pools.ran === 'domAdd,intersect,resize,state' && !pools.threw, JSON.stringify(pools));
check('and it is reported', page.errors.length >= 4 && page.errors.every((m) => m.includes('probe boom')), page.errors.join(' | '));
await page.close();

// Scroll position after a reload
const settledY = async (p) => { await p.waitForFunction(() => document.documentElement.hasAttribute('data-nds-loaded')); await p.waitForTimeout(1200); return p.evaluate(() => Math.round(scrollY)); };
const scrollTo = async (p, y) => { await p.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y); await p.waitForTimeout(300); return p.evaluate(() => Math.round(scrollY)); };
{
    const p = await open('/components/modal');
    await p.waitForTimeout(2500); // every section drawn: the page's real height
    const at = await scrollTo(p, 1500);
    await p.reload({ waitUntil: 'load' });
    const plain = await settledY(p);
    check('reload keeps the scroll position', Math.abs(plain - at) < 5, `${at} -> ${plain}`);
    await p.evaluate(() => NDS.scrollLock.lock());
    await p.reload({ waitUntil: 'load' });
    const locked = await settledY(p);
    check('reload under a scroll lock keeps it too', Math.abs(locked - at) < 5, `${at} -> ${locked}`);
    // The same page brought back from the browser's cache is locked again.
    const again = await p.evaluate(async () => {
        NDS.scrollLock.lock(); // the reload dropped the first one
        const top = document.body.style.top;
        dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
        const left = document.body.hasAttribute('data-nds-scroll-lock');
        dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
        const out = { left, back: document.body.hasAttribute('data-nds-scroll-lock'), same: document.body.style.top === top };
        dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
        NDS.scrollLock.unlock(); // a page that closes its own modal on the way out
        return { ...out, y: Math.round(scrollY) };
    });
    check('a page back from the cache is locked again, at its place, and an unlock on the way out keeps the place', !again.left && again.back && again.same && Math.abs(again.y - at) < 5, JSON.stringify(again));
    // A modal that opens while the reload still restores: its unlock lands on the place.
    await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), at);
    // At 0 first: the browser's own restore lands short when the guessed heights are short.
    await p.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { scrollTo(0, 0); NDS.scrollLock.lock(); }));
    await p.reload({ waitUntil: 'load' });
    await settledY(p);
    const early = await p.evaluate(() => { NDS.scrollLock.unlock(); return Math.round(scrollY); });
    check('a modal opened during the reload keeps the place', Math.abs(early - at) < 5, `${at} -> ${early}`);
    await p.close();
}
{
    const p = await open('/components/modal');
    const key = await p.evaluate(() => {
        history.pushState({}, '', location.pathname.replace('modal', 'tabs'));
        scrollTo({ top: 700, behavior: 'instant' });
        dispatchEvent(new PageTransitionEvent('pagehide'));
        return { route: location.pathname, saved: sessionStorage.getItem('nds-scroll:' + location.pathname) };
    });
    check('the position is saved under the route the page shows', Math.abs(key.saved - 700) < 5, JSON.stringify(key));
    await p.close();
}

await browser.close();
console.log(fails ? `${fails} failed` : 'all passed');
process.exit(fails ? 1 : 0);
