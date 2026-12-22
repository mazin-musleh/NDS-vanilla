// Lists and charts whose data changes while the page is open (a live feed, a framework re-render).
//
//   SORT    refresh() moves only the rows out of place: a row that stays keeps its focus and its
//           open menu; the order is right for any shuffle, with elements that are no item between
//   FILTER  the search reads an item's text, never the options of a menu inside it
//   CHART   whole numbers get whole ticks; decimals keep theirs
//   MORE    Scroll More shows its button when content arrives late, and drops it when the content goes
//   AUDIT   .nds-form on a layout div is clean; a div with its own submit button is not
//
//   node scripts/check-data-views.mjs [baseUrl]
// Defaults to the dev server. Start it with `bundle exec jekyll serve` if down.
import { launch } from './lib/browser.mjs';

const BASE = (process.argv[2] || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const browser = await launch();
let failed = 0;
const ok = (name, pass, detail = '') => {
    if (!pass) failed++;
    console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  — ${detail}` : ''}`);
};

const page = await browser.newPage();
const errors = [];
const warnings = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => ['warning', 'error', 'info'].includes(m.type()) && warnings.push(m.text()));
await page.goto(`${BASE}/components/chart.html`, { waitUntil: 'load' });
await page.waitForFunction(() => window.NDS && NDS.init, null, { timeout: 30000 });
await page.evaluate(() => NDS.init.ready);
await page.waitForFunction(() => ['Sort', 'Filter', 'Chart', 'Dropmenu'].every((n) => NDS[n] && !NDS[n].__ndsStub), null, { timeout: 30000 });

const sort = await page.evaluate(async () => {
    const menu = '<div class="nds-dropmenu"><button type="button" class="nds-btn nds-dropmenu-trigger">m</button><div class="nds-dropmenu-menu" hidden><div class="nds-dropmenu-scroll"><button type="button" class="nds-btn nds-dropmenu-item">x</button></div></div></div>';
    const host = document.createElement('div');
    host.innerHTML = `<ul id="dv-sort">${[1, 3, 5, 7].map((n) => `<li data-sort-n="${n}">${menu}</li>`).join('')}</ul>`;
    document.body.prepend(host);
    await NDS.init.mount(host);
    const list = host.firstElementChild;
    const instance = NDS.Sort.create(list, { items: () => [...list.querySelectorAll(':scope > [data-sort-n]')], reorderIn: list, triggers: [] });
    const order = () => [...list.querySelectorAll(':scope > [data-sort-n]')].map((el) => +el.dataset.sortN);
    instance.setSort('n', 'asc');

    const row = list.children[2];
    const trigger = row.querySelector('.nds-dropmenu-trigger');
    trigger.focus();
    trigger.click();
    await new Promise((r) => setTimeout(r, 400));
    const isOpen = () => row.querySelector('.nds-dropmenu-menu').getBoundingClientRect().height > 0;
    const opened = isOpen();
    let moves = [];
    const observer = new MutationObserver((records) => records.forEach((r) => moves.push(...[...r.removedNodes].map((n) => +n.dataset?.sortN))));
    observer.observe(list, { childList: true });
    const flush = async () => { await new Promise((r) => setTimeout(r, 50)); const seen = moves; moves = []; return seen; };

    instance.refresh();
    const same = await flush();
    const added = Object.assign(document.createElement('li'), { textContent: 'new' });
    added.dataset.sortN = 2;
    list.append(added);
    instance.refresh();
    const insert = { moved: await flush(), order: order() };
    list.children[0].dataset.sortN = 9;
    instance.refresh();
    const sink = { moved: await flush(), order: order() };
    const kept = { opened, open: isOpen(), focus: document.activeElement === trigger };
    observer.disconnect();

    let wrong = 0;
    for (let round = 0; round < 300; round++) {
        list.replaceChildren(...Array.from({ length: 9 }, (_, i) => {
            const li = document.createElement('li');
            if (i % 4 === 3) li.className = 'no-item'; else li.dataset.sortN = Math.floor(Math.random() * 7);
            return li;
        }));
        instance.setSort('n', round % 2 ? 'asc' : 'desc');
        const got = order();
        const want = [...got].sort((a, b) => (round % 2 ? a - b : b - a));
        if (got.join() !== want.join() || list.children.length !== 9) wrong++;
    }
    instance.destroy();
    host.remove();
    return { same, insert, sink, kept, wrong };
});
ok('SORT refresh with nothing new moves no row', !sort.same.length, sort.same.join());
ok('SORT a new row moves alone', sort.insert.moved.join() === '2' && sort.insert.order.join() === '1,2,3,5,7', JSON.stringify(sort.insert));
ok('SORT a row that drops to the end moves alone', sort.sink.moved.join() === '9' && sort.sink.order.join() === '2,3,5,7,9', JSON.stringify(sort.sink));
ok('SORT a row that stays keeps its open menu and focus', sort.kept.opened && sort.kept.open && sort.kept.focus, JSON.stringify(sort.kept));
ok('SORT 300 shuffles end in order', !sort.wrong, `${sort.wrong} wrong`);

