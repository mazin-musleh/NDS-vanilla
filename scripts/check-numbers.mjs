// Numbers: a typed number keeps its Arabic digits; a counter reads them with their separators and counts through.
//   node scripts/check-numbers.mjs [baseUrl]      ENGINE=webkit runs it as Safari
// Needs the dev server up. One line per case; exit 1 on a miss. BUNDLE=<file> tests another nds-delegated.min.js.
import { readFileSync } from 'node:fs';
import { launch } from './lib/browser.mjs';

const BASE = (process.argv[2] || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const browser = await launch();
let failed = 0;

// [what is written, what shows, the counter's attributes]
const COUNTER = 'data-counter data-counter-duration="800"';
const CASES = [
    ['3240000', '3,240,000'], ['1250.50', '1,250.50'], ['$75000 yearly', '$75,000 yearly'], ['COVID-19', 'COVID-19'],
    ['٣٢٤٠', '٣٢٤٠'], ['٣٬٢٤٠٫٥', '٣٬٢٤٠٫٥'],
    ['3240', '3,240', COUNTER], ['٣٢٤٠', '3,240', COUNTER], ['٣٬٢٤٠', '3,240', COUNTER],
    ['0', '98.6%', 'data-counter="98.6%" data-counter-duration="800"'], ['0', '98.6%', 'data-counter="٩٨٫٦%" data-counter-duration="800"'],
    ['0', '3,240.5', 'data-counter="٣٬٢٤٠٫٥" data-counter-start="٣٬٠٠٠" data-counter-duration="800"'],
];
const html = CASES.map(([text, , attributes]) => `<p><span class="nds-number-format" ${attributes || ''}>${text}</span></p>`).join('');

await Promise.all(['en', 'ar'].map(async (lang) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 1600 } });
    // Every text each element shows, frame by frame.
    await page.addInitScript(() => {
        window.__shown = {};
        const record = () => {
            document.querySelectorAll('#host span').forEach((el, i) => {
                const list = (window.__shown[i] ??= []);
                if (list[list.length - 1] !== el.textContent) list.push(el.textContent);
            });
            requestAnimationFrame(record);
        };
        requestAnimationFrame(record);
    });
    if (process.env.BUNDLE) await page.route('**/nds-delegated.min.js*', (route) => route.fulfill({ contentType: 'text/javascript', body: readFileSync(process.env.BUNDLE, 'utf8') }));
    await page.route('**/playground.html', async (route) => {
        const response = await route.fetch();
        const body = (await response.text()).replace(/<html[^>]*>/, (tag) => tag.replace(/ lang="[^"]*"/, '').replace('<html', `<html lang="${lang}"`));
        await route.fulfill({ response, body: body.replace('<main', `<div id="host">${html}</div><main`) });
    });
    await page.goto(`${BASE}/playground.html`, { waitUntil: 'load' });
    await page.evaluate(() => NDS.init.ready);
    await page.waitForTimeout(2000);
    const shown = await page.evaluate(() => window.__shown);
    CASES.forEach(([text, want, counter], i) => {
        const last = shown[i].at(-1);
        // A counter moves in many steps, each in the format of the end value.
        const ok = last === want && (!counter || (shown[i].length > 5 && !shown[i].slice(1).some((step) => /[٠-٩٬٫]/.test(step))));
        if (!ok) failed++;
        console.log(`${ok ? 'pass' : 'FAIL'}  ${lang}  ${counter ? 'counter ' : ''}${text}${/="[^"]/.test(counter || '') ? ` ${counter.split(' ')[0]}` : ''} → ${last}${counter ? ` in ${shown[i].length} steps` : ''}${ok ? '' : `  (want ${want})`}`);
    });
}));
await browser.close();
process.exit(failed ? 1 : 0);
