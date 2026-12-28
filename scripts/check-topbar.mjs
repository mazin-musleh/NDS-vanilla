// Top bar: the expander (the stamp and a second one added later), Today (core Date), Clock and Weather.
// Weather's requests are answered here, so the run needs no network.
//
//   node scripts/check-topbar.mjs [baseUrl]      ENGINE=webkit for Safari
import { launch, log, ENGINE } from './lib/browser.mjs';

const BASE = (process.argv.find((a) => a.startsWith('http')) || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const browser = await launch();
let failed = 0;
const check = (ok, msg) => { if (!ok) failed++; log(`${ok ? 'pass' : 'FAIL'} ${msg}`); };

async function open(path, width = 1280, onRoute) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await ctx.newPage();
    if (onRoute) await page.route('https://api.open-meteo.com/**', onRoute);
    await page.goto(`${BASE}/${path}`, { waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.hasAttribute('data-nds-loaded'));
    await page.evaluate(() => document.getElementById('nds-cookies-panel')?.remove());
    // Started, not only loaded: a bundle defines its namespace before the loader runs its init().
    await page.evaluate(() => NDS.init.ready);
    return page;
}
const state = (page, sel) => page.evaluate((s) => {
    const el = document.querySelector(s);
    return { state: el.getAttribute('data-state') || '', hidden: el.hidden };
}, sel);
const settle = (page) => page.waitForTimeout(600);

// Expander: the stamp opens, closes, Escape, outside click; a second expander added later swaps with it.
{
    const page = await open('templates/content-template.html');
    await page.evaluate(() => {
        window.__events = [];
        ['nds:topbar:opened', 'nds:topbar:closed'].forEach((name) => document.addEventListener(name, (e) => __events.push(`${name}:${e.detail.expander.id}`)));
    });
    const tab = '[data-topbar-toggle][aria-controls="nds-digital-stamp"]';
    await page.click(tab);
    await settle(page);
    let s = await state(page, '#nds-digital-stamp');
    check(s.state.includes('open') && !s.hidden, 'stamp: a click on its tab opens it');
    check(await page.getAttribute(tab, 'aria-expanded') === 'true', 'stamp: the tab says expanded');
    await page.click(tab);
    await settle(page);
    s = await state(page, '#nds-digital-stamp');
    check(!s.state && s.hidden, 'stamp: a second click closes and hides it');

    await page.click(tab);
    await settle(page);
    await page.keyboard.press('Escape');
    await settle(page);
    check((await state(page, '#nds-digital-stamp')).hidden, 'stamp: Escape closes it');

    await page.click(tab);
    await settle(page);
    await page.mouse.click(640, 800);
    await settle(page);
    check((await state(page, '#nds-digital-stamp')).hidden, 'stamp: a click outside closes it');

    await page.evaluate(() => {
        const btn = Object.assign(document.createElement('button'), { type: 'button', className: 'nds-btn', textContent: 'More' });
        btn.setAttribute('data-topbar-toggle', '');
        btn.setAttribute('aria-controls', 'check-expander');
        btn.setAttribute('aria-expanded', 'false');
        document.querySelector('.nds-topbar-info').append(btn);
        const expander = Object.assign(document.createElement('div'), { id: 'check-expander', className: 'nds-topbar-expander', hidden: true });
        expander.innerHTML = '<div class="nds-content-wrapper"><div class="nds-topbar-expander-content"><p>Second strip</p></div></div>';
        document.getElementById('nds-digital-stamp').after(expander);
    });
    // The slide starts at 0fr: a collapsed strip is 0px tall, its content's spacing included.
    const collapsed = await page.evaluate(() => ['nds-digital-stamp', 'check-expander'].map((id) => {
        const el = document.getElementById(id);
        el.hidden = false;
        el.setAttribute('data-state', 'open opening');
        const height = el.getBoundingClientRect().height;
        el.removeAttribute('data-state');
        el.hidden = true;
        return height;
    }));
    check(collapsed.every((h) => h < 1), `slide: a collapsed strip is 0px tall (${collapsed.join(', ')})`);

    await page.click(tab);
    await settle(page);
    await page.evaluate(() => { __events = []; });
    await page.click('[aria-controls="check-expander"]');
    const mid = await page.evaluate(() => ({ queued: !NDS.Topbar.isOpen('check-expander'), stampClosing: document.getElementById('nds-digital-stamp').getAttribute('data-state')?.includes('closing') }));
    check(mid.queued && mid.stampClosing, 'queue: the second waits while the stamp slides closed');
    await settle(page);
    await settle(page);
    check((await state(page, '#check-expander')).state.includes('open'), 'second expander: added after load, it opens with no init');
    check((await state(page, '#nds-digital-stamp')).hidden, 'second expander: opening it closes the stamp');
    const order = await page.evaluate(() => __events.join(' > '));
    check(order === 'nds:topbar:closed:nds-digital-stamp > nds:topbar:opened:check-expander', `queue: closed, then opened (${order})`);

    await page.evaluate(() => NDS.Topbar.open('nds-digital-stamp'));
    await settle(page);
    await settle(page);
    check(await page.evaluate(() => NDS.Topbar.isOpen('nds-digital-stamp') && !NDS.Topbar.isOpen('check-expander')), 'api: NDS.Topbar.open swaps them too');
    const events = await page.evaluate(() => __events);
    check(events.includes('nds:topbar:opened:check-expander') && events.includes('nds:topbar:closed:nds-digital-stamp'),
        `events: opened and closed name their expander (${events.length} fired)`);

    // A page button of its own that calls open(): the same click must not close it again.
    await page.evaluate(() => {
        const btn = Object.assign(document.createElement('button'), { type: 'button', id: 'check-opener', textContent: 'Open' });
        btn.style.cssText = 'position:fixed;bottom:10px;left:10px;z-index:99999';
        btn.addEventListener('click', () => NDS.Topbar.open(btn.dataset.target));
        document.body.append(btn);
    });
    const clickOpen = async (id) => {
        await page.evaluate((target) => { document.getElementById('check-opener').dataset.target = target; }, id);
        await page.click('#check-opener');
        await settle(page);
        await settle(page);
        return page.evaluate((target) => NDS.Topbar.isOpen(target), id);
    };
    check(await clickOpen('check-expander'), 'api from a click: open() swaps from the stamp');
    await page.keyboard.press('Escape');
    await settle(page);
    check(await clickOpen('nds-digital-stamp'), 'api from a click: open() opens with none open');
    await page.context().close();
}

// The strip beside other parts: a page button that toggles it, a panel or modal opened from inside it,
// and the side menu's list, which gives up the strip's height while it is open.
{
    const page = await open('examples/manage-records.html');
    const isOpen = () => page.evaluate(() => NDS.Topbar.isOpen('nds-digital-stamp'));
    const show = async () => { await page.evaluate(() => NDS.Topbar.open('nds-digital-stamp')); await settle(page); };
    const readList = () => page.evaluate(() => {
        const box = document.querySelector('.nds-sidemenu .nds-drawer-list').getBoundingClientRect();
        return { bottom: Math.round(box.bottom), height: Math.round(box.height) };
    });
    const before = await readList();
    await show();
    const during = await readList();
    check(Math.abs(during.bottom - before.bottom) <= 1, `side menu: the strip shortens the list, not pushes its end down (${before.bottom} → ${during.bottom})`);
    await page.evaluate(() => NDS.Topbar.close('nds-digital-stamp'));
    await settle(page);
    const after = await readList();
    check(after.height === before.height, `side menu: the list takes its height back (${before.height} → ${after.height})`);

    await page.evaluate(() => {
        const add = (id, parent) => {
            const btn = Object.assign(document.createElement('button'), { type: 'button', id, className: 'nds-btn', textContent: id });
            document.querySelector(parent).prepend(btn);
            return btn;
        };
        add('own-toggle', '.nds-topbar-info').addEventListener('click', () => NDS.Topbar.toggle('nds-digital-stamp'));
        const strip = '#nds-digital-stamp .nds-topbar-expander-content';
        add('to-panel', strip).setAttribute('data-panel-toggle', 'check-panel');
        add('to-modal', strip).setAttribute('data-modal-target', 'check-modal');
        document.body.insertAdjacentHTML('beforeend', `
            <dialog class="nds-panel" id="check-panel" data-panel-side="end" aria-label="Check"><div class="nds-panel-content"><p>Panel text</p></div></dialog>
            <dialog class="nds-modal" id="check-modal" aria-label="Check"><div class="nds-card"><div class="nds-card-content"><p>Modal text</p></div></div></dialog>`);
        return NDS.init.mount(document.body);
    });
    const seen = [];
    for (let i = 0; i < 3; i++) {
        await page.click('#own-toggle');
        await settle(page);
        seen.push(await isOpen());
    }
    check(seen.join() === 'true,false,true', `own button: toggle() opens, closes, opens (${seen.join()})`);

    // A label's click clicks its checkbox too: the second click must not undo the first one's close.
    await page.evaluate(() => {
        document.querySelector('.nds-topbar-info').insertAdjacentHTML('afterbegin', '<label id="own-label">Strip <input type="checkbox"></label>');
        document.querySelector('#own-label input').addEventListener('change', () => NDS.Topbar.toggle('nds-digital-stamp'));
    });
    if (!await isOpen()) await show();
    await page.click('#own-label', { position: { x: 3, y: 5 } });
    await settle(page);
    check(!await isOpen(), 'own checkbox: a click on its label closes the strip');

    const isShown = (id) => page.evaluate((i) => document.getElementById(i).open, id);
    for (const kind of ['panel', 'modal']) {
        if (!await isOpen()) await show();
        await page.click(`#to-${kind}`);
        await settle(page);
        check(await isShown(`check-${kind}`) && await isOpen(), `${kind}: opens from the strip, which stays open`);
        await page.click(`#check-${kind} p`);
        await settle(page);
        check(await isOpen(), `${kind}: a click inside it keeps the strip`);
        if (!await isOpen()) await show();
        await page.keyboard.press('Escape');
        await settle(page);
        check(!await isShown(`check-${kind}`) && await isOpen(), `${kind}: Escape closes it, not the strip`);
        // Safari never focuses a clicked button, so its Modal has no opener to go back to.
        if (ENGINE !== 'webkit' || kind === 'panel') check(await page.evaluate((id) => document.activeElement?.id === id, `to-${kind}`), `${kind}: focus is back on its button`);
    }
    await page.keyboard.press('Escape');
    await settle(page);
    check(!await isOpen(), 'strip: the next Escape closes it');
    await page.context().close();
}

// The stamp's address card on a school site, started by hand before its pack or with no core start.
for (const mode of ['slow pack', 'data-no-init-all']) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    const isSlow = mode === 'slow pack';
    await page.route((url) => url.pathname.endsWith('home-template.html'), async (route) => {
        const response = await route.fetch();
        const html = (await response.text()).replace('id="nds-digital-stamp"', 'id="nds-digital-stamp" data-digital-stamp-domain="edu.sa"')
            .replace(/<html[^>]*>/, isSlow ? '<html lang="ar" dir="rtl">' : '<html lang="en" dir="ltr" data-no-init-all>');
        route.fulfill({ response, body: html });
    });
    await page.route((url) => url.pathname.endsWith('/i18n/ar.json'), async (route) => { await new Promise((r) => setTimeout(r, 1200)); route.continue(); });
    await page.goto(`${BASE}/templates/home-template.html`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.NDS?.DigitalStamp);
    await page.evaluate(() => NDS.DigitalStamp.init());
    await page.waitForTimeout(isSlow ? 2500 : 500);
    const words = await page.evaluate(() => [...document.querySelectorAll('#nds-digital-stamp [data-i18n^="digital-stamp.edu_"]')].map((el) => el.textContent.trim()));
    check(words.length === 3 && words[1].includes('edu.sa') && !words.join().includes('gov.sa') && /[ء-ي]/.test(words[0]) === isSlow, `stamp on edu.sa, ${mode}: ${words[1]}, "${words[0]}"`);
    await ctx.close();
}

