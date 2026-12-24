// Trusted Types: every component works while the page enforces
// `require-trusted-types-for 'script'; trusted-types nds site` (ui-shell/head.md#trusted-types).
// The canon blocks of each doc page become live markup, as on a consumer's page, with no docs script.
// Each page is used: menus, pickers, fields, dialogs, Editor, PDF export.
//
//   node scripts/check-trusted-types.mjs [baseUrl] [page …]
//   JS=<dir>    test other bundles (ones from before the support must fail)
//   REPORT=1    report-only: nothing is blocked, so every unwrapped write the run reaches is listed. With
//               old bundles that is the run's coverage.
// Pass: no violation from an NDS bundle, and every behavior line passes.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, log, step, STEP_MS } from './lib/browser.mjs';

const ROOT = join(import.meta.dirname, '..');
const args = process.argv.slice(2);
const BASE = (args[0]?.startsWith('http') ? args.shift() : 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const REPORT = !!process.env.REPORT;
const CSP = { [`content-security-policy${REPORT ? '-report-only' : ''}`]: "require-trusted-types-for 'script'; trusted-types nds site default" };
const SLOW = STEP_MS * 6;
const PAGES = args.length ? args : ['accessibility', ...`accordion alert autocomplete calendar chart chips code content-switcher countdown cooldown custom-select
date-picker drawer dropmenu editor empty expandable export feedback filter form formatted-input ipv list modal multiselect otp pagination password progress
rating scroll-more selection share slider sort stepper swiper table tabs taginput time-picker toc tooltip upload user-feedback`.split(/\s+/)];

let failed = 0;
const ok = (name, pass, detail = '') => { if (!pass) failed++; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail === '' ? '' : `  — ${JSON.stringify(detail)}`}`); };
// What the checks below hand over unapproved on purpose: the site's own HTML, and other origins' scripts.
const EXPECTED = /<p>y<\/p>|tt-srv|other\.test|data:text\/javascript/;
const sites = new Map(); // bundle:line:col → { pages, sample }

const browser = await step('launch Chrome', () => launch({ timeout: SLOW }), SLOW);
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
await context.addInitScript(() => {
    window.ttViolations = [];
    document.addEventListener('securitypolicyviolation', (e) => {
        if (!/trusted|require/.test(e.violatedDirective)) return;
        window.ttViolations.push({ at: `${(e.sourceFile || '').split('/').pop().split('?')[0]}:${e.lineNumber}:${e.columnNumber}`, sample: e.sample.slice(0, 70) });
    });
    window.sitePolicy = window.trustedTypes?.createPolicy('site', { createHTML: (html) => html });
    window.print = () => {};
    // A toolbar menu saves the selection on mousedown.
    window.ttPress = (el) => { el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true })); el.click(); };
});
if (process.env.JS) await context.route('**/assets/js/*.min.js*', (route) => {
    const file = join(process.env.JS, new URL(route.request().url()).pathname.split('/').pop());
    return existsSync(file) ? route.fulfill({ contentType: 'text/javascript', body: readFileSync(file) }) : route.continue();
});
await context.route('**/nds-docs.min.js*', (route) => route.fulfill({ contentType: 'text/javascript', body: '' }));
await context.route('**/tt-own.js', (route) => route.fulfill({ contentType: 'text/javascript', body: '' }));   // Theme removes a script that fails
await context.route('**/api/**', (route) => route.fulfill(route.request().url().includes('/api/results')
    ? { contentType: 'text/html', body: '<html><body><div id="tt-srv" data-filter-items>served</div></body></html>' } : { contentType: 'application/json', body: JSON.stringify([{ Title: 'Alpha one' }, { Title: 'Beta' }, { Title: 'Alpine' }]) }));
await context.route(/\.html(\?|$)/, async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const response = await route.fetch({ timeout: SLOW });
    const body = (await response.text())
        .replace(/<script type="text\/html"([^>]*\bdata-canon\b[^>]*)>([\s\S]*?)<\/script>/g, (all, attributes, markup) =>
            (/data-lang=|data-preview="(?:none|js|page)"/.test(attributes) || /<html|<head|<body/i.test(markup) ? '' : `<div class="tt-live">${markup}</div>`));
    return route.fulfill({ response, body, headers: { ...response.headers(), ...CSP } });
});

async function open(name) {
    const page = await context.newPage();
    const path = { accessibility: 'index.html', expandable: 'utilities/expandable.html' }[name] || (name.includes('/') ? name : `components/${name}.html`);
    const response = await page.goto(`${BASE}/${path}`, { waitUntil: 'load', timeout: SLOW });
    if (!response?.ok()) { await page.close(); return null; }
    await page.waitForFunction(() => document.documentElement.hasAttribute('data-nds-loaded'), null, { timeout: SLOW });
    await page.evaluate(() => Promise.race([NDS.init.ready, new Promise((done) => setTimeout(done, 8000))]));
    return page;
}
async function collect(page, name) {
    for (const { at, sample } of await page.evaluate(() => window.ttViolations)) {
        if (!/^nds-/.test(at)) continue; // the doc page's own inline scripts
        if (!REPORT && EXPECTED.test(sample)) continue;
        const entry = sites.get(at) || { pages: new Set(), sample };
        entry.pages.add(name);
        sites.set(at, entry);
    }
}

// Every component: press what opens, type in what takes text.
async function use(page) {
    await page.evaluate(async () => {
        const wait = (ms) => new Promise((done) => setTimeout(done, ms));
        const isShown = (el) => el.getClientRects().length > 0;
        const root = document.getElementById('main-content') || document.body;
        const press = async (selector, limit) => {
            for (const el of [...root.querySelectorAll(selector)].filter(isShown).slice(0, limit)) {
                try { el.click(); } catch { /* a page's own handler */ }
                await wait(60);
                document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            }
        };
        await press('.nds-dropmenu-trigger, .nds-accordion-btn, [data-sub-toggle], .nds-expand-btn, .nds-select .nds-form-control', 14);
        for (const input of [...root.querySelectorAll('.tt-live input:not([type=hidden]):not([type=file]), .tt-live textarea')].filter(isShown).slice(0, 16)) {
            input.focus();
            if (/^(text|search|tel|email|url|password|)$/.test(input.type) && !input.readOnly) {
                input.value = 'al';
                input.dispatchEvent(new Event('input', { bubbles: true }));
            }
            input.click();
            await wait(60);
        }
        for (const form of root.querySelectorAll('.tt-live form')) form.requestSubmit?.call(Object.assign(form, { onsubmit: () => false }));
        await wait(350);
    });
}

const live = (name) => `NDS.${name} && !NDS.${name}.__ndsStub`;
const ready = (page, ...names) => page.waitForFunction(names.map(live).join(' && '), null, { timeout: SLOW });

// What a component must still DO. Each entry returns [line, passed, detail] rows.
const BEHAVIOR = {
    accessibility: async (page) => {
        // First: a page under a modal takes no outside click.
        const theme = await page.evaluate(async () => {
            const host = document.body.appendChild(document.createElement('div'));
            const option = (value, src) => { const b = document.createElement('button'); b.setAttribute('data-theme-value', value); b.setAttribute('data-theme-js', src); return b; };
            const own = option('tt-own', `${location.origin}/tt-own.js`), foreign = option('tt-foreign', 'https://other.test/tt.js'), data = option('tt-data', 'data:text/javascript,window.ttHacked=1');
            host.append(own, foreign, data);
            NDS.Theme.init();
            const scripts = {};
            for (const b of [own, foreign, data]) {
                b.click();
                await new Promise((done) => setTimeout(done, 400));
                scripts[b.getAttribute('data-theme-value')] = !!document.getElementById('nds-theme-js-' + b.getAttribute('data-theme-value'));
            }
            return { ...scripts, hacked: !!window.ttHacked };
        });
        await page.evaluate(() => { const b = document.querySelector('[data-accessibility-toggle]'); b ? b.click() : NDS.Accessibility.open(); });
        const panel = await page.waitForSelector('#nds-accessibility-panel [data-a11y-mode]', { state: 'attached', timeout: SLOW }).catch(() => null);
        await page.evaluate(() => NDS.Cookies.open('manage'));
        const cookies = await page.waitForSelector('#nds-cookies-panel button', { state: 'attached', timeout: SLOW }).catch(() => null);
        const ended = await page.evaluate(async () => {
            await NDS.SessionTimeout.init({ timeout: 600, warn: 60, signin: '/in' });
            await NDS.SessionTimeout.end();
            return document.querySelector('#nds-session-ended .nds-card-title')?.textContent;
        });
        return [['Accessibility panel builds', !!panel], ['Cookies panel builds', !!cookies], ['Session Timeout dialog builds', !!ended, ended],
            ['Theme loads its own origin only', theme['tt-own'] && (REPORT || (!theme['tt-foreign'] && !theme['tt-data'] && !theme.hacked)), theme]];
    },
    alert: async (page) => {
        await ready(page, 'Alert');
        const text = await page.evaluate(() => {
            NDS.Alert.create({ title: 'One <b>', description: 'Two', display: 'toast', duration: 4000, closable: true });
            return [...document.querySelectorAll('.nds-alert-title')].map((el) => el.textContent).includes('One <b>');
        });
        return [['Alert shows its text, escaped', text]];
    },
    feedback: async (page) => [['Feedback shows its text', await page.evaluate(() => {
        const host = document.body.appendChild(document.createElement('div'));
        NDS.Feedback.create({ message: 'Saved', status: 'success', target: host });
        return host.querySelector('.nds-feedback-message')?.textContent === 'Saved';
    })]],
    autocomplete: async (page) => {
        await ready(page, 'Autocomplete');
        const rows = await page.evaluate(async () => {
            const field = (id) => `<div class="nds-form-container" id="${id}" data-min-chars="1"><div class="nds-form-control"><input type="text" id="${id}-input" class="nds-input" autocomplete="on"></div></div>`;
            const host = document.body.appendChild(document.createElement('div'));
            host.innerHTML = sitePolicy.createHTML(field('tt-a') + field('tt-b'));
            const items = [{ Title: 'Alpha & co' }, { Title: 'Alpine' }];
            NDS.Autocomplete.create(host.querySelector('#tt-a'), { items });
            NDS.Autocomplete.create(host.querySelector('#tt-b'), { items, renderItem: (item) => sitePolicy.createHTML(`<b>${NDS.escapeHtml(item.Title)}</b>`) });
            const out = {};
            for (const id of ['tt-a', 'tt-b']) {
                const input = document.getElementById(id + '-input');
                input.focus(); input.value = 'al'; input.dispatchEvent(new Event('input', { bubbles: true }));
                await new Promise((done) => setTimeout(done, 700));
                out[id] = document.querySelector(`#${id} .nds-dropmenu-item .nds-label`)?.innerHTML;
            }
            return out;
        });
        return [['Autocomplete marks the match', rows['tt-a'] === '<mark>Al</mark>pha &amp; co', rows['tt-a']], ["renderItem() takes the site's TrustedHTML", rows['tt-b'] === '<b>Alpha &amp; co</b>', rows['tt-b']]];
    },
    chart: async (page) => {
        await ready(page, 'Chart');
        await page.waitForSelector('.nds-chart svg', { timeout: SLOW });
        const tips = [];
        for (const chart of (await page.$$('.tt-live .nds-chart')).slice(0, 6)) {
            await chart.scrollIntoViewIfNeeded().catch(() => {});
            const box = await chart.boundingBox();
            if (!box) continue;
            for (const [x, y] of [[0.5, 0.6], [0.3, 0.5], [0.7, 0.75], [0.25, 0.8]]) await page.mouse.move(box.x + box.width * x, box.y + box.height * y, { steps: 4 });
            tips.push(await chart.evaluate((el) => el.querySelector('.nds-chart-tooltip strong')?.textContent || ''));
        }
        return [['Chart tooltip fills', tips.some(Boolean), tips]];
    },
    code: async (page) => {
        await page.evaluate(async () => {
            const pre = document.body.appendChild(document.createElement('pre')); pre.className = 'nds-code';
            const code = pre.appendChild(document.createElement('code')); code.className = 'language-css'; code.id = 'tt-code'; code.textContent = '.a { color: #fff; }';
            await NDS.init.mount(pre); await NDS.Code.highlight(code);
        });
        const lines = await page.waitForFunction(() => document.querySelectorAll('.nds-code-line').length, null, { timeout: STEP_MS }).then((h) => h.jsonValue()).catch(() => 0);
        return [['Code is highlighted', lines > 0, lines]];
    },
    'date-picker': async (page) => {
        await page.locator('.tt-live .nds-date-picker .nds-date-picker-toggle').first().click();
        const days = await page.waitForFunction(() => document.querySelectorAll('.nds-date-picker-dates button').length, null, { timeout: STEP_MS }).then((h) => h.jsonValue()).catch(() => 0);
        await page.locator('.next-month:visible').first().click().catch(() => {});
        return [['Date Picker draws its days', days > 27, days]];
    },
    'time-picker': async (page) => {
        await page.locator('.tt-live .nds-time-picker-toggle').first().click();
        const options = await page.waitForFunction(() => document.querySelectorAll('.nds-time-picker-panel .nds-select-option').length, null, { timeout: STEP_MS }).then((h) => h.jsonValue()).catch(() => 0);
        await page.keyboard.press('Escape');
        const odd = await page.evaluate(async () => {
            const field = document.querySelector('.tt-live .nds-time-picker').cloneNode(true);
            [field, ...field.querySelectorAll('*')].forEach((el) => [...el.attributes].filter((a) => /initialized|^data-state$|^id$/.test(a.name)).forEach((a) => el.removeAttribute(a.name)));
            field.querySelectorAll('.nds-time-picker-panel, .nds-dropmenu-menu').forEach((el) => el.remove());
            field.querySelector('input').setAttribute('data-step', '15'); field.setAttribute('data-step', '15');
            field.querySelector('input').value = '10:07';
            document.body.append(field);
            await NDS.init.mount(field);
            field.querySelector('.nds-time-picker-toggle').click();
            await new Promise((done) => setTimeout(done, 400));
            return [...document.querySelectorAll('.nds-time-picker-panel [data-value]')].some((el) => Number(el.dataset.value) === 7 && el.closest('[data-time-picker-unit="minute"]'));
        });
        return [['Time Picker draws its options', options > 20, options], ['Time Picker takes a value off its step', odd]];
    },
    drawer: async (page) => [['Drawer search builds', await page.evaluate(async () => {
        const drawer = [...document.querySelectorAll('.nds-drawer')].find((el) => el.querySelector('.nds-drawer-list li'));
        const copy = drawer.cloneNode(true);
        copy.setAttribute('data-search', ''); copy.querySelectorAll('.nds-drawer-search, .nds-empty-placeholder').forEach((el) => el.remove());
        [copy, ...copy.querySelectorAll('*')].forEach((el) => [...el.attributes].filter((a) => /initialized/.test(a.name)).forEach((a) => el.removeAttribute(a.name)));
        document.body.append(copy);
        await NDS.init.mount(copy);
        return !!copy.querySelector('.nds-drawer-search input');
    })]],
    dropmenu: async (page) => [['Dropmenu search builds', await page.evaluate(() => {
        const host = document.body.appendChild(document.createElement('div')); host.className = 'nds-dropmenu'; host.setAttribute('data-search', '');
        host.innerHTML = sitePolicy.createHTML('<button type="button" class="nds-btn nds-dropmenu-trigger">M</button><div class="nds-dropmenu-menu"><div class="nds-dropmenu-scroll"><button type="button" class="nds-btn nds-dropmenu-item"><span class="nds-label">A</span></button></div></div>');
        NDS.Dropmenu.create(host);
        return !!host.querySelector('.nds-dropmenu-search input') && !!host.querySelector('.nds-empty-message');
    })]],
    countdown: async (page) => {
        await page.evaluate(async () => {
            const el = document.body.appendChild(document.createElement('span')); el.id = 'tt-countdown'; el.className = 'nds-countdown';
            el.setAttribute('data-countdown', new Date(Date.now() + 9e6).toISOString());
            await NDS.init.mount(el.parentElement.lastElementChild); NDS.Countdown.init?.();
        });
        return [['Countdown builds its units', await page.waitForSelector('#tt-countdown [data-unit]', { state: 'attached', timeout: STEP_MS }).then(() => true, () => false)]];
    },
    expandable: async () => [],
    export: async (page) => {
        const printed = await page.evaluate(async () => {
            const frames = () => [...document.querySelectorAll('iframe')];
            NDS.Export.init?.();
            await NDS.Export.openPrint({ columns: [{ key: 'a', label: 'Name' }], rows: [{ a: '<i>x</i>' }] }, { title: 'T & T' });
            const frame = frames().find((f) => f.id.startsWith('nds-export-pdf-'));
            return frame?.contentDocument.querySelector('td')?.textContent;
        });
        return [['PDF export writes its table, escaped', printed === '<i>x</i>', printed]];
    },
    ipv: async (page) => {
        await page.locator('.tt-live .nds-ipv-thumbnail, .tt-live [data-ipv], .tt-live .nds-ipv img').first().click({ force: true }).catch(() => {});
        return [['Image viewer opens', await page.waitForSelector('#nds-ipv-popup-overlay img', { state: 'attached', timeout: STEP_MS }).then(() => true, () => false)]];
    },
    pagination: async (page) => {
        await ready(page, 'Pagination');
        const out = await page.evaluate(async () => {
            const wait = (ms) => new Promise((done) => setTimeout(done, ms));
            const nav = document.body.appendChild(document.createElement('nav')); nav.className = 'nds-pagination'; nav.setAttribute('data-total-pages', '80');
            nav.setAttribute('aria-label', 'Pages');
            await NDS.init.mount(nav); NDS.Pagination.init?.(); await NDS.Pagination.create?.(nav);
            await wait(200);
            const trigger = nav.querySelector('.nds-pagination-ellipsis .nds-dropmenu-trigger');
            trigger?.click(); await wait(500);
            const menu = document.querySelector('.nds-pagination-jump')?.closest('.nds-dropmenu-menu');
            const scroll = menu?.querySelector('.nds-dropmenu-scroll');
            const rows = scroll?.querySelectorAll('.nds-dropmenu-item').length;
            if (scroll) { scroll.scrollTop = 900; await wait(200); scroll.scrollTop = 700; await wait(200); }
            NDS.Pagination.setTotalPages?.(nav, 60, 2);
            const auto = document.body.appendChild(document.createElement('div'));
            auto.innerHTML = sitePolicy.createHTML('<div class="nds-paged-content" data-auto-pagination="2">' + '<p>x</p>'.repeat(9) + '</div>');
            await NDS.init.mount(auto); await wait(200);
            const paged = auto.querySelector('.nds-paged-content');
            const autoPages = document.querySelectorAll('.nds-pagination').length;
            [...paged.children].filter((el) => el.tagName === 'P').slice(1).forEach((el) => el.remove());
            NDS.Pagination.refresh(paged); await wait(100);
            return { autoPages, pages: nav.querySelectorAll('.nds-pagination-item').length, jump: !!menu, rows };
        });
        return [['Pagination builds, with its page menu', out.pages > 4 && out.jump && out.rows > 3, out]];
    },
    table: async (page) => {
        const out = await page.evaluate((report) => {
            const host = document.body.appendChild(document.createElement('div'));
            host.innerHTML = sitePolicy.createHTML('<table class="nds-table"><thead><tr><th>A</th></tr></thead><tbody><tr><td>1</td></tr><tr><td>2</td></tr></tbody></table>');
            const [first, second] = host.querySelectorAll('tbody tr');
            NDS.Table.getRow(first).sub.setContent(sitePolicy.createHTML('<p id="tt-sub">x</p>'));
            let refused = report;
            try { NDS.Table.getRow(second).sub.setContent('<p>y</p>'); } catch { refused = true; }
            return { trusted: !!host.querySelector('#tt-sub'), refused };
        }, REPORT);
        return [["Table setContent() takes the site's TrustedHTML", out.trusted], ['Table leaves a plain string to the site', out.refused]];
    },
    filter: async (page) => {
        const out = await page.evaluate(async () => {
            const wait = (ms) => new Promise((done) => setTimeout(done, ms));
            for (const el of document.querySelectorAll('.tt-live .nds-filter, .tt-live .nds-toolbar')) { el.querySelectorAll('input[type=checkbox]').forEach((box, i) => { if (i < 2) box.click(); }); }
            await wait(500);
            const host = document.body.appendChild(document.createElement('div'));
            const group = (extra) => `<div class="nds-dropmenu nds-filter" data-filter-target="${extra ? 'tt-grid' : 'tt-none'}"><button type="button" class="nds-btn nds-dropmenu-trigger">F</button><div class="nds-dropmenu-menu"><div class="nds-dropmenu-scroll"><div data-filter="kind" data-filter-type="checkbox" data-filter-legend="K" ${extra}></div></div></div></div>`;
            host.innerHTML = sitePolicy.createHTML(group('data-filter-accordion') + '<div id="tt-grid" data-filter-items><div class="nds-card"><span data-filter="kind" data-filter-value="a">a</span></div><div class="nds-card"><span data-filter="kind" data-filter-value="b">b</span></div></div>' + group('') + '<div id="tt-none" data-filter-items><p>none</p></div>');
            NDS.Dropmenu.init(); await NDS.init.mount(host); await wait(200);
            NDS.Filter.getByTarget('tt-grid')?.refresh(); NDS.Filter.getByTarget('tt-none')?.refresh(); await wait(200);
            return { accordion: !!host.querySelector('.nds-accordion-item'), note: !!host.querySelector('[data-filter-empty-note]'), groups: document.querySelectorAll('.tt-live .nds-filter-generated, .tt-live fieldset input').length, chips: document.querySelectorAll('.nds-auto-fill .nds-chip, .nds-filter-chips .nds-chip').length };
        });
        return [['Filter builds its groups, collapsible and empty ones too', out.groups > 0 && out.accordion && out.note, out]];
    },
    upload: async (page) => [['Upload lists a file', await page.evaluate(async () => {
        const host = document.querySelector('.tt-live .nds-upload');
        await NDS.Upload.create(host);
        host.ndsUpload.addFile(new File(['x'], 'tt.pdf', { type: 'application/pdf' }));
        await new Promise((done) => setTimeout(done, 300));
        return document.body.textContent.includes('tt.pdf');
    })]],
    editor: async (page) => {
        await ready(page, 'Editor');
        await page.waitForSelector('.tt-live .nds-editor-editable', { timeout: SLOW });
        const paste = (html, text = '') => page.evaluate(([markup, plain]) => {
            const data = new DataTransfer();
            if (markup) data.setData('text/html', markup);
            if (plain) data.setData('text/plain', plain);
            document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
        }, [html, text]);
        const html = () => page.evaluate(() => document.querySelector('.tt-live .nds-editor-editable').innerHTML);
        const editable = page.locator('.tt-live .nds-editor-editable').first();
        await editable.click();
        await page.keyboard.press('Control+A'); await page.keyboard.press('Delete');
        await paste('<p>First <b>bold</b><script>window.ttHacked=1</script><img src=x onerror="window.ttHacked=1"></p>');
        const first = await html();
        await page.keyboard.press('End'); await page.keyboard.press('Enter');
        await paste('', 'plain & text');
        const second = await html();
        await paste('<span class="nds-tag nds-green" onclick="window.ttHacked=1">Tag</span>');
        const third = await html();
        await page.keyboard.press('Control+Z'); await page.waitForTimeout(200);
        const undone = await html();
        const link = await page.evaluate(async () => {
            const wait = (ms) => new Promise((done) => setTimeout(done, ms));
            const root = document.querySelector('.tt-live .nds-editor-editable').closest('.nds-form-container, .nds-editor');
            const out = {};
            const box = root.querySelector('[data-editor-link-dropmenu]');
            if (box) {
                const ed = root.querySelector('.nds-editor-editable'); ed.focus(); getSelection().selectAllChildren(ed.lastElementChild || ed); getSelection().collapseToEnd();
                ttPress(box.querySelector('.nds-dropmenu-trigger')); await wait(250);
                const menu = document.querySelector('[data-editor-link-url]')?.closest('.nds-dropmenu-menu');
                menu.querySelector('[data-editor-link-url]').value = 'https://example.com/a'; menu.querySelector('[data-editor-link-text]').value = 'tt link';
                menu.querySelector('[data-dropmenu-primary]').click(); await wait(250);
                out.link = !!ed.querySelector('a[href="https://example.com/a"]');
            }
            out.toolbar = !!root.querySelector('[role="toolbar"]');
            return out;
        }).catch((error) => ({ error: error.message.slice(0, 120) }));
        const more = await page.evaluate(async () => {
            const wait = (ms) => new Promise((done) => setTimeout(done, ms));
            const ed = document.querySelector('.tt-live .nds-editor-editable');
            const root = ed.closest('.nds-form-container, .nds-editor');
            const caret = (node, end) => { ed.focus(); getSelection().selectAllChildren(node); end ? getSelection().collapseToEnd() : getSelection().collapseToStart(); document.dispatchEvent(new Event('selectionchange')); };
            const out = {};
            const image = root.querySelector('[data-editor-image-dropmenu]');
            if (image) {
                caret(ed.lastElementChild || ed, true);
                ttPress(image.querySelector('.nds-dropmenu-trigger')); await wait(250);
                const menu = document.querySelector('[data-editor-image-url]').closest('.nds-dropmenu-menu');
                menu.querySelector('[data-editor-image-url]').value = 'https://example.com/i.png';
                menu.querySelector('[data-dropmenu-primary]').click(); await wait(250);
                out.image = !!ed.querySelector('img[src="https://example.com/i.png"]');
            }
            const source = root.querySelector('[data-source-toggle]');
            if (source) {
                source.click(); await wait(150);
                const area = root.querySelector('textarea'); area.value = '<p>typed <span class="nds-tag nds-green">T</span> tail</p><script>window.ttHacked=1<\/script>';
                area.dispatchEvent(new Event('input', { bubbles: true }));
                source.click(); await wait(150);
                out.source = /typed/.test(ed.innerHTML) && !/script/.test(ed.innerHTML);
            }
            const tag = ed.querySelector('.nds-tag');
            if (tag) {
                caret(tag, true); await wait(100);
                ed.dispatchEvent(new InputEvent('beforeinput', { inputType: 'insertParagraph', bubbles: true, cancelable: true }));
                ed.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await wait(100);
                caret(ed.querySelector('.nds-tag'), false); await wait(100);
                const remove = root.querySelector('[data-editor-remove-dropmenu] .nds-dropmenu-trigger');
                if (remove) ttPress(remove);
                await wait(250);
                const level = document.querySelector('[data-editor-remove-level]');
                out.levels = !!level; level?.click(); await wait(100);
                out.removed = !ed.querySelector('.nds-tag');
            }
            return out;
        }).catch((error) => ({ error: error.message.slice(0, 160) }));
        const hacked = await page.evaluate(() => !!window.ttHacked || /onerror|onclick|<script/.test(document.querySelector('.tt-live .nds-editor-editable').innerHTML));
        return [['Editor pastes into an empty field, sanitized', /First <b>bold<\/b>|First <strong>bold/.test(first), first], ['Editor pastes plain text', /plain &amp; text/.test(second)],
            ['Editor pastes an NDS component', /nds-tag/.test(third)], ['Editor undo redraws', undone !== third], ['Editor image, source view and component removal', !!(more.image && more.source && more.removed), more], ['Editor toolbar and link', link.toolbar && link.link, link], ['No pasted script runs', !hacked]];
    },
};

