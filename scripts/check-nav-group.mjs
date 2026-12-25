// Main Navigation, Side Menu, Drawer and Table of Contents: quick taps, stacked layers, and the state they share.
//   node scripts/check-nav-group.mjs [baseUrl]    ENGINE=webkit for Safari · needs bundle exec jekyll serve
//   ONLY=toc runs the cases whose name starts with it · BASE=<git ref> runs that ref's main bundle
import { execFileSync } from 'node:child_process';
import { launch } from './lib/browser.mjs';

const oldMain = process.env.BASE && execFileSync('git', ['show', `${process.env.BASE}:assets/js/nds-main.min.js`], { maxBuffer: 1e8 });
const BASE = (process.argv[2] || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const browser = await launch();
let fails = 0;
const ok = (name, pass, detail = '') => { if (!pass) fails++; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  (${JSON.stringify(detail)})`}`); };
const PHONE = { viewport: { width: 390, height: 800 } };
const DESKTOP = { viewport: { width: 1280, height: 800 } };

// Cases queue here and run a few at a time, each in its own page: more at once would stretch the timed taps.
const AT_ONCE = 4;
const cases = [];
const run = (...args) => { if (args[0].startsWith(process.env.ONLY || '')) cases.push(args); };

// Runs FN in a fresh page with the helpers below on window, and closes it.
async function runCase(name, device, fn, { path = name.startsWith('nav') ? '/templates/content-template.html' : '/components/accordion.html', hash = '', html, test } = {}) {
    const context = await browser.newContext(device);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => { if (!/ResizeObserver loop/.test(e.message)) errors.push(e.message); });
    await page.route('**/*.js*', (r) => (/nds-cookies/.test(r.request().url()) ? r.fulfill({ body: '', contentType: 'text/javascript' }) : r.continue()));
    if (oldMain) await page.route('**/nds-main.min.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: oldMain }));
    if (html) await page.route(`${BASE}${path}`, async (route) => {
        const response = await route.fetch();
        await route.fulfill({ response, body: html(await response.text()) });
    });
    try {
        await page.goto(`${BASE}${path}${hash}`, { waitUntil: 'load' });
        await page.waitForFunction(() => window.NDS?.MainNav && document.documentElement.hasAttribute('data-nds-loaded'));
        await page.waitForTimeout(1200);
        await page.evaluate(() => {
            window.wait = (ms) => new Promise((r) => setTimeout(r, ms));
            window.$ = (sel, root = document) => root.querySelector(sel);
            window.has = (el, token) => (el.getAttribute('data-state') || '').split(' ').includes(token);
            window.escape = () => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
            window.dimmed = () => !!$('.nds-backdrop[data-state~="active"]');
            window.locked = () => document.body.hasAttribute('data-nds-scroll-lock');
            window.nav = {
                toggler: $('.nds-nav-toggler button'), drawer: $('#nds-nav-collapse'), search: $('.nds-has-menu.nds-search'),
                menus: [...document.querySelectorAll('.nds-nav-primary > .nds-has-menu')],
            };
            window.tap = (li) => $(':scope > .nds-nav-link', li).click();
            // A group is [label, items]; an item is a label. Every <li> gets data-id.
            window.list = (items) => items.map((item) => {
                const [label, sub, tag = 'button'] = Array.isArray(item) ? item : [item, null, 'a'];
                const open = tag === 'a' ? `<a class="nds-btn nds-subtle nds-indicator" href="#${label}-page">` : '<button class="nds-btn nds-subtle nds-indicator" aria-expanded="false">';
                return `<li data-id="${label}">${open}<span class="nds-label">${label}</span></${tag}>${sub ? `<ul>${list(sub)}</ul>` : ''}</li>`;
            }).join('');
            window.li = (id) => $(`[data-id="${id}"]`);
            window.button = (id) => $(':scope > .nds-btn', li(id));
            window.addDrawer = (items, attrs = '') => {
                $('main').insertAdjacentHTML('afterbegin', `<nav class="nds-drawer" id="fixture" ${attrs}><ul class="nds-drawer-list">${list(items)}</ul></nav>`);
                NDS.Drawer.create('#fixture');
                return $('#fixture');
            };
            // The page's own side menu, with our list and mode.
            window.setSidemenu = (items, { layoutClass, menuClass, drawerState } = {}) => {
                NDS.Sidemenu.destroy();
                const aside = $('.nds-sidemenu'), drawer = $('.nds-sidemenu .nds-drawer');
                NDS.Drawer.destroy(drawer);
                if (layoutClass) aside.closest('.nds-content-layout').classList.add(layoutClass);
                if (menuClass) aside.classList.add(menuClass);
                drawer.innerHTML = `<ul class="nds-drawer-list">${list(items)}</ul>`;
                if (drawerState) drawer.setAttribute('data-state', drawerState);
                NDS.Drawer.create(drawer);
                NDS.Sidemenu.init();
                return { aside, drawer, toggle: $('.nds-sidemenu-toggle') };
            };
        });
        if (test) await test(page, errors);
        else {
            const result = await page.evaluate(fn);
            ok(name, result.pass, result);
        }
        ok(`${name}: no page errors`, !errors.length, errors);
    } catch (e) { ok(name, false, e.message.split('\n')[0]); }
    await context.close();
}