// Today and Clock: written on a desktop, skipped where data-hidden hides them, written once shown.
{
    const page = await open('templates/content-template.html');
    const read = () => page.evaluate(() => {
        const today = document.querySelector('time[data-date-today]');
        const clock = document.querySelector('time.nds-clock');
        return { lang: document.documentElement.lang, todayText: today.textContent.trim(), datetime: today.getAttribute('datetime'), clock: clock.textContent };
    });
    let r = await read();
    const iso = await page.evaluate(() => { const d = NDS.Date.getToday(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
    check(r.datetime === iso, `today: datetime is today (${r.datetime})`);
    check(/\d{4}/.test(r.todayText), `today: text written, ${r.lang} page ("${r.todayText}")`);
    check(/^\d{1,2}:\d{2} (AM|PM)$/.test(r.clock), `clock: h:mm AM ("${r.clock}")`);

    const other = r.lang.startsWith('ar') ? 'en' : 'ar';
    await page.evaluate((lang) => { document.documentElement.lang = lang; }, other);
    await page.waitForTimeout(1500);
    const switched = (await read()).todayText;
    check(switched && switched !== r.todayText, `today: an in-place switch to ${other} writes it again ("${switched}")`);
    await page.context().close();

    const phone = await open('templates/content-template.html', 390);
    r = await phone.evaluate(() => ({ today: document.querySelector('time[data-date-today]').textContent, clock: document.querySelector('time.nds-clock').textContent }));
    check(!r.today && !r.clock, 'phone: the hidden date and clock are not written');
    await phone.setViewportSize({ width: 1280, height: 900 });
    await phone.waitForTimeout(800);
    r = await phone.evaluate(() => ({ today: document.querySelector('time[data-date-today]').textContent, clock: document.querySelector('time.nds-clock').textContent }));
    check(!!r.today && !!r.clock, 'phone → desktop: both are written once shown');
    await phone.context().close();
}

// Weather: two items on one place make one request; day and night come from the API; a failure hides.
{
    const requests = [];
    const page = await open('templates/content-template.html', 1280, (route) => {
        const url = new URL(route.request().url());
        const isFahrenheit = url.searchParams.get('temperature_unit') === 'fahrenheit';
        requests.push(url.searchParams.get('latitude') + (isFahrenheit ? 'F' : ''));
        if (url.searchParams.get('latitude') === '1') return route.fulfill({ status: 500, body: '' });
        const night = url.searchParams.get('latitude') === '21.4858';
        return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ current_weather: { temperature: isFahrenheit ? 86.7 : 30.4, weathercode: 0, is_day: night ? 0 : 1 } }) });
    });
    await page.evaluate(() => {
        Object.keys(localStorage).filter((k) => k.includes('weather')).forEach((k) => localStorage.removeItem(k));
        const box = document.createElement('div');
        box.id = 'check-weather';
        box.innerHTML = `
            <span class="nds-meta-item nds-weather" data-latitude="24.7136" data-longitude="46.6753"><span class="nds-weather-city">Riyadh</span></span>
            <span class="nds-meta-item nds-weather" data-latitude="24.7136" data-longitude="46.6753"></span>
            <span class="nds-meta-item nds-weather" data-latitude="21.4858" data-longitude="39.1925"><span class="nds-weather-city">Jeddah</span></span>
            <span class="nds-meta-item nds-weather" data-latitude="1" data-longitude="1"></span>
            <span class="nds-weather" data-latitude="24.7136" data-longitude="46.6753"><b class="mine">Now:</b> <i class="nds-icon nds-weather-icon" aria-hidden="true"></i> <span class="nds-weather-temp">--</span>° <em class="nds-weather-condition">--</em></span>
            <span class="nds-weather" data-latitude="24.7136" data-longitude="46.6753" data-weather-unit="f"></span>`;
        document.querySelector('main').prepend(box);
        return NDS.init.mount(box);
    });
    await page.waitForTimeout(3000);
    const items = await page.evaluate(() => [...document.querySelectorAll('#check-weather .nds-weather')].map((el) => ({
        text: el.textContent.replace(/\s+/g, ' ').trim(), icon: el.querySelector('.nds-icon')?.className || '', hidden: el.hidden, mine: !!el.querySelector('.mine'),
    })));
    check(requests.filter((lat) => lat === '24.7136').length === 1, `weather: two items on one place, one request (${requests.join(', ')})`);
    check(/^Riyadh · Clear, 30°C$/.test(items[0].text), `weather: no slots, the auto line with the city ("${items[0].text}")`);
    check(/^Clear, 30°C$/.test(items[1].text), `weather: no city, no name ("${items[1].text}")`);
    check(items[0].icon.includes('sun') && items[2].icon.includes('moon'), 'weather: day and night icons from is_day');
    check(items[3].hidden, 'weather: a failed request hides the item');
    check(items[5].text === 'Clear, 87°F' && requests.includes('24.7136F'), `weather: data-weather-unit="f" asks for Fahrenheit ("${items[5].text}")`);
    check(items[4].text === 'Now: 30° Clear' && items[4].mine && items[4].icon.includes('sun'),
        `weather: slots filled, the author's markup kept ("${items[4].text}")`);

    // An in-place switch to Arabic: the auto line takes the pack's comma, a slot the Arabic word.
    await page.evaluate(() => document.documentElement.setAttribute('lang', 'ar'));
    await page.waitForTimeout(1500);
    const ar = await page.evaluate(() => [...document.querySelectorAll('#check-weather .nds-weather')].map((el) => el.textContent.replace(/\s+/g, ' ').trim()));
    check(ar[1].includes('،') && ar[1].endsWith('°م') && ar[5].endsWith('°ف') && !ar[4].includes('Clear') && ar[4].startsWith('Now:'),
        `weather: a language switch re-words both ("${ar[1]}" / "${ar[5]}" / "${ar[4]}")`);
    await page.context().close();
}

await browser.close();
log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
