// Guards the accessibility arm path — the two ways it broke in 1.12.x, plus
// the lazy-load win they must not cost.
//   1. cold double-activation: the second press must not get undone by the
//      first press's build finishing (open-then-close a second later)
//   2. the FAB's capture listener must swallow the click ONLY while cold —
//      swallowing a warm click also kills the document-bubble outside-click
//      close in nds-panel.js, so other open panels stayed open
//   3. a visitor who never arms the panel must never fetch its sheet OR its JS,
//      and when they do press, the paired sheet starts WITH the bundle rather
//      than a round trip behind it
//   5. arming must pull ONLY what the panel needs — it used to ask for every
//      bundle in the manifest, dragging in extras and audit (which must never be
//      auto-injected at all), while still wiring the panel's own accordion
//   4. a visitor WITH saved prefs must get the bundle without pressing anything,
//      or their saved modes silently stop applying; the same for the device's more contrast setting
//   6. the modes themselves: media pauses once, the color filters reach the top layer once,
//      and each color blindness filter separates the colors it is for and keeps text readable;
//      every readable setting changes the page, on a <body> with no class and under a framework's root <div>
//   7. the panel serves the visitor it is for: it stays open on zoom, a short screen scrolls it whole,
//      its text and buttons grow, the pressed tile does not move, and a switch is announced by its name
//   8. a mode does not take away another help: High Saturation keeps text readable, a highlighted link keeps
//      its focus ring, the closed mask gives focus back and says so, media that starts by itself stays paused
//      and a press still plays it, Motor Impaired reaches the links that stand alone
//   node scripts/check-a11y-arm.mjs [_site]   (ENGINE=webkit: Safari drops focus on a mouse press; stops at the video checks, WebKit has no captureStream)
import { launch } from './lib/browser.mjs';
import { spawn } from 'node:child_process';

const DIR = process.argv[2] || '_site';
const PORT = Number(process.env.PORT) || 4198;   // two engines at once need two ports
const URL = `http://localhost:${PORT}/NDS-vanilla/foundations/tokens.html`;

