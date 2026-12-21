// Date Picker and Calendar behavior: keys past the grid, bounds, a calendar switched by a script, a value
// written while open, focus, destroy, the address, midnight, and a Filter writing into a picker.
// Needs the dev server on :4002. ENGINE=webkit runs it as Safari. BASE=<git ref> serves that ref's bundles
// instead, to prove a case fails on older code.
// Usage: node scripts/check-dates.mjs
import { execFileSync } from 'node:child_process';
import { launch, ENGINE, log } from './lib/browser.mjs';

const URL_ = 'http://localhost:4002/NDS-vanilla/playground';
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1300, height: 1000 } });
const errors = [];
// WebKit reports a resize that settles a frame later as an error; nothing broke.
page.on('pageerror', (e) => { if (!/ResizeObserver loop/.test(e.message)) errors.push(e.message); });
await page.route('**/*.js*', (r) => {
    const file = /assets\/js\/nds-[a-z]+\.min\.js/.exec(r.request().url())?.[0];
    if (!process.env.BASE || !file) return r.continue();
    r.fulfill({ contentType: 'text/javascript', body: execFileSync('git', ['show', `${process.env.BASE}:${file}`], { maxBuffer: 1e8 }) });
});
// The Calendar's once-a-minute check, called by hand.
await page.addInitScript(() => {
    const real = window.setInterval;
    window.__minute = [];
    window.setInterval = (fn, ms, ...rest) => { if (ms === 6e4) window.__minute.push(fn); return real(fn, ms, ...rest); };
});

const load = async (query = '') => {
    await page.goto(URL_ + query, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.documentElement.hasAttribute('data-nds-loaded'));
    await page.evaluate(async () => {
        await NDS.init.ready;
        window.today = new Date(2026, 11, 21);
        NDS.Date.getToday = () => new Date(window.today);
    });
};
// A calendar keeps its date in the address: each case starts without one, unless it tests that.
const mount = async (html, keepQuery) => {
    await page.evaluate(async ({ h, keepQuery }) => {
        if (!keepQuery) history.replaceState(null, '', location.pathname);
        const old = document.getElementById('cd-box');
        if (old) { NDS.init.destroy(old); old.remove(); }
        const box = document.createElement('section');
        box.id = 'cd-box';
        box.lang = 'en';
        box.style.cssText = 'position:relative;z-index:9999;padding:20px';
        box.innerHTML = h;
        document.body.prepend(box);
        await NDS.init.mount(box);
        window.input = box.querySelector('.nds-date-input');
        window.cal = box.querySelector('.nds-calendar');
        window.out = box.querySelector('.nds-date-value');
        window.scrollTo(0, 0);
    }, { h: html, keepQuery });
    if (/nds-date-input/.test(html)) await page.waitForFunction(() => window.input.ndsDatePicker);
};
const picker = (attrs = '', value = '', box = '', extra = '') => `<div class="nds-form-container nds-date-picker" ${box}>
  <label class="nds-label" for="cd-in">Day</label>
  <div class="nds-form-control"><input type="text" id="cd-in" class="nds-input nds-date-input" value="${value}" ${attrs}>
  <button class="nds-btn nds-subtle nds-icon-only nds-date-picker-toggle" type="button" aria-label="Open"><i class="nds-icon nds-hgi-calendar-03" aria-hidden="true"></i></button></div>
  <input type="hidden" class="nds-date-value" data-date-format="YYYY-MM-DD" data-calendar="gregory">${extra}</div>`;
const open = async () => { await page.click('#cd-box .nds-date-picker-toggle'); await page.waitForSelector('#cd-box .nds-date-cell'); await page.waitForTimeout(250); };
const day = (label) => page.locator(`#cd-box .nds-date-cell[aria-label="${label}"]`);
const unit = (text) => page.locator('#cd-box .nds-date-picker-dates .nds-date-cell', { hasText: text }).first();
const focused = () => page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim().slice(0, 40) || document.activeElement.tagName);
const inBody = () => page.evaluate(() => document.activeElement === document.body);
const forward = () => page.evaluate(() => (NDS.isRtl ? 'ArrowLeft' : 'ArrowRight'));
const backward = () => page.evaluate(() => (NDS.isRtl ? 'ArrowRight' : 'ArrowLeft'));
const value = () => page.evaluate(() => window.input.value);
const save = () => page.click('#cd-box .save-btn');

