// Countdown: server time, targets, views that leave and come back, copies, destroy, language, bad dates.
//   node scripts/check-countdown.mjs [baseUrl]      ENGINE=webkit runs it as Safari
// Needs the dev server up. One line per case; exit 1 on a miss.
import { launch } from './lib/browser.mjs';

const BASE = (process.argv[2] || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const browser = await launch();
let failed = 0;
const check = (name, ok, detail = '') => {
    if (!ok) failed++;
    console.log(`${ok ? 'pass' : 'FAIL'}  ${name}${detail !== '' ? `  (${JSON.stringify(detail)})` : ''}`);
};
const same = (name, got, want) => check(name, JSON.stringify(got) === JSON.stringify(want), got);
const near = (name, got, want) => check(name, Math.abs(got - want) <= 15, got);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// `before` runs in the page before any script; `html` is in the page when NDS starts.
async function open({ html = '', before, arg } = {}) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    if (html) await page.route('**/playground.html', async (route) => {
        const response = await route.fetch();
        await route.fulfill({ response, body: (await response.text()).replace('<main', `<div id="host">${html}</div><main`) });
    });
    if (before) await page.addInitScript(before, arg);
    await page.goto(`${BASE}/playground.html`, { waitUntil: 'load' });
    await page.evaluate(() => NDS.init.ready);
    await page.evaluate(() => {
        // Seconds shown by the default markup; null while it shows placeholders.
        window.read = (el) => {
            const at = (u) => Number(el.querySelector(`[data-unit="${u}"] .nds-countdown-value, .nds-countdown-value[data-unit="${u}"]`)?.textContent);
            const n = (at('d') || 0) * 86400 + at('h') * 3600 + at('m') * 60 + at('s');
            return Number.isFinite(n) && el.querySelector('[data-unit="s"]') ? n : null;
        };
        window.add = (html, root = document.body) => { root.insertAdjacentHTML('beforeend', html); return root.lastElementChild; };
    });
    return page;
}
const SPAN = (attrs) => `<span class="nds-countdown" ${attrs}></span>`;
const load = (page) => page.evaluate(() => NDS.Countdown.init());   // the bundle can land after ready