// ── Main Navigation ──
run('nav: a menu tapped while the drawer slides shut stays closed', PHONE, async () => {
    nav.toggler.click(); await wait(700);
    nav.toggler.click(); await wait(50);
    tap(nav.menus[0]); await wait(1400);
    const state = { menu: has(nav.menus[0], 'open'), drawer: has(nav.drawer, 'open'), dimmed: dimmed(), locked: locked() };
    return { pass: !state.menu && !state.drawer && !state.dimmed && !state.locked, ...state };
});
run('nav: a menu tapped while another closes with the drawer stays closed', PHONE, async () => {
    nav.toggler.click(); await wait(700);
    tap(nav.menus[0]); await wait(700);
    nav.toggler.click(); await wait(30);
    tap(nav.menus[1]); await wait(1600);
    const state = { menu: has(nav.menus[1], 'open'), drawer: has(nav.drawer, 'open'), flag: $('.nds-main-nav').hasAttribute('data-nav-open'), dimmed: dimmed() };
    return { pass: !state.menu && !state.drawer && !state.flag && !state.dimmed, ...state };
});
run('nav: openMenu() on a menu in a closed drawer does not dim the page', PHONE, async () => {
    NDS.MainNav.openMenu($('.nds-nav-link', nav.menus[0])); await wait(1000);
    const state = { menu: has(nav.menus[0], 'open'), dimmed: dimmed(), locked: locked() };
    return { pass: !state.menu && !state.dimmed && !state.locked, ...state };
});
for (const reducedMotion of ['reduce', 'no-preference']) {
    run(`nav: open() from a page button stays open (motion: ${reducedMotion})`, { ...PHONE, reducedMotion }, null, { test: async (page) => {
        await page.evaluate(() => {
            $('main').insertAdjacentHTML('afterbegin', '<button id="opener" style="position:relative;z-index:5">Menu</button>');
            $('#opener').addEventListener('click', () => NDS.MainNav.open());
        });
        await page.click('#opener'); await page.waitForTimeout(900);
        const open = await page.evaluate(() => has(nav.drawer, 'open'));
        ok(`nav: open() from a page button stays open (motion: ${reducedMotion})`, open);
        await page.evaluate(() => { document.body.click(); }); await page.waitForTimeout(900);
        ok(`nav: an outside click then closes it (motion: ${reducedMotion})`, await page.evaluate(() => !has(nav.drawer, 'open')));
    } });
    run(`nav: openMenu() from a page button stays open (motion: ${reducedMotion})`, { ...DESKTOP, reducedMotion }, null, { test: async (page) => {
        await page.evaluate(() => {
            $('main').insertAdjacentHTML('afterbegin', '<button id="opener" style="position:relative;z-index:5">Menu</button>');
            $('#opener').addEventListener('click', () => NDS.MainNav.openMenu($('.nds-nav-link', nav.menus[0])));
        });
        await page.click('#opener'); await page.waitForTimeout(900);
        ok(`nav: openMenu() from a page button stays open (motion: ${reducedMotion})`, await page.evaluate(() => has(nav.menus[0], 'open')));
        await page.evaluate(() => { document.body.click(); }); await page.waitForTimeout(900);
        ok(`nav: an outside click then closes the menu (motion: ${reducedMotion})`, await page.evaluate(() => !has(nav.menus[0], 'open')));
    } });
}
run('nav: Escape calls off a drawer that waits for a menu', PHONE, async () => {
    tap(nav.search); await wait(700);
    nav.toggler.click(); await wait(50);
    escape(); await wait(1400);
    const state = { drawer: has(nav.drawer, 'open'), menu: has(nav.search, 'open'), dimmed: dimmed() };
    return { pass: !state.drawer && !state.menu && !state.dimmed, ...state };
});
run('nav: Escape closes a drawer reopened mid-switch', PHONE, async () => {
    nav.toggler.click(); await wait(700);
    tap(nav.search); await wait(60);
    escape(); await wait(20);
    nav.toggler.click(); await wait(1400);
    const reopened = has(nav.drawer, 'open');
    escape(); await wait(1000);
    return { pass: reopened && !has(nav.drawer, 'open') && !dimmed(), reopened, drawer: has(nav.drawer, 'open') };
});
run('nav: a pinned action added later moves into the bar', PHONE, async () => {
    $('.nds-nav-actions').insertAdjacentHTML('beforeend', '<li class="nds-nav-item nds-pinned" id="late"><button class="nds-btn nds-subtle">New</button></li>');
    await wait(700);
    return { pass: $('#late').parentElement.classList.contains('nds-nav-minimal'), parent: $('#late').parentElement.className };
});
run('nav: an over-hero header stays solid while the page is locked', DESKTOP, async () => {
    const header = $('header');
    window.scrollTo({ top: 600, behavior: 'instant' }); await wait(400);
    const before = header.getAttribute('data-over-hero-solid');
    NDS.scrollLock.lock(); await wait(500);
    const during = header.getAttribute('data-over-hero-solid');
    NDS.scrollLock.unlock(); await wait(400);
    const after = header.getAttribute('data-over-hero-solid');
    window.scrollTo({ top: 0, behavior: 'instant' }); await wait(400);
    const top = header.getAttribute('data-over-hero-solid');
    return { pass: before === 'scroll' && during === 'scroll' && after === 'scroll' && top === null, before, during, after, top };
}, { path: '/', html: (text) => text.replace(/<header[^>]*>/, '<header data-theme="dark over-hero">') });

// ── Side Menu ──
run('sidemenu: the top bar menu keeps always-open', PHONE, async () => {
    const { drawer, toggle } = setSidemenu([['A', ['A1']], ['B', ['B1']]], { menuClass: 'nds-top', drawerState: 'always-open' });
    toggle.click(); await wait(1200);
    toggle.click(); await wait(900);
    return { pass: drawer.getAttribute('data-state') === 'always-open', state: drawer.getAttribute('data-state') };
});
run('sidemenu: a menu released before its own lock leaves a modal\'s alone', PHONE, async () => {
    const { toggle } = setSidemenu([['A', ['A1']]], { menuClass: 'nds-top' });
    // Far from its sticky spot, the bar still scrolls up when the close ends.
    $('.nds-content-layout').insertAdjacentHTML('beforebegin', '<div style="height:3000px"></div>');
    toggle.click(); await wait(60);
    const early = locked();
    NDS.scrollLock.lock();   // as NDS.dialog does for a Modal
    NDS.Sidemenu.destroy(); await wait(700);
    const held = locked();
    NDS.scrollLock.unlock();
    return { pass: !early && held && !locked(), early, held, after: locked() };
});
run('sidemenu: an opened rail keeps the group the active mark opened', DESKTOP, async () => {
    localStorage.removeItem('nds-sidemenu-collapsed');
    const { toggle } = setSidemenu([['A', ['A1']], ['B', ['B1']]], { layoutClass: 'nds-rail' });
    await wait(300);
    button('A').click(); await wait(700);
    toggle.click(); await wait(1500);
    const folded = $('.nds-content-layout').hasAttribute('data-sidemenu-collapsed');
    NDS.state.add(li('B1'), 'active'); await wait(700);
    toggle.click(); await wait(1500);
    localStorage.removeItem('nds-sidemenu-collapsed');
    return { pass: folded && has(li('B'), 'open') && !has(li('A'), 'open'), folded, A: li('A').dataset.state, B: li('B').dataset.state };
});
run('sidemenu: an opened rail reopens the group its fold closed', DESKTOP, async () => {
    localStorage.removeItem('nds-sidemenu-collapsed');
    const { toggle } = setSidemenu([['A', ['A1']], ['B', ['B1']]], { layoutClass: 'nds-rail' });
    await wait(300);
    button('A').click(); await wait(700);
    toggle.click(); await wait(1500);
    const closed = !has(li('A'), 'open');
    toggle.click(); await wait(1500);
    localStorage.removeItem('nds-sidemenu-collapsed');
    return { pass: closed && has(li('A'), 'open'), closed, A: li('A').dataset.state };
});
run('backdrop: a second layer that locks the page locks it', PHONE, async () => {
    const first = NDS.Backdrop.show({ preventScroll: false }); await wait(500);
    const second = NDS.Backdrop.show({ preventScroll: true }); await wait(500);
    const both = locked();
    NDS.Backdrop.hide(first); await wait(300);
    const one = locked();
    NDS.Backdrop.hide(second); await wait(500);
    return { pass: both && one && !locked(), both, one, end: locked() };
});
run('backdrop: a second layer shown before the first has settled locks once', PHONE, async () => {
    const first = NDS.Backdrop.show({ preventScroll: true });
    const second = NDS.Backdrop.show({ preventScroll: true }); await wait(600);
    const both = locked();
    NDS.Backdrop.hide(second); NDS.Backdrop.hide(first); await wait(500);
    return { pass: both && !locked(), both, end: locked() };
});