const server = spawn(process.execPath, ['.claude/skills/nds-perf/gz-serve.mjs', DIR, String(PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1200));

const browser = await launch();
// The argument is a built site's folder, not a URL: say so instead of failing on a missing button.
{
    const probe = await browser.newPage();
    const status = (await probe.goto(URL).catch(() => null))?.status();
    await probe.close();
    if (status !== 200) {
        console.error(`FAIL  ${URL} answered ${status ?? 'nothing'}: is '${DIR}' a built site folder (default _site)?`);
        await browser.close(); server.kill(); process.exit(1);
    }
}
// Each check runs in its own browser context (browser.newPage() makes one):
// localStorage is shared across pages of one context, so the saved-prefs check
// would otherwise leave every later "cold" page warm — and pass for the wrong reason.
const freshPage = () => browser.newPage();

const fails = [];
const note = (ok, name, detail) => {
    if (!ok) fails.push(`${name} — ${detail}`);
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
};

// Bundles carry nds-fab.js (unhides the FAB) and nds-panel.js (open/close).
// Everything EXCEPT accessibility — that one is the subject: pulling it here
// would pre-warm the very thing each check is measuring.
const settle = async (page) => {
    await page.evaluate(() => Promise.all(
        Object.keys(window.__NDS_BUNDLES || {})
            .filter((b) => b !== 'accessibility')
            .map((b) => window.NDS.loadBundle(b))
    ));
    await new Promise((r) => setTimeout(r, 600));
};

// ---- no prefs: neither the sheet nor the bundle may be fetched ----
{
    const page = await freshPage();
    const css = [], js = [];
    let tCss = 0, tJs = 0;
    let pressed = false;
    const afterPress = [];
    page.on('request', (req) => {
        const u = req.url();
        if (u.includes('nds-accessibility.min.css')) { css.push(u); tCss ||= Date.now(); }
        if (u.includes('nds-accessibility.min.js')) { js.push(u); tJs ||= Date.now(); }
        const other = u.match(/nds-(?!main\.|accessibility\.)([a-z-]+)\.min\.js/);
        if (pressed && other) afterPress.push(other[1]);
    });
    await page.goto(URL, { waitUntil: 'networkidle' });
    await settle(page);
    note(css.length === 0, 'a no-prefs visitor never fetches the a11y sheet', css.join(' '));
    note(js.length === 0, 'a no-prefs visitor never fetches the a11y bundle', js.join(' '));

    // ...and a press pulls it. Without this the check above passes on a page
    // where accessibility is simply broken.
    const t0 = Date.now();
    pressed = true;
    await page.evaluate(() => document.querySelector('[data-accessibility-toggle]').click());
    await new Promise((r) => setTimeout(r, 2000));
    note(js.length === 1, 'a press fetches the bundle', `${js.length} request(s)`);
    // The sheet is the bundle's `css` pair in the build manifest, so the loader
    // requests it with the script. If it ever regresses to being requested by
    // the component after the script runs, this gap blows out.
    const gap = tCss && tJs ? tCss - tJs : null;
    note(gap !== null && gap < 50, 'the paired sheet starts with the bundle, not after it',
         gap === null ? 'one of them never fetched' : `+${gap}ms after the js, press+${tJs - t0}ms`);

    // audit is never auto-injected, by contract; the rest are page-gated. Arming the
    // panel is not a reason to fetch any of them.
    const strays = [...new Set(afterPress)].filter((b) => b !== 'delegated');
    note(strays.length === 0, 'the press pulls no bundle the panel does not need', strays.join(', '));
    // ...and the bundles it DOES need still land: the panel's own accordion is
    // the thing that breaks if arming stops resolving them.
    const wired = await page.evaluate(() => {
        const acc = document.querySelector('[data-accessibility-panel] .nds-accordion');
        return !!acc && acc.hasAttribute('data-nds-accordion-initialized');
    });
    note(wired, "the panel's own accordion is initialized");
    await page.close();
}

// ---- saved prefs: the bundle loads with no press, and the modes apply ----
{
    // One context for both pages here — the returning visitor has to SEE the
    // prefs the seed wrote, which is the whole point of this check.
    const ctx = await browser.newContext();
    const seed = await ctx.newPage();
    await seed.goto(URL, { waitUntil: 'networkidle' });
    await settle(seed);
    // Drive the real UI rather than guess the payload shape — load() discards a wrong one.
    const prefs = await seed.evaluate(async () => {
        window.NDS.Accessibility.open();
        await new Promise((r) => setTimeout(r, 2500));
        document.querySelector('[data-accessibility-panel] [data-a11y-mode]').click();
        await new Promise((r) => setTimeout(r, 300));
        return localStorage.getItem('nds-a11y');
    });
    note(!!prefs, 'toggling a mode writes saved prefs', prefs ? '' : 'nothing stored — the next check is meaningless');
    await seed.close();

    const back = await ctx.newPage();
    const js = [];
    back.on('request', (req) => { if (req.url().includes('nds-accessibility.min.js')) js.push(req.url()); });
    await back.goto(URL, { waitUntil: 'networkidle' });
    await new Promise((r) => setTimeout(r, 2000));
    const stamped = await back.evaluate(() => document.documentElement.hasAttribute('data-a11y'));
    note(js.length > 0, 'a returning visitor fetches the bundle with no press');
    note(stamped, 'a returning visitor gets data-a11y applied');
    await back.close();
}

// ---- cold: double activation, and the click is swallowed ----
{
    const page = await freshPage();
    await page.goto(URL, { waitUntil: 'networkidle' });
    await settle(page);

    const r = await page.evaluate(async () => {
        let reachedBubble = false;
        document.addEventListener('click', () => { reachedBubble = true; });
        const fab = document.querySelector('[data-accessibility-toggle]');
        const t0 = performance.now();
        // .click(), not a real pointer press: this is the keyboard/programmatic
        // path, which .nds-loading's pointer-events:none does not cover.
        fab.click();
        // While the cold build is still in flight — that is where the race lives.
        fab.click();
        await new Promise((r) => setTimeout(r, 1600));
        const panel = document.querySelector('[data-accessibility-panel]');
        return {
            reachedBubble,
            armed: !!panel && panel.hasAttribute('data-armed'),
            open: !!panel && (panel.getAttribute('data-state') || '').split(/\s+/).includes('open'),
            ms: Math.round(performance.now() - t0),
        };
    });

    note(r.armed, 'cold activation arms the panel');
    note(r.open, 'cold double-activation leaves the panel OPEN', r.open ? `${r.ms}ms` : 'panel closed itself after the build');
    note(!r.reachedBubble, 'cold click is swallowed before Panel\'s delegated toggle');
    await page.close();
}

// ---- warm: the click must reach the document bubble phase ----
{
    const page = await freshPage();
    await page.goto(URL, { waitUntil: 'networkidle' });
    await settle(page);

    const r = await page.evaluate(async () => {
        const fab = document.querySelector('[data-accessibility-toggle]');
        fab.click();
        await new Promise((r) => setTimeout(r, 1600));   // let the cold build finish
        let reachedBubble = false;
        document.addEventListener('click', () => { reachedBubble = true; });
        fab.click();
        await new Promise((r) => setTimeout(r, 400));
        const panel = document.querySelector('[data-accessibility-panel]');
        return {
            reachedBubble,
            closed: !(panel.getAttribute('data-state') || '').split(/\s+/).includes('open'),
        };
    });

    note(r.reachedBubble, 'warm click reaches document bubble (outside-click close still fires)');
    note(r.closed, 'warm click still toggles the panel shut');
    await page.close();
}

// ---- the device's more contrast setting: applies with no press, at load and mid-visit ----
{
    const hasContrast = (page) => page.waitForFunction(() => document.documentElement.matches('[data-a11y~="high-contrast"]'), null, { timeout: 8000 }).then(() => true, () => false);
    const ctx = await browser.newContext({ contrast: 'more' });
    const page = await ctx.newPage();
    await page.goto(URL, { waitUntil: 'networkidle' });
    note(await hasContrast(page), 'more contrast on the device applies at load');
    await ctx.close();

    const live = await freshPage();
    await live.goto(URL, { waitUntil: 'networkidle' });
    await live.emulateMedia({ contrast: 'more' });
    note(await hasContrast(live), 'more contrast turned on mid-visit applies');
    await live.close();
}

// ---- modes: one pause, and filters that reach the top layer ----
{
    const page = await freshPage();
    await page.goto(URL, { waitUntil: 'networkidle' });
    await settle(page);
    const r = await page.evaluate(async () => {
        await window.NDS.loadBundle('accessibility');
        window.NDS.Accessibility.init();
        const api = window.NDS.Accessibility;
        const video = document.createElement('video');
        video.setAttribute('autoplay', '');
        let pauses = 0;
        Object.defineProperty(video, 'paused', { get: () => false });
        video.pause = () => { pauses++; };
        document.body.append(video);
        api.toggleMode('reduce-motion');
        api.cycleSetting('font-step', [0, 1, 2, 3]);
        const once = pauses;
        api.toggleMode('reduce-motion');
        api.toggleMode('reduce-motion');
        const again = pauses;
        video.remove();
        api.reset();
        // A swatch in the page, in a modal, in a popover, and in a popover inside the modal.
        document.body.insertAdjacentHTML('beforeend', `<div class="t-swatch" style="position:fixed;inset:0 auto auto 0;z-index:99999"></div>
            <dialog class="t-swatch" id="t-modal" style="inset:0 auto auto 60px"><div class="t-swatch" popover="manual" style="inset:0 auto auto 120px"></div></dialog>
            <div class="t-swatch" popover="manual" style="inset:0 auto auto 180px"></div>
            <style>.t-swatch{width:50px;height:50px;margin:0;padding:0;border:0;background:rgb(200,40,40)!important;box-shadow:none}.t-swatch::backdrop{background:none}</style>`);
        document.getElementById('t-modal').showModal();
        document.querySelectorAll('.t-swatch[popover]').forEach((el) => el.showPopover());
        api.setVisualFilter('cvd-deutan');
        return { once, again, filter: getComputedStyle(document.documentElement).filter };
    });
    note(r.once === 1 && r.again === 2, 'media pauses once per activation', `${r.once} then ${r.again}`);

    await new Promise((done) => setTimeout(done, 400));
    const png = (await page.screenshot({ clip: { x: 0, y: 0, width: 240, height: 50 } })).toString('base64');
    const colors = await page.evaluate(async (data) => {
        const image = new Image();
        image.src = 'data:image/png;base64,' + data;
        await image.decode();
        const context = Object.assign(document.createElement('canvas'), { width: 240, height: 50 }).getContext('2d');
        context.drawImage(image, 0, 0);
        return [25, 85, 145, 205].map((x) => [...context.getImageData(x, 25, 1, 1).data].slice(0, 3));
    }, png);
    const same = colors.every((c) => c.every((v, i) => Math.abs(v - colors[0][i]) <= 2));
    const changed = colors[0].some((v, i) => Math.abs(v - [200, 40, 40][i]) > 10);
    note(same && changed, 'a filter reaches the page, modals and menus, once each', JSON.stringify(colors));

    // Each color blindness filter at each strength, as its visitor sees the page (Machado 2009): the
    // colors that visitor confuses move apart, and NDS's own text stays readable, in light and dark.
    const filters = await page.evaluate(async () => {
        const api = window.NDS.Accessibility;
        const root = document.documentElement;
        const surfaces = ['--background-body', '--background-card', '--background-neutral-light'];
        const inks = ['--text-default', '--text-primary', '--text-primary-strong', '--text-tertiary', '--text-secondary-paragraph', '--text-success', '--text-info', '--text-warning', '--text-error', '--link-primary'];
        const pairs = surfaces.flatMap((surface) => inks.map((ink) => [ink, surface]));
        for (const status of ['success', 'info', 'warning', 'error']) pairs.push([`--tag-text-${status}`, `--background-${status}-light`]);
        const fills = ['success', 'info', 'warning', 'error'].flatMap((status) => [`--background-${status}`, `--tag-background-${status}`])
            .concat(['default', 'hovered'].flatMap((step) => [`--button-background-primary-${step}`, `--button-background-danger-primary-${step}`]));
        for (const fill of fills) pairs.push(['--text-oncolor-primary', fill]);
        const card = document.body.appendChild(document.createElement('div'));
        card.style.cssText = 'transition:none;background:var(--background-card)';
        const probe = card.appendChild(document.createElement('div'));
        probe.className = 'nds-code';
        probe.style.transition = 'none';
        for (const ink of ['tag', 'attr', 'string', 'property', 'keyword', 'comment']) pairs.push([`--_syntax-${ink}`, '--background-card']);
        const rgba = (css) => { const [r, g, b, a = 1] = css.match(/[\d.]+/g).map(Number); return [r, g, b, a]; };
        const readPairs = () => pairs.map(([ink, surface]) => {
            probe.style.color = `var(${ink})`;
            probe.style.backgroundColor = `var(${surface})`;
            const under = rgba(getComputedStyle(card).backgroundColor);
            const flat = (color, back) => [0, 1, 2].map((at) => (color[at] * color[3] + back[at] * (1 - color[3])));
            const back = flat(rgba(getComputedStyle(probe).backgroundColor), under);
            return { name: `${ink} on ${surface}`, colors: [flat(rgba(getComputedStyle(probe).color), back), back].map((color) => color.map((v) => v / 255)) };
        });
        const theme = root.dataset.theme || '';
        const result = {};
        api.reset();
        for (const type of ['deutan', 'protan', 'tritan']) {
            result[type] = [];
            for (const level of [1, 2, 3]) {
                const texts = [];
                for (const mode of ['', ' dark']) {
                    root.dataset.theme = (theme + mode).trim();
                    api.setVisualFilter('cvd-' + type, 0);
                    const plain = readPairs();
                    api.setVisualFilter('cvd-' + type, level);
                    readPairs().forEach((pair, at) => texts.push({ name: pair.name + mode, colors: pair.colors, plain: plain[at].colors }));
                }
                result[type].push({ filter: getComputedStyle(root).filter, texts });
            }
            api.reset();
        }
        // The other filters, for a visitor who sees every color: painted by the browser, read back.
        const paint = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
        const filtered = (color, filter) => {
            paint.filter = filter;
            paint.fillStyle = `rgb(${color.map((v) => Math.round(v * 255)).join(' ')})`;
            paint.fillRect(0, 0, 1, 1);
            return [...paint.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255);
        };
        result.plain = [];
        for (const name of ['boost-contrast', 'monochrome', 'high-saturation', 'low-saturation']) for (const mode of ['', ' dark']) {
            root.dataset.theme = (theme + mode).trim();
            api.reset();
            const plain = readPairs();
            api.setVisualFilter(name);
            const { filter } = getComputedStyle(root);
            readPairs().forEach((pair, at) => result.plain.push({ name: `${name}: ${pair.name}${mode}`, colors: pair.colors.map((c) => filtered(c, filter)), plain: plain[at].colors }));
        }
        api.reset();
        root.dataset.theme = theme;
        card.remove();
        return result;
    });
    const seen = {
        deutan: [0.367, 0.861, -0.228, 0.280, 0.673, 0.047, -0.012, 0.043, 0.969],
        protan: [0.152, 1.053, -0.205, 0.115, 0.786, 0.099, -0.004, -0.048, 1.052],
        tritan: [1.256, -0.077, -0.179, -0.078, 0.931, 0.148, 0.005, 0.691, 0.304],
    };
    // NDS status colors. The first pair is the one the filter is for; no strength may merge the others.
    const confused = {
        deutan: ['d92c20 069454', 'b42318 1b8354', '17b169 f79009', '47cd89 f97066'],
        protan: ['d92c20 069454', 'b42318 1b8354', '17b169 f79009', '47cd89 f97066'],
        tritan: ['156fee 069454', '53b0fd 47cd89', '17b169 f79009', 'd92c20 069454'],
    };
    const read = (pair) => pair.split(' ').map((hex) => [0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255));
    const clamp = (color) => color.map((v) => Math.min(1, Math.max(0, v)));
    const toLinear = (color) => clamp(color).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    const apply = (matrix, width, color) => clamp([0, 1, 2].map((row) => color.reduce((sum, v, i) => sum + v * matrix[row * width + i], 0)));
    // OKLab distance ×100, from linear light.
    const toLab = ([r, g, b]) => {
        const [l, m, s] = [0.4122 * r + 0.5363 * g + 0.0514 * b, 0.2119 * r + 0.6807 * g + 0.1074 * b, 0.0883 * r + 0.2817 * g + 0.63 * b].map(Math.cbrt);
        return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s];
    };
    const contrast = ([a, b]) => {
        const [light, dark] = [a, b].map(([r, g, bl]) => 0.2126 * r + 0.7152 * g + 0.0722 * bl).sort((x, y) => y - x);
        return (light + 0.05) / (dark + 0.05);
    };
    const { plain: plainFilters } = filters;
    delete filters.plain;
    const faint = plainFilters.flatMap(({ name, colors, plain }) => {
        const now = contrast(colors.map(toLinear));
        return now < Math.min(4.4, contrast(plain.map(toLinear)) - 0.1) ? `${name} ${now.toFixed(1)}` : [];
    });
    note(plainFilters.length > 0 && faint.length === 0, 'contrast, monochrome and saturation keep NDS text readable', faint.slice(0, 30).join(', '));
    const mix = (matrix, share) => matrix.map((v, at) => v * share + (at % 4 ? 0 : 1 - share));
    for (const type in filters) {
        const matrices = filters[type].map(({ filter }) => (filter.match(/values='([^']+)'/)?.[1] || '').trim().split(/\s+/).map(Number));
        const see = (colors, matrix, share = 1) => colors.map((color) => apply(mix(seen[type], share), 3, toLinear(matrix ? apply(matrix, 5, color) : color)));
        const gap = (pair, matrix) => { const [a, b] = see(read(pair), matrix).map(toLab); return 100 * Math.hypot(...a.map((v, i) => v - b[i])); };
        const steps = confused[type].map((pair) => [null, ...matrices].map((matrix) => gap(pair, matrix)));
        const [main, ...others] = steps;
        note(matrices.every((matrix) => matrix.length === 20) && main[3] > main[0] * 1.5 && main.every((v, at) => !at || v > main[at - 1])
            && others.every(([plain, ...levels]) => levels.every((v) => v > plain * 0.85)),
            `the ${type} filter separates the colors it is for, more at each strength`, steps.map((step) => step.map(Math.round).join(' -> ')).join(', '));
        // A full and a milder case. A pair that starts under the line only has to hold its own.
        const pale = filters[type].flatMap(({ texts }, at) => texts.flatMap(({ name, colors, plain }) => [1, 0.6].flatMap((share) => {
            const now = contrast(see(colors, matrices[at], share));
            return now < Math.min(4.4, contrast(see(plain, null, share)) - 0.1) ? `${name} at ${at + 1}: ${now.toFixed(1)}` : [];
        })));
        note(pale.length === 0, `the ${type} filter keeps NDS text readable`, [...new Set(pale)].slice(0, 12).join(', '));
    }
    await page.close();
}

// ---- a color blindness tile: off, low, medium, high, off, and the choice survives a reload ----
{
    const page = await freshPage();
    await page.goto(URL, { waitUntil: 'networkidle' });
    await settle(page);
    const boot = async () => {
        await window.NDS.loadBundle('accessibility');
        window.NDS.Accessibility.init();
    };
    await page.evaluate(boot);
    const r = await page.evaluate(() => {
        const api = window.NDS.Accessibility;
        const tile = document.querySelector('[data-a11y-visual="cvd-protan"]');
        const green = document.querySelector('[data-a11y-visual="cvd-deutan"]');
        const read = (el) => `${document.documentElement.dataset.a11y || 'none'}/${el.style.getPropertyValue('--btn-level')}/${el.getAttribute('aria-pressed')}`;
        const steps = [1, 2, 3, 4].map(() => { tile.click(); return read(tile); });
        const cleared = localStorage.getItem('nds-a11y');
        api.toggleMode('colorblind');
        const mode = [read(green)];
        green.click(); mode.push(read(green));
        green.click(); mode.push(read(green));
        api.reset();
        api.setVisualFilter('cvd-tritan'); const plain = document.documentElement.dataset.a11y;
        api.setVisualFilter('cvd-tritan'); const off = document.documentElement.dataset.a11y || 'none';
        api.setVisualFilter('cvd-tritan', 3);
        return { steps: steps.join(' '), cleared, mode: mode.join(' '), api: `${plain} ${off}` };
    });
    note(r.steps === 'cvd-protan cvd-level-1/1/true cvd-protan/2/true cvd-protan cvd-level-3/3/true none/0/false' && r.cleared === null, 'a color blindness tile steps through its strengths', r.steps);
    note(r.mode === 'cvd-deutan/2/true cvd-deutan cvd-level-3/3/true none/0/false', 'the tile steps the filter that Colorblind mode turned on', r.mode);
    note(r.api === 'cvd-tritan none', 'setVisualFilter() with no level turns a filter on and off', r.api);
    await page.reload({ waitUntil: 'networkidle' });
    const kept = await page.waitForFunction(() => document.documentElement.dataset.a11y === 'cvd-tritan cvd-level-3', null, { timeout: 8000 }).then(() => true, () => false);
    note(kept, 'the strength survives a reload');
    await page.close();
}

// ---- High Contrast in dark mode: a filled selected tab keeps a readable label ----
{
    const page = await freshPage();
    await page.goto(URL.replace('foundations/tokens', 'components/content-switcher'), { waitUntil: 'networkidle' });
    await settle(page);
    const same = await page.evaluate(async () => {
        await window.NDS.loadBundle('accessibility');
        window.NDS.Accessibility.init();
        document.documentElement.dataset.theme = 'dark';
        window.NDS.Accessibility.setVisualFilter('high-contrast');
        await new Promise((done) => setTimeout(done, 600));
        return [...document.querySelectorAll('.nds-content-switcher .nds-tab[aria-selected="true"]')]
            .filter((tab) => getComputedStyle(tab).backgroundColor === getComputedStyle(tab.querySelector('.nds-label, i')).color).length;
    });
    note(same === 0, 'High Contrast, dark: the current segment is readable', `${same} unreadable`);
    await page.close();
}

// ---- readable settings: each changes the page, whatever the <body> looks like ----
{
    const page = await freshPage();
    await page.goto(URL, { waitUntil: 'networkidle' });
    await settle(page);
    const dead = await page.evaluate(async () => {
        await window.NDS.loadBundle('accessibility');
        const api = window.NDS.Accessibility;
        api.init();
        const main = document.querySelector('main');
        main.insertAdjacentHTML('afterbegin', '<div id="t-read"><h2>Title</h2><p>Text <a href="#">link</a></p><button type="button">x</button></div>');
        const els = [...document.querySelectorAll('#t-read, #t-read *')];
        const props = ['fontSize', 'fontFamily', 'lineHeight', 'letterSpacing', 'wordSpacing', 'textAlign', 'outlineStyle', 'minHeight', 'transitionDuration'];
        const read = () => els.map((el) => { const style = getComputedStyle(el); return props.map((prop) => style[prop]).join('|'); }).join();
        const settings = {
            'font-step': () => api.cycleSetting('font-step', [0, 1]),
            'text-align': () => api.cycleSetting('text-align', ['default', 'end']),
            'line-height': () => api.cycleSetting('line-height', ['normal', '2.0']),
            'letter-spacing': () => api.cycleSetting('letter-spacing', ['0', '0.12em']),
            'word-spacing': () => api.cycleSetting('word-spacing', ['0', '0.48em']),
        };
        for (const mode of ['dyslexia', 'highlight-titles', 'highlight-links', 'reduce-motion', 'motor-impaired']) settings[mode] = () => api.toggleMode(mode);
        const failed = [];
        const run = (where) => {
            for (const name in settings) {
                api.reset();
                const before = read();
                settings[name]();
                if (read() === before) failed.push(`${name} (${where})`);
            }
            api.reset();
        };
        document.body.removeAttribute('class');
        document.documentElement.style.setProperty('--nds-transition', '0s');
        run('no body class');
        const app = document.createElement('div');
        document.body.append(app);
        app.append(main);
        run('in a root div');
        const modal = document.createElement('dialog');
        modal.className = 'nds-modal';
        modal.append(document.getElementById('t-read'));
        document.body.append(modal);
        modal.showModal();
        document.activeElement.blur();   // the opened modal focused its link: a focused link shows its ring, not the mark
        run('in a modal outside main');
        return failed;
    });
    note(dead.length === 0, 'every readable setting changes the page', dead.join(', '));
    await page.close();
}

// ---- the panel itself, for the visitor it serves ----
{
    const page = await freshPage();
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(URL, { waitUntil: 'networkidle' });
    await settle(page);
    const panel = page.locator('[data-accessibility-panel]');
    await page.evaluate(() => NDS.Accessibility.open());
    await page.waitForFunction(() => document.querySelector('[data-accessibility-panel]')?.matches('[data-state~="open"]:not([data-state~="opening"])'));

    // The theme button names the mode a press gives, and its icon follows.
    const theme = panel.locator('[data-theme-toggle]');
    const names = [];
    for (let i = 0; i < 3; i++) {
        names.push(await theme.evaluate((el) => [el.innerText.trim(), !!el.querySelector('.nds-hgi-sun-03'), el.hasAttribute('aria-pressed')].join(' ')));
        await theme.click();
        await page.waitForTimeout(900);
    }
    await theme.click();
    await page.waitForTimeout(900);
    note(names.join() === 'Dark mode false false,Light mode true false,Dark mode false false', 'the theme button names the mode a press gives', names.join(', '));

    await panel.locator('#a11y-mode-motor-impaired').press('Space');
    await page.waitForTimeout(200);   // NDS.announce writes after a short delay
    const motor = await panel.evaluate((el) => ({ said: el.querySelector('[data-a11y-status]').textContent, close: el.querySelector('[data-panel-close]').offsetHeight }));
    note(/^Bigger buttons /.test(motor.said), 'a switch is announced by its name', motor.said);
    note(motor.close >= 48, 'Motor Impaired enlarges the panel\'s own buttons', `${motor.close}px`);

    await panel.locator('.nds-accordion-btn').nth(1).click();
    await page.waitForTimeout(600);
    const tile = panel.locator('[data-a11y-setting="font-step"]');
    await tile.scrollIntoViewIfNeeded();
    const tops = [];
    for (let i = 0; i < 4; i++) {
        tops.push(Math.round((await tile.boundingBox()).y));
        if (i < 3) await tile.evaluate((el) => el.click());
    }
    const size = await tile.evaluate((el) => parseFloat(getComputedStyle(el.querySelector('.nds-label')).fontSize));
    note(size >= 21, 'Font Sizing enlarges the panel\'s own text', `${size}px`);
    note(new Set(tops).size === 1, 'the pressed tile stays in place as the text grows', tops.join(', '));

    // Each setting changes the panel's own words too.
    const dead = await page.evaluate(async () => {
        const api = NDS.Accessibility;
        const root = document.querySelector('[data-accessibility-panel]');
        const look = () => [...root.querySelectorAll('h2, h3, .nds-info, .nds-grid .nds-label, a')].map((el) => { const c = getComputedStyle(el); return [c.fontFamily, c.fontSize, c.lineHeight, c.letterSpacing, c.wordSpacing, c.textAlign, c.outlineStyle].join(); }).join(' ');
        const settings = {
            'font-step': () => api.cycleSetting('font-step', [0, 1]), 'text-align': () => api.cycleSetting('text-align', ['default', 'end']),
            'line-height': () => api.cycleSetting('line-height', ['normal', '1.8']), 'letter-spacing': () => api.cycleSetting('letter-spacing', ['0', '0.08em']),
            'word-spacing': () => api.cycleSetting('word-spacing', ['0', '0.32em']),
            ...Object.fromEntries(['dyslexia', 'highlight-titles', 'highlight-links'].map((mode) => [mode, () => api.toggleMode(mode)])),
        };
        const saved = localStorage.getItem('nds-a11y');
        const none = [];
        for (const name in settings) {
            api.reset();
            await new Promise((r) => setTimeout(r, 60));
            const before = look();
            settings[name]();
            await new Promise((r) => setTimeout(r, 60));
            if (look() === before) none.push(name);
        }
        api.reset();
        api.cycleSetting('letter-spacing', ['0', '0.08em']);
        const p = document.querySelector('main p');
        const words = parseFloat(getComputedStyle(p).wordSpacing) / parseFloat(getComputedStyle(p).fontSize);
        api.reset();
        api.toggleMode('motor-impaired');   // the Reset check below needs something to clear
        return { none, words: words.toFixed(2), had: !!saved };
    });
    note(dead.none.length === 0, 'every reading setting changes the panel too', dead.none.join(', '));
    note(dead.words === '0.16', 'wider letters widen the words too', `${dead.words}em`);

    // A stepped tile shows its level on the button's own bar (nds-levels), and says it in words.
    const level = await tile.evaluate((el) => {
        NDS.Accessibility.cycleSetting('font-step', [0, 2]);
        const bar = getComputedStyle(el, '::before');
        const seen = [el.classList.contains('nds-levels'), el.style.getPropertyValue('--btn-levels'), el.style.getPropertyValue('--btn-level'), bar.backgroundImage.includes('50%'), el.querySelector('[data-a11y-value]').textContent];
        NDS.Accessibility.cycleSetting('font-step', [2, 0]);
        return seen.join(' ');
    });
    note(level === 'true 4 2 true 130%', 'a stepped tile shows its level on the button bar and in words', level);

    // Reset: no time limit, a Tab away cancels, two presses reset.
    const reset = panel.locator('[data-accessibility-action="reset"]');
    const isArmed = () => reset.evaluate((el) => el.matches('[data-state~="arming"]'));
    await reset.press('Enter');
    await page.waitForTimeout(5300);
    const waits = await isArmed();
    await page.keyboard.press('Shift+Tab');
    const cancelled = !(await isArmed()) && await page.evaluate(() => !!localStorage.getItem('nds-a11y'));
    await reset.press('Enter');
    await reset.press('Enter');
    const cleared = await page.evaluate(() => !localStorage.getItem('nds-a11y'));
    note(waits && cancelled && cleared, 'Reset waits with no time limit, and a Tab away cancels it', JSON.stringify({ waits, cancelled, cleared }));

    // The same with the mouse: Safari takes the focus off a pressed button. Closing the panel cancels too.
    await page.evaluate(() => NDS.Accessibility.setVisualFilter('monochrome'));
    await reset.click();
    const mouseArmed = await isArmed();
    await panel.locator('.nds-panel-title').click();
    const mouseCancelled = !(await isArmed());
    await reset.click();
    await reset.click();
    const mouseCleared = await page.evaluate(() => !localStorage.getItem('nds-a11y'));
    note(mouseArmed && mouseCancelled && mouseCleared, 'Reset works with the mouse, and a press elsewhere cancels it', JSON.stringify({ mouseArmed, mouseCancelled, mouseCleared }));
    await reset.click();
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('[data-accessibility-panel]').open);
    const closedCancels = !(await isArmed());
    note(closedCancels, 'closing the panel cancels a waiting Reset', '');
    await page.evaluate(() => NDS.Accessibility.open());
    await page.waitForFunction(() => document.querySelector('[data-accessibility-panel]').matches('[data-state~="open"]:not([data-state~="opening"])'));

    // A bar shows levels, so only a stepped tile has one.
    const bars = await panel.evaluate((el) => [...el.querySelectorAll('.nds-grid .nds-btn')].filter((b) => b.classList.contains('nds-levels') !== !!b.dataset.a11yCycle).length);
    note(bars === 0, 'only stepped tiles carry the level bar', `${bars} wrong`);

    // Zoom shrinks the viewport: 1280x800 at 200%, then a small one at 400%.
    const views = [];
    for (const [width, height] of [[640, 400], [320, 256]]) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(400);
        views.push(await panel.evaluate((el) => {
            const inner = el.querySelector('.nds-scroll-more-content');
            return el.open && el.clientHeight === innerHeight && el.scrollWidth <= el.clientWidth && inner.scrollHeight <= inner.clientHeight + 1;
        }));
    }
    note(views.every(Boolean), 'zoomed in, the panel stays open and scrolls as one', views.join(', '));
    await page.close();
}