const event = (iso) => `<li><time class="nds-date-tile" datetime="${iso}"></time><a href="#x">${iso}</a></li>`;
const calendar = (attrs, days = ['2026-10-20', '2026-10-24'], width = 1200) => `<div class="nds-calendar" style="width:${width}px" ${attrs}>
  <p class="nds-calendar-title"></p>
  <button type="button" class="nds-btn" data-calendar-action="prev">prev</button><button type="button" class="nds-btn" data-calendar-action="next">next</button><button type="button" class="nds-btn" data-calendar-action="today">today</button>
  <button type="button" class="nds-btn" data-calendar-view="grid">grid</button><button type="button" class="nds-btn" data-calendar-view="rows">rows</button><button type="button" class="nds-btn" data-calendar-view="month">month</button>
  <div class="nds-calendar-days"></div><ul class="nds-calendar-events">${days.map(event).join('')}</ul>
  <div class="nds-calendar-empty"><p class="nds-empty-message">None</p><button type="button" class="nds-btn nds-calendar-empty-filtered" hidden>Clear</button></div></div>`;
const hooks = () => page.evaluate(() => [window.cal.dataset.date, window.cal.dataset.view, window.cal.dataset.day || '-'].join(' '));
const dayButton = (text) => page.locator(`#cd-box .nds-calendar-day:not([hidden])[aria-description^="${text}"]`);
const settle = (ms = 150) => page.waitForTimeout(ms);