// ── Drawer ──
run('drawer: an open group that was the current page loses the mark', DESKTOP, async () => {
    addDrawer(['Home', ['G', ['G1', 'G2'], 'a']]);
    NDS.state.add(li('G1'), 'active'); await wait(700);
    NDS.state.remove(li('G1'), 'active'); NDS.state.add(li('G'), 'active'); await wait(700);
    const marked = button('G').dataset.state;
    NDS.state.remove(li('G'), 'active'); NDS.state.add(li('Home'), 'active'); await wait(700);
    return { pass: marked === 'active current' && has(li('G'), 'open') && !has(button('G'), 'current') && has(button('Home'), 'active'), marked, G: button('G').dataset.state };
});
run('drawer: a closed group that becomes the current page is marked as at load', DESKTOP, async () => {
    addDrawer(['Home', ['G', ['G1'], 'a']]);
    NDS.state.add(li('G'), 'active'); await wait(700);
    return { pass: button('G').dataset.state === 'active current', G: button('G').dataset.state };
});
run('drawer: a mark moved to an open group in a closed one opens the way to it', DESKTOP, async () => {
    addDrawer(['Home', ['P', [['G', ['G1'], 'a']]]]);
    NDS.state.add(li('G1'), 'active'); await wait(900);
    NDS.state.remove(li('G1'), 'active'); NDS.state.add(li('Home'), 'active'); await wait(300);
    NDS.Drawer.toggle(button('P')); await wait(700);
    const closed = !has(li('P'), 'open') && has(li('G'), 'open');
    NDS.state.remove(li('Home'), 'active'); NDS.state.add(li('G'), 'active'); await wait(900);
    return { pass: closed && has(li('P'), 'open'), closed, P: li('P').dataset.state };
});
run('drawer: a moved mark slides to the height it ends at', DESKTOP, async () => {
    addDrawer([['P', [['S', ['S1', 'S2', 'S3', 'S4']], ['G', ['G1']]]]]);
    button('P').click(); await wait(700);
    button('S').click(); await wait(700);
    button('P').click(); await wait(700);
    NDS.state.add(li('G1'), 'active'); await wait(0);
    const sub = $(':scope > ul', li('P'));
    const target = parseFloat(sub.style.height);
    await wait(1000);
    const end = sub.scrollHeight;
    return { pass: Math.abs(target - end) <= 2, target, end };
});
run('drawer: a moved mark leaves out a sibling closed two levels down', DESKTOP, async () => {
    addDrawer([['A', [['B', [['T', ['T1', 'T2', 'T3', 'T4']], ['C', ['C1']]]]]]]);
    for (const id of ['A', 'B', 'T', 'A']) { button(id).click(); await wait(700); }
    NDS.state.add(li('C1'), 'active'); await wait(0);
    const sub = $(':scope > ul', li('A'));
    const target = parseFloat(sub.style.height);
    await wait(1000);
    return { pass: Math.abs(target - sub.scrollHeight) <= 2, target, end: sub.scrollHeight };
});
run('drawer: the search leaves items the page hid alone', DESKTOP, async () => {
    const drawer = addDrawer(['Alpha', ['Group', ['Secret', 'Shown']], 'Beta'], 'data-search');
    li('Secret').hidden = true;
    const input = $('.nds-search-input', drawer);
    const type = async (value) => { input.value = value; input.dispatchEvent(new Event('input', { bubbles: true })); await wait(300); };
    await type('secret');
    const matched = li('Secret').hidden;
    const emptyShown = !$('[data-nds-empty-placeholder]', drawer).hidden;
    await type('shown');
    const filtered = li('Alpha').hidden && !li('Shown').hidden;
    await type('');
    const cleared = li('Secret').hidden && !li('Alpha').hidden;
    // Hidden by the page after a search had hidden it and shown it again.
    li('Alpha').hidden = true;
    await type('alpha'); await type('');
    const late = li('Alpha').hidden;
    NDS.Drawer.destroy(drawer); NDS.Drawer.create(drawer);
    return { late, pass: late && matched && emptyShown && filtered && cleared && li('Secret').hidden && !li('Beta').hidden, matched, emptyShown, filtered, cleared, end: li('Secret').hidden };
});

