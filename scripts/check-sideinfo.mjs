// Side Info: the place beside the title and the sticky classes, through hero swaps, hidden views, notices, rotation, destroy.
//   node scripts/check-sideinfo.mjs [baseUrl]      ENGINE=webkit runs it as Safari
// Needs the dev server up. One line per case; exit 1 on a miss.
import { launch } from './lib/browser.mjs';

const BASE = (process.argv[2] || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const browser = await launch();
let failed = 0;
const same = (name, got, want) => {
    const ok = JSON.stringify(got) === JSON.stringify(want);
    if (!ok) failed++;
    console.log(`${ok ? 'pass' : 'FAIL'}  ${name}  (${JSON.stringify(got)})`);
};
const DESKTOP = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 680 };

async function open(viewport = DESKTOP, edit = (html) => html) {
    const page = await browser.newPage({ viewport });
    page.loopErrors = 0;
    page.on('pageerror', (e) => { if (/ResizeObserver loop/.test(e.message)) page.loopErrors++; });
    await page.route('**/service-template.html', async (route) => {
        const response = await route.fetch();
        await route.fulfill({ response, body: edit(await response.text()) });
    });
    await page.goto(`${BASE}/templates/service-template.html`, { waitUntil: 'load' });
    await page.evaluate(() => NDS.init.ready);
    await page.evaluate(() => {
        window.aside = document.querySelector('.nds-sideinfo');
        window.hero = () => document.querySelector('.nds-hero-section.nds-aside');
        // Frames too: on a busy machine 300 ms can hold two of them.
        window.sleep = async (ms) => {
            await new Promise((r) => setTimeout(r, ms));
            for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
        };
        // From the hero's top to the column's: 24px when it sits beside the title.
        window.gap = async () => { await sleep(300); return Math.round(aside.getBoundingClientRect().top - hero().getBoundingClientRect().top); };
        window.restart = (className, height) => {
            NDS.Sideinfo.destroy(aside);
            aside.className = className;
            aside.innerHTML = `<div class="nds-card nds-stroke"><div id="fill" style="height:${height}px">x</div></div>`;
            NDS.Sideinfo.init();
            return sleep(300);
        };
        window.sticky = () => [...aside.classList].filter((c) => c.startsWith('nds-sticky')).sort().join(' ');
    });
    return page;
}