// Filter's server results: text from the site's server, so a site approves it with a default policy.
async function checkFilterServer() {
    const page = await open('filter');
    const out = await page.evaluate(async () => {
        const host = document.body.appendChild(document.createElement('div'));
        host.innerHTML = sitePolicy.createHTML(`<form id="tt-form" data-filter-target="tt-srv" data-filter-submit data-ajax method="get" action="/api/results">
            <button type="submit" class="nds-btn" data-filter-action="apply"><span class="nds-label">Apply</span></button></form>
            <div class="nds-filter" data-filter-target="tt-srv"><div data-filter="kind" data-filter-type="checkbox" data-filter-values='["a","b"]'></div></div>
            <div id="tt-srv" data-filter-items>old</div>`);
        NDS.Filter.init();
        const run = async () => {
            host.querySelector('[data-filter="kind"] input').click();
            host.querySelector('[data-filter-action="apply"]').click();
            await new Promise((done) => setTimeout(done, 700));
            return document.getElementById('tt-srv').textContent;
        };
        const before = await run();
        trustedTypes.createPolicy('default', { createHTML: (html) => html });
        return { before, after: await run() };
    });
    await collect(page, 'filter');
    await page.close();
    ok("A default policy approves the site server's HTML", out.after === 'served' && (REPORT || out.before === 'old'), out);
}

