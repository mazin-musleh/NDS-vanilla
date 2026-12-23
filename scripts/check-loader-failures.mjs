// The loader when a bundle fails or a setting is off. No server needed: every request is answered here.
//
//   HTML    the server answers a bundle with an HTML page and 200 -> the form is not "still loading" for good
//   LATE    a bundle fails twice, then loads on a call -> the components already on the page start
//   BUDGET  initBudgetMs: 0 -> the page still starts and shows
//   COOKIE  the cookies bundle fails twice, a "manage" press loads it -> no flip to the notice after 6 s
//   NULL    destroy(null), an emptied framework ref -> nothing is released; destroy() still releases the page
//
//   node scripts/check-loader-failures.mjs      ENGINE=webkit as Safari; JS=<dir> tests other bundles
import { readFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import { launch, ENGINE } from './lib/browser.mjs';

const JS = process.env.JS || join(import.meta.dirname, '..', 'assets', 'js');
const ROOT = join(import.meta.dirname, '..');
// The canons from the doc pages, so the fixture cannot drift from the markup NDS supports.
const readCanon = (doc, id) => readFileSync(join(ROOT, 'components', doc), 'utf8').split(`id="${id}"`)[1].match(/>([^]*?)<\/script>/)[1];
const TABS = readCanon('tabs.md', 'tabs-standard');
const RATING = `<form class="nds-form" id="form">${readCanon('rating.md', 'rating-form')}</form>`;
const browser = await launch();
let failed = 0;
const ok = (name, pass, detail = '') => { if (!pass) failed++; console.log(`${pass ? 'PASS' : 'FAIL'}  ${ENGINE}  ${name}${detail ? `  (${detail})` : ''}`); };

// answers: bundle file -> (request number) => 'html' | 'fail' | 'real'
async function open(body, { answers = {}, config = '{}', attrs = 'data-cookies-no-auto-open' } = {}) {
    const context = await browser.newContext();
    const page = await context.newPage();
    const counts = {};
    page.errors = [];
    page.counts = counts;
    page.on('pageerror', (e) => page.errors.push(e.message));
    await page.route('**/*', (route) => {
        const file = basename(new URL(route.request().url()).pathname);
        if (file === 'page') return route.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en" dir="ltr" ${attrs}><head><meta charset="utf-8"><script>window.NDS_INIT_CONFIG=${config}</script><script defer src="/assets/js/nds-main.min.js"></script></head><body>${body}</body></html>` });
        if (!/^nds-.*\.min\.js$/.test(file)) return route.fulfill({ status: 404, body: '' });
        counts[file] = (counts[file] || 0) + 1;
        const answer = answers[file]?.(counts[file]) || 'real';
        if (answer === 'fail') return route.fulfill({ status: 503, body: '' });
        if (answer === 'html') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><p>app</p>' });
        return route.fulfill({ contentType: 'text/javascript', body: readFileSync(join(JS, file)) });
    });
    await page.goto('http://nds.test/page', { waitUntil: 'load' });
    return page;
}
const ready = (page) => page.evaluate(() => Promise.race([NDS.init.ready.then(() => true), new Promise((r) => setTimeout(() => r(false), 5000))]));
const attempt = async (name, run) => { try { await run(); } catch (e) { ok(name, false, e.message.split('\n')[0]); } };

// Each case has its own context, so they run side by side.
await Promise.all([
attempt('HTML', async () => {
    const page = await open(RATING, { answers: { 'nds-delegated.min.js': () => 'html' } });
    const settled = await ready(page);
    const pending = await page.evaluate(() => NDS.init.isPending(document.getElementById('form')));
    ok('HTML: ready resolves and the form is not pending', settled && !pending, `ready ${settled}, pending ${pending}, requests ${page.counts['nds-delegated.min.js']}`);
    await page.context().close();
}),

attempt('LATE', async () => {
    const page = await open(TABS + RATING, { answers: { 'nds-delegated.min.js': (n) => (n <= 2 ? 'fail' : 'real') } });
    const settled = await ready(page);
    const before = await page.evaluate(() => !!document.querySelector('.nds-tabs').ndsTabs);
    await page.evaluate(() => NDS.Copy.init());
    const started = await page.waitForFunction(() => document.querySelector('.nds-tabs').ndsTabs && document.querySelector('.nds-rating').ndsRating, null, { timeout: 4000 }).then(() => true, () => false);
    ok('LATE: components on the page start when the bundle arrives', settled && !before && started, `ready ${settled}, before ${before}, after ${started}`);
    await page.context().close();
}),

attempt('BUDGET', async () => {
    const page = await open(TABS, { config: '{initBudgetMs:0}' });
    const shown = await page.waitForFunction(() => document.documentElement.hasAttribute('data-nds-loaded') && document.querySelector('.nds-tabs').ndsTabs, null, { timeout: 5000 }).then(() => true, () => false);
    ok('BUDGET: initBudgetMs 0 still starts the page', shown);
    await page.context().close();
}),

attempt('COOKIE', async () => {
    const page = await open('<button data-cookies-toggle="manage" id="btn">Cookies</button>', { attrs: '', answers: { 'nds-cookies.min.js': (n) => (n <= 2 ? 'fail' : 'real') } });
    await ready(page);
    await page.click('#btn');
    const view = () => page.evaluate(() => [...document.querySelectorAll('#nds-cookies-panel [data-cookies-view]')].filter((v) => !v.hidden).map((v) => v.getAttribute('data-cookies-view')).join());
    await page.waitForFunction(() => document.getElementById('nds-cookies-panel')?.open, null, { timeout: 5000 });
    const first = await view();
    await page.waitForTimeout(8000);
    const later = await view();
    ok('COOKIE: the manage view stays', first === 'manage' && later === 'manage', `${first} -> ${later}`);
    await page.context().close();
}),

attempt('NULL', async () => {
    const page = await open(TABS);
    await ready(page);
    const got = await page.evaluate(() => {
        const isLive = () => !!document.querySelector('.nds-tabs').ndsTabs;
        return { before: isLive(), count: NDS.init.destroy(null), kept: isLive(), all: NDS.init.destroy(), left: isLive() };
    });
    ok('NULL: destroy(null) releases nothing, destroy() the page', got.before && got.count === 0 && got.kept && got.all > 0 && !got.left, JSON.stringify(got));
    await page.context().close();
}),
]);

await browser.close();
process.exit(failed ? 1 : 0);
