// A table of 961 rows stays quick to open, page and filter, and its stripes and end margins stay right.
// Safari counted every row again each time one hid: the page took 23 s. The limits are loose on purpose:
// they catch a cost that grows with the square of the rows, not a slow machine.
//
//   node scripts/check-long-table.mjs [baseUrl]      ENGINE=webkit for Safari (the engine this is about)
import { launch, log } from './lib/browser.mjs';

const BASE = (process.argv.find((a) => a.startsWith('http')) || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const browser = await launch({ timeout: 45000 });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await context.route((url) => url.origin !== new URL(BASE).origin, (route) => route.abort());
const page = await context.newPage();
page.setDefaultTimeout(45000);
let failed = 0;
const check = (ok, msg) => { if (!ok) failed++; log(`${ok ? 'pass' : 'FAIL'} ${msg}`); };
const timed = async (fn) => { const start = Date.now(); await fn(); return Date.now() - start; };

// The visible rows: how many, whether every second one is tinted, and whether a mark stayed.
const read = () => page.evaluate(() => {
    const rows = [...document.querySelectorAll('#migration-rows > tr')].filter((row) => row.checkVisibility?.() ?? row.offsetParent);
    const tints = rows.map((row) => getComputedStyle(row.cells[0]).backgroundColor);
    return { shown: rows.length, striped: tints.every((tint, i) => tint === tints[i % 2]) && (rows.length < 2 || tints[0] !== tints[1]), marked: !!document.querySelector('[data-nds-hiding]') };
});
const isRight = (state, shown) => state.shown === shown && state.striped && !state.marked;

let ms = await timed(async () => {
    await page.goto(`${BASE}/guides/migration.html`, { waitUntil: 'load' });
    await page.evaluate(() => NDS.init.ready);
});
const total = await page.evaluate(() => document.querySelectorAll('#migration-rows > tr').length);
let state = await read();
check(ms < 6000, `opens in ${ms} ms with ${total} rows`);
check(isRight(state, 25), `first page: 25 striped rows (${JSON.stringify(state)})`);
await page.evaluate(() => document.getElementById('nds-cookies-panel')?.remove());

const run = (fn, arg) => page.evaluate(async ([source, value]) => {
    const start = performance.now();
    await (0, eval)(`(${source})`)(value);
    void document.body.offsetHeight;
    return Math.round(performance.now() - start);
}, [String(fn), arg]);

ms = await run(() => NDS.Pagination.setPage(document.querySelector('[data-auto-pagination="migration-rows"]'), 2));
state = await read();
check(ms < 1500 && isRight(state, 25), `page 2 in ${ms} ms (${JSON.stringify(state)})`);

const filter = '.nds-search-box[data-filter-target="migration-rows"]';
const search = (text) => page.evaluate(async ([selector, value]) => {
    const input = document.querySelector(`${selector} input`);
    input.value = value;
    const start = performance.now();
    input.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector(`${selector} .nds-search-btn`).click();
    void document.body.offsetHeight;
    return Math.round(performance.now() - start);
}, [filter, text]);
ms = await search('nds-brand');
await page.waitForTimeout(500);
state = await read();
check(ms < 3000 && state.shown > 0 && state.shown < 25 && isRight(state, state.shown), `a search in ${ms} ms (${JSON.stringify(state)})`);
ms = await search('');
await page.waitForTimeout(500);
state = await read();
check(ms < 3000 && isRight(state, 25), `the search cleared in ${ms} ms (${JSON.stringify(state)})`);

// The first and last shown child of a prose block have no outer margin, also behind a hidden one.
const ends = await page.evaluate(() => {
    const box = document.createElement('div');
    box.className = 'nds-prose';
    box.innerHTML = '<p hidden>no</p><h2>First</h2><p>Middle</p><p>Last</p><p class="nds-hidden">no</p>';
    document.querySelector('main').append(box);
    const [, first, middle, last] = [...box.children].map((el) => getComputedStyle(el));
    return { first: first.marginTop, middle: middle.marginBottom, last: last.marginBottom };
});
check(ends.first === '0px' && ends.last === '0px', `prose: no margin at its two ends (${JSON.stringify(ends)})`);

await browser.close();
log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
