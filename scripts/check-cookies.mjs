// The cookie panel and the stored consent: choices, other tabs, focus, countdown, a page's own panel, blocked cookies.
//   node scripts/check-cookies.mjs [baseUrl]      ENGINE=webkit runs it as Safari
// Needs the dev server up. One line per case; exit 1 on a miss.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from './lib/browser.mjs';

const BASE = (process.argv[2] || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const PAGE = `${BASE}/playground.html`;
// The head script consumers paste, as the doc prints it.
const doc = readFileSync(join(import.meta.dirname, '..', 'ui-shell', 'cookies.md'), 'utf8');
const from = doc.indexOf('window.dataLayer = window.dataLayer');
const HEAD = doc.slice(from, doc.indexOf("gtag('js'", from));

const browser = await launch({ ignoreDefaultArgs: ['--disable-back-forward-cache'] });
let failed = 0;
const same = (name, got, want) => {
    const ok = JSON.stringify(got) === JSON.stringify(want);
    if (!ok) failed++;
    console.log(`${ok ? 'pass' : 'FAIL'}  ${name}  (${JSON.stringify(got)})`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function tab(context, init) {
    const page = await context.newPage();
    // The demo site opts out of the auto-open.
    await page.route('**/*.html', async (route) => {
        const response = await route.fetch();
        await route.fulfill({ response, body: (await response.text()).replace("'data-cookies-no-auto-open',''", "'data-x',''") });
    });
    if (init) await page.addInitScript(init);
    await page.goto(PAGE, { waitUntil: 'load' });
    await page.evaluate(() => NDS.init.ready);
    await page.evaluate(() => {
        const bar = document.createElement('div');
        bar.style.cssText = 'position:fixed;inset-block-start:0;inset-inline-start:0;z-index:99999;background:#fff';
        bar.innerHTML = '<button id="toggle" type="button" data-cookies-toggle>cookies</button><button id="manage" type="button" data-cookies-toggle="manage">manage</button><input id="field">';
        document.body.append(bar);
        window.__events = [];
        document.addEventListener('nds:cookies:consent', (e) => window.__events.push(e.detail));
    });
    return page;
}
const context = (width = 1280) => browser.newContext({ viewport: { width, height: 800 } });
const view = (page) => page.evaluate(() => {
    const panel = document.getElementById('nds-cookies-panel');
    return panel?.open ? [...panel.querySelectorAll('[data-cookies-view]:not([hidden])')].map((el) => el.dataset.cookiesView).join() : 'closed';
});
const active = (page) => page.evaluate(() => {
    const el = document.activeElement;
    return el.id || (el.matches('[data-panel-close]') ? 'close button' : el.tagName);
});
const button = (action) => `#nds-cookies-panel [data-cookies-view]:not([hidden]) [data-cookies-action="${action}"]`;
const press = (page, action) => page.click(button(action));
const openPanel = async (page, id = 'toggle') => { await page.click(`#${id}`); await page.waitForSelector('#nds-cookies-panel[data-state~="open"]:not([data-state~="opening"])'); };
const ga = (page) => page.evaluate(() => [NDS.consent.get(), window['ga-disable-G-XXXXXXXXXX']]);

const cases = {
    // Opened before the 6 seconds are up: the notice stays away, then comes once the page is free.
    async waits() {
        await Promise.all([
            ['a menu', () => document.querySelector('.nds-main-nav .nds-has-menu > .nds-nav-link').click(), () => NDS.MainNav.closeMenus()],
            ['a modal', async () => {
                const modal = document.createElement('dialog');
                modal.id = 'wm'; modal.className = 'nds-modal'; modal.innerHTML = '<button type="button" class="nds-btn nds-modal-close">x</button>';
                document.body.append(modal); await NDS.init.mount(modal); NDS.Modal.open('wm');
            }, () => NDS.Modal.close('wm')],
        ].map(async ([name, open, close]) => {
            const ctx = await context(), page = await tab(ctx);
            await page.evaluate(open);
            await wait(8000);
            const during = await view(page);
            await page.evaluate(close);
            await wait(2000);
            same(`the notice waits for ${name}`, [during, await view(page)], ['closed', 'notice']);
            await ctx.close();
        }));
    },
    async stored() {
        for (const [choice, want] of [[['performance'], true], [['performance', 'functional'], true], [['functional', 'targeting'], false], [true, true], [false, false]]) {
            const c = await context();
            const first = await tab(c);
            await first.evaluate((x) => NDS.consent.set(x), choice);
            const next = await tab(c, `${HEAD};window.__early = !window['ga-disable-G-XXXXXXXXXX'];`);
            same(`${JSON.stringify(choice)}: the head script reads the stored choice`, await next.evaluate(() => [window.__early, NDS.consent.isAllowed('performance')]), [want, want]);
            await c.close();
        }
        const c = await context();
        const page = await tab(c);
        await page.evaluate(() => { document.cookie = 'nds-consent=performance%2Cfunctional;path=/'; });
        const next = await tab(c, `${HEAD};window.__early = !window['ga-disable-G-XXXXXXXXXX'];`);
        same('a list an older version stored still reads', await next.evaluate(() => [window.__early, NDS.consent.isAllowed('functional'), NDS.consent.isAllowed('targeting')]), [true, true, false]);
        await c.close();
    },
    async otherPages() {
        const c = await context();
        const init = () => { window.GA_TRACKING_ID = 'G-XXXXXXXXXX'; window.__gtag = []; window.gtag = (...args) => window.__gtag.push(args[2]?.analytics_storage); };
        const page = await tab(c, init);
        await page.evaluate(() => NDS.consent.set(true));
        const other = await tab(c, init);
        await other.evaluate(() => NDS.consent.set(false));
        const show = () => page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); return [NDS.consent.get(), window['ga-disable-G-XXXXXXXXXX'], window.__gtag.at(-1), window.__events.length, window.__events.at(-1).consent]; });
        same('a refusal in another tab reaches this one', await show(), ['declined', true, 'denied', 2, 'declined']);
        same('coming back again repeats nothing', await show(), ['declined', true, 'denied', 2, 'declined']);
        await other.close();
        await page.evaluate(() => { NDS.consent.set(true); addEventListener('pageshow', (e) => { window.__persisted = e.persisted; }); });
        await page.goto(`${BASE}/components/button.html`);
        await page.evaluate(() => NDS.init.ready);
        await page.evaluate(() => NDS.consent.set(false));
        await page.evaluate(() => { setTimeout(() => history.back()); }); await wait(1500);   // goBack() waits for a load a kept page never fires
        if (await page.evaluate(() => window.__persisted)) same('Back to a kept page: the refusal reaches it', await ga(page), ['declined', true]);
        else console.log('skip  Back: this browser kept no page');
        await c.close();
    },
    async typing() {
        const c = await context();
        const page = await tab(c);
        await openPanel(page); await press(page, 'accept');
        await page.click('#field'); await page.keyboard.type('abc'); await wait(6000); await page.keyboard.type('def');
        same('the countdown leaves the field being typed in', [await view(page), await active(page), await page.inputValue('#field')], ['closed', 'field', 'abcdef']);
        await openPanel(page); await page.click(`#nds-cookies-panel [data-cookies-view="notice"] [data-panel-close]`); await wait(700);
        same('closed by hand, focus goes back to the button', [await view(page), await active(page)], ['closed', 'toggle']);
        await page.focus('#field');
        await page.evaluate(() => NDS.Cookies.open('manage', document.getElementById('manage'))); await wait(700);
        await page.keyboard.press('Enter'); await wait(700);
        same('open(view, opener): focus goes to the opener it was given', await active(page), 'manage');
        await openPanel(page); await page.focus('#manage'); await page.keyboard.press('Enter'); await wait(400); await page.keyboard.press('Enter'); await wait(700);
        same('a second button pressed while open gets the focus back', await active(page), 'manage');
        await c.close();
    },
    async countdown() {
        const c = await context();
        const page = await tab(c);
        await openPanel(page); await press(page, 'accept'); await wait(700);
        await page.click('#manage'); await wait(5500);
        same('opened again in the countdown, it stays', await view(page), 'manage');
        await c.close();
    },
    async doubleClick() {
        for (const [width, action, want] of [[1280, 'accept', ['done', 'accepted']], [390, 'manage', ['manage', null]]]) {
            const c = await context(width);
            const page = await tab(c);
            await openPanel(page);
            await page.dblclick(button(action), { delay: 30 }); await wait(300);
            same(`a double click on ${action} at ${width}px counts once`, [await view(page), await page.evaluate(() => NDS.consent.get())], want);
            await wait(300);
            await press(page, width === 1280 ? 'undo' : 'save');
            same('the next press works', await view(page), width === 1280 ? 'notice' : 'done');
            await c.close();
        }
    },
    async ownPanel() {
        const c = await context();
        const page = await tab(c);
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.evaluate(() => {
            document.getElementById('nds-cookies-panel')?.remove();   // the built one can be there already
            const template = document.createElement('template');
            template.innerHTML = '<dialog id="nds-cookies-panel" class="nds-panel" data-panel-side="bottom" data-panel-static aria-label="Cookies"><div data-cookies-view="notice"><button type="button" class="nds-btn" data-panel-close>x</button><button type="button" class="nds-btn" data-cookies-action="accept">ok</button><input type="checkbox" data-cookies-category="chat"></div></dialog>';
            document.body.append(template);
        });
        same('its own category is in the event before the panel is unpacked', await page.evaluate(() => { NDS.consent.set(true); return window.__events.at(-1).categories.chat; }), true);
        await openPanel(page, 'manage');
        same('no manage view: the notice shows', await view(page), 'notice');
        await press(page, 'accept'); await wait(800);
        same('no done view: the choice closes it', [await view(page), await page.evaluate(() => window.__events.at(-1).categories.chat), errors], ['closed', true, []]);
        await page.evaluate(() => NDS.consent.set(false));
        same('its own category is in the event on a refusal too', await page.evaluate(() => window.__events.at(-1).categories.chat), false);
        await c.close();
    },
    async autoOpen() {
        const c = await context();
        const page = await tab(c);
        await page.focus('#field');
        await page.waitForFunction(() => document.getElementById('nds-cookies-panel')?.matches('[data-state~="open"]:not([data-state~="opening"])'), null, { timeout: 12000 });
        same('the auto-open takes no focus', await active(page), 'field');
        await page.focus('#toggle'); await page.keyboard.press('Enter'); await wait(400);
        same('a press on the button moves into the open panel', await active(page), 'close button');
        await page.keyboard.press('Enter'); await wait(700);
        same('and back to it on close', [await view(page), await active(page)], ['closed', 'toggle']);
        await c.close();
        const c2 = await context();
        const next = await tab(c2);
        await next.focus('#field');
        await next.waitForFunction(() => document.getElementById('nds-cookies-panel')?.matches('[data-state~="open"]:not([data-state~="opening"])'), null, { timeout: 12000 });
        await next.keyboard.type('a'); await next.focus(button('accept')); await next.keyboard.press('Enter'); await wait(300);
        await next.keyboard.press('Enter'); await wait(700);
        same('a keyboard user who moved in goes back where they were', [await view(next), await active(next)], ['closed', 'field']);
        await c2.close();
    },
    async trackers() {
        const c = await context();
        const page = await tab(c);
        same('Ads cookies go when only targeting is refused', await page.evaluate(() => {
            for (const name of ['_ga', '_gac_1', '_gcl_au', '_fbp']) document.cookie = `${name}=1;path=/`;
            NDS.consent.set(['performance']);
            return document.cookie.split('; ').map((x) => x.split('=')[0]).filter((x) => x.startsWith('_')).sort();
        }), ['_ga']);
        await openPanel(page); await press(page, 'accept'); await wait(400);
        same('the saved message is announced', await page.evaluate(() => {
            const text = document.querySelector('#nds-cookies-panel [data-cookies-view="done"] [role="status"]').textContent.trim();
            return [...document.querySelectorAll('body > [aria-live]')].some((el) => el.textContent.trim() === text);
        }), true);
        await c.close();
    },
    // Tab at the page end never rests behind the notice (WCAG 2.4.11), and the room it takes goes with it.
    async covered() {
        for (const width of [1280, 360]) {
            const c = await context(width), page = await tab(c);
            await page.evaluate(() => NDS.Cookies.open('notice', null, { focus: false }));
            await page.waitForSelector('#nds-cookies-panel[data-state~="open"]:not([data-state~="opening"])');
            const links = await page.evaluate(() => { const all = [...document.querySelectorAll('footer a[href]')]; all.forEach((el, i) => { el.dataset.n = i; }); return all.length; });
            const hidden = [];
            for (let i = 0; i < links; i++) {
                await page.keyboard.press('Shift'); // keyboard modality, so focus() is focus-visible
                await page.evaluate((i) => document.querySelector(`footer [data-n="${i}"]`).focus(), i);
                // Safari glides there: give it a second to arrive.
                await page.waitForFunction(() => document.activeElement.getBoundingClientRect().bottom <= document.getElementById('nds-cookies-panel').getBoundingClientRect().top, null, { timeout: 1000 }).catch(() => hidden.push(i));
            }
            same(`${width}px: no footer link behind the notice (${links} links)`, [links > 0, hidden], [true, []]);
            await page.evaluate(() => NDS.Cookies.close()); await wait(600);
            same(`${width}px: closed, the page keeps no extra room`, await page.evaluate(() => [document.documentElement.style.paddingBlockEnd, document.documentElement.style.scrollPaddingBlockEnd]), ['', '']);
            await c.close();
        }
    },
    async blocked() {
        const c = await context();
        const page = await c.newPage();
        await page.route('**/*', async (route) => {
            if (route.request().url().endsWith('/frame.html')) return route.fulfill({ contentType: 'text/html', body: `<iframe sandbox="allow-scripts" src="${PAGE}" width="1200" height="700"></iframe>` });
            const response = await route.fetch();
            return route.fulfill({ response, headers: { ...response.headers(), 'access-control-allow-origin': '*' } });
        });
        await page.goto(`${BASE}/frame.html`); await wait(2500);
        same('a sandboxed iframe with no cookies still starts', await page.frames()[1].evaluate(() => [typeof NDS.consent?.set, typeof NDS.init, NDS.consent.get(), document.documentElement.hasAttribute('data-nds-loaded')]), ['function', 'object', null, true]);
        await c.close();
    },
};

try {
    // Side by side: each case has its own cookies.
    await Promise.all(Object.entries(cases).map(([name, run]) => run().catch((e) => same(`${name} ran`, e.message.split('\n')[0], ''))));
} finally {
    await browser.close();
}
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
