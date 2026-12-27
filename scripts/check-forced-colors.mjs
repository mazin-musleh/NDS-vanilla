// Windows contrast themes (forced colors) erase background colors and gradients. On every component page:
// a shape drawn only by its fill, icons included, must still differ from what is behind it, in a light and
// a dark theme (Windows also reports "more contrast" then); a checkbox and a radio must be the browser's own; a selected button must not look like the rest.
//   node scripts/check-forced-colors.mjs [components/x.html …]   SITE=<base url>; needs the dev server
import { launch } from './lib/browser.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const BASE = (process.env.SITE || 'http://localhost:4002/NDS-vanilla').replace(/\/?$/, '/');
const args = process.argv.slice(2);
// A page's own permalink wins over its file name (ar/guides/get-started.md is /ar/guides/get-started/).
const getUrl = (dir, f) => readFileSync(join(ROOT, dir, f), 'utf8').match(/^permalink:\s*\/?(\S+)/m)?.[1] ?? `${dir}/${f.replace('.md', '.html')}`;
const pages = args.length ? args : ['components', 'ui-shell'].flatMap((dir) => readdirSync(join(ROOT, dir))
    .filter((f) => f.endsWith('.md')).map((f) => getUrl(dir, f)));
// Decoration, or the same color as behind on purpose: the alert's stripe (its icon and border stay),
// the symbol cut out of a filled status disc, a done step's all-solid dot, the docs' own
// color samples, the thin rail beside a submenu and under a tab list.
const FINE = /nds-alert.*::after|^i\.nds-icon.*::after < nds-feedback-icon|nds-stepper-circle::before|nds-doc-swatch|^ul::before|nds-tab-list-container.*::after/;

function scan() {
    const visible = (c) => !/^(transparent|rgba\(\d+, \d+, \d+, 0\))$/.test(c);
    const luminance = (c) => {
        const [r, g, b] = c.match(/[\d.]+/g).map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    // Near the same counts as gone: a kept NDS black on a theme's dark gray. A line this faint in the normal look is decoration.
    const same = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05) < 1.3; };
    const out = [];
    for (const el of document.querySelectorAll('main *, header *, footer *, .nds-fab, .nds-fab *')) {
        if (!el.checkVisibility() || el.closest('pre, code, svg, iframe')) continue;
        for (const pseudo of [null, '::before', '::after']) {
            const c = getComputedStyle(el, pseudo);
            if (pseudo ? !/^"\s*"$/.test(c.content) : el.childElementCount || el.textContent.trim()) continue;
            if (!visible(c.backgroundColor) || +c.opacity === 0) continue;
            const box = el.getBoundingClientRect();
            if (!((pseudo ? parseFloat(c.width) : box.width) >= 1 && (pseudo ? parseFloat(c.height) : box.height) >= 1)) continue;
            if (['Top', 'Right', 'Bottom', 'Left'].some((s) => parseFloat(c[`border${s}Width`]) && c[`border${s}Style`] !== 'none')) continue;
            let behind = 'rgb(255, 255, 255)';
            for (let p = pseudo ? el : el.parentElement; p; p = p.parentElement) {
                const bg = getComputedStyle(p).backgroundColor;
                if (visible(bg)) { behind = bg; break; }
            }
            const names = [...el.classList].filter((k) => !/^hgi|nds-hgi/.test(k)).slice(0, 2);
            out.push({ part: [el.tagName.toLowerCase(), ...names].join('.') + (pseudo || '') + ' < ' + String(el.parentElement.className).split(' ').slice(0, 2).join('.'),
                gone: same(c.backgroundColor, behind) });
        }
    }
    // SVG keeps its own colors, so its words must be readable on the theme's background (a pie label sits on its slice).
    for (const text of document.querySelectorAll('main svg text:not(.nds-chart-pie-label)')) {
        if (text.checkVisibility()) out.push({ part: 'svg words < ' + (text.closest('[class*="nds-"]:not(svg *)')?.classList[0] || ''), gone: same(getComputedStyle(text).fill, getComputedStyle(document.body).backgroundColor) });
    }
    const drawn = [...document.querySelectorAll('.nds-checkbox-input, .nds-radio-input')].some((i) => getComputedStyle(i).appearance === 'none');
    const plain = [...document.querySelectorAll('main .nds-btn-group .nds-btn[data-state~="selected"]:not(.nds-indicator, .nds-tab)')]
        .some((b) => [...b.parentElement.children].some((o) => o !== b && !o.matches('[data-state]') && getComputedStyle(o).backgroundColor === getComputedStyle(b).backgroundColor));
    return { out, drawn, plain };
}

if (!(await fetch(BASE).catch(() => null))) { console.error(`Dev server not reachable at ${BASE}`); process.exit(1); }
const browser = await launch();
const found = new Map();
const add = (what, page) => (found.get(what) || found.set(what, new Set()).get(what)).add(page);
let parts = 0;
const look = async (page, options) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', ...options });
    try {
        const tab = await context.newPage();
        const res = await tab.goto(BASE + page);
        if (!res.ok()) return null;
        await tab.waitForTimeout(900);
        await tab.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 900) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 25)); } });
        return await tab.evaluate(scan);
    } finally { await context.close(); }
};
const queue = [...pages];
await Promise.all(Array.from({ length: 5 }, async () => {
    while (queue.length) {
        const page = queue.shift();
        try {
            const [normal, ...themes] = await Promise.all([{}, ...['light', 'dark'].map((colorScheme) => ({ forcedColors: 'active', contrast: 'more', colorScheme }))].map((o) => look(page, o)));
            if (!normal) { add('page did not load', page); continue; }
            const shown = new Set(normal.out.filter((p) => !p.gone).map((p) => p.part));
            for (const forced of themes) {
                parts += forced.out.length;
                for (const p of forced.out) if (p.gone && shown.has(p.part) && !FINE.test(p.part)) add(`gone: ${p.part}`, page);
                if (forced.drawn) add('a checkbox or radio is still drawn by NDS', page);
                if (forced.plain) add('a selected button looks like the others', page);
            }
        } catch (e) { add(`error: ${e.message.split('\n')[0]}`, page); }
    }
}));
await browser.close();
for (const [what, where] of [...found].sort()) console.log(`FAIL  ${what}  (${where.size}: ${[...where].slice(0, 3).join(', ')})`);
console.log(`${pages.length} pages, ${parts} filled parts in forced colors, ${found.size} findings`);
process.exit(found.size || !parts ? 1 : 0);
