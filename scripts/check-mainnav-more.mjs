// The show-more button of the main navigation bar: there when the links do not fit, and only then, at the same
// widths when the window shrinks and when it grows; no flicker at the edge. Phone: the drawer's own button.
//   node scripts/check-mainnav-more.mjs [baseUrl]    ENGINE=webkit for Safari · Needs the dev server up.
import { launch, ENGINE } from './lib/browser.mjs';
const BASE = (process.argv[2] || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const browser = await launch();
let failed = 0;
const same = (name, got, want) => { const ok = got === want; if (!ok) failed++; console.log(`${ok ? 'pass' : 'FAIL'}  ${name}  (${got})`); };

async function open(viewport, { dir = 'ltr', extra = 0 } = {}) {
    const page = await (await browser.newContext({ viewport, hasTouch: viewport.width < 900, isMobile: viewport.width < 900 })).newPage();
    await page.route('**/nds-cookies.min.js*', (r) => r.fulfill({ body: '', contentType: 'text/javascript' }));
    await page.goto(`${BASE}/templates/content-template.html`, { waitUntil: 'load' });
    await page.evaluate(() => NDS.init.ready);
    await page.evaluate(async ([dir, extra]) => {
        document.documentElement.dir = dir;
        window.bar = document.querySelector('.nds-nav-primary');
        window.more = bar.parentElement.querySelector(':scope > .nds-show-more');
        const plain = [...bar.children].find((li) => li.querySelector('a') && !li.querySelector('.nds-nav-menu'));
        for (let i = 0; i < extra; i++) bar.append(plain.cloneNode(true));
        window.has = () => (bar.getAttribute('data-state') || '').split(' ').includes('has-more');
        window.flips = 0;
        new MutationObserver(() => { if (has() !== window.was) { window.was = has(); flips++; } }).observe(bar, { attributes: true, attributeFilter: ['data-state'] });
        await new Promise((r) => setTimeout(r, 500));
    }, [dir, extra]);
    return page;
}
// Past the 100 ms debounce. Then the truth: hide the button, see whether the links fit, put it back.
const read = async (page, width) => {
    await page.setViewportSize({ width, height: 800 });
    return page.evaluate(async () => {
        await new Promise((r) => setTimeout(r, 230));
        const before = flips;
        await new Promise((r) => setTimeout(r, 60));
        const shown = more.getClientRects().length > 0, blinks = flips - before;
        more.style.setProperty('display', 'none', 'important');
        const need = bar.scrollWidth - bar.clientWidth;
        more.style.removeProperty('display');
        return { shown, need, blinks };
    });
};

async function bar(dir, extra) {
    const page = await open({ width: 1500, height: 800 }, { dir, extra });
    const widths = []; for (let w = 1500; w >= 1000; w -= 23) widths.push(w);
    const wrong = [];
    let shown = 0;
    for (const w of [...widths, ...[...widths].reverse()]) {
        const now = await read(page, w);
        if (now.shown) shown++;
        // 2px either way is the rounding.
        if (now.blinks || (now.shown && now.need < -2) || (now.shown && now.need <= 0) || (!now.shown && now.need > 2)) wrong.push(`${w}: ${JSON.stringify(now)}`);
    }
    same(`${dir}, ${extra} more links: right at ${widths.length} widths, both ways`, wrong.join(' ') || `none wrong, button at ${shown > 0 && shown < widths.length * 2 ? 'some' : 'ALL OR NO'} widths`, 'none wrong, button at some widths');
    await page.context().close();
}
async function edge() {
    const page = await open({ width: 1500, height: 800 }, { extra: 2 });
    let w = 1500; while (w > 1000 && !(await read(page, w)).shown) w -= 10;
    const wrong = [];
    for (let x = w - 8; x <= w + 14; x += 1) { const now = await read(page, x); if (now.blinks) wrong.push(`${x}: ${JSON.stringify(now)}`); }
    same('no blinking, pixel by pixel around the edge', wrong.join(' ') || 'none', 'none');
    await page.context().close();
}
async function phone() {
    const page = await open({ width: 390, height: 700 }, { extra: 14 });
    const state = async () => page.evaluate(async () => { await new Promise((r) => setTimeout(r, 900)); return `${has()},${getComputedStyle(more).visibility === 'visible'}`; });
    await page.click('.nds-main-nav .nds-nav-toggler');
    same('phone drawer with many links: button', await state(), 'true,true');
    await page.evaluate(() => { [...bar.children].slice(3).forEach((li) => li.remove()); });
    same('phone drawer with three links: no button', await state(), 'false,false');
    await page.context().close();
}
await Promise.all([bar('ltr', 2), bar('rtl', 2), edge(), phone()].map((p) => p.catch((e) => { failed++; console.log('FAIL ', e.message.split('\n')[0]); })));
await browser.close();
console.log(`${ENGINE}: ${failed ? `${failed} failed` : 'all passed'}`);
process.exit(failed ? 1 : 0);