// ── Table of Contents ──
const toc = `<nav class="nds-toc" id="toc"><div class="nds-drawer nds-indicator"><ul class="nds-drawer-list"></ul></div></nav>`;
run('toc: a parent link drops its mark when the reader scrolls back above it', DESKTOP, null, { test: async (page) => {
    const result = await page.evaluate(async (toc) => {
        const block = (tag, id) => `<${tag} id="${id}">${id}</${tag}><div style="height:700px"></div>`;
        $('main').insertAdjacentHTML('afterbegin', `<div id="article">${block('h2', 'x')}${block('h2', 'p')}${block('h3', 'c')}${block('h2', 'z')}</div>`);
        $('main').insertAdjacentHTML('beforebegin', toc);
        $('#toc').dataset.tocSource = '#article';
        NDS.Drawer.create('#toc .nds-drawer');
        NDS.Toc.create('#toc');
        const go = async (id) => { window.scrollTo({ top: $('#' + id).getBoundingClientRect().top + scrollY - 60, behavior: 'instant' }); await wait(300); };
        const link = (id) => $(`#toc a[href="#${id}"]`);
        await go('c'); const atC = [link('p').dataset.state, link('c').dataset.state];
        await go('p'); const atP = link('p').dataset.state;
        await go('x');
        return { atC, atP, atX: link('p').dataset.state || null, x: link('x').dataset.state };
    }, toc);
    ok('toc: a parent link drops its mark when the reader scrolls back above it', result.atC[1].includes('active') && result.atP.includes('active') && !result.atX && result.x.includes('active'), result);
} });
run('toc: a page scroll keeps the box that holds the headings', DESKTOP, null, { test: async (page) => {
    const result = await page.evaluate(async (toc) => {
        const block = (id) => `<h2 id="${id}">${id}</h2><div style="height:400px"></div>`;
        $('main').insertAdjacentHTML('afterbegin', `<div style="height:250px"></div><div id="box" style="height:300px;overflow:auto">${['s1', 's2', 's3', 's4'].map(block).join('')}</div>`);
        $('main').insertAdjacentHTML('beforebegin', toc);
        $('#toc').dataset.tocSource = '#box';
        NDS.Toc.create('#toc'); await wait(2300);
        const active = () => $('#toc li[data-state~="active"] a')?.getAttribute('href');
        $('#box').scrollTo({ top: $('#s3').offsetTop - $('#box').offsetTop, behavior: 'instant' }); await wait(300);
        const inBox = active();
        window.scrollBy({ top: 20, behavior: 'instant' }); await wait(300);
        return { inBox, afterPage: active() || null };
    }, toc);
    ok('toc: a page scroll keeps the box that holds the headings', result.inBox && result.inBox === result.afterPage, result);
} });
run('toc: the page still tracks after the first heading is removed', DESKTOP, null, { test: async (page) => {
    const result = await page.evaluate(async (toc) => {
        $('main').insertAdjacentHTML('afterbegin', `<div id="article">${['x', 'y', 'z'].map((id) => `<h2 id="${id}">${id}</h2><div style="height:900px"></div>`).join('')}</div>`);
        $('main').insertAdjacentHTML('beforebegin', toc);
        $('#toc').dataset.tocSource = '#article';
        NDS.Toc.create('#toc'); await wait(2300);
        $('#x').remove();
        window.scrollTo({ top: $('#z').getBoundingClientRect().top + scrollY - 60, behavior: 'instant' }); await wait(300);
        return { active: $('#toc li[data-state~="active"] a')?.getAttribute('href') || null };
    }, toc);
    ok('toc: the page still tracks after the first heading is removed', result.active === '#z', result);
} });
run('toc: encoded links and modified clicks', DESKTOP, null, { test: async (page) => {
    const result = await page.evaluate(async (toc) => {
        $('main').insertAdjacentHTML('afterbegin', '<h2 id="القسم">القسم</h2><h2 id="100%25">Percent</h2><h2 id="plain">Plain</h2><div style="height:900px"></div>');
        $('main').insertAdjacentHTML('beforebegin', toc);
        $('#toc .nds-drawer-list').innerHTML = `<li><a class="nds-btn" href="#${encodeURIComponent('القسم')}">1</a></li><li><a class="nds-btn" href="#100%25">2</a></li><li><a class="nds-btn" href="#%E0%A4%A">3</a></li><li><a class="nds-btn" href="#plain">4</a></li>`;
        const instance = NDS.Toc.create('#toc');
        const links = [...document.querySelectorAll('#toc a')];
        const click = (init) => { let prevented; const last = (e) => { prevented = e.defaultPrevented; e.preventDefault(); };
            document.addEventListener('click', last, { once: true });
            links[3].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...init })); return prevented; };
        const modified = ['ctrlKey', 'metaKey', 'shiftKey', 'altKey'].map((key) => click({ [key]: true }));
        return { created: !!instance, entries: instance?._entries.length, modified, plain: click({}) };
    }, toc);
    ok('toc: an encoded link finds its heading, an id with a % still works', result.created && result.entries === 3, result);
    ok('toc: a modified click is the browser\'s, a plain one scrolls', result.modified.every((p) => p === false) && result.plain === true, result);
} });

