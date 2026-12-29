// Dropmenu and Tooltip behavior, alone and together: one trigger for both, outside clicks, Escape, a modal
// that closes under them, a delayed open, a nested menu, a menu inside its own trigger, a nav mounted late.
// Needs the dev server on :4002. ENGINE=webkit runs it as Safari. BASE=<git ref> serves that ref's bundles
// instead, to prove a case fails on older code.
// Usage: node scripts/check-popups.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { cdp, launch, ENGINE } from './lib/browser.mjs';

const URL_ = 'http://localhost:4002/NDS-vanilla/components/modal.html';
const browser = await launch();
const errors = [];
let fails = 0;
const ok = (name, pass, detail) => { if (!pass) fails++; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : '  — ' + JSON.stringify(detail)}`); };

const newPage = async (viewport = { width: 1280, height: 800 }) => {
    const page = await browser.newPage({ viewport });
    // WebKit reports a resize that settles a frame later as an error; nothing broke.
    page.on('pageerror', (e) => { if (!/ResizeObserver loop/.test(e.message)) errors.push(e.message); });
    await page.route('**/*.js*', (r) => {
        const file = /assets\/js\/nds-(?:main|delegated|extras)\.min\.js/.exec(r.request().url())?.[0];
        if (!file) return r.continue();
        r.fulfill({ contentType: 'text/javascript', body: process.env.BASE ? execFileSync('git', ['show', `${process.env.BASE}:${file}`], { maxBuffer: 1e8 }) : readFileSync(file) });
    });
    await page.goto(URL_, { waitUntil: 'load' });
    await page.addStyleTag({ content: '#nds-cookies-panel { display: none !important; }' });
    await page.evaluate(async () => {
        await NDS.init.ready;
        window.fired = [];
        ['tooltip:opened', 'tooltip:closed', 'dropmenu:opened', 'dropmenu:closed', 'modal:closed'].forEach((name) => document.addEventListener('nds:' + name, () => fired.push(name)));
        window.mount = async (html) => {
            const box = document.createElement('div');
            box.style.cssText = 'position:relative;z-index:99;padding:40px;display:flex;gap:300px';
            box.innerHTML = html;
            document.querySelector('main').prepend(box);
            await NDS.init.mount(box);
        };
        window.mountModal = async (html) => {
            const modal = document.createElement('dialog');
            modal.id = 'mm';
            modal.className = 'nds-modal nds-card nds-stroke nds-lg';
            modal.innerHTML = `<div class="nds-card-header"><span class="nds-card-title">T ${html}</span><button type="button" class="nds-close nds-modal-close nds-btn nds-subtle nds-icon-only" aria-label="Close"><i class="nds-icon nds-hgi-cancel-01"></i></button></div><div class="nds-card-content"><p style="height:700px;flex:none">x</p></div>`;
            document.body.append(modal);
            await NDS.init.mount(modal);
            NDS.Modal.open('mm');
        };
        window.look = () => {
            const tip = document.getElementById('tt')?.ndsTooltip, menu = document.getElementById('dm')?.ndsDropmenu, modal = document.getElementById('mm');
            return {
                tip: !!tip?._isOpen, shown: !!tip?.balloon?.isConnected && tip.balloon.matches(':popover-open'), menu: !!menu?.isOpen,
                modal: !!modal?.open && !/closing/.test(modal.dataset.state || ''), fired: fired.splice(0).join(' '),
            };
        };
    });
    await page.waitForTimeout(600);
    return page;
};
const run = async (name, fn, viewport) => {
    const page = await newPage(viewport);
    try { await fn(page, (ms = 400) => page.waitForTimeout(ms), () => page.evaluate(() => look())); } catch (e) { ok(name + ' (threw)', false, e.message.split('\n')[0]); }
    await page.close();
};

const CHIP = '<span class="nds-tooltip" id="tt" data-tooltip-title="Tip" data-tooltip-message="Some help text here"></span>';
const TERM = '<span class="nds-tooltip nds-term" id="tt" data-tooltip-hover="0" data-tooltip-message="Some help text here">Term</span>';
const item = (value, attributes = '') => `<button type="button" class="nds-btn nds-subtle nds-dropmenu-item" data-value="${value}" ${attributes}><span class="nds-label">${value}</span></button>`;
const menu = (id, attributes = '', inner = item('A') + item('B')) => `<div class="nds-dropmenu" id="${id}" ${attributes}><button type="button" class="nds-btn nds-dropmenu-trigger" id="${id}-t"><span class="nds-label">Menu</span></button><div class="nds-dropmenu-menu" hidden><div class="nds-dropmenu-scroll">${inner}</div></div></div>`;
// The top bar's theme button: a menu trigger with a hover tooltip.
const adoptTheme = (page) => page.evaluate(() => { const theme = document.querySelector('.nds-theme-switcher'); theme.id = 'dm'; theme.querySelector('.nds-tooltip').id = 'tt'; });

// ── Tooltip and menu ──
await run('outside click', async (page, wait, look) => {
    await page.evaluate((h) => mount(h), CHIP + menu('dm') + '<button type="button" id="other">Other</button>');
    await wait(); await page.click('#tt button'); await wait(200);
    ok('a click opens the balloon', (await look()).shown);
    await page.click('#dm-t'); await wait();
    const s = await look(); ok('a press on a menu trigger closes the balloon and opens the menu', !s.tip && s.menu, s);
    await page.keyboard.press('Escape'); await wait();
    await page.evaluate(() => document.getElementById('other').addEventListener('click', () => document.getElementById('tt').ndsTooltip.open()));
    await page.click('#other'); await wait(200);
    const o = await look(); ok('open() from another button\'s click stays open', o.shown, o);
    await page.mouse.click(5, 790); await wait(200);
    ok('a click elsewhere closes it', !(await look()).tip);
    await page.click('#tt button'); await wait(200); await page.click('#tt button'); await wait(200);
    ok('a second press on the trigger closes it', !(await look()).tip);
});
await run('click during the hover wait', async (page, wait, look) => {
    await page.evaluate((h) => mount(h), TERM.replace('hover="0"', 'hover="500"')); await wait();
    await page.hover('#tt'); await wait(100); ok('the term waits', !(await look()).tip);
    await page.click('#tt'); await wait(100); ok('a click on a term shows its balloon at once', (await look()).shown);
    await page.click('#tt'); await wait(700); ok('a second click leaves it open', (await look()).shown);
    await page.mouse.move(640, 700); await wait(400); ok('it closes when the mouse leaves', !(await look()).tip);
    await page.click('#tt'); await wait(100); ok('and a click shows it again', (await look()).shown);
});
await run('click during the hover wait, button', async (page, wait, look) => {
    await page.evaluate((h) => mount(h), '<button type="button" class="nds-btn nds-tooltip" id="tt" data-tooltip-hover="500" data-tooltip-message="Help">Go</button>'); await wait();
    await page.hover('#tt'); await wait(100); await page.click('#tt'); await wait(800); ok('a click on a button still cancels it', !(await look()).tip);
});
await run('a term for a screen reader', async (page, wait) => {
    const said = () => page.evaluate(() => [...document.querySelectorAll('body > [aria-live]')].map((el) => el.textContent).join(''));
    const read = async () => { // the name and description the browser hands over, balloon open or not
        const client = await cdp(page);
        const { result } = await client.send('Runtime.evaluate', { expression: 'document.getElementById("tt")' });
        const { nodes: [node] } = await client.send('Accessibility.getPartialAXTree', { objectId: result.objectId, fetchRelatives: false });
        return [node.role.value, node.name.value.trim(), node.description?.value ?? ''].join(' | ');
    };
    const want = 'button | Term | Some help text here';
    for (const [mode, html] of [['hover', TERM], ['click', TERM.replace(' data-tooltip-hover="0"', '')]]) {
        await page.evaluate((h) => { document.getElementById('tt')?.remove(); return mount(h); }, html); await wait();
        if (ENGINE === 'chromium') ok(`${mode}: a button with its text and its help`, await read() === want, await read());
        await page.focus('#tt'); await page.keyboard.press('Enter'); await wait(200);
        ok(`${mode}: Enter opens it and says it`, await page.evaluate(() => look().shown) && await said() === 'Some help text here', await said());
        if (ENGINE === 'chromium') ok(`${mode}: open, the help is still read once`, await read() === want, await read());
        await page.keyboard.press('Escape'); await wait(100); ok(`${mode}: Escape closes it, focus stays`, await page.evaluate(() => !look().tip && document.activeElement.id === 'tt'));
        await page.keyboard.press(' '); await wait(200); ok(`${mode}: Space opens it`, await page.evaluate(() => look().shown));
        await page.evaluate(() => NDS.Tooltip.destroy(document.getElementById('tt')));
        ok(`${mode}: destroy takes the button role back`, await page.evaluate(() => !document.getElementById('tt').hasAttribute('role')));
    }
    for (const [title, want] of [['Print', 'button | Print | '], ['Print this page', 'button | Print | Print this page']]) {
        await page.evaluate((title) => { document.getElementById('tt')?.remove(); return mount(`<button type="button" class="nds-btn nds-icon-only nds-tooltip" id="tt" data-tooltip-hover="0" aria-label="Print" title="${title}"><i class="nds-icon nds-hgi-printer" aria-hidden="true"></i></button>`); }, title); await wait();
        const before = ENGINE === 'chromium' ? await read() : '';
        await page.keyboard.press('Shift'); await page.focus('#tt'); await wait(200);
        ok(`icon button, title "${title}": the balloon opens`, await page.evaluate(() => look().shown));
        if (ENGINE === 'chromium') ok(`icon button, title "${title}": no word is read twice, none is lost`, before === want && await read() === want, [before, await read()]);
        await page.evaluate(() => document.getElementById('tt').remove());
    }
    await page.evaluate(() => { document.getElementById('tt')?.remove(); return mount('<span class="nds-tooltip" id="tt" data-tooltip-hover data-tooltip-message="Help"><button type="button">Own</button></span>'); });
    ok('a trigger with no text is named by its help, once', await page.evaluate(async () => {
        await mount('<span class="nds-tooltip" id="dot" data-tooltip-hover data-tooltip-message="Light mode"><i aria-hidden="true"></i></span>');
        const dot = document.getElementById('dot'), got = [dot.getAttribute('aria-label'), dot.hasAttribute('aria-describedby')].join();
        NDS.Tooltip.destroy(dot);
        return got === 'Light mode,false' && !dot.hasAttribute('aria-label');
    }));
    ok('a hover tooltip around a control is no button', await page.evaluate(() => !document.getElementById('tt').hasAttribute('role')));
});
await run('shared trigger', async (page, wait, look) => {
    await adoptTheme(page);
    await page.hover('#tt'); await wait(700); ok('the theme button shows its tooltip', (await look()).tip);
    await page.click('#tt'); await wait(); const s = await look();
    ok('a press swaps the tooltip for the menu', s.menu && !s.tip, s);
    await page.mouse.move(640, 600); await page.evaluate(() => window.scrollTo(0, 1200)); await wait(700);
    const c = await look(); ok('the menu closes when its trigger scrolls away', !c.menu && /dropmenu:closed/.test(c.fired), c);
});
await run('hover over an open menu', async (page, wait, look) => {
    await adoptTheme(page);
    await page.click('#tt'); await wait();
    const [x, y] = await page.evaluate(() => { const r = document.querySelector('#dm .nds-dropmenu-menu').getBoundingClientRect(); return [r.left + r.width / 2, r.top + 60]; });
    await page.mouse.move(x, y); await wait(200); await page.hover('#tt'); await wait(700);
    const s = await look(); ok('no tooltip over its trigger\'s open menu', s.menu && !s.tip, s);
    await page.keyboard.press('Escape'); await wait(500); await page.mouse.move(640, 600); await wait(300); await page.hover('#tt'); await wait(700);
    ok('the tooltip shows again once the menu closed', (await look()).tip);
});
await run('balloon in the trigger', async (page, wait, look) => {
    await page.evaluate((h) => mount(h), `<div class="nds-dropmenu" id="dm" data-select-name="c"><button type="button" class="nds-btn nds-dropmenu-trigger nds-tooltip" id="tt" data-tooltip-hover="0" data-tooltip-message="Pick your city">City</button><div class="nds-dropmenu-menu" hidden><div class="nds-dropmenu-scroll"><button type="button" class="nds-btn nds-subtle nds-dropmenu-item" data-value="r">Riy<!--x-->adh</button></div></div></div>`);
    await wait(); await page.click('#tt'); await wait(); await page.click('#dm .nds-dropmenu-item'); await wait(500);
    await page.mouse.move(5, 790); await wait(200);
    const read = () => page.evaluate(() => [...document.getElementById('tt').childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(''));
    ok('a pick writes the label, without the comment in it', await read() === 'Riyadh', await read());
    await page.hover('#tt'); await wait(300); const s = await look(); ok('the tooltip still shows after a pick', s.shown, s);
    await page.evaluate(() => NDS.Dropmenu.clear('#dm')); ok('clear() puts the first label back', await read() === 'City', await read());
    await page.mouse.move(5, 790); await wait(300);
    await page.evaluate(() => { document.getElementById('tt').textContent = 'Site'; }); await page.hover('#tt'); await wait(300);
    ok('the tooltip shows after a script wrote the trigger\'s text', (await look()).shown);
});

// ── Escape: one key, one surface ──
for (const [kind, html] of [['click', CHIP], ['hover', TERM]]) await run('Escape in a modal, ' + kind, async (page, wait, look) => {
    await page.evaluate((h) => mountModal(h), html); await wait(700);
    if (kind === 'click') await page.click('#tt button'); else await page.hover('#tt');
    await wait(300); ok(`${kind} tooltip opens in a modal`, (await look()).shown);
    await page.keyboard.press('Escape'); await wait(500);
    const s = await look(); ok(`${kind} tooltip: Escape closes it and leaves the modal`, !s.tip && s.modal, s);
    await page.keyboard.press('Escape'); await wait(700);
    ok(`${kind} tooltip: a second Escape closes the modal`, !(await look()).modal);
});
await run('Escape in a menu', async (page, wait, look) => {
    await page.evaluate((h) => mount(h), menu('dm', '', TERM + item('A'))); await wait();
    await page.click('#dm-t'); await wait(); await page.hover('#tt'); await wait(300); await look();
    await page.keyboard.press('Escape'); await wait(300);
    const s = await look(); ok('tooltip in a menu: Escape closes the tooltip first', !s.tip && s.menu, s);
    await page.keyboard.press('Escape'); await wait(); ok('a second Escape closes the menu', !(await look()).menu);
});
await run('a modal over an open tooltip', async (page, wait, look) => {
    await page.evaluate((h) => mount(h), CHIP); await wait();
    await page.click('#tt button'); await wait(200);
    await page.evaluate(() => mountModal('')); await wait(700); await look();
    await page.keyboard.press('Escape'); await wait(700);
    const s = await look(); ok('one Escape closes a modal that opened over a tooltip', !s.modal && !s.tip, s);
});
await run('a modal that closes', async (page, wait, look) => {
    await page.evaluate((h) => mountModal(h), CHIP); await wait(700);
    await page.click('#tt button'); await wait(300); await look();
    await page.evaluate(() => NDS.Modal.close()); await wait(80);
    const s = await look(); ok('a closing modal closes its tooltip\'s state too', !s.tip && /tooltip:closed/.test(s.fired), s);
});
await run('room in a modal', async (page, wait) => {
    await page.evaluate((h) => mountModal(h), CHIP); await wait(700); await page.click('#tt button'); await wait(300);
    const gap = await page.evaluate(() => { const tip = document.getElementById('tt').ndsTooltip; return tip.balloon.getBoundingClientRect().top - tip._trigger.getBoundingClientRect().bottom; });
    ok('the nav under a modal keeps no room', Math.abs(gap - 8) < 1, gap);
}, { width: 1280, height: 640 });
await run('late nav', async (page) => {
    const r = await page.evaluate((h) => {
        const nav = document.querySelector('.nds-main-nav'), place = document.createComment('');
        nav.replaceWith(place);
        const trigger = document.querySelector('main button'), popup = document.createElement('div');
        document.body.append(popup);
        trigger.getBoundingClientRect = () => new DOMRect(300, 500, 80, 30);
        const without = NDS.popup.getSpace(trigger, popup).topEdge;
        place.replaceWith(nav);
        return { without, withNav: NDS.popup.getSpace(trigger, popup).topEdge, nav: nav.getBoundingClientRect().bottom };
    });
    ok('a nav mounted after the first popup counts', r.without === 0 && Math.abs(r.withNav - r.nav - 16) < 1, r);
});

// ── The menu alone ──
await run('dropmenu', async (page, wait) => {
    await page.evaluate((h) => mount(h), menu('a') + menu('b')); await wait();
    const r = await page.evaluate(async () => {
        const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
        const a = document.getElementById('a'), b = document.getElementById('b'), out = {};
        let closed = 0, late = false;
        a.addEventListener('nds:dropmenu:closed', () => { if (closed++ < 50) NDS.Dropmenu.destroy(a); });
        a.ndsDropmenu.open(); await wait(400); a.ndsDropmenu.close(); await wait(600);
        out.closed = closed; out.gone = !a.ndsDropmenu;
        const hold = (el) => { el.setAttribute('data-delay', '0'); let release; el.addEventListener('nds:dropmenu:prepare', (e) => e.detail.waitUntil(new Promise((resolve) => { release = resolve; })), { once: true }); return () => release(); };
        const c = b.cloneNode(true); c.id = 'c'; c.removeAttribute('data-nds-dropmenu-initialized'); b.after(c); NDS.Dropmenu.create(c);
        let release = hold(c); c.ndsDropmenu.open(); await wait(50); c.ndsDropmenu.close(); release(); await wait(50);
        out.closeCancels = !c.ndsDropmenu.isOpen && !NDS.state.has(c.ndsDropmenu.trigger, 'loading');
        c.ndsDropmenu.open(); await wait(300); out.reopens = c.ndsDropmenu.isOpen; c.ndsDropmenu.close(); await wait(400);
        release = hold(c); c.ndsDropmenu.open(); await wait(50); b.ndsDropmenu.open(); release(); await wait(300);
        out.latestWins = b.ndsDropmenu.isOpen && !c.ndsDropmenu.isOpen; b.ndsDropmenu.close(); await wait(400);
        return out;
    });
    ok('destroy() in a closed listener runs once', r.closed === 1 && r.gone, r);
    ok('close() cancels an open still waiting', r.closeCancels, r);
    ok('the next open works', r.reopens, r);
    ok('a menu still waiting never closes the one opened after it', r.latestWins, r);
});
await run('keyboard', async (page, wait) => {
    await page.evaluate((h) => mount(h), menu('a', 'data-delay="80"') + menu('b')); await wait();
    const focused = () => page.evaluate(() => document.activeElement.textContent.trim());
    await page.focus('#a-t'); await page.keyboard.press('ArrowUp'); await wait(500); ok('a delayed menu opened by Arrow up focuses its last item', await focused() === 'B', await focused());
    await page.keyboard.press('Escape'); await wait(); await page.focus('#b-t'); await page.keyboard.press('Enter'); await wait(); ok('Enter focuses the first item', await focused() === 'A', await focused());
    await page.keyboard.press('ArrowDown'); ok('Arrow down goes to the next', await focused() === 'B', await focused());
});
await run('nested menu', async (page, wait) => {
    await page.evaluate((h) => mount(h), menu('a', 'data-search', item('A') + item('B') + menu('n', '', item('X') + item('Y')))); await wait();
    await page.click('#a-t'); await wait(); await page.keyboard.type('A'); await wait(300);
    const read = () => page.evaluate(() => ({ query: document.querySelector('#a .nds-search-input').value, onSearch: document.activeElement.matches('.nds-search-input') }));
    ok('the search box takes focus and text', (await read()).query === 'A' && (await read()).onSearch, await read());
    await page.evaluate(() => document.getElementById('n-t').click()); await wait();
    await page.evaluate(() => { document.getElementById('n-t').focus(); document.getElementById('n').ndsDropmenu.close(); }); await wait(500);
    const s = await read(); ok('a nested menu leaves the parent\'s search alone', s.query === 'A' && !s.onSearch, s);
});
await run('wrapper as trigger', async (page, wait) => {
    await page.evaluate((h) => mount(h), `<div id="f"><input type="text" class="own"><div hidden class="m"><div class="nds-dropmenu-scroll"><label><input type="checkbox" class="c1">1</label><label><input type="checkbox" class="c2">2</label><label><input type="checkbox" class="c3">3</label>${item('A', 'data-no-auto-close')}</div></div></div>`);
    await page.evaluate(() => NDS.Dropmenu.create('#f', { menu: document.querySelector('#f .m') })); await wait();
    const isOpen = () => page.evaluate(() => document.getElementById('f').ndsDropmenu.isOpen);
    await page.click('#f .own'); await wait(); ok('a press on the field opens the menu', await isOpen());
    await page.click('#f .c1'); await wait(200); ok('a checkbox in the menu ticks, and the menu stays', await isOpen() && await page.isChecked('#f .c1'));
    await page.focus('#f .c2'); await page.keyboard.press('ArrowDown'); ok('Arrow down goes to the next checkbox', await page.evaluate(() => document.activeElement.className) === 'c3');
    await page.keyboard.press(' '); await wait(200); ok('Space ticks it, and the menu stays', await isOpen() && await page.isChecked('#f .c3'));
    await page.click('#f .nds-dropmenu-item'); await wait(300); ok('data-no-auto-close keeps the menu open', await isOpen());
});
await run('nav tooltip, no popover and no CSS anchors (Safari 16)', async (page, wait) => {
    await page.addInitScript(() => { const real = CSS.supports.bind(CSS); CSS.supports = (...args) => !/anchor/.test(args.join()) && real(...args); delete HTMLElement.prototype.showPopover; });
    await page.reload({ waitUntil: 'load' });
    await page.evaluate(async () => { await NDS.init.ready; const row = document.createElement('div'); row.id = 'row'; row.style.cssText = 'width:200px;overflow:auto'; row.innerHTML = '<div style="width:900px">x</div>'; document.querySelector('main').prepend(row); });
    await wait(1500);
    const tip = page.locator('.nds-main-nav .nds-tooltip').first();
    const read = () => page.evaluate(() => [!!document.querySelector('.nds-main-nav .nds-tooltip-balloon:not([hidden])'), getComputedStyle(document.querySelector('.nds-main-nav')).overflowX].join());
    await tip.hover(); await wait(1000); ok('the bar does not clip while its tooltip is open', await read() === 'true,visible', await read());
    await page.evaluate(() => { document.getElementById('row').scrollLeft = 200; }); await wait(400); ok('a slider that moves elsewhere leaves it open', (await read()).startsWith('true'), await read());
    await page.evaluate(() => window.scrollTo({ top: 300, behavior: 'instant' })); await wait(400); ok('a page scroll closes it, and the bar clips again', await read() === 'false,clip', await read());
});

ok('no page errors', !errors.length, errors);
await browser.close();
console.log(`${ENGINE}${process.env.BASE ? ' on ' + process.env.BASE : ''}: ${fails ? fails + ' FAILED' : 'all passed'}`);
process.exit(fails ? 1 : 0);
