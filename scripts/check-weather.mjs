// Weather over time: a place that changes mid-request, a failed refresh, a tab that comes back, a phone
// that hides the item, a bad answer, and a minus on an Arabic page. The service is answered here.
//
//   node scripts/check-weather.mjs [baseUrl]      ENGINE=webkit for Safari
import { launch, log } from './lib/browser.mjs';

const BASE = (process.argv.find((a) => a.startsWith('http')) || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const MINUTE = 60 * 1000;
const browser = await launch();
let failed = 0;
const check = (ok, msg) => { if (!ok) failed++; log(`${ok ? 'pass' : 'FAIL'} ${msg}`); };

// reply(latitude) → { temperature, weathercode, delay } or null for a failure
async function open(width, reply, markup) {
    const context = await browser.newContext({ viewport: { width, height: 800 } });
    const page = await context.newPage();
    const asked = [];
    await context.route((url) => url.origin !== new URL(BASE).origin, async (route) => {
        const url = new URL(route.request().url());
        if (url.hostname !== 'api.open-meteo.com') return route.abort();
        const latitude = url.searchParams.get('latitude');
        asked.push(latitude);
        const answer = reply(latitude);
        if (!answer) return route.fulfill({ status: 500, body: '' });
        if (answer.delay) await new Promise((resolve) => setTimeout(resolve, answer.delay));
        return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ current_weather: { weathercode: 0, is_day: 1, ...answer } }) }).catch(() => {});
    });
    await page.goto(`${BASE}/components/button.html`, { waitUntil: 'load' });
    await page.evaluate(() => NDS.init.ready);
    await page.evaluate((html) => {
        document.getElementById('nds-cookies-panel')?.remove();
        // The clock the cache and the script read, moved by the test.
        const now = Date.now.bind(Date);
        window.__later = 0;
        Date.now = () => now() + __later;
        document.querySelector('main').insertAdjacentHTML('afterbegin', `<div id="check-box">${html}</div>`);
        return NDS.init.mount(document.getElementById('check-box'));
    }, markup);
    await page.waitForTimeout(700);
    return { page, asked, item: (id) => page.evaluate((i) => { const el = document.getElementById(i); return { text: el.textContent.trim(), hidden: el.hidden }; }, id) };
}
const item = (id, latitude, extra = '') => `<span class="nds-weather" id="${id}" data-latitude="${latitude}" data-longitude="1" ${extra}></span>`;
// A tab the user comes back to, that many minutes later.
const comeBack = (page, minutes) => page.evaluate((ms) => { __later += ms; document.dispatchEvent(new Event('visibilitychange')); }, minutes * MINUTE);

const isDown = { value: false };
let isPhoneDown = false;
const runs = [
    async () => {
        const { page, item: read } = await open(1280, (latitude) => ({ temperature: +latitude, delay: latitude === '10' ? 1200 : 0 }), item('race', 10));
        await page.evaluate(() => { document.getElementById('race').dataset.latitude = '20'; return NDS.Weather.init(); });
        await page.waitForTimeout(1800);
        const race = await read('race');
        check(race.text.includes('20°C'), `a place changed mid-request shows the new one ("${race.text}")`);
        await page.context().close();
    },
    async () => {
        let temperature = 30;
        const { page, item: read } = await open(1280, () => (isDown.value ? null : { temperature }), item('stay', 30));
        temperature = 35;
        await comeBack(page, 30);
        await page.waitForTimeout(600);
        check((await read('stay')).text.includes('35°C'), `a tab that comes back asks again ("${(await read('stay')).text}")`);
        isDown.value = true;
        await comeBack(page, 20);
        await page.waitForTimeout(600);
        let stay = await read('stay');
        check(!stay.hidden && stay.text.includes('35°C'), `one failed refresh keeps the last reading (${JSON.stringify(stay)})`);
        await page.evaluate(() => { document.documentElement.lang = 'ar'; });
        await page.waitForTimeout(1000);
        stay = await read('stay');
        check(!stay.hidden && /35°م/.test(stay.text) && !stay.text.includes('Clear'), `offline, a language switch re-words the last reading (${JSON.stringify(stay)})`);
        await comeBack(page, 60);
        await page.waitForTimeout(600);
        stay = await read('stay');
        check(stay.hidden, `a reading over an hour old goes (${JSON.stringify(stay)})`);
        isDown.value = false;
        await page.evaluate(() => dispatchEvent(new Event('online')));
        await page.waitForTimeout(600);
        check(!(await read('stay')).hidden, 'back online, it shows again');
        await page.context().close();
    },
    async () => {
        const { page, asked, item: read } = await open(390, () => (isPhoneDown ? null : { temperature: 21 }), `<span data-hidden="sm">${item('phone', 77)}</span>${item('first', 78)}`);
        check(!asked.includes('77') && asked.includes('78'), `phone: only the item that shows is asked for (${asked.join(', ')})`);
        // The service fails now and nothing is cached: a phone's address bar resizes the page all the time.
        isPhoneDown = true;
        await page.evaluate(() => Object.keys(localStorage).filter((key) => key.includes('weather')).forEach((key) => localStorage.removeItem(key)));
        const before = asked.length;
        for (const height of [740, 800, 740]) {
            await page.setViewportSize({ width: 390, height });
            await page.waitForTimeout(350);
        }
        check(asked.length === before, `phone: a resize that shows nothing new asks for nothing (${asked.length - before} requests)`);
        isPhoneDown = false;
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.waitForTimeout(900);
        check((await read('phone')).text.includes('21°C'), `a wider screen fills it ("${(await read('phone')).text}")`);
        await page.context().close();
    },
    async () => {
        const { page, item: read } = await open(1280, (latitude) => (latitude === '40' ? { temperature: 20, weathercode: null } : { temperature: latitude === '41' ? -0.3 : -5 }), item('empty', 40) + item('zero', 41) + item('cold', 42));
        check((await read('empty')).hidden, 'an answer with no condition is a failure, not "Clear"');
        check((await read('zero')).text.includes(' 0°C'), `just under zero reads 0 ("${(await read('zero')).text}")`);
        await page.evaluate(() => { document.documentElement.lang = 'ar'; document.documentElement.dir = 'rtl'; });
        await page.waitForTimeout(1200);
        const cold = await page.evaluate(() => {
            const text = document.querySelector('#cold .nds-weather-temp').firstChild;
            const left = (char) => { const range = document.createRange(); const at = text.data.indexOf(char); range.setStart(text, at); range.setEnd(text, at + 1); return Math.round(range.getBoundingClientRect().left); };
            return { minus: left('-'), digit: left('5') };
        });
        check(cold.minus < cold.digit, `Arabic page: the minus is left of its number (${JSON.stringify(cold)})`);
        await page.context().close();
    },
];
await Promise.all(runs.map((run) => run()));
await browser.close();
log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