run('toc: destroy() leaves the links readable, not as loading bars', DESKTOP, null, { test: async (page) => {
    const result = await page.evaluate(async (toc) => {
        $('main').insertAdjacentHTML('afterbegin', '<div id="article"><h2 id="x">x</h2><h2 id="y">y</h2></div>');
        $('main').insertAdjacentHTML('beforebegin', toc);
        $('#toc').dataset.tocSource = '#article';
        NDS.Toc.create('#toc'); await wait(300);
        const look = () => { const s = getComputedStyle($('#toc .nds-label')); return [s.color, s.backgroundColor, s.backgroundImage, getComputedStyle($('#toc')).animationName].join(); };
        const before = look();
        NDS.Toc.destroy('#toc'); await wait(300);
        const after = look();
        const again = NDS.Toc.create('#toc');
        return { before, after, again: !!again && document.querySelectorAll('#toc a').length };
    }, toc);
    ok('toc: destroy() leaves the links readable, not as loading bars', result.before === result.after && result.again === 2, result);
} });
run('toc: a rebuild with no headings leaves no old links', DESKTOP, null, { test: async (page) => {
    const result = await page.evaluate(async (toc) => {
        $('main').insertAdjacentHTML('afterbegin', '<div id="article"><h2 id="x">x</h2><h2 id="y">y</h2></div>');
        $('main').insertAdjacentHTML('beforebegin', toc);
        $('#toc').dataset.tocSource = '#article';
        NDS.Toc.create('#toc');
        const count = () => document.querySelectorAll('#toc a').length;
        const built = count();
        $('#article').innerHTML = '<p>No headings</p>';
        NDS.Toc.destroy('#toc'); NDS.Toc.create('#toc');
        const empty = count();
        $('#article').innerHTML = '<h2>Back</h2>';
        NDS.init.refresh(); await wait(300);
        return { built, empty, back: count() };
    }, toc);
    ok('toc: a rebuild with no headings leaves no old links', result.built === 2 && result.empty === 0 && result.back === 1, result);
} });
for (const menuClass of ['', 'nds-top']) {
    const mode = menuClass ? 'top bar' : 'slide-in';
    run(`sidemenu: a panel opened from the ${mode} menu closes it, and one Escape closes the panel`, PHONE, null, { test: async (page) => {
        const result = await page.evaluate(async (menuClass) => {
            const { toggle, drawer } = setSidemenu(['A', 'B'], { menuClass });
            $('.nds-drawer-list', drawer).insertAdjacentHTML('beforeend', '<li><button class="nds-btn" id="panel-opener" data-panel-toggle="late-panel">Panel</button></li>');
            document.body.insertAdjacentHTML('beforeend', '<dialog class="nds-panel" id="late-panel"><div class="nds-panel-body"><button>Inside</button></div></dialog>');
            await NDS.init.mount(document.body); await wait(500);
            toggle.click(); await wait(1200);
            const open = has(toggle, 'open');
            $('#panel-opener').focus(); $('#panel-opener').click(); await wait(1200);
            const withPanel = { menu: has(toggle, 'open'), panel: $('#late-panel').open };
            escape(); await wait(900);
            return { open, withPanel, panelAfter: $('#late-panel').open, locked: locked(), focused: document.activeElement === toggle };
        }, menuClass);
        ok(`sidemenu: a panel opened from the ${mode} menu closes it, and one Escape closes the panel`,
            result.open && !result.withPanel.menu && result.withPanel.panel && !result.panelAfter && !result.locked && result.focused, result);
    } });
}
run('sidemenu: the main drawer closes it, and a same-page link then scrolls', PHONE, async () => {
    const { toggle } = setSidemenu(['A', 'B']);
    $('main').insertAdjacentHTML('beforeend', '<h2 id="far">Far</h2><div style="height:900px"></div>');
    $('.nds-nav-primary').insertAdjacentHTML('afterbegin', '<li class="nds-nav-item"><a class="nds-nav-link" id="jump" href="#far">Far</a></li>');
    await wait(300);
    toggle.click(); await wait(900);
    const open = has(toggle, 'open');
    nav.toggler.click(); await wait(900);
    const menu = has(toggle, 'open'), drawer = has(nav.drawer, 'open'), held = locked();
    $('#jump').click(); await wait(2500);
    const top = Math.round($('#far').getBoundingClientRect().top);
    return { pass: open && !menu && drawer && held && !locked() && top >= 0 && top < 400, open, menu, drawer, held, locked: locked(), top };
});
run('drawer: clearing a search keeps the way to a page opened during it', DESKTOP, async () => {
    const drawer = addDrawer([['A', ['A1']], ['B', ['B1']], ['C', ['C1']]], 'data-search');
    NDS.state.add(li('A1'), 'active'); await wait(700);
    const input = $('.nds-search-input', drawer);
    const type = async (value) => { input.value = value; input.dispatchEvent(new Event('input', { bubbles: true })); await wait(300); };
    const open = () => ['A', 'B', 'C'].filter((id) => has(li(id), 'open')).join('');
    await type('b1'); await type('');
    const same = open();
    await type('b1');
    NDS.state.remove(li('A1'), 'active'); NDS.state.add(li('B1'), 'active'); await wait(600);
    await type('');
    return { pass: same === 'A' && has(li('B'), 'open') && !has(li('C'), 'open'), same, end: open() };
});
run('drawer: a page opened during a search leaves the other matches open', DESKTOP, async () => {
    const drawer = addDrawer([['A', ['match one']], ['B', ['match two']], ['C', ['C1']]], 'data-search');
    const input = $('.nds-search-input', drawer);
    input.value = 'match'; input.dispatchEvent(new Event('input', { bubbles: true })); await wait(300);
    const before = has(li('A'), 'open') && has(li('B'), 'open');
    NDS.state.add(li('C1'), 'active'); await wait(700);
    return { pass: before && has(li('A'), 'open') && has(li('B'), 'open') && has(li('C'), 'open'), before, A: li('A').dataset.state, B: li('B').dataset.state, C: li('C').dataset.state };
});

