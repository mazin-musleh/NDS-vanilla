// Copy and Share: which text a button copies (a form field, a code block in a tab, an odd id), what the
// flash gives back (label, aria-disabled, status), and where the share buttons lead.
// Popups stay on this site and the clipboard write is recorded, so the run needs no network.
//
//   node scripts/check-copy-share.mjs [baseUrl]      ENGINE=webkit for Safari
import { launch, log } from './lib/browser.mjs';

const BASE = (process.argv.find((a) => a.startsWith('http')) || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const FLASH = 2300;   // Copy holds its checkmark for 2000 ms
const browser = await launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await context.route((url) => url.origin !== new URL(BASE).origin, (route) => route.abort());
const page = await context.newPage();
let failed = 0;
const check = (ok, msg) => { if (!ok) failed++; log(`${ok ? 'pass' : 'FAIL'} ${msg}`); };

await page.goto(`${BASE}/components/share.html`, { waitUntil: 'load' });
await page.evaluate(() => NDS.init.ready);
await page.evaluate((base) => {
    document.getElementById('nds-cookies-panel')?.remove();
    window.__copied = [];
    window.__shared = [];
    navigator.clipboard.writeText = async (text) => { __copied.push(text); };
    Object.defineProperty(navigator, 'share', { configurable: true, value: async (data) => { __shared.push(data); } });
    const copy = (id, attributes, label = id) => `<button type="button" class="nds-btn nds-copy" id="${id}" ${attributes}>${label}</button>`;
    document.querySelector('main').insertAdjacentHTML('afterbegin', `<div id="check-box">
        <input id="field" value="start"><textarea id="area">start</textarea>
        <select id="pick"><option value="1">One</option><option value="2" selected>Two</option></select><b id="2026-ref"> REF-9 </b>
        ${copy('copy-input', 'data-copy-target="#field"')}${copy('copy-area', 'data-copy-target="#area"')}
        ${copy('copy-pick', 'data-copy-target="#pick"')}${copy('copy-digit', 'data-copy-target="#2026-ref"')}
        ${copy('copy-bad', 'data-copy-target="##"')}
        ${copy('copy-off', 'data-copy="off" aria-disabled="true"')}${copy('copy-status', 'data-copy="s" data-status="info"')}
        ${copy('copy-label', 'data-copy="l" data-copy-label="Done"', '<span class="nds-label">Copy <bdi>ID</bdi></span>')}
        ${copy('copy-lang', 'data-copy="l" data-copy-label', '<span class="nds-label" data-i18n="share.copy_link">Copy Link</span>')}
        <div class="nds-tab-panel"><code>inline</code>
            <div class="nds-code">${copy('copy-nested', '')}<code>block</code></div>
            <div class="nds-code">${copy('copy-tabbed', '')}
                <div class="nds-tab-panel" hidden><code>closed tab</code></div><div class="nds-tab-panel"><code>open tab</code></div></div>
        </div>
        <div class="nds-share"><button type="button" class="nds-btn" id="share-popup" data-share-href="${base}/404.html?u={url}">Popup</button></div>
        <div class="nds-share" data-share-url="mailto:help@example.gov.sa" data-share-title="Help"><button type="button" class="nds-btn nds-share-device" id="share-mail">Mail</button></div>
        <div class="nds-share" data-share-url="/news/1" data-share-title="News"><button type="button" class="nds-btn nds-share-device" id="share-page">Page</button></div>
    </div>`);
    return NDS.init.mount(document.getElementById('check-box'));
}, BASE);
await page.waitForTimeout(500);

const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const copied = async (id) => {
    await page.evaluate(() => { __copied = []; });
    await page.click(`#${id}`);
    await page.waitForTimeout(120);
    return page.evaluate(() => __copied.join('|'));
};
await page.fill('#field', 'typed');
await page.fill('#area', 'typed too');
for (const [id, want] of [['copy-input', 'typed'], ['copy-area', 'typed too'], ['copy-pick', 'Two'], ['copy-digit', 'REF-9'], ['copy-bad', ''], ['copy-nested', 'block'], ['copy-tabbed', 'open tab']]) {
    const got = await copied(id);
    check(got === want, `${id}: copies "${want}" (${JSON.stringify(got)})`);
}
check(!errors.length, `a selector with no match throws nothing (${errors.join(' / ') || 'clean'})`);

const named = await page.evaluate(async () => (await NDS.audit.run()).filter((f) => JSON.stringify(f).includes('data-copy-target')).map((f) => f.message || JSON.stringify(f)));
check(!named.some((m) => m.includes('2026-ref')) && named.some((m) => m.includes('##')), `audit: names the broken target, not the id with a digit (${named.length} named)`);

// The flashes run side by side: one wait covers them.
await page.focus('#copy-off');
await page.evaluate(() => { __copied = []; });
await page.keyboard.press('Enter');
await page.waitForTimeout(120);
check(await page.evaluate(() => !__copied.length), 'aria-disabled: Enter copies nothing');
await page.evaluate(() => NDS.Copy.flash(document.getElementById('copy-off')));
await page.click('#copy-status');
await page.click('#copy-label');
await page.click('#copy-lang');
await page.waitForTimeout(150);
check(await page.textContent('#copy-label .nds-label') === 'Done', 'label: swaps during the flash');
await page.evaluate(() => { document.documentElement.lang = 'ar'; });
await page.waitForTimeout(FLASH);
const back = await page.evaluate(() => ({
    off: document.getElementById('copy-off').getAttribute('aria-disabled'), on: document.getElementById('copy-status').getAttribute('aria-disabled'),
    status: document.getElementById('copy-status').getAttribute('data-status'),
    label: document.querySelector('#copy-label .nds-label').innerHTML, lang: document.querySelector('#copy-lang .nds-label').textContent,
}));
check(back.off === 'true' && back.on === null, `flash: aria-disabled goes back to the page's own (${back.off}, ${back.on})`);
check(back.status === 'info', `flash: the page's own status comes back (${back.status})`);
check(back.label === 'Copy <bdi>ID</bdi>', `flash: the label keeps its markup (${back.label})`);
check(/[ء-ي]/.test(back.lang), `flash: a language switch in it reaches the label ("${back.lang}")`);

await page.click('#share-mail');
await page.click('#share-page');
const shared = await page.evaluate(() => __shared);
check(!shared[0].url && shared[0].text === 'mailto:help@example.gov.sa', `device share: a mail link goes as text (${JSON.stringify(shared[0])})`);
check(shared[1].url?.endsWith('/news/1') && !shared[1].text, `device share: a page goes as a link (${JSON.stringify(shared[1])})`);

const [popup] = await Promise.all([context.waitForEvent('page'), page.click('#share-popup')]);
await popup.waitForLoadState();
const window_ = await popup.evaluate(() => ({ hasOpener: !!window.opener, width: innerWidth }));
check(!window_.hasOpener && window_.width < 800, `popup: a small window that cannot reach the page (opener ${window_.hasOpener}, ${window_.width}px)`);
await popup.close();

// The share menu closes when the checkmark ends, but not one the user closed and opened again.
const menu = (await page.evaluate(() => {
    const share = [...document.querySelectorAll('.nds-share.nds-dropmenu')].find((el) => el.querySelector('.nds-share-copy') && el.querySelector('.nds-dropmenu-trigger')?.checkVisibility?.() !== false);
    share.id = 'check-menu';
    return share.id;
}));
const isOpen = () => page.evaluate((id) => !!document.getElementById(id).ndsDropmenu?.isOpen, menu);
await page.click(`#${menu} .nds-dropmenu-trigger`);
await page.waitForTimeout(400);
await page.click(`#${menu} .nds-share-copy`);
await page.waitForTimeout(FLASH + 300);
check(!await isOpen(), 'share menu: closes when the checkmark ends');
await page.click(`#${menu} .nds-dropmenu-trigger`);
await page.waitForTimeout(400);
await page.click(`#${menu} .nds-share-copy`);
await page.waitForTimeout(200);
await page.keyboard.press('Escape');
await page.waitForTimeout(400);
await page.click(`#${menu} .nds-dropmenu-trigger`);
await page.waitForTimeout(FLASH);
check(await isOpen(), 'share menu: opened again during the checkmark, it stays open');

await browser.close();
log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
