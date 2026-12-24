// Scroll More: the Show more button is there when the content overflows and only then, through resizes, a rotated
// phone, hidden boxes and late content; never a paint late; no ResizeObserver loop error. Tabs too: a tab list has max-width: 100%.
//   node scripts/check-scroll-more.mjs       ENGINE=webkit for Safari
//   Serves its own pages with the bundles in assets/js and the CSS of a built site. No server needed.
//   SITE=<build dir>, default _site. OLD=<dir> serves old bundles from <dir>
import { launch, ENGINE } from './lib/browser.mjs';
import { existsSync, readFileSync } from 'node:fs';

const JS = process.env.OLD || 'assets/js', CSS = `${process.env.SITE || '_site'}/assets/css`;
const DESKTOP = { width: 1280, height: 800 }, PHONE = { width: 390, height: 700 }, SIDEWAYS = { width: 740, height: 390 };
const BTN = '<button type="button" class="nds-btn nds-show-more" aria-label="Show more"><i class="nds-icon"></i></button>';
const words = (n) => 'Words that wrap on a narrow box. '.repeat(n);
// Sized by its content up to a cap, as a panel's or a modal's body is.
const box = (id, inner, style = '', wrapperStyle = '') => `<div style="display:flex;flex-direction:column;${style}"><div id="${id}" class="nds-scroll-more" style="min-height:0;${wrapperStyle}"><div class="nds-scroll-more-content">${inner}</div>${BTN}</div></div>`;
const row = (id, count) => `<div id="${id}" class="nds-scroll-more"><div class="nds-scroll-more-content" style="display:flex;overflow-x:auto">${`<span style="flex:none;width:120px;height:20px;line-height:20px">item</span>`.repeat(count)}</div>${BTN}</div>`;