for (const name of PAGES) {
    const page = await step(`open ${name}`, () => open(name), SLOW * 2).catch((error) => { ok(`${name}: page starts`, false, error.message.slice(0, 160)); return null; });
    if (!page) { log(`no page for ${name}`); continue; }
    if (BEHAVIOR[name]) {
        const rows = await step(`${name} behavior`, () => BEHAVIOR[name](page), SLOW).catch((error) => [[`${name}: behavior`, false, error.message.slice(0, 200)]]);
        for (const row of rows) ok(...row);
    }
    // ponytail: a generic press-everything pass; a write it cannot reach needs a BEHAVIOR line.
    await use(page).catch((error) => log(`${name}: ${error.message.slice(0, 140)}`));
    await collect(page, name);
    await page.close();
}
if (PAGES.includes('filter')) await checkFilterServer();

for (const [at, { pages, sample }] of [...sites].sort()) console.log(`${REPORT ? 'WRITE' : 'BLOCKED'}  ${at}  (${[...pages].slice(0, 3).join(', ')})  ${JSON.stringify(sample)}`);
if (REPORT) console.log(`${sites.size} unwrapped writes reached`);
else ok('No NDS write is blocked', sites.size === 0, sites.size);
await browser.close();
process.exit(failed ? 1 : 0);
