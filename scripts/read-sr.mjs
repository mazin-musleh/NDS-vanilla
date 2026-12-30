// What a screen reader is given for one part, in reading order, English beside Arabic: at load
// and after each step. It prints, a reader judges (skill nds-sr); it is not a
// real screen reader. `!` marks a control whose visible text its name leaves out.
//   node scripts/read-sr.mjs <page.html> --at <selector> [--press <selector> | --key <key>]…
//   --press takes Playwright selectors, inside --at first, then on the page (a portaled menu)
//   OLD_JS=<dir> serves the bundles in <dir> instead; SITE=<base url>. Needs the dev server. Chromium only.
import { launch, cdp } from './lib/browser.mjs';

const BASE = (process.env.SITE || 'http://localhost:4002/NDS-vanilla').replace(/\/?$/, '/');
const OLD_JS = process.env.OLD_JS;
const [path, ...args] = process.argv.slice(2);
const steps = [];
let at;
for (let i = 0; i < args.length; i += 2) {
    const kind = args[i].slice(2), value = args[i + 1];
    if (!['at', 'press', 'key'].includes(kind) || !value) { console.error(`bad argument: ${args[i]}`); process.exit(2); }
    if (kind === 'at') at = value; else steps.push({ kind, value });
}
if (!path || !at) { console.error('usage: read-sr.mjs <page.html> --at <selector> [--press <selector> | --key <key>]…'); process.exit(2); }

const STATES = ['disabled', 'expanded', 'hasPopup', 'pressed', 'checked', 'selected', 'invalid', 'required', 'modal', 'valuetext'];
const CONTROLS = /^(button|link|tab|menuitem.*|option|switch|checkbox|radio)$/;

const browser = await launch();

async function read(lang) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    if (OLD_JS) await page.route('**/assets/js/*.min.js*', (r) =>
        r.fulfill({ path: `${OLD_JS}/${new URL(r.request().url()).pathname.split('/').pop()}`, contentType: 'text/javascript' }));
    // <html> takes its language before any script reads it.
    await page.route(BASE + path, async (route) => {
        const response = await route.fetch();
        const body = (await response.text()).replace(/<html\b[^>]*>/i, (tag) =>
            tag.replace(/\s(lang|dir)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '').replace(/\s*>$/, ` lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">`));
        await route.fulfill({ response, body });
    });
    await page.goto(BASE + path, { waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.hasAttribute('data-nds-loaded') && document.documentElement.hasAttribute('data-nds-i18n'));
    await page.evaluate(() => {
        window.__said = [];
        new MutationObserver((records) => {
            const regions = new Set(records.map(({ target }) =>
                (target.nodeType === 1 ? target : target.parentElement)?.closest('[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"]')));
            for (const region of regions) if (region?.textContent.trim()) window.__said.push(region.textContent.trim().replace(/\s+/g, ' '));
        }).observe(document.body, { subtree: true, childList: true, characterData: true });
    });
    const part = page.locator(at).first();
    await part.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    const client = await cdp(page);
    await client.send('Accessibility.enable');

    const domInfo = async (backendNodeId) => {
        // CSS-generated text (::before) is read aloud with no DOM node behind it.
        if (!backendNodeId) return { text: '' };
        const { object } = await client.send('DOM.resolveNode', { backendNodeId });
        const { result } = await client.send('Runtime.callFunctionOn', {
            objectId: object.objectId, returnByValue: true,
            functionDeclaration: 'function () { const e = this.nodeType === 1 ? this : this.parentElement; return { text: (e.innerText || "").trim(), current: e.getAttribute("aria-current"), focused: e === document.activeElement }; }',
        });
        return result.value;
    };

    async function snapshot() {
        const handle = await part.elementHandle();
        await handle.evaluate((el) => { window.__part = el; });
        const { result } = await client.send('Runtime.evaluate', { expression: 'window.__part' });
        const { node: rootNode } = await client.send('DOM.describeNode', { objectId: result.objectId });
        const { nodes } = await client.send('Accessibility.getFullAXTree');
        const byId = new Map(nodes.map((n) => [n.nodeId, n]));
        const lines = [];
        const walk = async (node, depth, parentName) => {
            if (!node) return;
            const role = node.role?.value, name = (node.name?.value || '').trim();
            let next = depth;
            // A control's name already holds its text, and so may a parent's: text is not read twice.
            const leaf = !node.ignored && CONTROLS.test(role);
            const repeats = role === 'StaticText' && name === parentName;
            if (!node.ignored && !repeats && !/^(InlineTextBox|LineBreak|ListMarker|none|generic)$/.test(role) && !(role === 'StaticText' && !name)) {
                const info = await domInfo(node.backendDOMNodeId);
                const words = [role === 'StaticText' ? 'text' : role];
                for (const { name: key, value } of node.properties || []) {
                    if (!STATES.includes(key) || value.value === undefined || value.value === '') continue;
                    if (key === 'expanded' || value.value !== false && value.value !== 'false') words.push(value.value === true ? key : `${key}=${value.value}`);
                }
                if (role !== 'StaticText' && info.current && info.current !== 'false') words.push(`current=${info.current}`);
                if (role !== 'StaticText' && info.focused) words.push('FOCUS');
                if (node.value?.value) words.push(`value "${node.value.value}"`);
                if (node.description?.value) words.push(`description "${node.description.value}"`);
                const flat = (s) => s.replace(/\s+/g, ' ').toLowerCase();
                const missed = CONTROLS.test(role) && info.text && !flat(name).includes(flat(info.text));
                lines.push(`${missed ? '!' : ' '} ${'  '.repeat(depth)}"${name}" ${words.join(', ')}${missed ? ` — shows "${flat(info.text)}"` : ''}`);
                next++;
            }
            if (!leaf) for (const id of node.childIds || []) await walk(byId.get(id), next, node.ignored ? parentName : name);
        };
        await walk(nodes.find((n) => n.backendDOMNodeId === rootNode.backendNodeId), 0, '');
        const said = await page.evaluate(() => window.__said.splice(0));
        return [...(lines.length ? lines : ['  (nothing is read)']), ...said.map((s) => `  announced: "${s}"`)];
    }

    const shots = [await snapshot()];
    for (const { kind, value } of steps) {
        if (kind === 'key') await page.keyboard.press(value);
        else {
            const inside = part.locator(value).first();
            await (await inside.count() ? inside : page.locator(value).first()).click();
        }
        await page.waitForTimeout(500);
        shots.push(await snapshot());
    }
    await context.close();
    return shots;
}

try {
    const [en, ar] = await Promise.all([read('en'), read('ar')]);
    en.forEach((lines, i) => {
        console.log(`\n=== ${i ? `${steps[i - 1].kind} ${steps[i - 1].value}` : 'at load'}`);
        console.log(`-- en\n${lines.join('\n')}\n-- ar\n${ar[i].join('\n')}`);
    });
} finally { await browser.close(); }