const filter = await page.evaluate(async () => {
    const options = ['Open', 'Closed'].map((t) => `<button type="button" class="nds-btn nds-dropmenu-item"><span class="nds-label">${t}</span></button>`).join('');
    const host = document.createElement('div');
    host.innerHTML = `<div class="nds-form-container nds-search-box" data-filter-target="dv-filter"><div class="nds-search-content"><div class="nds-form-control"><input type="text" name="dvq" class="nds-search-input" aria-label="Search"></div><button type="button" class="nds-btn nds-search-btn">Go</button></div></div>
      <div id="dv-filter" data-filter-items>${['Open', 'Closed', 'Open'].map((s, i) => `<div class="nds-card"><div class="nds-card-content">Ticket ${i} <div class="nds-dropmenu"><button type="button" class="nds-btn nds-dropmenu-trigger">${s}</button><div class="nds-dropmenu-menu" hidden><div class="nds-dropmenu-scroll">${options}</div></div></div></div></div>`).join('')}</div>`;
    document.body.prepend(host);
    await NDS.init.mount(host);
    const instance = NDS.Filter.getByTarget('dv-filter');
    const count = (text) => { instance.setSearchValue(text); return [...host.querySelectorAll('.nds-card')].filter((c) => c.offsetParent).length; };
    const result = [count('closed'), count('open'), count('ticket')];
    instance.setSearchValue('');
    NDS.init.destroy(host);
    host.remove();
    return result;
});
ok('FILTER search skips the menu options, keeps the button text', filter.join() === '1,2,3', filter.join());

const chart = await page.evaluate(async () => {
    const ticks = async (type, data) => {
        const el = document.createElement('div');
        el.className = 'nds-chart';
        el.style.width = '600px';
        document.body.prepend(el);
        const instance = NDS.Chart.create(el, { type, series: [{ name: 's', data }], labels: data.map((_, i) => `L${i}`), dataLabels: { show: false }, height: 240 });
        await new Promise((r) => setTimeout(r, 300));
        const texts = [...el.querySelectorAll('svg text')].map((t) => t.textContent.trim()).filter((t) => /^-?[\d.,]+$/.test(t));
        instance.destroy();
        el.remove();
        return texts.join(' ');
    };
    return { low: await ticks('line', [0, 1, 2]), bar: await ticks('bar', [1, 0, 1]), zero: await ticks('line', [0, 0, 0]), decimal: await ticks('line', [0.5, 1, 2]), high: await ticks('bar', [10, 40, 90]) };
});
ok('CHART a low count has whole ticks', chart.low === '0 1 2' && chart.bar === '0 1' && chart.zero === '0 1', JSON.stringify(chart));
ok('CHART decimals keep their ticks', chart.decimal === '0 0.5 1 1.5 2', chart.decimal);
ok('CHART a high count is unchanged', chart.high === '0 20 40 60 80 100', chart.high);

const more = await page.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const host = document.createElement('div');
    host.innerHTML = `<dialog id="dv-more" class="nds-panel" aria-label="x"><div class="nds-panel-body nds-scroll-more"><div class="nds-scroll-more-content"></div>
      <button type="button" class="nds-btn nds-subtle nds-md nds-show-more"><span class="nds-label">Show more</span></button></div></dialog>`;
    document.body.append(host);
    await NDS.init.mount(host);
    NDS.Panel.open('dv-more');
    await wait(800);
    const content = host.querySelector('.nds-scroll-more-content');
    const button = host.querySelector('.nds-show-more');
    const isShown = async () => { await wait(150); return button.getBoundingClientRect().height > 0; };
    const seen = [await isShown()];
    content.innerHTML = '<form class="nds-form"><div style="height: 3000px">late</div></form>';
    seen.push(await isShown());
    content.querySelector('form').innerHTML = '<p>short</p><div hidden style="height: 3000px">more</div>';
    seen.push(await isShown());
    content.querySelector('[hidden]').hidden = false;
    seen.push(await isShown());
    NDS.ScrollMore.destroy(host.querySelector('.nds-scroll-more'));
    content.append('x');
    await wait(100);
    const left = host.querySelector('.nds-scroll-more').hasAttribute('data-axis');
    NDS.Panel.close('dv-more');
    await wait(500);
    NDS.init.destroy(host);
    host.remove();
    return { seen, left };
});
ok('MORE late content, less content and a revealed part each measure again', more.seen.join() === 'false,true,false,true', more.seen.join());
ok('MORE destroy() stops it', !more.left);

const audit = async (html, text = 'to be form') => {
    warnings.length = 0;
    await page.evaluate(async (markup) => {
        const host = document.createElement('div');
        host.id = 'dv-audit';
        host.innerHTML = markup;
        document.getElementById('main-content').prepend(host);
        await NDS.init.audit();
    }, html);
    await page.waitForTimeout(1500);
    await page.evaluate(() => document.getElementById('dv-audit').remove());
    return warnings.filter((w) => w.includes(text)).length;
};
ok('AUDIT .nds-form on a layout div is clean', !(await audit('<div class="nds-form nds-flex nds-col"><p>fields</p></div>')));
ok('AUDIT a div with its own submit button is reported', !!(await audit('<div class="nds-form nds-flex nds-col"><button type="submit" class="nds-btn"><span class="nds-label">Send</span></button></div>')));
const panel = (body) => `<dialog class="nds-panel" id="dv-panel" aria-label="x">${body}</dialog>`;
const tip = 'a panel whose content can grow';
ok('AUDIT a panel with a list and no Scroll More gets the tip', !!(await audit(panel('<div class="nds-panel-body"><ul><li>x</li></ul></div>'), tip)));
ok('AUDIT a panel with Scroll More, or one line of text, gets none', !(await audit(panel('<div class="nds-panel-body nds-scroll-more"><ul class="nds-scroll-more-content"><li>x</li></ul></div>'), tip)) && !(await audit(panel('<div class="nds-panel-body"><p>x</p></div>'), tip)));
ok('no page errors', !errors.length, errors.join(' | '));

await browser.close();
process.exit(failed ? 1 : 0);