const cases = {
    async serverTime() {
        // The server says 10:00:00 as it answers; the page is then 20 minutes old.
        const page = await open({ html: SPAN('id="first" data-countdown="2030-01-01T12:00:00Z"'), before: () => {
            document.addEventListener('readystatechange', () => document.documentElement.setAttribute('data-countdown-now', '2030-01-01T10:00:00Z'), { once: true });
        } });
        await load(page); await wait(1200);
        near('the server time on <html> sets the clock', await page.evaluate(() => read(document.getElementById('first'))), 7200);
        const late = await page.evaluate(async () => {
            const real = Date.now;
            Date.now = () => real() + 20 * 6e4;
            const el = add('<span class="nds-countdown" data-countdown="2030-01-01T12:00:00Z"></span>');
            NDS.init.mount(el);
            await new Promise((r) => setTimeout(r, 1200));
            return read(el);
        });
        near('a countdown added 20 minutes later has 20 minutes less', late, 6000);
        await page.close();
    },
    async targets() {
        const page = await open({ html: SPAN('id="early" data-countdown-seconds="600"'), before: () => {
            document.addEventListener('DOMContentLoaded', () => NDS.Countdown.setTarget(document.getElementById('early'), 120));
        } });
        await load(page); await wait(1500);
        near('a target set before the start holds', await page.evaluate(() => read(document.getElementById('early'))), 118);
        same('and through a mount', await page.evaluate(async () => {
            const el = document.createElement('span');
            el.className = 'nds-countdown'; el.setAttribute('data-countdown-seconds', '600');
            NDS.Countdown.setTarget(el, 50);
            document.body.append(el); NDS.init.mount(el);
            await new Promise((r) => setTimeout(r, 100));
            return read(el) <= 50;
        }), true);
        await page.close();
    },
    async comeBack() {
        const page = await open({ html: SPAN('id="kept" data-countdown-seconds="600"') });
        await load(page);
        const got = await page.evaluate(async () => {
            const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
            const el = document.getElementById('kept'), host = el.parentNode;
            let ticks = 0;
            el.addEventListener('nds:countdown:tick', () => ticks++);
            el.remove(); await sleep(2200);
            const away = ticks;
            host.append(el); await sleep(100);
            const back = read(el);
            await sleep(1500);
            return { away, back, moved: read(el) < back, ticks };
        });
        check('off the page it stops, back on the page it goes on', got.away <= 1 && got.back <= 598 && got.moved, got);
        same('two moves in a row leave one timer', await page.evaluate(async () => {
            const el = document.getElementById('kept'), host = el.parentNode;
            for (let i = 0; i < 2; i++) { el.remove(); await new Promise((r) => setTimeout(r, 1100)); host.append(el); }
            await new Promise((r) => setTimeout(r, 300));
            let ticks = 0;
            el.addEventListener('nds:countdown:tick', () => ticks++);
            await new Promise((r) => setTimeout(r, 3000));
            return ticks;
        }), 3);
        await page.close();
    },
    async addedAndCopied() {
        const page = await open({ html: SPAN('id="one" data-countdown-seconds="600"') });
        await load(page);
        const got = await page.evaluate(async () => {
            const added = add('<span class="nds-countdown" data-countdown-seconds="300"></span>');
            const copy = document.getElementById('one').cloneNode(true);
            copy.id = 'copy'; document.body.append(copy);
            await new Promise((r) => setTimeout(r, 200));
            const start = [read(added), read(copy)];
            await new Promise((r) => setTimeout(r, 1500));
            return [start[0] > 295, read(added) < start[0], read(copy) < start[1]];
        });
        same('one added later starts, and a copy runs', got, [true, true, true]);
        await page.close();
    },
    async loopCopies() {
        // A swiper that starts after its countdown: the copies take the live target and leave the linked parts alone.
        const slide = (i) => `<div class="nds-swiper-slide">${i ? i : '<span class="nds-countdown" id="deal" data-countdown-seconds="1" data-countdown-hide="apply"></span>'}</div>`;
        const page = await open({ html: SPAN('data-countdown-seconds="600"') });
        await load(page);
        const got = await page.evaluate(async (slides) => {
            const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
            add('<button id="apply">Apply</button>');
            const swiper = add(`<div class="nds-swiper" data-swiper-loop><div class="nds-swiper-wrapper">${slides}</div></div>`);
            await sleep(100);
            NDS.Countdown.setTarget('#deal', 500);
            await NDS.Swiper.create(swiper); await sleep(2300);
            const copies = [...swiper.querySelectorAll('.nds-swiper-clone .nds-countdown')];
            return [copies.length > 0, copies.every((el) => Math.abs(read(el) - read(document.getElementById('deal'))) <= 1), document.getElementById('apply').hidden];
        }, [0, 1, 2].map(slide).join(''));
        same('loop copies follow the real countdown and hide nothing', got, [true, true, false]);
        same('a root added before its content waits for it', await page.evaluate(async () => {
            const el = document.createElement('span');
            el.className = 'nds-countdown'; document.body.append(el);
            await new Promise((r) => setTimeout(r, 100));
            return el.innerHTML;
        }), '');
        await page.close();
    },
    async destroy() {
        const page = await open({ html: SPAN('id="view" data-countdown-seconds="600"') });
        await load(page);
        const got = await page.evaluate(async () => {
            const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
            const el = document.getElementById('view');
            let ticks = 0;
            el.addEventListener('nds:countdown:tick', () => ticks++);
            const count = NDS.init.destroy(el); ticks = 0;
            await sleep(2200);
            const after = ticks;
            el.setAttribute('data-countdown-seconds', '60');
            NDS.init.mount(el); await sleep(100);
            return { count, after, again: read(el) <= 60, twice: [NDS.Countdown.destroy(el), NDS.Countdown.destroy(el), NDS.Countdown.destroy(null)].length };
        });
        same('destroy stops it, and new markup counts after a mount', got, { count: 1, after: 0, again: true, twice: 3 });
        same('destroy after the end puts the content back', await page.evaluate(async () => {
            const el = add('<span class="nds-countdown" data-countdown="2020-01-01T00:00Z">in <span data-unit="h">--</span> hours <span class="nds-countdown-ended">over</span></span>');
            NDS.init.mount(el);
            await new Promise((r) => setTimeout(r, 100));
            const ended = el.textContent.trim();
            NDS.init.destroy(el);
            return [ended, el.textContent.replace(/\s+/g, ' ').trim(), el.dataset.state || ''];
        }), ['over', 'in 00 hours over', '']);
        await page.close();
    },
    async events() {
        const page = await open({ html: SPAN('data-countdown-seconds="600"') });
        await load(page);
        const run = (attrs, ms = 0) => page.evaluate(async ([attrs, ms]) => {
            const el = document.createElement('span'), seen = [];
            el.className = 'nds-countdown';
            for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
            for (const type of ['warn', 'end']) el.addEventListener(`nds:countdown:${type}`, () => seen.push(type));
            document.body.append(el); NDS.init.mount(el);
            await new Promise((r) => setTimeout(r, ms));
            return [seen, el.dataset.state || ''];
        }, [attrs, ms]);
        same('a deadline already over ends with no warning', await run({ 'data-countdown': '2020-01-01T00:00Z', 'data-countdown-warn': '60' }), [['end'], 'ended']);
        same('a running one warns once, then ends once', await run({ 'data-countdown-seconds': '3', 'data-countdown-warn': '2' }, 4600), [['warn', 'end'], 'ended']);
        await page.close();
    },
    async dates() {
        const page = await open({ html: SPAN('data-countdown-seconds="600"') });
        await load(page);
        same('impossible dates do not start; real ones do', await page.evaluate(() => {
            const starts = (target) => { const el = add('<span class="nds-countdown" data-countdown=""></span>'); NDS.Countdown.setTarget(el, target); return read(el) !== null; };
            return ['2090-02-31', '2090-13-01', '2090-01-01T25:00', '2090-01-01T10:60', '2089-02-29', '2092-02-29', '2090-12-31', '2090-12-31T24:00', '2090-12-31T23:59:59+0300'].map(starts);
        }), [false, false, false, false, false, true, true, true, true]);
        await page.close();
    },
    async words() {
        const unit = '<span data-unit="h"><span class="nds-countdown-value">--</span> <span class="nds-countdown-label"></span></span><span data-unit="s"><span class="nds-countdown-value">--</span></span>';
        const page = await open({ html: `<span class="nds-countdown" id="run" data-countdown-seconds="72000">${unit}</span><span class="nds-countdown" id="over" data-countdown="2020-01-01T00:00Z">${unit}</span>` });
        await load(page);
        const got = await page.evaluate(async () => {
            const words = () => ['run', 'over'].map((id) => document.querySelector(`#${id} .nds-countdown-label`).textContent);
            document.documentElement.lang = 'en'; document.documentElement.dir = 'ltr'; await new Promise((r) => setTimeout(r, 900));
            const en = words();
            document.documentElement.lang = 'ar'; document.documentElement.dir = 'rtl'; await new Promise((r) => setTimeout(r, 900));
            return [en.every((w) => /^hours?$/.test(w)), words().every((w) => /[\u0600-\u06ff]/.test(w))];
        });
        same('a running and an ended one follow the language', got, [true, true]);
        same('an ended one that was away follows it too', await page.evaluate(async () => {
            const el = document.getElementById('over'), host = el.parentNode;
            el.remove(); await new Promise((r) => setTimeout(r, 50));
            document.documentElement.lang = 'en'; await new Promise((r) => setTimeout(r, 900));
            host.append(el); await new Promise((r) => setTimeout(r, 100));
            return /^hours?$/.test(el.querySelector('.nds-countdown-label').textContent);
        }), true);
        same('an unchanged number is not rewritten', await page.evaluate(async () => {
            let writes = 0;
            const watch = new MutationObserver((list) => { writes += list.length; });
            watch.observe(document.querySelector('#run [data-unit="h"]'), { childList: true, characterData: true, subtree: true });
            NDS.Countdown.setTarget('#run', 71990); writes = 0; watch.takeRecords();
            await new Promise((r) => setTimeout(r, 2500));
            return writes;
        }), 0);
        await page.close();
    },
};

try {
    // Side by side: each case has its own page.
    await Promise.all(Object.entries(cases).map(([name, run]) => run().catch((e) => check(`${name} ran`, false, e.message.split('\n')[0]))));
} finally {
    await browser.close();
}
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