run('nav: the drawer closed by a rotation leaves no "no actions" flag', PHONE, null, { test: async (page) => {
    await page.evaluate(async () => {
        document.querySelectorAll('.nds-nav-actions > .nds-nav-item').forEach((item) => item.classList.add('nds-pinned'));
        // Re-wired, so the pins count from the start.
        NDS.MainNav.destroy(); NDS.MainNav.init(); await wait(400);
        nav.toggler.click(); await wait(900);
    });
    const flag = () => page.evaluate(() => $('.nds-nav-actions').hasAttribute('data-nav-empty'));
    const phone = await flag();
    await page.setViewportSize({ width: 1280, height: 800 }); await page.waitForTimeout(1200);
    const result = await page.evaluate(() => ({ items: $('.nds-nav-actions').children.length, open: has(nav.drawer, 'open'), dimmed: dimmed(), locked: locked() }));
    const desktop = await flag();
    ok('nav: the drawer closed by a rotation leaves no "no actions" flag', phone && !desktop && result.items && !result.open && !result.dimmed && !result.locked, { phone, desktop, ...result });
} });
for (const [mode, options] of [['slide-in', {}], ['top bar', { menuClass: 'nds-top' }], ['rail', { layoutClass: 'nds-rail' }]]) {
    run(`sidemenu: a width change, and destroy(), close the ${mode} menu`, PHONE, null, { test: async (page) => {
        const open = () => page.evaluate(async () => { const toggle = $('.nds-sidemenu-toggle'); toggle.click(); await wait(1200); return has(toggle, 'open') && locked(); });
        const closed = () => page.evaluate(() => { const aside = $('.nds-sidemenu'); return !has($('.nds-sidemenu-toggle'), 'open') && !has(aside, 'open') && !has($('.nds-drawer', aside), 'open') && !dimmed() && !locked() && !aside.style.zIndex; });
        await page.evaluate((options) => { localStorage.removeItem('nds-sidemenu-collapsed'); setSidemenu(['A', 'B'], options); }, options);
        const first = await open();
        await page.setViewportSize({ width: 500, height: 800 }); await page.waitForTimeout(1200);
        const resized = await closed();
        const second = await open();
        await page.evaluate(async () => { NDS.Sidemenu.destroy(); await wait(600); });
        const destroyed = await closed();
        await page.evaluate(() => NDS.Sidemenu.init());
        const third = await open();
        await page.setViewportSize({ width: 1280, height: 800 }); await page.waitForTimeout(1200);
        const wide = await page.evaluate(() => !has($('.nds-sidemenu-toggle'), 'open') && !dimmed() && !locked());
        const result = { first, resized, second, destroyed, third, wide };
        ok(`sidemenu: a width change, and destroy(), close the ${mode} menu`, Object.values(result).every(Boolean), result);
    } });
}
run('sidemenu: the top bar offset follows a header the page swapped', DESKTOP, async () => {
    window.scrollTo({ top: 0, behavior: 'instant' }); NDS.Sidemenu.init(); await wait(300);
    const read = () => parseFloat($('.nds-sidemenu').style.getPropertyValue('--_sidemenu-top-offset'));
    const start = read();
    const header = $('header'); header.replaceWith(header.cloneNode(true));
    window.scrollTo({ top: 5, behavior: 'instant' }); await wait(400);
    const want = Math.max(0, Math.round(NDS.getStickyHeaderBottom() - $('.nds-main-nav').offsetHeight));
    return { pass: start > 0 && Math.abs(read() - want) <= 1, start, now: read(), want };
});
run('sidemenu: the top bar offset goes with a removed top bar', DESKTOP, async () => {
    window.scrollTo({ top: 0, behavior: 'instant' }); NDS.Sidemenu.init(); await wait(300);
    const read = () => parseFloat($('.nds-sidemenu').style.getPropertyValue('--_sidemenu-top-offset'));
    const start = read();
    $('.nds-topbar').remove();
    window.scrollTo({ top: 5, behavior: 'instant' }); await wait(400);
    return { pass: start > 0 && read() === 0, start, now: read() };
});
run('sidemenu: focus comes back after a panel that opened another panel', PHONE, async () => {
    const { toggle, drawer } = setSidemenu(['A', 'B']);
    $('.nds-drawer-list', drawer).insertAdjacentHTML('beforeend', '<li><button class="nds-btn" id="open-1" data-panel-toggle="panel-1">Panel</button></li>');
    document.body.insertAdjacentHTML('beforeend', '<dialog class="nds-panel" id="panel-1"><div class="nds-panel-body"><button id="open-2" data-panel-toggle="panel-2">More</button></div></dialog><dialog class="nds-panel" id="panel-2" data-panel-modal><div class="nds-panel-body"><button>Inside</button></div></dialog>');
    await NDS.init.mount(document.body); await wait(500);
    toggle.click(); await wait(900);
    $('#open-1').focus(); $('#open-1').click(); await wait(900);
    $('#open-2').focus(); $('#open-2').click(); await wait(900);
    const both = $('#panel-1').open && $('#panel-2').open;
    NDS.Panel.close('panel-2'); await wait(900);
    const inFirst = $('#panel-1').contains(document.activeElement);
    NDS.Panel.close('panel-1'); await wait(900);
    return { pass: both && inFirst && document.activeElement === toggle, both, inFirst, end: document.activeElement.className || document.activeElement.tagName };
});
run('sidemenu: a rail tooltip made before its script lands opens, and is not read twice', DESKTOP, async () => {
    localStorage.removeItem('nds-sidemenu-collapsed');
    const { toggle } = setSidemenu(['Alpha', 'Beta'], { layoutClass: 'nds-rail' });
    await wait(300); toggle.click(); await wait(1200);
    // As the loader's stub: each call waits for the bundle.
    const real = NDS.Tooltip;
    NDS.Tooltip = { create: (...args) => wait(300).then(() => real.create(...args)), destroy: (...args) => wait(300).then(() => real.destroy(...args)) };
    button('Alpha').focus(); await wait(1200);
    NDS.Tooltip = real;
    const tip = button('Alpha').ndsTooltip;
    const id = tip?.balloon?.id, described = button('Alpha').getAttribute('aria-describedby') || '';
    const shown = !!tip?.balloon?.checkVisibility();
    localStorage.removeItem('nds-sidemenu-collapsed');
    return { pass: !!id && !described.includes(id) && shown, id, described, shown };
});
run('toc: a scroll just before destroy() marks nothing after it', DESKTOP, null, { test: async (page) => {
    const result = await page.evaluate(async (toc) => {
        $('main').insertAdjacentHTML('afterbegin', '<div id="article"><h2 id="x">x</h2><div style="height:900px"></div><h2 id="y">y</h2><div style="height:900px"></div></div>');
        $('main').insertAdjacentHTML('beforebegin', toc);
        $('#toc').dataset.tocSource = '#article';
        const instance = NDS.Toc.create('#toc'); await wait(2300);
        window.scrollTo({ top: $('#y').getBoundingClientRect().top + scrollY - 60, behavior: 'instant' });
        // The scroll event has armed the frame; destroy runs before the frame does.
        await new Promise((r) => document.addEventListener('scroll', r, { once: true }));
        NDS.Toc.destroy('#toc'); await wait(400);
        const afterScroll = document.querySelectorAll('#toc [aria-current], #toc li[data-state~="active"]').length;
        instance.refresh();
        return { afterScroll, afterRefresh: document.querySelectorAll('#toc [aria-current], #toc li[data-state~="active"]').length };
    }, toc);
    ok('toc: a scroll just before destroy() marks nothing after it', !result.afterScroll && !result.afterRefresh, result);
} });
run('toc: data-toc-levels takes spaces or commas', DESKTOP, null, { test: async (page) => {
    const result = await page.evaluate((toc) => {
        $('main').insertAdjacentHTML('afterbegin', '<div id="article"><h2 id="x">x</h2><h3 id="y">y</h3><h4 id="z">z</h4></div>');
        $('main').insertAdjacentHTML('beforebegin', toc);
        $('#toc').dataset.tocSource = '#article';
        return ['h2 h3', 'h2,h3', 'h2, h3', null].map((levels) => {
            if (levels) $('#toc').dataset.tocLevels = levels; else delete $('#toc').dataset.tocLevels;
            NDS.Toc.create('#toc'); const count = document.querySelectorAll('#toc a').length; NDS.Toc.destroy('#toc'); return count;
        });
    }, toc);
    ok('toc: data-toc-levels takes spaces or commas', result.join() === '2,2,2,3', result);
} });

