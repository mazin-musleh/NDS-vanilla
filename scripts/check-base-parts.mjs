// Numbers, Progress, Link, Breadcrumb and Grid: signs, counts, print, badges, long trails in a form, last rows.
//
//   node scripts/check-base-parts.mjs [baseUrl]      ENGINE=webkit for Safari (no PDF there: print is an event)
import { launch, log, ENGINE } from './lib/browser.mjs';

const BASE = (process.argv.find((a) => a.startsWith('http')) || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const browser = await launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
await context.route((url) => url.origin !== new URL(BASE).origin, (route) => route.abort());
const page = await context.newPage();
let failed = 0;
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const check = (name, got, want) => {
    const ok = JSON.stringify(got) === JSON.stringify(want);
    if (!ok) failed++;
    log(`${ok ? 'pass' : 'FAIL'} ${name}${ok ? '' : ` — got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`}`);
};
const put = (html, lang = 'en') => page.evaluate(async ([markup, language]) => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.getElementById('check-box')?.remove();
    document.querySelector('main').insertAdjacentHTML('afterbegin', `<div id="check-box">${markup}</div>`);
    scrollTo(0, 0);
    await NDS.init.mount(document.getElementById('check-box'));
    await new Promise((resolve) => setTimeout(resolve, 300));
}, [html, lang]);
const texts = (...ids) => page.evaluate((list) => list.map((id) => document.getElementById(id).textContent), ids);

await page.goto(`${BASE}/utilities/numbers.html`, { waitUntil: 'load' });
await page.evaluate(() => NDS.init.ready);
await page.evaluate(() => {
    document.getElementById('nds-cookies-panel')?.remove();
    // The characters as the eye reads them, left to right.
    window.seen = (id) => {
        const node = [...document.getElementById(id).childNodes].find((n) => n.nodeType === 3 && /\d/.test(n.data));
        return [...node.data].map((char, i) => {
            const range = document.createRange();
            range.setStart(node, i); range.setEnd(node, i + 1);
            return [char, range.getBoundingClientRect().left];
        }).filter(([char]) => !/[\s\u200e\u200f\u061c]/.test(char)).sort((a, b) => a[1] - b[1]).map(([char]) => char).join('');
    };
});

// ── Numbers ──
const number = (id, attributes, text = '0') => `<p><b id="${id}" ${attributes}>${text}</b></p>`;
await put(number('minus', 'class="nds-number-format"', '-1250') + number('plus', 'class="nds-number-format"', '+1250')
    + number('count-minus', 'data-counter="-1250" data-counter-duration="50"') + number('hyphen', 'class="nds-number-format"', 'COVID-19')
    + number('digits', 'data-counter="٧٥" data-counter-duration="50"', '٠'), 'ar');
await page.waitForTimeout(400);
check('numbers: the sign is on the left in Arabic', await page.evaluate(() => ['minus', 'plus', 'count-minus'].map(seen)), ['-1,250', '+1,250', '-1,250']);
check('numbers: a hyphen after a word stays, Arabic digits count', await texts('hyphen', 'digits'), ['COVID-19', '75']);

await page.evaluate(() => {
    window.__frames = {};
    window.record = (id) => new MutationObserver(() => (__frames[id] ||= []).push(document.getElementById(id).textContent)).observe(document.getElementById(id), { childList: true, characterData: true, subtree: true });
});
await put('<p id="slot"></p>');
await page.evaluate(async () => {
    document.getElementById('slot').innerHTML = '<b id="up" data-counter="-50" data-counter-start="-100" data-counter-duration="300">0</b> <b id="big" data-counter="3,240,000" data-counter-start="3,000,000" data-counter-duration="300">0</b> <b id="space" data-counter="50" data-counter-duration="100">0 <small>users</small></b> <b id="neg" data-counter="100" data-counter-duration="-1">0</b>';
    record('up'); record('big');
    NDS.Numbers.init();
});
await page.waitForTimeout(900);
check('numbers: a count between two negatives stays between them', await page.evaluate(() => __frames.up.length > 3 && __frames.up.every((t) => +t >= -100 && +t <= -50)), true);
check('numbers: a start value may have commas', await page.evaluate(() => __frames.big.every((t) => +t.replace(/,/g, '') >= 3000000)), true);
check('numbers: the space before the unit stays, a negative duration ends', await texts('up', 'big', 'space', 'neg'), ['-50', '3,240,000', '50 users', '100']);

