// Does NDS.init.destroy(container) release every component instance inside it, and leave
// the markup re-initializable?
//
// The mirror of check-refresh.mjs. refresh() re-scans what stays; destroy() releases what
// leaves. Three failure modes, all silent in a browser:
//   MISS      an instance inside the container is never destroyed, so its listeners,
//             observers and pooled subscribers outlive the DOM they point at.
//   ONE-WAY   destroy() leaves a backref or a blocking stamp on, so the same markup can never be
//             re-claimed — fatal for a framework route that mounts the view again.
//   THROW     one component's destroy explodes and takes the rest of the walk with it.
// And a fourth, in time: LATE, a mount() still waiting for its bundles starts the view after its destroy().
//
// Drives a real page — components/filter.html — and destroys a CLONE of its own demo
// markup, so the harness cannot drift from canon. Then manage-records for the relocated
// node (FAB), an open menu in the top layer and an open modal, then a breadth sweep over every doc and
// example page with a coverage line for the registry components no page exercised.
//
//   node scripts/check-init-destroy.mjs [baseUrl]
// Defaults to the dev server. Start it with `bundle exec jekyll serve` if it is down.
import { launch } from './lib/browser.mjs';
import { readdirSync } from 'node:fs';

const BASE = (process.argv[2] || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');

const probe = await fetch(`${BASE}/components/filter.html`).catch(() => null);
if (!probe?.ok) {
    console.error(`cannot reach ${BASE} — is the dev server up? (bundle exec jekyll serve)`);
    process.exit(2);
}

const browser = await launch();
const page = await browser.newPage();
const pageErrors = [];
page.on('pageerror', (e) => pageErrors.push(e.message));
await page.setViewportSize({ width: 1400, height: 1000 });
await page.goto(`${BASE}/components/filter.html`, { waitUntil: 'networkidle' });
await page.evaluate(() => window.NDS.loadBundle('delegated').catch(() => {}));
await new Promise((r) => setTimeout(r, 1200));

const report = await page.evaluate(async () => {
    const out = [];
    const ok = (name, pass, detail = '') => out.push({ name, pass, detail: String(detail) });
    const settle = () => new Promise((r) => setTimeout(r, 300));

    ok('NDS.init.destroy is exposed', typeof NDS.init.destroy === 'function', typeof NDS.init.destroy);

    // The page's canon block (#filter-bar): toolbar + list, as markup text.
    const tpl = document.createElement('template');
    tpl.innerHTML = document.getElementById('filter-bar')?.textContent || '';
    const srcToolbar = tpl.content.querySelector('.nds-toolbar');
    const srcGrid = tpl.content.getElementById('flt-items');
    if (!srcToolbar || !srcGrid) return [{ name: 'fixture present', pass: false, detail: '#filter-bar canon block not found' }];

    // LATE: a route left before its mount() ends. The view, or a part around it, is destroyed first.
    const makeView = (id) => {
        const box = document.createElement('div');
        const inner = box.appendChild(document.createElement('div'));
        inner.append(srcToolbar.cloneNode(true), srcGrid.cloneNode(true));
        inner.querySelectorAll('[data-filter-target]').forEach((el) => el.setAttribute('data-filter-target', id));
        inner.querySelector('#flt-items').id = id;
        document.querySelector('main').append(box);
        return { box, inner, isStarted: () => [...inner.querySelectorAll('*')].some((el) => Object.keys(el).some((key) => key.startsWith('nds') && el[key]?.destroy)) };
    };
    const left = makeView('lateLeft'), around = makeView('lateAround'), again = makeView('lateAgain'), beside = makeView('lateBeside');
    const mounts = [NDS.init.mount(left.inner), NDS.init.mount(around.inner), NDS.init.mount(again.inner), NDS.init.mount(beside.inner)];
    NDS.init.destroy(left.inner);
    NDS.init.destroy(around.box);
    // Off the page, as a framework leaves them: what stays on it is started by any later pass.
    left.box.remove();
    around.box.remove();
    const markup = [left, around].map(({ inner }) => inner.outerHTML);
    NDS.init.destroy(again.inner);
    mounts.push(NDS.init.mount(again.inner));   // React StrictMode: mount, destroy, mount
    await Promise.all(mounts);
    await settle();
    ok('late: a view destroyed before its mount ends never starts', !left.isStarted() && left.inner.outerHTML === markup[0]);
    ok('late: nor one whose parent was destroyed', !around.isStarted() && around.inner.outerHTML === markup[1]);
    ok('late: mounted again after that, it starts', again.isStarted());
    ok('late: the view beside them starts', beside.isStarted());
    // A filter builds its slider as it starts, and core hears of it a microtask later. A view that leaves in
    // between: the late news must not start a slider that is off the page.
    const gone = document.createElement('div');
    document.querySelector('main').append(gone);
    gone.innerHTML = '<div><div class="nds-slider-container nds-form-container"><div class="nds-form-control"><input type="range" class="nds-slider" min="0" max="9" value="3"></div></div></div>';
    gone.remove();
    await settle();
    const slider = gone.querySelector('.nds-slider-container');
    ok('late: a slider added and gone in one step never starts', !slider.hasAttribute('data-nds-slider-initialized'), slider.getAttributeNames().join(' '));
    [left, around, again, beside].forEach(({ box }) => { NDS.init.destroy(box); box.remove(); });

    // A whole view: toolbar and grid together, the shape a framework route unmounts.
    const host = document.createElement('div');
    host.append(srcToolbar.cloneNode(true), srcGrid.cloneNode(true));
    host.querySelectorAll('[data-filter-target]').forEach(el => el.setAttribute('data-filter-target', 'destroyView'));
    host.querySelectorAll('[data-nds-filter-initialized], [data-paged-initialized]').forEach(el => {
        el.removeAttribute('data-nds-filter-initialized');
        el.removeAttribute('data-paged-initialized');
    });
    const grid = host.querySelector('#flt-items');
    grid.id = 'destroyView';
    grid.removeAttribute('data-auto-pagination');
    document.body.appendChild(host);

    NDS.init.refresh(host);
    await settle();

    const backrefs = () => [host, ...host.querySelectorAll('*')]
        .flatMap(el => Object.keys(el).filter(k => k.startsWith('nds') && typeof el[k]?.destroy === 'function'));

    const before = backrefs();
    // destroyEach components keep no backref (the filter's fee slider); destroy() counts them by stamp.
    const eachOwned = NDS.init.components
        .filter((c) => c.destroyEach && c.selector)
        .flatMap((c) => [...host.querySelectorAll(c.destroySelector || c.selector)])
        .filter((el) => !Object.keys(el).some((k) => k.startsWith('nds') && typeof el[k]?.destroy === 'function')
            && el.getAttributeNames().some((n) => n.startsWith('data-nds-') && n.endsWith('-initialized')));
    ok('setup: the view holds live instances', before.length > 0, before.join(', ') || 'none');
    ok('setup: filter claimed the view', !!NDS.Filter.getByTarget('destroyView'));
    ok('setup: init stamps present', host.querySelectorAll('[data-nds-filter-initialized]').length > 0,
        `${host.querySelectorAll('[data-nds-filter-initialized]').length} stamped`);

    const count = NDS.init.destroy(host);
    await settle();

    ok('destroy reports what it released', count === before.length + eachOwned.length,
        `returned ${count}, found ${before.length} backref + ${eachOwned.length} stamped`);
    ok('no instance left behind', backrefs().length === 0, backrefs().join(', ') || 'clean');
    ok('deregistered from the filter target map', NDS.Filter.getByTarget('destroyView') === null,
        NDS.Filter.getByTarget('destroyView')?.targetId || 'null');
    // The filter's stamp is the skeleton gate: it stays, or the skeleton returns over a kept view.
    ok('the filter stamp stays, so no skeleton returns', host.querySelectorAll('[data-nds-filter-initialized]').length > 0,
        `${host.querySelectorAll('[data-nds-filter-initialized]').length} stamped`);

    // Idempotent: a second destroy on the same subtree must be a quiet no-op.
    ok('second destroy is a no-op', NDS.init.destroy(host) === 0);

    // Re-mountable: the same markup must come back to life.
    NDS.init.refresh(host);
    await settle();
    ok('the view re-initializes after destroy', !!NDS.Filter.getByTarget('destroyView'));
    ok('re-init rebuilt the instances', backrefs().length > 0, backrefs().join(', ') || 'none');

    // The un-destroyed unmount (field report nds-test-app-7 F7): a framework view
    // removed WITHOUT NDS.init.destroy() left a detached instance squatting the target
    // id, so the remount was skipped forever and the crit hold kept it hidden.
    const stale = NDS.Filter.getByTarget('destroyView');
    host.remove(); // no destroy() — that is the whole point
    const remount = host.cloneNode(true);
    remount.querySelectorAll('[data-nds-filter-initialized], [data-paged-initialized]').forEach(el => {
        el.removeAttribute('data-nds-filter-initialized');
        el.removeAttribute('data-paged-initialized');
    });
    document.body.appendChild(remount);
    NDS.init.refresh(remount);
    await settle();

    const claimed = NDS.Filter.getByTarget('destroyView');
    ok('remount after an un-destroyed unmount is claimed', !!claimed && claimed !== stale,
        !claimed ? 'null' : claimed === stale ? 'the detached instance still holds the id' : 'fresh instance');
    ok('remount is stamped, so the crit hold releases',
        remount.querySelectorAll('[data-nds-filter-initialized]').length > 0,
        `${remount.querySelectorAll('[data-nds-filter-initialized]').length} stamped`);

    NDS.init.destroy(remount);
    remount.remove();

    // A container with nothing initialized inside it must not throw or over-report.
    const bare = document.createElement('div');
    bare.innerHTML = '<p>plain markup</p>';
    document.body.appendChild(bare);
    ok('empty container returns 0', NDS.init.destroy(bare) === 0);
    bare.remove();

    return out;
});

// ═══ page 2: reach ═══════════════════════════════════════════════════════════
// The filter fixture proves the contract on one component. This proves the walk is not
// filter-shaped: manage-records composes eight components over one table, so destroying
// the whole page must release every distinct backref type and leave no stamp but the skeleton gates.
const records = await browser.newPage();
records.on('pageerror', (e) => pageErrors.push(`manage-records: ${e.message}`));
await records.setViewportSize({ width: 1400, height: 1000 });
await records.goto(`${BASE}/examples/manage-records.html`, { waitUntil: 'networkidle' });
await records.evaluate(() => Promise.all([
    window.NDS.loadBundle('delegated').catch(() => {}),
    ...['extras', 'editor', 'chart', 'code'].map((b) => window.NDS.loadBundle(b).catch(() => {})),
]));
await new Promise((r) => setTimeout(r, 1500));

report.push(...await records.evaluate(async () => {
    const out = [];
    const ok = (name, pass, detail = '') => out.push({ name, pass, detail: String(detail) });

    const kinds = () => new Set([document.body, ...document.body.querySelectorAll('*')]
        .flatMap(el => Object.keys(el).filter(k => k.startsWith('nds') && typeof el[k]?.destroy === 'function')));

    const before = kinds();
    ok('setup: the page composes several component types', before.size >= 3, [...before].join(', '));

    // Fab is the one component that MOVES its element out of the view that authored it,
    // so a scan of that view can never find it again. Prove the round trip, not just the
    // stamp: docked before, back where it was authored after, and hidden as it shipped.
    const fab = document.querySelector('.nds-fab-dock .nds-fab');
    const fabOrigin = fab && NDS.getHome(fab);
    // Direct parent, not contains(): this page authors its FAB straight in <body>, and the
    // dock lives in <body> too, so containment reads true in both states.
    ok('setup: a FAB is docked away from its origin', !!fab && !!fabOrigin && fab.parentElement !== fabOrigin,
        fab?.parentElement?.className || 'no docked FAB on this page');

    // An open menu sits in the top layer: destroying its view must take it out, or it is a
    // click-eating overlay nothing owns. Scoped to one cell, so the page-wide destroy below
    // still has work to do.
    const dm = document.querySelector('td .nds-dropmenu');
    const dmHost = dm?.closest('td');
    if (dm) {
        dm.querySelector('.nds-dropmenu-trigger').click();
        await new Promise((r) => setTimeout(r, 350));
        const menu = NDS.Dropmenu.getMenu(dm);
        ok('setup: an open menu in the top layer, inside its cell',
            !!menu && menu.matches(':popover-open') && dmHost.contains(menu),
            menu ? 'popover-open ' + menu.matches(':popover-open') : 'no menu resolved');

        NDS.init.destroy(dmHost);
        await new Promise((r) => setTimeout(r, 350));
        ok('the menu left the top layer', !menu.matches(':popover-open'));
        ok('the menu is hidden again, as it shipped',
            menu.hasAttribute('hidden') && !menu.hasAttribute('popover'),
            menu.outerHTML.slice(0, 60));
        ok('no menu is left in the top layer', !document.querySelector('.nds-dropmenu-menu:popover-open'),
            `${document.querySelectorAll('.nds-dropmenu-menu:popover-open').length} left`);

        // Two-way, and it re-arms the instance for the page-wide destroy below.
        NDS.init.refresh(dmHost);
        await new Promise((r) => setTimeout(r, 300));
        ok('the dropmenu re-initializes after destroy', !!dm.ndsDropmenu,
            dm.hasAttribute('data-nds-dropmenu-initialized') ? 'stamped' : 'not stamped');
    } else {
        ok('setup: an open menu in the top layer, inside its cell', false, 'no dropmenu in a table cell');
    }

    const count = NDS.init.destroy(document.body);
    await new Promise((r) => setTimeout(r, 300));

    ok('destroy released every type', kinds().size === 0, [...kinds()].join(', ') || 'clean');
    ok('destroy reported a matching count', count >= before.size, `returned ${count} for ${before.size} types`);
    // Every stamp the page carries, not a hand-picked few: a destroy() that releases its
    // listeners but keeps its stamp is one-way, and the view can never mount again.
    // These keep theirs on purpose: the stamp is the skeleton gate, and the backref says what is live.
    const gates = ['accordion', 'breadcrumb', 'editor', 'filter', 'pagination', 'stepper'].map((name) => `data-nds-${name}-initialized`);
    const stamps = () => [...document.querySelectorAll('*')]
        .flatMap(el => [...el.attributes].map(a => a.name).filter(n => /^data-nds-.*-initialized$/.test(n) && !gates.includes(n)));
    ok('no init stamp survives but the skeleton gates', stamps().length === 0, [...new Set(stamps())].join(', ') || 'clean');

    ok('the FAB went back to where it was authored', !fab || fab.parentElement === fabOrigin, fab?.parentElement?.className || 'n/a');
    ok('the FAB is hidden again, as it shipped', !fab || fab.hasAttribute('hidden'), fab?.outerHTML.slice(0, 60) || 'n/a');
    ok('the docks we created are gone', document.querySelectorAll('.nds-fab-dock').length === 0,
        `${document.querySelectorAll('.nds-fab-dock').length} left`);
    ok('the page-level FAB runtime is released', !document.querySelector('.nds-fab-sentinel')
        && !document.documentElement.hasAttribute('data-fab-tucked'));

    // An open modal is the worst thing to leave behind: the page behind it is inert and
    // scroll-locked, and the element that could close it has been removed.
    const modal = document.querySelector('.nds-modal');
    if (modal) {
        NDS.Modal.open(modal);
        await new Promise((r) => setTimeout(r, 250));
        ok('setup: the modal locked the page', NDS.Modal.isOpen() && !!document.body.style.top,
            `open=${NDS.Modal.isOpen()} bodyTop=${document.body.style.top || 'none'}`);

        NDS.init.destroy(document.body);
        await new Promise((r) => setTimeout(r, 250));
        ok('destroy released the open modal', !NDS.Modal.isOpen());
        ok('the scroll lock is released', !document.body.style.top, document.body.style.top || 'clear');
        ok('the dialog is closed', !modal.open);
    } else {
        ok('setup: the modal locked the page', false, 'no .nds-modal on this page');
    }

    // Mounting again must work after a full teardown: the shared runtime rebuilds itself.
    NDS.init.refresh(document.body);
    await new Promise((r) => setTimeout(r, 300));
    ok('a FAB routes again after teardown', !fab || !!document.querySelector('.nds-fab-dock .nds-fab'),
        document.querySelector('.nds-fab-dock .nds-fab')?.className || 'none re-docked');

    return out;
}));

// ═══ sweep: breadth ══════════════════════════════════════════════════════════
// The two fixtures above prove the contract in depth on the components they compose.
// This proves it in BREADTH: every doc and example page, the same three questions —
// did destroy release everything, did any stamp survive, does the page mount again —
// plus a coverage line naming the registry components no page exercised. The page list
// is read from the repo, so a component that ships with a doc page joins the sweep on
// its own; it is not a hand-picked list that goes stale.
const pageList = (dir) => readdirSync(new URL(`../${dir}/`, import.meta.url))
    .filter((f) => f.endsWith('.md'))
    .map((f) => `${dir}/${f.replace(/\.md$/, '.html')}`);
const PAGES = [...pageList('components'), ...pageList('examples'), 'index.html', 'playground.html'];
// Instances a page SCRIPT made with create(): refresh() re-runs registry inits only, so the
// script that made one re-makes it.
const SCRIPT_CREATED = { 'examples/open-data.html': ['ndsChart'] };

const results = [];
const queue = [...PAGES];

async function sweepOne(tab, errs, path) {
    await tab.goto(`${BASE}/${path}`, { waitUntil: 'networkidle' });
    await tab.evaluate(() => Promise.all([
        window.NDS.loadBundle('delegated').catch(() => {}),
        ...['extras', 'editor', 'chart', 'code'].map((b) => window.NDS.loadBundle(b).catch(() => {})),
    ]));
    await new Promise((r) => setTimeout(r, 900));

    const live = await tab.evaluate(() => NDS.init.components
        // Markup a code sample shows is never initialized (the init pass skips it), so it
        // is not coverage either — same exclusion the pass itself uses.
        .filter((c) => c.selector && [...document.querySelectorAll(c.selector)].some((el) => !el.closest('code')))
        .map((c) => c.name));

    // Only teardown-time errors count. A demo that throws on its own is a different bug.
    errs.length = 0;
    const r = await tab.evaluate(async () => {
        const kinds = () => [...new Set([document.body, ...document.body.querySelectorAll('*')]
            .flatMap((el) => Object.keys(el).filter((k) => k.startsWith('nds') && typeof el[k]?.destroy === 'function')))];
        const stamps = () => [...new Set([...document.querySelectorAll('*')]
            .flatMap((el) => [...el.attributes].map((a) => a.name).filter((n) => /^data-nds-.*-initialized$/.test(n))))];

        const before = kinds();
        NDS.init.destroy(document.body);
        await new Promise((res) => setTimeout(res, 250));
        const leftKinds = kinds();
        const leftStamps = stamps();

        NDS.init.refresh(document.body);
        await new Promise((res) => setTimeout(res, 250));
        const back = kinds();
        return { before, leftKinds, leftStamps, missing: before.filter((k) => !back.includes(k)) };
    });
    return { path, live, ...r, errors: [...errs] };
}

await Promise.all(Array.from({ length: 4 }, async () => {
    const tab = await browser.newPage();
    const errs = [];
    tab.on('pageerror', (e) => errs.push(e.message));
    await tab.setViewportSize({ width: 1400, height: 1000 });
    for (let path = queue.shift(); path; path = queue.shift()) {
        try {
            results.push(await sweepOne(tab, errs, path));
        } catch (e) {
            results.push({ path, live: [], before: [], leftKinds: [], leftStamps: [], missing: [], errors: [`sweep threw: ${e.message}`] });
        }
    }
    await tab.close();
}));

// 74 pages fail the same way at once, so report by CULPRIT with a page count, not
// page by page — the per-page list is 60 lines of the same two names.
const byCulprit = (pick) => {
    const hits = new Map();
    for (const r of results) for (const name of pick(r)) hits.set(name, (hits.get(name) || 0) + 1);
    return [...hits].sort((a, b) => b[1] - a[1]).map(([name, n]) => `${name} ×${n}`);
};
const culprits = (pick, label) => {
    const list = byCulprit(pick);
    return { name: label, pass: !list.length, detail: list.join(', ') || 'clean' };
};
report.push(
    culprits((r) => r.leftKinds, `sweep: ${PAGES.length} pages, destroy released every instance`),
    culprits((r) => r.missing.filter((k) => !SCRIPT_CREATED[r.path]?.includes(k)).map((k) => `${k} (${r.path})`), 'sweep: every destroyed component mounts again'),
    culprits((r) => r.errors.map((e) => `${r.path}: ${e}`), 'sweep: teardown threw on no page'),
);

// Informational, not a gate: a registry component with no page carrying its markup is
// untested by this check, and that is worth reading even when everything passes.
const registry = await page.evaluate(() => NDS.init.components.filter((c) => c.selector).map((c) => c.name));
const covered = new Set(results.flatMap((r) => r.live));
const uncovered = registry.filter((n) => !covered.has(n));

await browser.close();

// Informational, not a gate. A stamp survives for two reasons and this cannot tell them
// apart: the component was torn down and left its stamp on (one-way — the mounts-again
// assert above already fails for those), or the walk never reached it, in which case the
// stamp is the only visible trace that a component sat this teardown out. Read the list.
const stampsLeft = byCulprit((r) => r.leftStamps);
console.log(`coverage: ${registry.length - uncovered.length}/${registry.length} registry components exercised`
    + (uncovered.length ? ` — never seen: ${uncovered.join(', ')}` : ''));
if (stampsLeft.length) console.log(`stamps surviving teardown (triage): ${stampsLeft.join(', ')}`);


let failed = 0;
for (const r of report) {
    if (!r.pass) failed++;
    console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  — ${r.detail}` : ''}`);
}
if (pageErrors.length) {
    failed++;
    console.log(`\npage errors:\n  ${pageErrors.join('\n  ')}`);
}
console.log(`\n${report.length - failed} / ${report.length} passed`);
process.exit(failed ? 1 : 0);
