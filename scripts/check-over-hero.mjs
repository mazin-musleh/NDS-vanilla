// Over-hero header, in a browser: the built home page, served with
// <header data-theme="dark over-hero"> (and once light), once with its hero removed. Checks the see-through start, scroll, panels, dark page, destroy.
//   node scripts/check-over-hero.mjs [baseUrl]   needs a server on the built _site (bundle exec jekyll serve)
import { launch } from './lib/browser.mjs';

const BASE = (process.argv[2] || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const browser = await launch();
let fails = 0;
const ok = (name, pass, detail = '') => { if (!pass) fails++; console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${pass ? '' : `  (${detail})`}`); };

async function open(path, pageTheme, { noHero, noTopbar, noMainCss, words = 'dark over-hero' } = {}) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    // The page's own theme comes from storage; the check sets it. The header gets the over-hero words.
    await page.addInitScript((theme) => { localStorage.removeItem('nds-theme'); if (theme) localStorage.setItem('nds-theme', theme); }, pageTheme || '');
    await page.route(`${BASE}${path}`, async (route) => {
        const response = await route.fetch();
        let html = (await response.text()).replace(/<header[^>]*>/, `<header data-theme="${words}">`);
        if (noHero) html = html.replace(/<section class="nds-hero-section[\s\S]*?<\/section>/, '');
        // The top bar and its stamp panel: everything in the header before the nav.
        if (noTopbar) html = html.replace(/(<header[^>]*>)[\s\S]*?(<nav class="nds-main-nav)/, '$1$2');
        await route.fulfill({ response, body: html });
    });
    // A slow load: main CSS never lands, so only critical CSS paints the bars.
    if (noMainCss) await page.route(/nds-main\.min\.css/, (route) => route.abort());
    await page.goto(`${BASE}${path}`);
    if (!noMainCss) await page.waitForFunction(() => document.documentElement.hasAttribute('data-nds-loaded'));
    return page;
}

const read = (page) => page.evaluate(() => {
    // A bar's fill: its ::before over a hero (faded by opacity), else its own background.
    const fill = (el) => { const b = getComputedStyle(el, '::before'); return b.content === 'none' || +b.opacity === 0 ? getComputedStyle(el).backgroundColor : b.backgroundColor; };
    const header = document.querySelector('header'), nav = document.querySelector('.nds-main-nav'), topbar = document.querySelector('.nds-topbar');
    return {
        theme: header.dataset.theme, solid: header.getAttribute('data-over-hero-solid'),
        navBg: fill(nav), topBg: topbar && fill(topbar),
        topFade: topbar && getComputedStyle(topbar, '::before').transitionDuration,
        fade: getComputedStyle(document.querySelector('.nds-hero-image-wrapper') || document.body, '::after').opacity,
    };
});
const clear = 'rgba(0, 0, 0, 0)';
const settle = (page, solid) => page.waitForFunction((want) => document.querySelector('header').getAttribute('data-over-hero-solid') === want, solid);

// 1. Home page, light page: see-through at the top, solid on scroll, back at the top
{
    const page = await open('/templates/home-template'); // it has the stamp
    await settle(page, null);
    let s = await read(page);
    ok('top: dark and see-through', s.theme.split(' ').includes('dark') && s.navBg === clear && s.topBg === clear, JSON.stringify(s));
    ok('top: the dark fade shows on the photo', s.fade === '1', s.fade);
    const layout = await page.evaluate(() => {
        const hero = document.querySelector('.nds-hero-section');
        const body = [...hero.querySelectorAll('.nds-section-body')].find((b) => b.getBoundingClientRect().width);
        const bars = document.querySelector('.nds-topbar').offsetHeight + document.querySelector('.nds-main-nav').offsetHeight;
        return { heroTop: hero.getBoundingClientRect().top, pad: parseFloat(getComputedStyle(body).paddingTop), bars };
    });
    ok('top: the hero starts under the bars', layout.heroTop === 0, JSON.stringify(layout));
    ok('top: the hero content pads by the bars', layout.pad === layout.bars, JSON.stringify(layout));

    // The fade turns on two frames after the first read.
    await page.waitForFunction(() => document.querySelector('header').hasAttribute('data-over-hero-ready'));
    await page.evaluate(() => scrollTo({ top: 200, behavior: 'instant' }));
    await settle(page, 'scroll');
    s = await read(page);
    ok('scroll: solid, page theme', !s.theme.split(' ').includes('dark'), JSON.stringify(s));
    ok('scroll: the top bar fades', s.topFade !== '0s', s.topFade);

    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await settle(page, null);
    s = await read(page);
    ok('back at the top: dark again', s.theme.split(' ').includes('dark'), JSON.stringify(s));

    // A fling that settles back and forth near the top switches nothing more.
    const switches = await page.evaluate(async () => {
        const h = document.querySelector('header'); let n = 0;
        const mo = new MutationObserver(() => n++); mo.observe(h, { attributes: true, attributeFilter: ['data-over-hero-solid'] });
        for (const y of [3, 0.5, 0, 6, 0.4, 0]) { scrollTo(0, y); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }
        mo.disconnect(); return n;
    });
    ok('a bounce near the top switches nothing', switches === 0, `${switches} switches`);

    // 2. A panel: solid at once, no fade on the top bar
    await page.evaluate(() => NDS.Topbar.open('nds-digital-stamp'));
    s = await read(page);
    ok('stamp open: solid "open", no top bar fade', s.solid === 'open' && s.topFade === '0s', JSON.stringify(s));
    await page.evaluate(() => NDS.Topbar.close('nds-digital-stamp'));
    await settle(page, null);
    ok('stamp closed: see-through', (await read(page)).theme.split(' ').includes('dark'));

    // 3. Destroy: the markup's words come back, the stamps go
    await page.evaluate(() => { scrollTo({ top: 200, behavior: 'instant' }); });
    await settle(page, 'scroll');
    const after = await page.evaluate(() => { NDS.MainNav.destroy(); const h = document.querySelector('header'); return { theme: h.dataset.theme, solid: h.hasAttribute('data-over-hero-solid'), ready: h.hasAttribute('data-over-hero-ready') }; });
    ok('destroy: dark back, stamps removed', after.theme.split(' ').includes('dark') && !after.solid && !after.ready, JSON.stringify(after));
    ok('home: no page errors', !page.errors?.length, (page.errors || []).join(' | '));
    await page.close();
}

// 4. Dark page: the nav is see-through too (the fold's dark nav rule must not win)
{
    const page = await open('/', 'dark');
    await settle(page, null);
    const s = await read(page);
    ok('dark page: see-through at the top', s.navBg === clear && s.topBg === clear, JSON.stringify(s));
    await page.close();
}

// 5. Light hero: written without dark, it stays light, see-through at the top and solid on scroll
{
    const page = await open('/', '', { words: 'over-hero' });
    await settle(page, null);
    let s = await read(page);
    ok('light: see-through, no dark, no fade', !s.theme.split(' ').includes('dark') && s.navBg === clear && s.topBg === clear && s.fade === '0', JSON.stringify(s));
    await page.evaluate(() => scrollTo({ top: 200, behavior: 'instant' }));
    await settle(page, 'scroll');
    await page.waitForTimeout(500); // the 0.3s background fade
    s = await read(page);
    ok('light: solid on scroll, still no dark', !s.theme.split(' ').includes('dark') && s.navBg !== clear, JSON.stringify(s));
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await settle(page, null);
    ok('light: back at the top, no dark added', !(await read(page)).theme.split(' ').includes('dark'));
    await page.close();
}

// 6. Slow load, before main CSS: the nav is see-through from critical CSS alone
{
    const page = await open('/', '', { noMainCss: true });
    const bg = await page.evaluate(() => getComputedStyle(document.querySelector('.nds-main-nav')).backgroundColor);
    ok('before main CSS: the nav is see-through', bg === clear, bg);
    await page.close();
}

// 7. Sub hero (a doc page): under the bars, its content below them
{
    const page = await open('/ui-shell/header', '', { words: 'over-hero' });
    await settle(page, null);
    const r = await page.evaluate(() => {
        const hero = document.querySelector('.nds-hero-section');
        return { sub: hero.classList.contains('nds-sub'), heroTop: hero.getBoundingClientRect().top,
            first: hero.firstElementChild.getBoundingClientRect().top, navBottom: document.querySelector('.nds-main-nav').getBoundingClientRect().bottom };
    });
    ok('sub hero: under the bars, content below them', r.sub && r.heroTop === 0 && r.first >= r.navBottom, JSON.stringify(r));
    await page.close();
}

// 8. No top bar: see-through over the hero all the same, the hero under the nav alone
{
    const page = await open('/', '', { noTopbar: true });
    await page.waitForFunction(() => document.querySelector('header').hasAttribute('data-over-hero-ready'));
    const s = await read(page);
    const r = await page.evaluate(() => {
        const hero = document.querySelector('.nds-hero-section');
        const body = [...hero.querySelectorAll('.nds-section-body')].find((b) => b.getBoundingClientRect().width);
        return { topbar: !!document.querySelector('.nds-topbar'), heroTop: hero.getBoundingClientRect().top,
            pad: parseFloat(getComputedStyle(body).paddingTop), nav: document.querySelector('.nds-main-nav').offsetHeight };
    });
    ok('no top bar: see-through at the top', !r.topbar && s.solid === null && s.navBg === clear, JSON.stringify({ ...s, ...r }));
    ok('no top bar: the hero starts under the nav, padded by it', r.heroTop === 0 && r.pad === r.nav, JSON.stringify(r));
    await page.evaluate(() => scrollTo({ top: 200, behavior: 'instant' }));
    await settle(page, 'scroll');
    ok('no top bar: solid on scroll', !(await read(page)).theme.split(' ').includes('dark'));
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await settle(page, null);
    ok('no top bar: see-through back at the top', (await read(page)).theme.split(' ').includes('dark'));
    await page.close();
}

// 9. No hero on the page: solid from the start
{
    const page = await open('/', '', { noHero: true });
    ok('no hero: the hero is gone', await page.evaluate(() => !document.querySelector('.nds-hero-section')));
    await settle(page, 'scroll');
    const s = await read(page);
    ok('no hero: solid, page theme', !s.theme.split(' ').includes('dark') && s.navBg !== clear, JSON.stringify(s));
    const gap = await page.evaluate(() => document.querySelector('main').getBoundingClientRect().top - document.querySelector('.nds-main-nav').getBoundingClientRect().bottom);
    ok('no hero: the content starts below the header', gap >= 0, `gap ${gap}`);
    await page.close();
}

await browser.close();
console.log(fails ? `${fails} failed` : 'all passed');
process.exit(fails ? 1 : 0);