await put(number('lang-format', 'class="nds-number-format"', '1250.50') + number('lang-count', 'data-counter="3240000" data-counter-duration="50"')
    + number('lang-own', 'data-counter="3240000" data-counter-duration="50"'));
await page.waitForTimeout(300);
await page.evaluate(() => { document.getElementById('lang-own').textContent = 'mine 7'; document.documentElement.lang = 'de'; });
await page.waitForTimeout(600);
check('numbers: a language switch writes the separators again, not over the page\'s own text', await texts('lang-format', 'lang-count', 'lang-own'), ['1.250,50', '3.240.000', 'mine 7']);

await put(`<table class="nds-table"><tbody>${['5', '-85', '-9', '-1250'].map((n) => `<tr><td><span class="nds-number-format">${n}</span></td></tr>`).join('')}</tbody></table>`, 'ar');
check('numbers: Sort and Export read a formatted minus', await page.evaluate(() => [...document.querySelectorAll('#check-box td')].map((td) => NDS.getCellText(td))), ['5', '-85', '-9', '-1,250']);

// ── Print ──
await put(`${number('running', 'data-counter="900" data-counter-duration="60000"')}<div style="height:3000px"></div>${number('unseen', 'data-counter="1250"')}
    <div class="nds-progress-bar nds-lg" id="unseen-bar" data-value="65"><div class="nds-progress-track"><div class="nds-progress-fill"></div></div></div>`);
await page.waitForTimeout(200);
check('print: before it, the unseen counter waits', await texts('unseen'), ['0']);
if (ENGINE === 'webkit') await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
else await page.pdf();
check('print: running and unseen counters and bars show their value', [...await texts('running', 'unseen'), await page.evaluate(() => document.getElementById('unseen-bar').style.getPropertyValue('--progress-value'))], ['900', '1,250', '65']);

// ── Progress ──
await put('<div class="nds-progress-bar" id="low" data-value="-5"></div><div class="nds-progress-circle nds-lg" id="none" data-num="2" data-max="4"><span class="nds-progress-steps"></span></div><div class="nds-progress-bar" id="status" data-status="success"></div><div class="nds-progress-bar" id="own" role="progressbar" aria-valuenow="30"></div>');
const progress = await page.evaluate(async () => {
    const wait = () => new Promise((resolve) => setTimeout(resolve, 100));
    const [low, none, status, own] = ['low', 'none', 'status', 'own'].map((id) => document.getElementById(id));
    NDS.Progress.setOutOf(none, 0, 0);
    [status, own].forEach((el) => NDS.Progress.create(el));
    await wait();
    const before = status.getAttribute('aria-valuenow');
    status.removeAttribute('data-status');
    await wait();
    return [low.style.getPropertyValue('--progress-value'), none.textContent, none.style.getPropertyValue('--progress-value'), none.getAttribute('aria-valuenow'), before, status.getAttribute('aria-valuenow'), own.getAttribute('aria-valuenow')];
});
check('progress: below 0 is empty, 0 of 0 shows, a gone status leaves no value, the markup\'s own value stays', progress, ['0', '0 / 0', '0', '0', '100', null, '30']);

// ── Link ──
const link = (id, inner, attributes = 'href="https://x.test/"') => `<div><a id="${id}" ${attributes}>${inner}</a></div>`;
await put(link('text', 'Text') + link('svg', '<svg width="9" height="9"><title>Home</title></svg>') + link('picture', '<picture><img alt="x"></picture>') + link('icon', '<span class="nds-icon"></span>')
    + link('figure', '<h3>Title</h3><figure><img alt="x"></figure>') + link('comment', '<p>Text</p><!--v-if-->') + link('app', 'Chat', 'href="whatsapp://send?text=hi"')
    + link('moves', 'Text') + link('grows', '<p>One</p>') + link('forced', 'Text', 'href="/in" class="nds-external"') + link('quiet', 'Text'));