// ---- the mask of a return visit, closed from its toolbar ----
{
    const page = await freshPage();
    await page.addInitScript(() => localStorage.setItem('nds-a11y', JSON.stringify({ modes: ['reading-mask'] })));
    await page.goto(URL, { waitUntil: 'networkidle' });
    await settle(page);
    await page.locator('.nds-a11y-mask-controls [data-action="close"]').press('Enter');
    const landed = await page.evaluate(() => document.activeElement.className);
    note(/nds-fab/.test(landed), 'a mask closed on a return visit gives focus to the visible trigger', landed);
    await page.close();
}

// ---- the site's own help: shown only with an address, and a script address never lands in a link ----
{
    const page = await freshPage();
    await page.goto(URL, { waitUntil: 'networkidle' });
    await settle(page);
    const help = await page.evaluate(async () => {
        await NDS.loadBundle('accessibility');
        const toggles = document.querySelectorAll('[data-accessibility-toggle]');
        const read = () => [...document.querySelectorAll('[data-accessibility-panel] :is([data-accessibility-link], [data-accessibility-action="sign-language"])')].filter((el) => !el.hidden).map((el) => el.tagName + ':' + (el.dataset.accessibilityLink || 'event'));
        const set = (values) => { toggles.forEach((t) => ['statement', 'report', 'sign-language'].forEach((n) => t.removeAttribute('data-accessibility-' + n))); for (const n in values) toggles[0].setAttribute('data-accessibility-' + n, values[n]); NDS.Accessibility.init(); };
        const out = {};
        set({}); out.none = read();
        set({ statement: '/s', report: 'mailto:a@example.com', 'sign-language': '/sl' }); out.all = read();
        set({ report: 'javascript:alert(1)' }); out.unsafe = read();
        set({ 'sign-language': '' }); out.service = read();
        let fired = 0;
        document.addEventListener('nds:accessibility:sign-language', () => { fired++; });
        document.querySelector('[data-accessibility-action="sign-language"]').click();
        return { ...out, fired };
    });
    note(JSON.stringify(help) === JSON.stringify({ none: [], all: ['A:sign-language', 'A:statement', 'A:report'], unsafe: [], service: ['BUTTON:event'], fired: 1 }), 'help links show only with a safe address, and sign language can call a service', JSON.stringify(help));
    await page.close();
}

