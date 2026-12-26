// Print one element alone: from a modal, a panel, a scrolling box and a closed tab, a document only
// paper shows, and an element that is not on the page. Chrome prints each to a PDF (its page count,
// and that text is on it); both engines measure the print layout.
//
//   node scripts/check-print.mjs [baseUrl]      ENGINE=webkit for Safari (no PDF there)
import { launch, log, ENGINE } from './lib/browser.mjs';

const BASE = (process.argv.find((a) => a.startsWith('http')) || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const browser = await launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
await context.route((url) => url.origin !== new URL(BASE).origin, (route) => route.abort());
let failed = 0;
const check = (ok, msg) => { if (!ok) failed++; log(`${ok ? 'pass' : 'FAIL'} ${msg}`); };

const rows = Array.from({ length: 70 }, (_, i) => `<p>Receipt row ${i + 1}</p>`).join('');
const target = `<section id="check-target"><h2>Receipt</h2>${rows}</section>`;
const dialog = (kind) => (kind === 'panel'
    ? `<dialog class="nds-panel" id="check-dialog" data-panel-side="end" aria-label="Check"><div class="nds-panel-body">${target}</div></dialog>`
    : `<dialog class="nds-modal nds-card" id="check-dialog" aria-label="Check"><div class="nds-card-content">${target}</div></dialog>`);
// [name, markup, what to open, what to print]
const CASES = [
    ['page', target],
    ['scrolling box', `<div style="height:300px;overflow:auto">${target}</div>`],
    ['modal', dialog('modal'), 'Modal'],
    ['modal on a scrolled page', dialog('modal'), 'Modal', 'check-target', 900],
    ['the modal itself', dialog('modal'), 'Modal', 'check-dialog'],
    ['panel', dialog('panel'), 'Panel'],
    ['the panel itself', dialog('panel'), 'Panel', 'check-dialog'],
    ['closed tab', `<div class="nds-tab-panel" hidden="until-found">${target}</div>`],
    ['paper only', `<style>#check-target{display:none}@media print{#check-target{display:block}}</style>${target}`],
];

async function run([name, html, opener, id = 'check-target', scroll = 0]) {
    const page = await context.newPage();
    await page.goto(`${BASE}/utilities/print.html`, { waitUntil: 'load' });
    await page.evaluate(() => NDS.init.ready);
    await page.evaluate((markup) => {
        document.getElementById('nds-cookies-panel')?.remove();
        window.print = () => {};   // the marks stay until afterprint, which nothing fires here
        document.querySelector('main').insertAdjacentHTML('afterbegin', `<div id="check-box">${markup}</div>`);
        return NDS.init.mount(document.getElementById('check-box'));
    }, html);
    if (scroll) await page.evaluate((y) => scrollTo(0, y), scroll);
    // Until the opened event: on a slow frame the dialog is still clear, and prints blank.
    if (opener) await page.evaluate((namespace) => new Promise((resolve) => {
        document.addEventListener(`nds:${namespace.toLowerCase()}:opened`, resolve, { once: true });
        NDS[namespace].open('check-dialog');
    }), opener);
    await page.waitForTimeout(700);
    await page.evaluate((ref) => NDS.Print.print(ref), id);
    await page.emulateMedia({ media: 'print' });
    const paper = await page.evaluate(() => {
        const el = document.getElementById('check-target');
        const box = el.getBoundingClientRect();
        const parents = [];
        for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) parents.push(node);
        return {
            width: Math.round(box.width), height: Math.round(box.height), top: Math.round(box.top + scrollY),
            clip: parents.filter((node) => getComputedStyle(node).overflowY !== 'visible' && node.scrollHeight > node.clientHeight + 1).map((node) => node.className || node.tagName),
            faint: parents.some((node) => +getComputedStyle(node).opacity < 1),
            dim: parents.some((node) => node.matches('dialog[open]') && getComputedStyle(node, '::backdrop').display !== 'none'),
        };
    });
    check(paper.width > 150 && paper.height > 1500 && !paper.clip.length && !paper.faint && !paper.dim && paper.top > -5,
        `${name}: whole, clear and not dimmed on paper (${JSON.stringify(paper)})`);
    if (ENGINE !== 'webkit') {
        await page.emulateMedia({ media: null });
        const pdf = (await page.pdf({ format: 'A4' })).toString('latin1');
        const pages = (pdf.match(/\/Type\s*\/Page\b/g) || []).length;
        check(pdf.includes('/BaseFont') && pages >= 2 && pages <= 3, `${name}: the PDF holds its text on ${pages} pages`);
    }
    await page.close();
}
// Two at a time: a print is heavy, and one tab must not starve another.
for (let i = 0; i < CASES.length; i += 2) await Promise.all(CASES.slice(i, i + 2).map(run));

const page = await context.newPage();
await page.goto(`${BASE}/utilities/print.html`, { waitUntil: 'load' });
await page.evaluate(() => NDS.init.ready);
await page.evaluate(() => {
    document.getElementById('nds-cookies-panel')?.remove();
    window.print = () => {};
    document.body.insertAdjacentHTML('beforeend', '<dialog class="nds-modal nds-card" id="check-short" aria-label="Short"><div class="nds-card-content"><p>Paid 100</p></div></dialog>');
    NDS.Modal.open('check-short');
});
await page.waitForTimeout(700);
await page.evaluate(() => NDS.Print.print('check-short'));
await page.emulateMedia({ media: 'print' });
const short = await page.evaluate(() => Math.round(document.getElementById('check-short').getBoundingClientRect().height));
check(short < 300, `a short modal keeps its height, not the sheet's (${short}px)`);
await page.emulateMedia({ media: null });
await page.evaluate(() => dispatchEvent(new Event('afterprint')));
const away = await page.evaluate(() => {
    let printed = 0;
    window.print = () => { printed++; };
    return { answer: NDS.Print.print(document.createElement('div')), printed };
});
check(away.answer === false && !away.printed, `an element off the page: false, and nothing prints (${JSON.stringify(away)})`);
const after = await page.evaluate(() => {
    NDS.Print.print(document.querySelector('main section'));
    dispatchEvent(new Event('afterprint'));
    return document.querySelectorAll('[data-nds-print-self], [data-nds-print-path], [data-nds-print-skip]').length;
});
check(after === 0, `after the print, no mark stays (${after})`);

await browser.close();
log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