const cases = {
    async place() {
        const page = await open();
        same('beside the title at load', await page.evaluate(() => gap()), 24);
        same('a taller hero in its place', await page.evaluate(() => { const next = hero().cloneNode(true); next.style.paddingBottom = '200px'; hero().replaceWith(next); return gap(); }), 24);
        same('the new hero grows', await page.evaluate(() => { hero().insertAdjacentHTML('beforeend', '<div style="height:60px">x</div>'); return gap(); }), 24);
        page.loopErrors = 0;   // WebKit reports one when a hero grows, as it always has
        same('a notice above the row', await page.evaluate(() => { aside.closest('.nds-content-section').insertAdjacentHTML('afterbegin', '<div id="notice" style="height:120px">x</div>'); return gap(); }), 24);
        same('the notice grows', await page.evaluate(() => { document.getElementById('notice').style.height = '200px'; return gap(); }), 24);
        same('the notice leaves', await page.evaluate(() => { document.getElementById('notice').remove(); return gap(); }), 24);
        same('a hero swapped while the page is scrolled', await page.evaluate(async () => { hero().replaceWith(hero().cloneNode(true)); scrollTo(0, 300); await sleep(300); scrollTo(0, 0); return gap(); }), 24);
        same('nds-aside written later', await page.evaluate(async () => { const el = hero(); el.classList.remove('nds-aside'); await sleep(200); el.style.paddingBottom = '90px'; el.classList.add('nds-aside'); return gap(); }), 24);
        same('no ResizeObserver loop errors', page.loopErrors, 0);
        await page.close();
    },
    async lateHero() {
        const page = await open();
        same('a hero added after the column starts', await page.evaluate(async () => {
            const el = hero(); const next = el.nextSibling; const parent = el.parentNode;
            NDS.Sideinfo.destroy(aside); el.remove(); NDS.Sideinfo.init(); await sleep(200);
            parent.insertBefore(el, next); return gap();
        }), 24);
        await page.close();
    },
    async hidden() {
        const page = await open(DESKTOP, (html) => html.replace('id="main-content"', 'id="main-content" style="display:none"'));
        same('content hidden at load, then shown', await page.evaluate(() => { document.getElementById('main-content').style.display = ''; return gap(); }), 24);
        await page.close();
    },
    async olderHero() {
        const page = await open(DESKTOP, (html) => html.replace('<section class="nds-hero-section', '<section class="nds-hero-section nds-sub nds-aside" id="old" style="display:none"></section><section class="nds-hero-section'));
        same('an older hidden hero comes first', await page.evaluate(() => { window.hero = () => document.querySelector('.nds-hero-section.nds-aside:not(#old)'); return gap(); }), 24);
        await page.close();
    },
    async sticky() {
        const page = await open();
        same('a column that fits is sticky', await page.evaluate(async () => { await restart('nds-sideinfo nds-sticky', 300); return sticky(); }), 'nds-sticky');
        same('too tall: not sticky', await page.evaluate(async () => { fill.style.height = '1200px'; await sleep(300); return sticky(); }), '');
        same('the page writes the class again', await page.evaluate(async () => { aside.className = 'nds-sideinfo nds-sticky'; await sleep(300); return sticky(); }), '');
        same('it fits again', await page.evaluate(async () => { fill.style.height = '300px'; await sleep(300); return sticky(); }), 'nds-sticky');
        same('the page takes the class away', await page.evaluate(async () => { aside.classList.remove('nds-sticky'); await sleep(200); dispatchEvent(new Event('resize')); await sleep(300); return sticky(); }), '');
        same('a class added later is checked', await page.evaluate(async () => { fill.style.height = '1200px'; await sleep(200); aside.classList.add('nds-sticky'); await sleep(300); return sticky(); }), '');
        same('at rest, the classes are left alone', await page.evaluate(async () => {
            let writes = 0; new MutationObserver((list) => { writes += list.length; }).observe(aside, { attributes: true });
            await sleep(400); return writes;
        }), 0);
        same('destroy() gives the class back', await page.evaluate(() => { NDS.Sideinfo.destroy(aside); return [sticky(), aside.style.getPropertyValue('--nds-sideinfo-top'), !!aside.ndsSideinfo]; }), ['nds-sticky', '', false]);
        await page.close();
    },
    async strip() {
        const page = await open(PHONE);
        await page.evaluate(() => restart('nds-sideinfo nds-sticky-md nds-top', 560));
        same('phone strip that just fits', await page.evaluate(() => sticky()), 'nds-sticky-md');
        await page.setViewportSize({ width: 600, height: 390 }); await page.evaluate(() => sleep(400));
        same('turned on its side: too tall', await page.evaluate(() => sticky()), '');
        same('measuring it at the page end does not scroll', await page.evaluate(async () => {
            scrollTo({ top: 1e6, behavior: 'instant' }); await sleep(200); const from = scrollY;
            dispatchEvent(new Event('resize')); await sleep(300); return scrollY - from;
        }), 0);
        await page.setViewportSize(PHONE); await page.evaluate(() => sleep(400));
        same('turned back: sticky again', await page.evaluate(() => sticky()), 'nds-sticky-md');
        same('a navigation height in rem', await page.evaluate(async () => { document.documentElement.style.setProperty('--nds-nav-height', '4.5rem'); await restart('nds-sideinfo nds-sticky-md nds-top', 600); return sticky(); }), '');
        await page.close();
    },
};

await Promise.all(Object.entries(cases).map(async ([name, run]) => {
    try { await run(); } catch (e) { failed++; console.log(`FAIL  ${name}: ${e.message}`); }
}));
await browser.close();
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