// ---- a first visit: the cookie notice is back once the panel closes, and Escape still closes the mask ----
{
    const page = await freshPage();
    await page.goto(URL, { waitUntil: 'networkidle' });
    await settle(page);
    await page.locator('.nds-cookies').waitFor({ state: 'visible' }).catch(() => {});
    await page.evaluate(() => NDS.Accessibility.open());
    await page.waitForFunction(() => document.querySelector('[data-accessibility-panel]')?.matches('[data-state~="open"]:not([data-state~="opening"])'));
    await page.evaluate(() => NDS.Accessibility.toggleMode('reading-mask'));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1200);
    const between = await page.evaluate(() => ({ notice: !!document.querySelector('.nds-cookies')?.checkVisibility(), mask: !!document.querySelector('.nds-a11y-mask-controls') }));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    const after = await page.evaluate(() => ({ mask: !!document.querySelector('.nds-a11y-mask-controls'), said: [...document.querySelectorAll('[aria-live]')].some((el) => el.checkVisibility() && el.textContent === 'Reading Mask off') }));
    note(between.notice && between.mask && !after.mask && after.said, 'Escape closes the mask while the cookie notice shows', JSON.stringify({ between, after }));
    await page.close();
}

// ---- the second Tab stop of a page opens the panel ----
{
    const page = await freshPage();
    await page.goto(URL, { waitUntil: 'networkidle' });
    await settle(page);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const label = await page.evaluate(() => document.activeElement.textContent);
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.querySelector('[data-accessibility-panel]')?.contains(document.activeElement)).catch(() => {});
    const inside = await page.evaluate(() => !!document.querySelector('[data-accessibility-panel]')?.contains(document.activeElement));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(600);
    const back = await page.evaluate(() => document.activeElement.matches('.nds-skip-link[data-accessibility-toggle]'));
    note(label === 'Accessibility settings' && inside && back, 'the second Tab stop opens the panel, and Escape goes back to it', JSON.stringify({ label, inside, back }));
    await page.close();
}