// Adds a TOC and the headings it lists: `parts` is the article's HTML, `attrs` go on the TOC.
const tocPage = (parts, { list = '', source = '#article' } = {}) => (page) => page.evaluate(([toc, parts, list, source]) => {
    $('.nds-content').insertAdjacentHTML('afterbegin', toc + parts);
    if (list) $('#toc .nds-drawer-list').innerHTML = list;
    if (source) $('#toc').dataset.tocSource = source;
    window.mark = () => $('#toc li[data-state~="active"] > a')?.getAttribute('href') || null;
}, [toc, parts, list, source]);
const heading = (id, height = 900) => `<h2 id="${id}">${id}</h2><p><a href="#in-${id}" id="in-${id}">in ${id}</a></p><div style="height:${height}px"></div>`;
const article = (...ids) => `<div id="article">${ids.map((id) => heading(id)).join('')}</div>`;
const link = (id) => `<li><a class="nds-btn" href="#${id}">${id}</a></li>`;

run('toc: focus goes to the heading, and its tabindex goes with it', DESKTOP, null, { test: async (page) => {
    await tocPage(article('x', 'y', 'z'))(page);
    await page.evaluate(() => { NDS.Toc.create('#toc'); $('#toc a[href="#y"]').focus(); });
    await page.keyboard.press('Enter');
    const focused = await page.evaluate(() => document.activeElement.id);
    // Safari's Tab skips links by default.
    const result = { focused, ...await page.evaluate(async () => { $('#in-y').focus({ preventScroll: true }); await wait(900); return { tabindex: $('#y').hasAttribute('tabindex'), top: $('#y').getBoundingClientRect().top }; }) };
    ok('toc: focus goes to the heading, and its tabindex goes with it', result.focused === 'y' && !result.tabindex && Math.abs(result.top - 112) < 3, result);
} });
run('toc: the mark waits on the clicked link', DESKTOP, null, { test: async (page) => {
    await tocPage(article('a', 'b', 'c', 'd', 'e', 'f'))(page);
    const result = await page.evaluate(async () => {
        NDS.Toc.create('#toc'); await wait(300);
        const seen = [];
        const watch = async (ms) => { for (const end = performance.now() + ms; performance.now() < end;) { if (seen.at(-1) !== mark()) seen.push(mark()); await new Promise(requestAnimationFrame); } };
        $('#toc a[href="#e"]').click(); await watch(1800);
        const clicked = seen.splice(0);
        // Two quick clicks end on the second; the reader's wheel ends the wait.
        $('#toc a[href="#a"]').click(); $('#toc a[href="#c"]').click(); await watch(1800);
        const twice = seen.splice(0);
        $('#toc a[href="#f"]').click(); document.body.dispatchEvent(new WheelEvent('wheel', { bubbles: true })); await wait(1800);
        window.scrollTo({ top: $('#b').getBoundingClientRect().top + scrollY - 60, behavior: 'instant' }); await wait(100);
        return { clicked, twice, afterWheel: mark() };
    });
    ok('toc: the mark waits on the clicked link', result.clicked.join() === '#e' && result.twice.join() === '#c' && result.afterWheel === '#b', result);
} });
run('toc: an address with a generated id scrolls to its heading', DESKTOP, null, { hash: '#gamma-part',
    html: (text) => text.replace(/<div class="nds-content[ "][^>]*>/, (m) => m + toc.replace('id="toc"', 'id="toc" data-toc-source="#article"') + `<div id="article">${['Alpha', 'Beta', 'Gamma'].map((t) => `<h2>${t} part</h2><div style="height:900px"></div>`).join('')}</div>`),
    test: async (page) => {
        const result = await page.evaluate(() => ({ top: document.getElementById('gamma-part')?.getBoundingClientRect().top, y: scrollY }));
        ok('toc: an address with a generated id scrolls to its heading', result.y > 0 && Math.abs(result.top - 112) < 3, result);
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(500);
        await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(2000);
        const y = await page.evaluate(() => scrollY);
        ok('toc: a reload at the top stays at the top', y === 0, y);
        // After that reload: late headings on the same address stay put, a router's new address scrolls.
        const late = await page.evaluate(async () => {
            const show = async (text) => {
                NDS.Toc.destroy('#toc');
                document.querySelector('#article').innerHTML = `<h2>First</h2><div style="height:900px"></div><h2>${text}</h2><div style="height:900px"></div>`;
                NDS.init.refresh(); await new Promise((r) => setTimeout(r, 500)); return scrollY;
            };
            const same = await show('Gamma part');
            history.pushState(null, '', '#delta-part');
            return { same, routed: await show('Delta part') };
        });
        ok('toc: after a reload, only a new address scrolls', late.same === 0 && late.routed > 0, late);
    } });