const links = await page.evaluate(() => {
    const el = (id) => document.getElementById(id);
    NDS.Link.init();
    const read = (id) => [el(id).classList.contains('nds-external'), el(id).getAttribute('target'), [...el(id).querySelectorAll('.nds-external-badge')].map((x) => x.textContent).join()];
    const first = Object.fromEntries(['text', 'svg', 'picture', 'icon', 'figure', 'comment', 'app', 'forced', 'moves', 'grows'].map((id) => [id, read(id)]));
    el('moves').setAttribute('href', '/in');
    el('grows').insertAdjacentHTML('beforeend', '<p>Two</p>');
    el('quiet').setAttribute('data-no-external', '');
    NDS.Link.init();
    const changed = [];
    const observer = new MutationObserver((records) => changed.push(...records));
    observer.observe(el('check-box'), { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
    NDS.Link.init();
    changed.push(...observer.takeRecords());
    observer.disconnect();
    return { first, moves: read('moves'), grows: read('grows'), quiet: read('quiet'), forced: read('forced'), churn: changed.filter((r) => r.oldValue !== r.target.className).length };
});
const on = [true, '_blank', ''], off = [false, null, ''];
check('link: which links get the icon and the new tab', links.first, { text: on, svg: off, picture: off, icon: off, figure: [true, '_blank', 'Title'], comment: [true, '_blank', 'Text'], app: off, forced: [true, null, ''], moves: on, grows: [true, '_blank', 'One'] });
check('link: init() again follows a changed link', [links.moves, links.grows, links.quiet, links.forced, links.churn], [off, [true, '_blank', 'Two'], [false, '_blank', ''], [true, null, ''], 0]);

// ── Breadcrumb ──
const trail = (third = '<a href="/3">L3</a>') => `<nav class="nds-breadcrumb-nav" aria-label="Trail"><ol class="nds-breadcrumb">${[1, 2, 3, 4, 5, 6, 7].map((i) => `<li>${i === 3 ? third : i === 2 ? '<a href="/2"><span data-i18n="breadcrumb.more">More</span></a>' : `<a href="/${i}">L${i}</a>`}</li>`).join('')}</ol></nav>`;
await put(`<form id="form"><nav class="nds-breadcrumb-nav" aria-label="Empty"></nav>${trail('<a>No href</a>')}<input id="field"><button type="submit">Send</button></form>`);
await page.evaluate(() => { window.__sent = 0; document.getElementById('form').addEventListener('submit', (e) => { e.preventDefault(); __sent++; }); });
await page.focus('#field');
await page.keyboard.press('Enter');
check('breadcrumb: Enter sends the form around it', await page.evaluate(() => [__sent, document.querySelector('#form .nds-dropmenu').matches('[data-state~="open"]')]), [1, false]);
const menu = () => page.evaluate(() => [...document.querySelectorAll('#check-box .nds-breadcrumb-menu a')].map((a) => [a.textContent, a.getAttribute('href') !== null]));
check('breadcrumb: a trail after an empty one collapses, a level with no address gets none', await menu(), [['More', true], ['No href', false], ['L4', true], ['L5', true]]);
await page.evaluate(() => { document.documentElement.lang = 'ar'; });
await page.waitForTimeout(700);
check('breadcrumb: the menu follows a language switch', (await menu())[0][0], await page.evaluate(() => document.querySelector('#check-box .nds-ellipsis').getAttribute('aria-label')));
check('breadcrumb: create() on an empty one is null', await page.evaluate(() => NDS.Breadcrumb.create(document.querySelector('#check-box nav'))), null);

// ── Grid ──
const marks = () => page.evaluate(() => [...document.querySelectorAll('#check-grid > div')].map((el) => +el.classList.contains('nds-last-row')).join(''));
const items = (heights, height) => heights.map((h) => `<div style="${height}:${h}px">x</div>`).join('');
await put(`<div class="nds-grid nds-divided" id="check-grid" style="--max-col:3;--min-col:1;--align:center">${items([40, 140, 60, 80, 40, 140], 'height')}</div>`);
check('grid: a centered row with items of different heights is one row', await marks(), '000111');
await page.evaluate(() => { NDS.Grid.destroy(null); });
check('grid: destroy(null) touches no grid', await marks(), '000111');
await put(`<div class="nds-grid nds-divided" id="check-grid" style="--max-col:3;--min-col:1"><template></template>${items([40, 40, 40, 40, 40], 'min-height')}</div>`);
const wide = await marks();
await page.setViewportSize({ width: 500, height: 800 }); // not 400: the wide columns measure that too, and an item of the same width reports no change
await page.waitForTimeout(500);
check('grid: a grid that starts with a <template> marks again when its columns change', [wide, await marks()], ['00011', '00001']);

check('no page errors', errors, []);
log(failed ? `${failed} failed` : 'all passed');
await browser.close();
process.exit(failed ? 1 : 0);