// ---- a mode does not take away another help ----
{
    const page = await freshPage();
    await page.goto(URL, { waitUntil: 'networkidle' });
    await settle(page);
    await page.evaluate(async () => {
        await NDS.loadBundle('accessibility');
        NDS.Accessibility.init();
        document.querySelector('main').insertAdjacentHTML('afterbegin', '<p>Text <a href="#t" id="t-link">a link</a> text.</p>');
        document.addEventListener('keydown', (e) => { window.tLast = e.key; });
    });
    const ring = () => page.evaluate(() => { const c = getComputedStyle(document.getElementById('t-link')); return [c.outlineStyle, c.outlineColor, c.outlineOffset].join(' '); });
    const focusLink = async () => { await page.evaluate(() => document.activeElement.blur()); await page.keyboard.press('Shift'); await page.focus('#t-link'); };
    await focusLink();
    const normal = await ring();
    await page.evaluate(() => { NDS.Accessibility.toggleMode('highlight-links'); document.activeElement.blur(); });
    const marked = await ring();
    await focusLink();
    note(await ring() === normal && marked !== normal && /dashed/.test(marked), 'a highlighted link keeps its focus ring', `${marked} / ${await ring()}`);

    // The mask: opened, reached from the link, closed by its own button, then by Escape.
    const closings = [];
    for (const how of ['button', 'Escape']) {
        await page.evaluate(() => NDS.Accessibility.toggleMode('reading-mask'));
        await page.waitForTimeout(150);
        await page.focus('#t-link');
        await page.focus('.nds-a11y-mask-controls [data-action="close"]');
        await page.keyboard.press(how === 'button' ? 'Enter' : 'Escape');
        await page.waitForTimeout(200);
        closings.push(await page.evaluate(() => ({ focus: document.activeElement.id, said: [...document.querySelectorAll('[aria-live]')].some((el) => el.checkVisibility() && el.textContent === 'Reading Mask off') })));
    }
    note(closings.every((c) => c.focus === 't-link' && c.said), 'closing the mask gives focus back and says so', JSON.stringify(closings));

    // Resized, the mask keeps the edge beside its toolbar: below the band, then above it near the screen's end.
    const still = [];
    for (const key of ['', 'End']) {
        await page.evaluate(() => { NDS.Accessibility.reset(); NDS.Accessibility.toggleMode('reading-mask'); });
        await page.waitForTimeout(150);
        if (key) await page.locator('.nds-a11y-mask-controls [data-action="grab"]').press(key);
        const read = () => page.evaluate(() => [document.querySelector('.nds-a11y-mask-controls').getBoundingClientRect().top, document.querySelector('.nds-a11y-mask-bottom').getBoundingClientRect().top - document.querySelector('.nds-a11y-mask-top').getBoundingClientRect().bottom].map(Math.round));
        const steps = [await read()];
        for (const action of ['size-down', 'size-down', 'size-up', 'size-up']) { await page.locator(`.nds-a11y-mask-controls [data-action="${action}"]`).click(); steps.push(await read()); }
        if (!key) for (let i = 0; i < 2; i++) { await page.locator('.nds-a11y-mask-controls [data-action="size-up"]').click(); steps.push(await read()); }
        still.push(steps);
    }
    await page.evaluate(() => NDS.Accessibility.reset());
    note(still.every((steps) => new Set(steps.map(([top]) => top)).size === 1 && new Set(steps.map(([, height]) => height)).size > 2), 'the mask toolbar holds still while the band is resized', JSON.stringify(still));

    // Media: real streams, so play and pause are the browser's own.
    const before = await page.evaluate(async () => {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        setInterval(() => context.fillRect(0, 0, Math.random() * 99, 99), 40);
        window.tVideo = (id, autoplay) => {
            const video = Object.assign(document.createElement('video'), { id, muted: true, autoplay, playsInline: true, srcObject: canvas.captureStream(20) });
            document.querySelector('main').prepend(video);
            return video;
        };
        tVideo('t-scripted', false).play().catch(() => {});
        NDS.Accessibility.open();
        await new Promise((r) => setTimeout(r, 1200));
        document.querySelectorAll('[data-accessibility-panel] .nds-accordion-btn')[1].click();
        await new Promise((r) => setTimeout(r, 700));
        return !document.getElementById('t-scripted').paused;
    });
    // A real press on the tile: the browser counts it as the visitor's for 5 seconds, and a video starts within them.
    await page.locator('[data-accessibility-panel] [data-a11y-mode="reduce-motion"]').click();
    const media = await page.evaluate(async () => {
        const late = tVideo('t-late', true);
        await new Promise((r) => setTimeout(r, 1200));
        const button = Object.assign(document.createElement('button'), { id: 't-play', textContent: 'Play', onclick: () => late.play() });
        document.querySelector('main').prepend(button);
        NDS.Accessibility.close();
        await new Promise((r) => setTimeout(r, 600));
        return { scripted: document.getElementById('t-scripted').paused, late: late.paused };
    });
    await page.click('#t-play');
    await page.waitForTimeout(500);
    const pressed = await page.evaluate(() => !document.getElementById('t-late').paused);
    note(before && media.scripted && media.late && pressed, 'Pause Motion stops media that starts by itself, and a press plays it', JSON.stringify({ before, ...media, pressed }));

    // The thick outline, on a link, a button and a field; text at 200% never scrolls the page sideways.
    await page.evaluate(() => {
        NDS.Accessibility.reset();
        NDS.Accessibility.toggleMode('strong-focus');
        document.getElementById('t-link').parentElement.insertAdjacentHTML('afterend', '<button class="nds-btn nds-primary" id="t-button"><span class="nds-label">Go</span></button><div class="nds-form-container"><div class="nds-form-control"><input type="text" id="t-field"></div></div>');
    });
    const rings = [];
    for (const id of ['t-link', 't-button', 't-field']) {
        await page.keyboard.press('Shift');
        await page.focus('#' + id);
        rings.push(await page.evaluate(() => { const el = document.activeElement; return [el, el.closest('.nds-form-control')].some((e) => e && getComputedStyle(e).outlineStyle === 'solid' && parseFloat(getComputedStyle(e).outlineWidth) >= 4); }));
    }
    note(rings.every(Boolean), 'Keyboard Outline draws a thick ring on a link, a button and a field', rings.join(', '));
    const wide = [];
    for (const width of [1280, 360]) {
        await page.setViewportSize({ width, height: 800 });
        wide.push(await page.evaluate(async () => {
            NDS.Accessibility.reset();
            NDS.Accessibility.cycleSetting('font-step', [0, 4]);
            await new Promise((r) => setTimeout(r, 300));
            return [parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--user-font-scale')), document.documentElement.scrollWidth - innerWidth];
        }));
    }
    // The home hero grows with its text instead of cutting it.
    const home = await freshPage();
    await home.setViewportSize({ width: 320, height: 640 });
    await home.goto(URL.replace('foundations/tokens.html', 'index.html'), { waitUntil: 'networkidle' });
    const cut = await home.evaluate(async () => {
        await NDS.loadBundle('accessibility');
        const labels = [...document.querySelectorAll('main .nds-btn > .nds-label')];
        const sizes = () => labels.map((el) => parseFloat(getComputedStyle(el).fontSize));
        const before = sizes();
        NDS.Accessibility.cycleSetting('font-step', [0, 4]);
        await new Promise((r) => setTimeout(r, 600));
        const twice = sizes().filter((size, at) => Math.abs(size / before[at] - 2) > 0.02).length;
        const hero = document.querySelector('.nds-hero-section').getBoundingClientRect();
        const cut = [...document.querySelectorAll('.nds-hero-section :is(h1, h2, p)')].map((el) => el.getBoundingClientRect())
            .filter((r) => r.width && r.left < innerWidth && r.right > 0 && (r.top < hero.top || r.bottom > hero.bottom)).length;
        const name = document.querySelector('.nds-main-nav .nds-brand-name');
        const text = document.createRange();
        text.selectNodeContents(name.firstChild);
        const [box, line, bar] = [name, text, name.closest('.nds-main-nav')].map((el) => el.getBoundingClientRect());
        const isWhole = line.left >= box.left - 1 && line.right <= box.right + 1 && box.top >= bar.top && box.bottom <= bar.bottom;
        return { cut, labels: labels.length, twice, isWhole };
    });
    note(cut.cut === 0, 'at 200% the hero grows with its text', `${cut.cut} cut`);
    note(cut.isWhole, 'at 200% a phone shows the whole site name');
    // Motor Impaired: a Swiper dot stays a dot, and the box around it takes the press.
    const dot = await home.evaluate(async () => {
        NDS.Accessibility.toggleMode('motor-impaired');
        await new Promise((r) => setTimeout(r, 300));
        const [first, second] = [...document.querySelectorAll('.nds-hero-section .nds-bullet')];
        first.scrollIntoView({ block: 'center' });
        const [a, b] = [first, second].map((el) => el.getBoundingClientRect());
        const y = a.y + a.height / 2;
        const isHit = [-22, 22].every((off) => document.elementFromPoint(a.x + a.width / 2, y + off) === first);
        NDS.Accessibility.toggleMode('motor-impaired');
        return { size: a.width, pitch: Math.abs(b.x - a.x), isHit };
    });
    note(dot.size <= 16 && dot.pitch >= 32 && dot.isHit, 'Motor Impaired keeps a Swiper dot small and its press area large', JSON.stringify(dot));
    await home.goto(URL.replace('foundations/tokens.html', 'components/accordion.html'), { waitUntil: 'networkidle' });
    const over = await home.evaluate(async () => {
        await NDS.loadBundle('accessibility');   // the saved 200% applies
        await new Promise((r) => setTimeout(r, 600));
        const heads = [...document.querySelectorAll('main .nds-accordion-btn')].filter((el) => el.checkVisibility());
        return { heads: heads.length, over: heads.filter((el) => el.querySelector('.nds-accordion-title').offsetHeight > el.offsetHeight).length };
    });
    note(over.heads > 0 && over.over === 0, 'at 200% an accordion header holds its whole title', JSON.stringify(over));
    note(cut.labels > 0 && cut.twice === 0, 'the text scale reaches a button once', `${cut.twice} of ${cut.labels} off`);
    await home.close();
    note(wide.every(([scale, over]) => scale === 2 && over <= 0), 'text at 200% keeps the page in its width', JSON.stringify(wide));
    await page.setViewportSize({ width: 1280, height: 800 });

    // The mask's own buttons grow too, and an icon-only button keeps its shape with large text.
    const mask = await page.evaluate(async () => {
        NDS.Accessibility.reset();
        NDS.Accessibility.toggleMode('reading-mask');
        NDS.Accessibility.toggleMode('motor-impaired');
        NDS.Accessibility.cycleSetting('font-step', [0, 4]);
        await new Promise((r) => setTimeout(r, 300));
        const sizes = [...document.querySelectorAll('.nds-a11y-mask-controls button:not([data-action="grab"]), .nds-fab.nds-circle')].filter((el) => el.checkVisibility()).map((el) => [el.offsetWidth, el.offsetHeight]);
        NDS.Accessibility.reset();
        return sizes;
    });
    note(mask.length > 3 && mask.every(([w, h]) => w >= 48 && w === h), 'Motor Impaired enlarges the reading mask\'s buttons, and round buttons stay round', JSON.stringify(mask));

    const small = await page.evaluate(() => {
        NDS.Accessibility.toggleMode('motor-impaired');
        return { alone: Math.min(...[...document.querySelectorAll('.nds-footer-link, .nds-breadcrumb a')].filter((a) => a.checkVisibility()).map((a) => a.offsetHeight)), inText: document.getElementById('t-link').offsetHeight };
    });
    note(small.alone >= 48 && small.inText < 48, 'Motor Impaired enlarges links that stand alone', JSON.stringify(small));
    await page.close();
}

await browser.close();
server.kill();
console.log(fails.length ? `\n${fails.length} FAILED:\n  ${fails.join('\n  ')}` : '\nall checks passed');
process.exit(fails.length ? 1 : 0);