run('toc: a click brings an off-screen box in, a visible one stays put', PHONE, null, { test: async (page) => {
    await tocPage(`<div style="height:1200px"></div><div id="article" style="height:300px;overflow:auto">${['x', 'y', 'z'].map((id) => heading(id, 400)).join('')}</div>`)(page);
    const result = await page.evaluate(async () => {
        NDS.Toc.create('#toc');
        $('#toc a[href="#y"]').click(); await wait(1500);
        const box = $('#article').getBoundingClientRect(), y = scrollY;
        const shown = { boxTop: box.top, heading: $('#y').getBoundingClientRect().top - box.top };
        $('#toc a[href="#x"]').click(); await wait(1200);
        return { ...shown, moved: scrollY - y };
    });
    ok('toc: a click brings an off-screen box in, a visible one stays put', result.boxTop >= 60 && result.boxTop < 400 && Math.abs(result.heading - 40) < 3 && result.moved === 0, result);
} });
run('toc: under a base href, a link to a closed section stays on the page', DESKTOP, null, { test: async (page) => {
    await tocPage(`<div id="article"><h2 id="x">x</h2><div hidden="until-found"><h2 id="y">y</h2></div><div style="height:900px"></div></div>`)(page);
    await page.evaluate(() => { NDS.Toc.create('#toc'); const base = document.createElement('base'); base.href = '/NDS-vanilla/'; document.head.prepend(base); $('#toc a[href="#y"]').click(); });
    await page.waitForTimeout(700);
    // Closed again with the hash already there: the second click opens it too.
    const again = await page.evaluate(async () => {
        const panel = $('#y').parentElement, opened = !panel.hasAttribute('hidden');
        panel.setAttribute('hidden', 'until-found'); $('#toc a[href="#y"]').click(); await wait(500);
        return { supported: 'onbeforematch' in window, opened, twice: !panel.hasAttribute('hidden') };
    });
    ok('toc: under a base href, a link to a closed section stays on the page', page.url().endsWith('/components/accordion.html#y') && (!again.supported || (again.opened && again.twice)), { url: page.url(), ...again });
} });
run('toc: one bad setting does not stop the others', DESKTOP, null, { test: async (page) => {
    await tocPage(article('x', 'y'), { source: '#1bad' })(page);
    const result = await page.evaluate((toc) => {
        $('.nds-content').insertAdjacentHTML('afterbegin', toc.replace('id="toc"', 'id="second" data-toc-source="#article" data-toc-levels="h2,.x"'));
        try { NDS.Toc.init(); } catch (e) { return { error: e.message }; }
        return { released: $('#toc').hasAttribute('data-nds-toc-initialized'), second: document.querySelectorAll('#second a').length };
    }, toc);
    ok('toc: one bad setting does not stop the others', result.released && result.second === 2, result);
} });
run('toc: a heading lands below the side menu top bar', PHONE, null, { test: async (page) => {
    await tocPage(article('x', 'y', 'z'))(page);
    const result = await page.evaluate(async () => {
        setSidemenu(['A', 'B'], { menuClass: 'nds-top' });
        NDS.Toc.create('#toc'); $('#toc a[href="#y"]').click(); await wait(1500);
        return { bar: $('.nds-sidemenu-toggle').getBoundingClientRect().bottom, heading: $('#y').getBoundingClientRect().top, mark: mark() };
    });
    ok('toc: a heading lands below the side menu top bar', result.bar > 72 && result.heading >= result.bar && result.mark === '#y', result);
} });
run('toc: marks in the markup go, also on a link with no target', DESKTOP, null, { test: async (page) => {
    const old = (id) => `<li data-state="active"><a class="nds-btn" data-state="active" aria-current="true" href="#${id}">${id}</a></li>`;
    await tocPage(article('x', 'y'), { list: old('x') + link('y') + old('gone'), source: '' })(page);
    const result = await page.evaluate(() => { NDS.Toc.create('#toc'); return document.querySelectorAll('#toc [data-state~="active"], #toc [aria-current]').length; });
    ok('toc: marks in the markup go, also on a link with no target', result === 0, result);
} });
run('toc: its own title is not in the list', DESKTOP, null, { test: async (page) => {
    await tocPage(article('x', 'y'), { source: '.nds-content' })(page);
    const result = await page.evaluate(() => { $('#toc').insertAdjacentHTML('afterbegin', '<h2 class="nds-toc-title">Own title</h2>'); NDS.Toc.create('#toc'); return $('#toc .nds-drawer-list').textContent.includes('Own title'); });
    ok('toc: its own title is not in the list', result === false, result);
} });
run('toc: a box still tracks after its first heading is removed', DESKTOP, null, { test: async (page) => {
    await tocPage(`<div id="article" style="height:300px;overflow:auto">${['x', 'y', 'z'].map((id) => heading(id, 400)).join('')}</div>`)(page);
    const result = await page.evaluate(async () => {
        NDS.Toc.create('#toc'); await wait(300); $('#x').remove();
        const box = $('#article'); box.scrollTop += $('#y').getBoundingClientRect().top - box.getBoundingClientRect().top; await wait(300);
        return mark();
    });
    ok('toc: a box still tracks after its first heading is removed', result === '#y', result);
} });
run('toc: the first of two links to one heading keeps its mark', DESKTOP, null, { test: async (page) => {
    await tocPage(article('x', 'y'), { list: link('x') + link('y') + link('y'), source: '' })(page);
    const result = await page.evaluate(async () => { NDS.Toc.create('#toc'); const [, first] = document.querySelectorAll('#toc a'); first.click(); await wait(1800); return [...document.querySelectorAll('#toc a')].map((a) => has(a, 'active')); });
    ok('toc: the first of two links to one heading keeps its mark', result.join() === 'false,true,false', result);
} });
run('toc: a wheel at the end of the page gives the mark back', DESKTOP, null, { test: async (page) => {
    await tocPage(article('x', 'y'))(page);
    const result = await page.evaluate(async () => {
        document.body.insertAdjacentHTML('beforeend', '<h2 id="end">End</h2>'); $('#article').after($('#end'));
        NDS.Toc.create('#toc'); window.scrollTo({ top: 0, behavior: 'instant' }); await wait(300);
        const before = mark(); $('#toc a[href="#x"]').click();
        document.body.dispatchEvent(new WheelEvent('wheel', { bubbles: true }));
        window.scrollTo({ top: 0, behavior: 'instant' }); await wait(100);
        return { before, after: mark() };
    });
    ok('toc: a wheel at the end of the page gives the mark back', result.after === result.before, result);
} });
run('toc: links in another order than the page still track', DESKTOP, null, { test: async (page) => {
    await tocPage(article('x', 'y', 'z'), { list: link('z') + link('x') + link('y'), source: '' })(page);
    const result = await page.evaluate(async () => { NDS.Toc.create('#toc'); $('#y').scrollIntoView({ behavior: 'instant' }); await wait(400); return mark(); });
    ok('toc: links in another order than the page still track', result === '#y', result);
} });

await Promise.all(Array.from({ length: AT_ONCE }, async () => { while (cases.length) await runCase(...cases.shift()); }));
await browser.close();
console.log(fails ? `${fails} failed` : 'all passed');
process.exit(fails ? 1 : 0);