let bad = 0, count = 0;
const eq = (name, got, want) => {
    count++;
    const ok = JSON.stringify(got) === JSON.stringify(want);
    if (!ok) bad++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `: ${JSON.stringify(got)} (want ${JSON.stringify(want)})`}`);
};
// A case that throws fails by itself, and the others still run.
const test = async (name, fn) => { try { await fn(); } catch (e) { count++; bad++; console.log(`FAIL  ${name}: ${e.message.split('\n')[0]}`); } };

await load();

// ── Date Picker ──
await test('keys past the grid', async () => {
    await mount(picker('data-year-after="2"', '15/12/2026')); await open();
    await day('Saturday 9 January 2027').focus(); await page.keyboard.press(await forward());
    eq('next day past the grid', await focused(), 'Sunday 10 January 2027');
    await mount(picker('data-year-after="2"', '15/12/2026')); await open();
    await day('Tuesday 5 January 2027').focus(); await page.keyboard.press('ArrowDown');
    eq('next week past the grid', await focused(), 'Tuesday 12 January 2027');
    await mount(picker('', '15/12/2026')); await open();
    await day('Sunday 29 November 2026').focus(); await page.keyboard.press(await backward());
    eq('day before the grid', await focused(), 'Saturday 28 November 2026');
    await mount(picker('', '15/12/2026')); await open();
    await day('Wednesday 2 December 2026').focus(); await page.keyboard.press('ArrowUp');
    eq('week before the grid', await focused(), 'Wednesday 25 November 2026');
    await mount(picker('data-year-after="2" data-disabled-dates="2027-01-10, 2027-01-11"', '15/12/2026')); await open();
    await day('Saturday 9 January 2027').focus(); await page.keyboard.press(await forward());
    eq('past the grid, over days off', await focused(), 'Tuesday 12 January 2027');
    await mount(picker('', '05/06/1448', 'data-calendar="hijri"')); await open();
    const from = await page.evaluate(() => { const c = document.querySelector('#cd-box .nds-date-cell:not(:disabled)'); c.focus(); return c.getAttribute('aria-label'); });
    await page.keyboard.press('ArrowUp');
    eq('Hijri: week before the grid', await page.evaluate((from) => {
        const label = (d) => NDS.Date.getDayLabel(d, { calendar: 'hijri', locale: 'en' });
        for (let i = 0; i < 900; i++) { const d = new Date(2025, 0, 1 + i); if (label(d) === from) return document.activeElement.getAttribute('aria-label') === label(new Date(2025, 0, 1 + i - 7)); }
        return 'no such day: ' + from;
    }, from), true);
});
await test('calendar switch', async () => {
    const read = () => page.evaluate(() => [NDS.DatePicker.getValue(window.input), window.out.value]);
    await mount(picker('', '04/03/2026'));
    await page.evaluate(() => { window.input.closest('.nds-date-picker').dataset.calendar = 'hijri'; });
    await open();
    eq('switched, then opened: same day', await read(), ['2026-03-04', '2026-03-04']);
    eq('switched: the field shows Hijri', await value(), '15/09/1447');
    eq('switched: the other calendar', await page.evaluate(() => window.input.dataset.convertedDate), '04/03/2026');
    await mount(picker('', '04/03/2026'));
    await page.evaluate(() => { window.input.closest('.nds-date-picker').dataset.calendar = 'hijri'; });
    await page.fill('#cd-in', '02/10/2026'); await page.keyboard.press('Tab');
    eq('switched, then typed', await read(), ['2026-10-02', '2026-10-02']);
    await mount(picker('', '10/2026', 'data-format="MM/YYYY"')); await open();
    await page.evaluate(() => { window.input.closest('.nds-date-picker').dataset.calendar = 'hijri'; NDS.setValue(window.input, '11/2026'); });
    eq('switched while open: the grid is Hijri', await unit('Muharram').count(), 1);
});
await test('month mode', async () => {
    await mount(picker('', '', 'data-format="MM/YYYY"')); await open();
    await unit('March').focus(); await page.keyboard.press('Enter');
    eq('month: every cell stays a Tab stop', await page.evaluate(() => [...document.querySelectorAll('#cd-box .nds-date-cell')].filter((c) => c.tabIndex < 0).length), 0);
    eq('month: focus stays on the pick', await focused(), 'March');
    await mount(picker('data-max-date="today"', '', 'data-format="MM/YYYY"')); await open();
    eq('month: Today at the bound', await page.locator('#cd-box .today-btn').isDisabled(), false);
    await page.click('#cd-box .today-btn'); await save();
    eq('month: Today saves', await value(), '12/2026');
    await mount(picker('data-max-date="today"', '', 'data-format="YYYY"')); await open();
    await page.click('#cd-box .today-btn'); await save();
    eq('year: Today saves', await value(), '2026');
    await mount(picker('', '10/2026', 'data-format="MM/YYYY"')); await open();
    await page.fill('#cd-in', '10/2025'); await unit('May').click(); await save();
    eq('month: a click after typing picks what the grid shows', await value(), '05/2026');
});
await test('change order', async () => {
    await mount(picker('', '15/12/2026')); await open();
    await page.evaluate(() => window.input.addEventListener('change', () => { window.pair = [window.input.value, window.input.dataset.convertedDate]; }));
    await day('Sunday 20 December 2026').click(); await save();
    eq('change reads both dates', await page.evaluate(() => window.pair), ['20/12/2026', '11/07/1448']);
});
await test('value while open', async () => {
    await mount(picker('', '15/12/2026')); await open();
    await page.evaluate(() => NDS.DatePicker.setValue(window.input, '2026-12-20'));
    eq('open: a set value shows', await day('Sunday 20 December 2026').getAttribute('aria-pressed'), 'true');
    await save();
    eq('open: Save keeps a set value', await value(), '20/12/2026');
    await mount(picker('', '15/12/2026')); await open();
    await page.fill('#cd-in', '10/03/2026'); await save();
    eq('open: Save keeps a typed value', await value(), '10/03/2026');
    await mount(picker('', '15/12/2026')); await open();
    await page.fill('#cd-in', '10/03/2026'); await day('Friday 18 December 2026').click(); await save();
    eq('open: a click on a day after typing counts', await value(), '18/12/2026');
    await mount(picker('', '15/12/2026')); await open();
    await page.fill('#cd-in', '10/03/2026');
    const box = await day('Friday 18 December 2026').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down(); await page.mouse.move(5, 5); await page.mouse.up(); await settle();
    // An outside mouseup may close the panel: the typed value stays either way.
    eq('open: a press that picks nothing keeps the typed value', await value(), '10/03/2026');
    eq('open: its grid follows', await page.evaluate(() => !window.input.ndsDatePicker._state.isInitialized || !!document.querySelector('#cd-box .nds-date-cell[aria-label="Tuesday 10 March 2026"]')), true);
});
await test('bounds', async () => {
    await mount(picker('data-min-date="10/12/2026"', '15/12/2026')); await open();
    eq('min: Previous is off', await page.locator('#cd-box .prev-month').isDisabled(), true);
    await day('Thursday 10 December 2026').focus(); await page.keyboard.press('PageUp');
    eq('min: Page Up keeps the focus in the grid', await focused(), 'Thursday 10 December 2026');
    await mount(picker('data-max-date="10/12/2026"', '05/12/2026')); await open();
    eq('max: Next is off, Previous on', [await page.locator('#cd-box .next-month').isDisabled(), await page.locator('#cd-box .prev-month').isDisabled()], [true, false]);
    await mount(picker('', '15/06/2019')); await open();
    await page.click('#cd-box .next-month');
    eq('before the year list: Next steps back toward it', await day('Monday 15 July 2019').count(), 1);
    await mount(picker('data-disabled-dates="2026-12-15"', '15/12/2026')); await open();
    eq('a picked day now off is no Tab stop', await page.evaluate(() => { const c = [...document.querySelectorAll('#cd-box .nds-date-cell')].filter((x) => x.tabIndex === 0); return [c.length, c[0].disabled]; }), [1, false]);
});
await test('range', async () => {
    const range = picker('data-year-after="1"', '01/12/2026 - 05/12/2026').replace('nds-date-picker"', 'nds-date-picker nds-date-range"');
    await mount(range); await open();
    await day('Thursday 10 December 2026').click(); await day('Monday 14 December 2026').click(); await save();
    eq('range: two picks save', await value(), '10/12/2026 - 14/12/2026');
    await open(); await page.click('#cd-box .clear-btn');
    eq('range: Clear', await value(), '');
    const type = async (text) => { await page.fill('#cd-in', text); await page.keyboard.press('Tab'); return value(); };
    const days = () => page.evaluate(() => NDS.DatePicker.getValues(window.input));
    await mount(range.replace('data-calendar="gregory">', 'data-calendar="gregory"><input type="hidden" class="nds-date-value" id="cd-end" data-date-format="YYYY-MM-DD">'));
    eq('range: one typed day is both ends', [await type('10/12/2026'), await days(), await page.evaluate(() => document.getElementById('cd-end').value)], ['10/12/2026 - 10/12/2026', ['2026-12-10', '2026-12-10'], '2026-12-10']);
    eq('range: a wrong day stays, with its error', [await type('31/02/2026'), await page.evaluate(() => window.input.validity.valid)], ['31/02/2026 - ', false]);
    eq('range: one Hijri day is converted, both ends', await type('15/09/1447'), '04/03/2026 - 04/03/2026');
    await page.evaluate(() => NDS.setValue(window.input, '10/12/2026'));
    eq('range: one day set by code is both ends', await value(), '10/12/2026 - 10/12/2026');
    eq('range: two typed days', await type('10/12/2026 - 14/12/2026'), '10/12/2026 - 14/12/2026');
    await mount(`<fieldset data-filter="day">${range}</fieldset>`);
    eq('range in a Filter: one typed day stays open', [await type('10/12/2026'), await page.evaluate(() => [window.out.value, window.input.validity.valid])], ['10/12/2026', ['2026-12-10', true]]);
});
await test('two-digit year', async () => {
    const read = () => page.evaluate(() => [window.input.value, NDS.DatePicker.getValue(window.input), window.input.closest('.nds-date-picker').dataset.status || '']);
    await mount(picker('', '15/09/47', 'data-format="DD/MM/YY" data-calendar="hijri"'));
    eq('Hijri YY, shipped', await read(), ['15/09/47', '2026-03-04', '']);
    await page.fill('#cd-in', '16-9-47'); await page.keyboard.press('Tab');
    eq('Hijri YY, typed another way', await read(), ['16/09/47', '2026-03-05', '']);
    await open(); await page.locator('#cd-box .nds-date-cell[aria-pressed="true"]').waitFor(); await save();
    eq('Hijri YY, saved', await read(), ['16/09/47', '2026-03-05', '']);
    await mount(picker('', '04/03/26', 'data-format="DD/MM/YY"'));
    await page.evaluate(() => { window.input.closest('.nds-date-picker').dataset.calendar = 'hijri'; }); await open();
    eq('YY, switched to Hijri', (await read()).slice(0, 2), ['15/09/47', '2026-03-04']);
});
await test('open and close', async () => {
    await mount(picker('', '15/12/2026'));
    for (let i = 0; i < 5; i++) { await open(); await page.click('#cd-box .close-btn'); await page.waitForFunction(() => !window.input.ndsDatePicker._dropmenuInstance.isOpen); await settle(350); }
    await open(); await day('Friday 18 December 2026').click(); await save();
    eq('still works after five opens', await value(), '18/12/2026');
});

// ── Filter writing into a picker ──
await test('filter', async () => {
    const filter = (format, cal) => `<div class="nds-filter" data-filter-target="cd-items"><fieldset class="nds-form-group" data-filter="day"><legend class="nds-label">Day</legend>${picker('', '', `data-format="${format}" ${cal}`)}</fieldset></div>
      <div id="cd-items" data-filter-items="cd-item"><div class="cd-item"><time data-filter="day" data-filter-value="2026-10-19">a</time></div></div>`;
    for (const [format, cal, want] of [['MM/YYYY', '', '10/2026'], ['YYYY', '', '2026'], ['DD/MM/YYYY', 'data-calendar="hijri"', '20/04/1448']]) {
        await mount(filter(format, cal));
        await page.evaluate(() => document.querySelector('#cd-box .nds-filter').ndsFilter.setFilterValues('day', ['2026-10-01..2026-10-31']));
        await settle();
        eq(`filter → ${format} ${cal}`, await page.evaluate(() => [window.input.value, window.input.validationMessage, window.input.closest('.nds-date-picker').dataset.status || '']), [want, '', '']);
    }
});

// ── Calendar ──
await test('host state', async () => {
    const write = (o) => page.evaluate((o) => Object.assign(window.cal.dataset, o), o).then(() => settle());
    await mount(calendar('data-date="2026-10-20" data-view="month"'));
    await write({ date: '2026-10-25', view: 'grid' });
    eq('date and view together: the week', await hooks(), '2026-10-25 grid -');
    await mount(calendar('data-date="2026-09-29" data-view="rows"'));
    await write({ date: '2026-10-01', view: 'month' });
    eq('date and view together: the month', await hooks(), '2026-10-01 month -');
    await mount(calendar('data-date="2026-10-20" data-view="month"'));
    await page.click('#cd-box [data-calendar-view="grid"]'); await page.click('#cd-box [data-calendar-view="month"]');
    eq('Month → Grid → Month stays', await hooks(), '2026-10-01 month -');
    await mount(calendar('data-date="2026-10-20" data-view="rows"'));
    await page.evaluate(() => { window.fired = 0; window.cal.addEventListener('nds:calendar:change', () => window.fired++); });
    await page.click('#cd-box [data-calendar-action="next"]'); await settle();
    eq('one press, one event', await page.evaluate(() => window.fired), 1);
});
await test('calendar focus', async () => {
    await mount(calendar('data-date="2026-08-10" data-view="month"', ['2026-08-10']));
    await dayButton('Thursday 3 September 2026').click();
    eq('next month\'s day: focus follows', await page.evaluate(() => document.activeElement.getAttribute('aria-description')), 'Thursday 3 September 2026');
    await dayButton('Sunday 30 August 2026').click();
    eq('last month\'s day: focus follows', await page.evaluate(() => document.activeElement.getAttribute('aria-description')), 'Sunday 30 August 2026');
    await mount(calendar('data-date="2026-10-20"'));
    await page.evaluate(() => {
        const items = window.cal.querySelectorAll('.nds-calendar-events > li');
        items.forEach((li) => li.setAttribute('data-filtered', ''));
        window.cal.querySelector('.nds-calendar-empty-filtered').onclick = () => items.forEach((li) => li.removeAttribute('data-filtered'));
    });
    await settle(); await page.focus('#cd-box .nds-calendar-empty-filtered'); await page.keyboard.press('Enter'); await settle();
    eq('Grid: Clear filters keeps the focus', [await inBody(), await focused()], [false, 'grid']);
});
await test('calendar destroy', async () => {
    await mount(calendar('data-date="2026-10-20"', undefined, 500)); await settle();
    const state = () => page.evaluate(() => [window.cal.querySelectorAll('.nds-calendar-days > *').length, NDS.state.has(window.cal, 'narrow')]);
    await page.evaluate(() => NDS.Calendar.destroy(window.cal));
    eq('destroy leaves nothing', await state(), [0, false]);
    await page.evaluate(() => { window.cal.style.width = '1200px'; NDS.Calendar.create(window.cal); }); await settle();
    eq('created again, wide', await page.evaluate(() => NDS.state.has(window.cal, 'narrow')), false);
});
await test('live settings', async () => {
    await mount(calendar('data-date="2026-10-20" data-view="rows"'));
    await page.evaluate(() => { window.cal.dataset.weekStart = 'mon'; });
    await dayButton('Tuesday 20 October 2026').click();
    eq('a press picks the day it names', (await hooks()).split(' ')[2], '2026-10-20');
    await mount(calendar('data-date="2026-10-20"'));
    await page.evaluate(() => { window.cal.dataset.weekStart = 'sat'; window.cal.ndsCalendar.refresh(); });
    eq('new week start: range and columns agree', await page.evaluate(() => [window.cal.dataset.date, window.cal.querySelectorAll('.nds-calendar-day[data-state~="other-month"]').length]), ['2026-10-17', 0]);
    await mount(calendar('data-date="2026-10-20" data-view="month"'));
    await page.evaluate(() => { window.cal.dataset.calendar = 'hijri'; window.cal.ndsCalendar.refresh(); });
    eq('new calendar: the Hijri month', await page.evaluate(() => window.cal.dataset.date), '2026-10-12');
    await mount(calendar('data-date="2026-12-21" data-view="rows"'));
    await page.evaluate(() => { window.today = new Date(2026, 11, 22); window.__minute.forEach((fn) => fn()); });
    eq('midnight: today moves on', await page.evaluate(() => window.cal.querySelector('[aria-current="date"]').getAttribute('aria-description').slice(0, 19)), 'Tuesday 22 December');
    await page.evaluate(() => { window.today = new Date(2026, 11, 21); window.__minute.forEach((fn) => fn()); });
});
await test('tiles', async () => {
    await mount(calendar('data-date="2026-10-20" lang="ar"').replaceAll('class="nds-date-tile"', 'class="nds-date-tile" data-calendar="hijri"'));
    const text = () => page.evaluate(() => window.cal.querySelector('.nds-date-tile-day').textContent);
    const before = await text();
    await page.evaluate(() => NDS.Date.fill(document.getElementById('cd-box')));
    eq('an event tile has one writer', [before, await text()], ['20', '20']);
    // An English page never loads the Arabic pack by itself: the tile's own words land later.
    await page.route(/\/playground/, async (r) => {
        const response = await r.fetch();
        r.fulfill({ response, body: (await response.text()).replace(/<html[^>]*>/, (tag) => tag.replace(/lang="\w+"/, 'lang="en"').replace(/dir="\w+"/, 'dir="ltr"')) });
    });
    await load();
    await mount('<div lang="ar" data-calendar="hijri"><time class="nds-date-tile" datetime="2026-10-24"></time></div>');
    await settle(800);
    eq('Arabic Hijri tile on an English page', await page.evaluate(() => [document.documentElement.lang, /[\u0600-\u06ff]/.test(document.querySelector('#cd-box .nds-date-tile-month').textContent)]), ['en', true]);
    await page.unroute(/\/playground/);
});
await test('address', async () => {
    await load('?date=2026-11-22');
    await mount(calendar('data-view="rows" data-day="2026-10-20"'), true);
    eq('?date= wins over data-day', await hooks(), '2026-11-22 rows -');
    await load();
    await mount(calendar('data-view="rows" data-day="2026-10-20"'));
    eq('data-day opens its week', await hooks(), '2026-10-18 rows 2026-10-20');
});

await test('scroll', async () => {
    const days = Array.from({ length: 40 }, (_, i) => `2026-10-${String(1 + (i % 28)).padStart(2, '0')}`).sort();
    await mount(calendar('data-date="2026-10-20" data-view="month"', days).replace('<ul class="nds-calendar-events"', '<div class="nds-scroll-more"><ul style="max-height:300px;overflow:auto" class="nds-calendar-events nds-scroll-more-content"').replace('</ul>', '</ul></div>'));
    await settle(500);
    const top = () => page.evaluate(() => Math.round(window.cal.querySelector('.nds-calendar-events').scrollTop));
    await page.evaluate((li) => { const l = window.cal.querySelector('.nds-calendar-events'); l.scrollTop = 200; l.insertAdjacentHTML('beforeend', li); }, event('2026-10-29')); await settle(300);
    eq('an added event keeps the scroll', await top(), 200);
    await page.click('#cd-box [data-calendar-action="next"]'); await page.click('#cd-box [data-calendar-action="prev"]'); await settle(300);
    eq('another month starts at the top', await top(), 0);
});

eq('no page errors', errors, []);
await browser.close();
log(`${ENGINE}${process.env.BASE ? ' @ ' + process.env.BASE : ''}: ${count - bad} of ${count} pass`);
process.exit(bad ? 1 : 0);
