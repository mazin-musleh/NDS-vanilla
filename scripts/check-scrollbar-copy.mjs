// A tall Table or a folded Code block shows a second sideways scrollbar while its own is out of view
// (NDS.setScrollbarCopy): it lines up, moves the box both ways, moves nothing on the page, and goes with its box.
//
//   node scripts/check-scrollbar-copy.mjs [baseUrl]      needs the dev server; ENGINE=webkit for Safari
import { launch, log, ENGINE } from './lib/browser.mjs';

const BASE = (process.argv.find((a) => a.startsWith('http')) || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
// Playwright hides scrollbars in headless Chrome.
const browser = await launch(ENGINE === 'webkit' ? {} : { ignoreDefaultArgs: ['--hide-scrollbars'] });
let failed = 0;

async function run(path, label) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    await context.route((url) => url.origin !== new URL(BASE).origin, (route) => route.abort());
    // The notice opens over the bottom of the screen, where the copy sits.
    await context.route('**/nds-cookies.min.js*', (route) => route.abort());
    const page = await context.newPage();
    const check = (ok, msg) => { if (!ok) failed++; log(`${ok ? 'pass' : 'FAIL'} [${label}] ${msg}`); };
    const near = (a, b) => Math.abs(a - b) <= 1;
    await page.goto(`${BASE}/${path}`, { waitUntil: 'load' });
    await page.evaluate(() => NDS.init.ready);
    await page.evaluate(async () => {
        const table = '<div class="nds-table-wrapper"><table class="nds-table" style="--min-width: 1900px"><thead><tr><th>A</th><th>B</th></tr></thead><tbody>' + '<tr><td>1</td><td>2</td></tr>'.repeat(40) + '</tbody></table></div>';
        const lines = (n) => ('x'.repeat(260) + '\n').repeat(n);
        const view = document.createElement('main');
        view.id = 'fixture';
        const gap = '<div style="height: 1000px"></div>';
        view.innerHTML = `${gap}<div id="plain" class="nds-prose"><p>Before</p>${table}</div><p>After</p>${gap}
            <div id="clipped" style="overflow: hidden">${table}</div>${gap}
            <div id="folded" class="nds-code nds-expandable"><div class="nds-expandable-content"><code class="lang-js">${lines(30)}</code></div></div>
            <div id="long" class="nds-code"><code class="lang-js" style="--code-max-height: none">${lines(80)}</code></div>
            <div id="short" class="nds-code"><code class="lang-js">let a = 1;</code></div>${gap}`;
        document.body.replaceChildren(view);
        await NDS.init.mount(view);
    });
    await page.waitForTimeout(700);
    const size = await page.evaluate(() => { const box = document.querySelector('#plain .nds-table-wrapper'); return box.offsetHeight - box.clientHeight; });
    if (!size) { log(`skip [${label}] this browser's scrollbar takes no room, so no copy shows`); await context.close(); return; }

    // `at`: where the box's end goes, in px from the bottom of the screen (positive is below it).
    const place = async (sel, at) => {
        await page.evaluate(([sel, at]) => window.scrollBy({ top: document.querySelector(sel).getBoundingClientRect().bottom - innerHeight - at, behavior: 'instant' }), [sel, at]);
        await page.waitForTimeout(250);
    };
    const read = (sel) => page.evaluate((sel) => {
        const box = document.querySelector(sel), at = box.getBoundingClientRect();
        const rail = [...document.querySelectorAll('.nds-scrollbar-rail')].find((el) => el.checkVisibility() && (el.parentElement.classList.contains('nds-pinned') ? !box.closest('.nds-code') : el.closest('.nds-code')?.contains(box)));
        const bar = rail?.getBoundingClientRect();
        return { left: box.scrollLeft, end: at.bottom, screen: innerHeight, x: at.left, width: at.width, height: document.documentElement.scrollHeight,
            range: box.scrollWidth - box.clientWidth,
            bar: bar && { left: rail.scrollLeft, x: bar.left, width: bar.width, y: bar.top + bar.height / 2, end: bar.bottom, height: bar.height, range: rail.scrollWidth - rail.clientWidth,
                hit: document.elementFromPoint(bar.left + bar.width / 2, bar.top + bar.height / 2) === rail } };
    }, sel);
    // A real drag of the thumb, from its start toward the end.
    const drag = async (sel, forward) => {
        const { bar } = await read(sel);
        const from = forward ? bar.x + 100 : bar.x + bar.width - 100;
        await page.mouse.move(from, bar.y);
        await page.mouse.down();
        await page.mouse.move(from + (forward ? 150 : -150), bar.y, { steps: 6 });
        await page.mouse.up();
        await page.waitForTimeout(200);
    };
    const works = async (sel, name, forward) => {
        const state = await read(sel);
        check(state.bar?.hit && near(state.bar.x, state.x) && near(state.bar.width, state.width) && near(state.bar.range, state.range) && state.bar.height === size, `${name}: the copy is on top, as wide as the box and scrolls as far`);
        if (!state.bar) return;
        await drag(sel, forward);
        const after = await read(sel);
        check(Math.abs(after.left) > 50 && near(after.left, after.bar.left), `${name}: a drag of the copy moves the box (${after.left})`);
        await page.evaluate((sel) => { document.querySelector(sel).scrollLeft = 0; }, sel);
        await page.waitForTimeout(200);
        check((await read(sel)).bar.left === 0, `${name}: the copy follows the box`);
    };
    const rtl = await page.evaluate(() => NDS.isRtl);

    for (const id of ['plain', 'clipped']) {
        const sel = `#${id} .nds-table-wrapper`;
        await place(sel, 900);
        check(near((await read(sel)).bar?.end, 800), `${id} table: the copy sits at the bottom of the screen`);
        await works(sel, `${id} table`, !rtl);
        await place(sel, -60);
        check(!(await read(sel)).bar, `${id} table: no copy once its own scrollbar is on screen`);
        await place(sel, 2900);
        check(!(await read(sel)).bar, `${id} table: no copy before the table is on screen`);
    }

    await place('#folded', -200);
    check(near((await read('#folded code')).bar?.end, 600 - 40), 'folded code: the copy sits above Show More');
    await works('#folded code', 'folded code', true);
    // The wheel over a block with Show More moves the page, folded or open.
    const wheel = async (name) => {
        const { x, y } = await page.locator('#folded').boundingBox();
        await page.mouse.move(x + 200, y + 100);
        const top = await page.evaluate(() => scrollY);
        await page.mouse.wheel(0, 100);
        await page.waitForTimeout(250);
        const [moved, inside] = await page.evaluate((top) => [scrollY - top, document.querySelector('#folded code').scrollTop], top);
        check(moved === 100 && inside === 0, `${name} code: the wheel moves the page (${moved}, ${inside})`);
    };
    await wheel('folded');
    await page.click('#folded .nds-expand-btn');
    await page.waitForTimeout(500);
    await wheel('open');
    await place('#folded', -100);
    const open = await read('#folded code');
    check(near(open.bar?.end, open.end), `open code: the copy covers the block's own scrollbar (${open.bar?.end} / ${open.end})`);
    await place('#folded', 150);
    check(near((await read('#folded code')).bar?.end, 800), 'open code: the copy stays on screen while the end is below');
    await place('#long', 600);
    check(near((await read('#long code')).bar?.end, 800), 'long code: the copy sits at the bottom of the screen');
    await works('#long code', 'long code', true);
    check(!(await page.$('#short .nds-scrollbar')), 'short code: no copy');

    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    const heights = await page.evaluate(() => {
        const measure = () => [document.querySelector('#fixture').offsetHeight, ...[...document.querySelectorAll('#fixture > *')].map((el) => Math.round(el.getBoundingClientRect().top))].join();
        const withCopy = measure();
        document.querySelectorAll('.nds-scrollbar').forEach((el) => { el.style.display = 'none'; });
        const without = measure();
        document.querySelectorAll('.nds-scrollbar').forEach((el) => { el.style.display = ''; });
        return withCopy === without;
    });
    check(heights, 'the copies move nothing on the page');

    await page.evaluate(() => document.querySelector('#clipped').remove());
    await page.waitForTimeout(300);
    const pinned = await page.evaluate(() => document.querySelectorAll('.nds-scrollbar.nds-pinned').length);
    await page.evaluate(() => NDS.init.destroy(document.querySelector('#fixture')));
    const left = await page.evaluate(() => document.querySelectorAll('.nds-scrollbar').length);
    check(pinned === 1 && left === 0, `a removed table and a destroyed view take their copies along (${pinned}, ${left})`);
    await context.close();
}

await Promise.all([run('components/table.html', 'en'), run('ar/components/table.html', 'ar')]);
await browser.close();
if (failed) { log(`${failed} failed`); process.exit(1); }
log('ok');