const browser = await launch();
async function open(body, viewport) {
    const page = await (await browser.newContext({ viewport, hasTouch: viewport !== DESKTOP, isMobile: viewport !== DESKTOP })).newPage();
    await page.route('**/*', (route) => {
        const name = new URL(route.request().url()).pathname.split('/').pop();
        if (name === 'a.html') return route.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en" dir="ltr" data-cookies-no-auto-open><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/nds.critical.min.css"><link rel="stylesheet" href="/nds-main.min.css"></head><body><main>${body}</main><script src="/assets/js/nds-main.min.js"></script></body></html>` });
        const file = `${name.endsWith('.css') ? CSS : JS}/${name}`;
        return existsSync(file) ? route.fulfill({ contentType: name.endsWith('.css') ? 'text/css' : 'text/javascript', body: readFileSync(file) }) : route.fulfill({ body: '' });
    });
    await page.addInitScript(() => {
        window.loops = 0;
        addEventListener('error', (e) => { if (/ResizeObserver loop/.test(e.message)) loops++; });
        window.settle = async () => { await new Promise((r) => setTimeout(r, 250)); for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame); };
        // ok, or what is wrong: compares the button with whether the content overflows once the button is out of the way.
        window.state = (id) => {
            const el = document.getElementById(id), content = el.querySelector('.nds-scroll-more-content'), btn = el.querySelector('.nds-show-more');
            const has = el.hasAttribute('data-axis'), over = content.scrollHeight > content.clientHeight + 2 || content.scrollWidth > content.clientWidth + 2;
            const seen = btn.getClientRects().length > 0 && getComputedStyle(btn).visibility !== 'hidden';
            return has !== over ? `button ${has}, overflow ${over}` : has !== seen ? `state ${has}, button seen ${seen}` : `${has}`;
        };
        // Frames with overflow and no button, until the next call. Up to 1 is no late paint: it looks before the observers run.
        window.watch = (id) => { let bare = 0, on = true; const el = document.getElementById(id), content = el.querySelector('.nds-scroll-more-content');
            const look = () => { if (!on) return; if (content.clientHeight && content.scrollHeight > content.clientHeight + 2 && !el.hasAttribute('data-axis')) bare++; requestAnimationFrame(look); };
            requestAnimationFrame(look); return () => { on = false; return bare; }; };
    });
    await page.goto('http://nds.test/a.html');
    await page.waitForFunction(() => window.NDS?.init?.ready);
    await page.evaluate(async () => { await NDS.init.ready; NDS.ScrollMore.init(); await settle(); });
    return page;
}

const cases = [];
const check = (name, viewport, body, fn) => cases.push({ name, viewport, body, fn });
const at = async (page, size) => { await page.setViewportSize(size); return page.evaluate(async () => { await settle(); return state('a'); }); };

check('a phone turned both ways: text that fits sideways only', PHONE, box('a', words(28), 'max-height:300px'), async (page) => [
    [await page.evaluate(() => state('a')), 'true'], [await at(page, SIDEWAYS), 'false'], [await at(page, PHONE), 'true'], [await at(page, SIDEWAYS), 'false'], [await at(page, PHONE), 'true'],
]);
check('a cap that follows the screen height', PHONE, box('a', words(26), 'max-height:50vh'), async (page) => [
    [await at(page, { width: 390, height: 400 }), 'true'], [await at(page, { width: 390, height: 900 }), 'false'], [await at(page, { width: 390, height: 400 }), 'true'],
]);
check('a window dragged across the point where it stops fitting', DESKTOP, box('a', words(42), 'max-height:260px'), async (page) => {
    const pairs = [];
    for (const [from, to] of [[1280, 500], [500, 1280]]) {
        for (let w = from; from < to ? w <= to : w >= to; w += from < to ? 60 : -60) { await page.setViewportSize({ width: w, height: 800 }); await page.waitForTimeout(16); }
        pairs.push([await page.evaluate(async () => { await settle(); return state('a'); }), from < to ? 'false' : 'true']);
    }
    return pairs;
});
check('never a paint without the button', DESKTOP, box('a', words(40), 'max-height:260px'), async (page) => [
    [await page.evaluate(async () => { const stop = watch('a'), late = []; document.querySelector('#a').parentNode.style.width = '260px'; await settle(); return stop() <= 1 && state('a'); }), 'true'],
]);
check('a box that shows has its button in the first paint', DESKTOP, `<div id="host" style="display:none">${box('a', words(120), 'max-height:200px;width:400px')}</div>`, async (page) => [
    [await page.evaluate(async () => { const out = []; for (let i = 0; i < 2; i++) { host.style.display = ''; await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); out.push(state('a')); host.style.display = 'none'; await settle(); } return out.join(); }), 'true,true'],
]);
check('late content, then less of it', PHONE, box('a', '<p id="p">short</p>', 'max-height:200px'), async (page) => [
    [await page.evaluate(() => state('a')), 'false'],
    [await page.evaluate(async (text) => { p.textContent = text; await settle(); return state('a'); }, words(60)), 'true'],
    [await page.evaluate(async () => { p.textContent = 'short'; await settle(); return state('a'); }), 'false'],
]);
check('a row of items, turned both ways', PHONE, row('a', 5), async (page) => [
    [await page.evaluate(() => state('a')), 'true'], [await at(page, SIDEWAYS), 'false'], [await at(page, PHONE), 'true'],
]);
check('the cookie panel on a phone turned both ways', PHONE, '<div id="a" class="nds-scroll-more"></div>', async (page) => {
    await page.evaluate(async () => { await NDS.Cookies.open(); await settle(); await settle(); });
    const seen = [await page.evaluate(() => !!document.querySelector('dialog[open] .nds-scroll-more'))];
    for (const size of [SIDEWAYS, PHONE, SIDEWAYS, PHONE, DESKTOP, PHONE]) { await page.setViewportSize(size); await page.waitForTimeout(450); }
    seen.push(await page.evaluate(() => { const body = document.querySelector('dialog[open] .nds-scroll-more'); body.id = 'b'; return state('b'); }));
    return [[seen.join(), 'true,false']];
});
const TABS = `<div class="nds-tabs"><div id="a" class="nds-tab-list-container nds-scroll-more"><div class="nds-tab-list nds-scroll-more-content" role="tablist" aria-label="t">${[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<button type="button" class="nds-tab" role="tab">Tab number ${i}</button>`).join('')}</div>${BTN}</div><div class="nds-tab-content">${'<div class="nds-tab-panel" role="tabpanel">x</div>'.repeat(8)}</div></div>`;
check('tabs: the button at the same widths when the window shrinks and grows', DESKTOP, TABS, async (page) => {
    const widths = []; for (let w = 1280; w >= 700; w -= 20) widths.push(w);
    const read = async (w) => { await page.setViewportSize({ width: w, height: 800 }); return page.evaluate(async () => { await new Promise((r) => setTimeout(r, 60)); for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame); return document.getElementById('a').hasAttribute('data-axis'); }); };
    const down = {}, differ = []; for (const w of widths) down[w] = await read(w);
    for (const w of [...widths].reverse()) if (await read(w) !== down[w]) differ.push(w);
    const some = Object.values(down);
    return [[differ.join() || 'same', 'same'], [some.includes(true) && some.includes(false), true]];
});
check('no flicker at any height near the edge', PHONE, box('a', words(20), 'max-height:300px'), async (page) => [
    [await page.evaluate(async () => {
        const el = document.getElementById('a'), outer = el.parentNode, wrong = [];
        const fit = el.querySelector('.nds-scroll-more-content').scrollHeight;
        for (let h = fit - 70; h <= fit + 70; h += 5) {
            outer.style.maxHeight = `${h}px`; await new Promise((r) => setTimeout(r, 90));
            let flips = 0; const seen = new MutationObserver((list) => { flips += list.length; }); seen.observe(el, { attributes: true, attributeFilter: ['data-axis'] });
            await new Promise((r) => setTimeout(r, 90)); seen.disconnect();
            const now = state('a'); if (flips || !/^(true|false)$/.test(now)) wrong.push(`${h - fit}px: ${flips} flips, ${now}`);
        }
        return wrong.join(' | ') || 'none';
    }), 'none'],
]);

let next = 0, failed = 0;
await Promise.all([1, 2, 3, 4].map(async () => {
    while (next < cases.length) {
        const item = cases[next++];
        try {
            const page = await open(item.body, item.viewport);
            item.pairs = await item.fn(page);
            item.pairs.push([`${await page.evaluate(() => loops)} loop errors`, '0 loop errors']);
            await page.context().close();
        } catch (e) { item.pairs = [[e.message.split('\n')[0], 'no error']]; }
    }
}));
for (const { name, pairs } of cases) {
    const bad = pairs.filter(([got, want]) => got !== want);
    if (bad.length) failed++;
    console.log(`${bad.length ? 'FAIL' : 'ok  '} ${name}${bad.map(([got, want]) => `\n       got  ${got}\n       want ${want}`).join('')}`);
}
console.log(`${ENGINE}: ${cases.length - failed}/${cases.length} pass`);
await browser.close();
process.exit(failed ? 1 : 0);
