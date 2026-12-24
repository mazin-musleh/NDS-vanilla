// Does a view leave memory behind? A real React or Vue app opens and closes a view with a component's own
// canons again and again: mount(view), use it (focus, press and type in each control), destroy(view),
// unmount. After a forced garbage collection nothing of the old views may be alive.
//   VIEWS      old view elements still in memory, through a WeakRef to each one
//   INSTANCES  the same for the NDS instances (el.nds{Name}) the views held
//   PER VIEW   DOM nodes and event listeners each more view adds, for a leak neither ref shows
//
// A running countdown or a slow timer lets go when it ends: a row that holds views gets up to 70 s
// more before it fails, and says how long it took. ONE view held is a note, not a failure: some
// components remember the last thing used, and the next view replaces it.
//
//   node scripts/check-leaks.mjs [baseUrl] [--only=modal,filter] [--fast] [--vue]
//   --fast unmounts before mount() has finished, as a user who changes routes quickly does.
//   --vue runs the views in Vue 3 instead of React 18.
//   NO_DESTROY=1 skips destroy(): rows must fail, which proves they can.
// Defaults to the dev server. Chromium only (CDP garbage collection). The frameworks come from unpkg.
import { launch, cdp } from './lib/browser.mjs';
import { REACT, VUE } from './lib/frameworks.mjs';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const BASE = (args.find((a) => a.startsWith('http')) || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const ONLY = (args.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const FAST = args.includes('--fast'), IS_VUE = args.includes('--vue');
const WARM = 4, CYCLES = 10; // the warm views let one-time setup land before the count starts
const NAMES = readdirSync(join(import.meta.dirname, '..', 'components')).filter((f) => f.endsWith('.md') && f !== 'index.md')
    .map((f) => f.slice(0, -3)).filter((n) => !ONLY.length || ONLY.includes(n));
const urls = IS_VUE ? [`https://unpkg.com/vue@${VUE.at(-1)}/dist/vue.global.prod.js`]
    : ['react', 'react-dom'].map((lib) => `https://unpkg.com/${lib}@${REACT[0]}/umd/${lib}.production.min.js`);
const framework = await Promise.all(urls.map(async (url) => (await fetch(url)).text()));

const browser = await launch();
let failed = 0;

async function run(name) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    page.setDefaultTimeout(60000);
    try {
        await page.route('**/nds-cookies.min.js*', (r) => r.fulfill({ body: '', contentType: 'text/javascript' }));
        // Headless prints nothing, so it fires no afterprint, which a PDF export waits for to clean up.
        await page.addInitScript(() => { window.print = () => setTimeout(() => window.dispatchEvent(new Event('afterprint')), 20); });
        await page.goto(`${BASE}/components/${name}.html`, { waitUntil: 'load' });
        await page.evaluate(() => window.NDS.init.ready);
        for (const content of framework) await page.addScriptTag({ content });
        const size = await page.evaluate(() => {
            const html = [...document.querySelectorAll('script[data-canon]')].filter((s) => (s.dataset.lang || 'html') === 'html').map((s) => s.textContent).join('\n');
            // The page's own content goes: it would hold the same ids.
            NDS.init.destroy(document.querySelector('main'));
            document.querySelector('main').replaceChildren(Object.assign(document.createElement('div'), { id: 'leak-root' }));
            const host = document.getElementById('leak-root');
            const wait = (ms) => new Promise((r) => setTimeout(r, ms));
            const views = [], instances = [];
            const mounted = (el) => { window.__mounted = NDS.init.mount(el); views.push(new WeakRef(el)); };
            const destroy = (el) => { if (!window.__noDestroy) NDS.init.destroy(el); };
            let show;
            if (window.Vue) {
                const isShown = Vue.ref(false);
                const View = { setup: () => { let el; Vue.onMounted(() => { el = Vue.getCurrentInstance().proxy.$el; mounted(el); }); Vue.onBeforeUnmount(() => { destroy(el); el = null; }); return () => Vue.h('div', { innerHTML: html }); } };
                Vue.createApp({ render: () => isShown.value ? Vue.h(View) : null }).mount(host);
                show = (on) => { isShown.value = on; return Vue.nextTick(); };
            } else {
                const View = () => {
                    const ref = React.useRef(null);
                    React.useEffect(() => { const el = ref.current; mounted(el); return () => destroy(el); }, []);
                    return React.createElement('div', { ref, dangerouslySetInnerHTML: { __html: html } });
                };
                const root = ReactDOM.createRoot(host);
                show = async (on) => { ReactDOM.flushSync(() => root.render(on ? React.createElement(View) : null)); };
            }
            document.addEventListener('submit', (e) => e.preventDefault());
            document.addEventListener('click', (e) => { if (e.target.closest?.('a[href]')) e.preventDefault(); }, true);
            window.__cycle = async (isFast) => {
                await show(true);
                if (isFast) { await show(false); await wait(30); return; }
                await window.__mounted;
                await wait(100);
                const view = host.firstElementChild;
                for (const el of [...view.querySelectorAll('button, input, textarea, [role="tab"], [tabindex="0"]')].slice(0, 40)) {
                    if (!el.isConnected || !el.checkVisibility() || el.type === 'file') continue;
                    el.focus();
                    el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerType: 'mouse' }));
                    el.click();
                    if (el.matches('input:not([readonly]), textarea') && /text|search|tel|email/.test(el.type)) { el.value = '1'; el.dispatchEvent(new InputEvent('input', { bubbles: true })); }
                    await wait(5);
                }
                await wait(120);
                const round = views.length;
                view.querySelectorAll('*').forEach((el) => Object.keys(el).forEach((k) => {
                    if (k.startsWith('nds') && el[k] && typeof el[k] === 'object') instances.push({ key: k, round, ref: new WeakRef(el[k]) });
                }));
                await show(false);
                await wait(40);
            };
            // A framework keeps the last view it removed, so the newest two do not count.
            window.__alive = () => {
                const old = instances.filter((i) => i.round <= views.length - 2 && i.ref.deref()), names = {};
                old.forEach((i) => { names[i.key] = (names[i.key] || 0) + 1; });
                return { views: views.slice(0, -2).filter((v) => v.deref()).length, of: views.length - 2, instances: names, made: instances.length };
            };
            return html.length;
        });
        if (!size) { console.log(`skip  ${name}  — no canon`); return; }
        await page.evaluate((n) => { window.__noDestroy = n; }, !!process.env.NO_DESTROY);
        const s = await cdp(page);
        await s.send('Performance.enable');
        const count = async () => {
            await page.waitForTimeout(1500); // slides, fades and debounces end
            for (let i = 0; i < 3; i++) await s.send('HeapProfiler.collectGarbage');
            const m = Object.fromEntries((await s.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
            return { nodes: m.Nodes, listeners: m.JSEventListeners, heap: m.JSHeapUsedSize };
        };
        const cycles = (n) => page.evaluate(async ([n, isFast]) => { for (let i = 0; i < n; i++) await window.__cycle(isFast); }, [n, FAST]);
        await cycles(WARM);
        const a = await count();
        await cycles(CYCLES);
        const read = async () => {
            const z = await count(), alive = await page.evaluate(() => window.__alive());
            const per = (k) => +((z[k] - a[k]) / CYCLES).toFixed(1);
            const held = Object.values(alive.instances).reduce((n, x) => n + x, 0);
            // One view's worth of nodes, listeners and instances is the "one held" note, not growth.
            return { alive, per, isGrowing: alive.views > 1 || (alive.views === 0 && (held > 0 || per('nodes') >= 1 || per('listeners') >= 1)) };
        };
        const start = Date.now();
        let r = await read();
        const isLate = r.isGrowing;
        while (r.isGrowing && !process.env.NO_DESTROY && Date.now() - start < 70000) { await page.waitForTimeout(6000); r = await read(); }
        if (r.isGrowing) failed++;
        const note = (isLate && !r.isGrowing ? ` · let go after ${Math.round((Date.now() - start) / 1000)} s` : '') + (r.alive.views === 1 ? ' · keeps the last view' : '');
        console.log(`${r.isGrowing ? 'FAIL' : 'PASS'}  ${name.padEnd(20)} old views alive ${r.alive.views}/${r.alive.of} · instances ${JSON.stringify(r.alive.instances)} of ${r.alive.made} · per view +${r.per('nodes')} nodes +${r.per('listeners')} listeners +${(r.per('heap') / 1024).toFixed(1)} KB${note}`);
    } catch (e) {
        failed++;
        console.log(`FAIL  ${name}  — ${e.message.split('\n')[0].slice(0, 200)}`);
    } finally { await page.close(); }
}

await Promise.all(Array.from({ length: 8 }, async () => { while (NAMES.length) await run(NAMES.shift()); }));
await browser.close();
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
