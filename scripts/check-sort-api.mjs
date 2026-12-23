// Calls every documented NDS.Sort API item against the served bundle: helpers, markup
// wiring, create() options, instance methods, the event, loader refresh/destroy, the lazy
// stub and the audit warnings. One line per check.
//   node scripts/check-sort-api.mjs [baseUrl]
// Needs the dev server up. Exit 1 on a failed check, 2 when the server is unreachable.
import { launch } from './lib/browser.mjs';
const BASE = (process.argv[2] || 'http://127.0.0.1:4002/NDS-vanilla').replace(/\/$/, '');

const probe = await fetch(`${BASE}/components/sort.html`).catch(() => null);
if (!probe?.ok) { console.error(`cannot reach ${BASE}/components/sort.html — is the dev server up?`); process.exit(2); }

const li = (attrs, text) => `<li ${attrs}>${text}</li>`;
const FIX = `
<div id="fx-markup">
  <button type="button" id="m1-reset" data-sort-target="m1" data-sort>Reset</button>
  <button type="button" id="m1-asc" data-sort-target="m1" data-sort="n" data-sort-order="asc">Up</button>
  <button type="button" id="m1-desc" data-sort-target="m1" data-sort="n" data-sort-order="desc">Down</button>
  <button type="button" id="m1-noorder" data-sort-target="m1" data-sort="n">No order</button>
  <ul id="m1">${li('data-sort-n="3"', 'c')}${li('data-sort-n="1"', 'a')}${li('data-sort-n="2"', 'b')}</ul>

  <button type="button" id="m2-a" data-sort-target="m2" data-sort="n">A</button>
  <button type="button" id="m2-b" data-sort-target="m2" data-sort="t" data-sort-mode="cycle">B</button>
  <ul id="m2">${li('data-sort-n="2" data-sort-t="y"', 'y2')}${li('data-sort-n="1" data-sort-t="z"', 'z1')}${li('data-sort-n="3" data-sort-t="x"', 'x3')}</ul>

  <button type="button" id="m3-desc" data-sort-target="m3" data-sort="n" data-sort-order="desc" data-state="sorted-desc">Down</button>
  <ul id="m3">${li('data-sort-n="9"', '9')}${li('data-sort-n="5"', '5')}${li('data-sort-n="1"', '1')}</ul>

  <button type="button" id="m4-t" data-sort-target="a:b.c" data-sort="n">odd id</button>
  <ul id="a:b.c">${li('data-sort-n="2"', '2')}${li('data-sort-n="1"', '1')}</ul>

  <code><button type="button" data-sort-target="m5" data-sort="n">in code</button></code>
  <ul id="m5">${li('data-sort-n="2"', '2')}${li('data-sort-n="1"', '1')}</ul>

  <button type="button" data-sort-target="missing-list" data-sort="n">dead</button>
  <button type="button" id="m6-t" data-sort-target="m6" data-sort="n">tbody</button>
  <table class="nds-table"><tbody id="m6"><tr data-sort-n="2"><td>2</td></tr><tr data-sort-n="1"><td>1</td></tr></tbody></table>

  <div id="view">
    <button type="button" id="m7-t" data-sort-target="m7" data-sort="n" data-sort-mode="cycle">view</button>
    <ul id="m7">${li('data-sort-n="2"', '2')}${li('data-sort-n="1"', '1')}</ul>
  </div>

  <div class="nds-dropmenu" id="m8-menu">
    <button type="button" class="nds-btn nds-dropmenu-trigger"><i class="nds-icon nds-hgi-sorting-05" aria-hidden="true"></i><span class="nds-label">Sort</span></button>
    <div class="nds-dropmenu-menu" hidden><div class="nds-dropmenu-scroll">
      <button type="button" class="nds-btn nds-dropmenu-item" id="m8-up" data-sort-target="m8" data-sort="n" data-sort-order="asc"><i class="nds-icon nds-hgi-sort-by-up-02" aria-hidden="true"></i></button>
      <button type="button" class="nds-btn nds-dropmenu-item" id="m8-down" data-sort-target="m8" data-sort="n" data-sort-order="desc"><i class="nds-icon nds-hgi-sort-by-down-02" aria-hidden="true"></i></button>
    </div></div>
  </div>
  <ul id="m8">${li('data-sort-n="2"', '2')}${li('data-sort-n="1"', '1')}</ul>
</div>
<button type="button" id="far" data-sort-target="m1" data-sort="n" data-sort-order="desc" hidden>far away</button>`;

const browser = await launch();
const results = [];
const ok = (name, pass, got) => results.push({ name, pass, got });

// ── Main page: markup wiring + create() API ───────────────────────────────
{
  const page = await browser.newPage();
  const warns = [], errors = [];
  // The audit logs an error-severity finding with console.error: a finding, not a page error.
  page.on('console', m => {
      const t = m.text();
      if (m.type() === 'warning' || (m.type() === 'error' && t.startsWith('[NDS.audit]'))) warns.push(t);
      else if (m.type() === 'error') errors.push(t);
  });
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/components/sort.html*', async r => {
    const res = await r.fetch();
    await r.fulfill({ response: res, body: (await res.text()).replace('</main>', FIX + '</main>') });
  });
  await page.goto(`${BASE}/components/sort.html?sk=n&sd=desc&keep=1`);
  await page.waitForFunction(() => document.getElementById('m1')?.ndsSort, null, { timeout: 20000 });

  const r = await page.evaluate(async () => {
    const out = {};
    const T = id => [...document.getElementById(id).children].map(e => e.textContent.trim()).join(',');
    const st = el => (typeof el === 'string' ? document.getElementById(el) : el).getAttribute('data-state') || '';
    const click = id => document.getElementById(id).click();
    const key = (id, k) => document.getElementById(id).dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));

    // Static helpers
    out.detect = [NDS.Sort.detectType(['1', '2,000', '3 SAR']), NDS.Sort.detectType(['03/04/2026', '2026-01-02']), NDS.Sort.detectType(['a', '1']), NDS.Sort.detectType([])];
    out.parse = [NDS.Sort.parseValue('9,375 SAR', 'number'), NDS.Sort.parseValue('x', 'number'), NDS.Sort.parseValue(null, 'string'), NDS.Sort.parseValue('03/04/2026', 'date') === new Date(2026, 3, 3).getTime()];
    out.compare = [Math.sign(NDS.Sort.compare('2', '10', 'number', 'asc')), Math.sign(NDS.Sort.compare('2', '10', 'number', 'desc')), Math.sign(NDS.Sort.compare('item 2', 'item 10', 'string', 'asc'))];

    // Markup wiring: direct
    out.m1Wired = !!document.getElementById('m1').ndsSort?.hasMarkupTriggers && document.getElementById('m1').hasAttribute('data-nds-sort-initialized');
    click('m1-desc');
    out.m1Desc = [T('m1'), st('m1-desc'), document.getElementById('m1-desc').getAttribute('aria-pressed'), st('m1-asc'), document.getElementById('m1-asc').getAttribute('aria-pressed')];
    click('m1-noorder'); out.m1NoOrder1 = [T('m1'), st('m1-noorder')];
    click('m1-noorder'); out.m1NoOrder2 = T('m1');
    click('m1-reset'); out.m1Reset = [T('m1'), st('m1-noorder'), JSON.stringify(document.getElementById('m1').ndsSort.getState())];
    document.getElementById('far').click(); out.farTrigger = T('m1');
    key('m1-asc', 'Enter'); out.enter = T('m1');
    key('m1-desc', ' '); out.space = T('m1');
    click('m1-reset');

    // Cycle: mode from one trigger
    out.m2Mode = document.getElementById('m2').ndsSort.options.mode;
    click('m2-a'); out.m2c1 = [T('m2'), st('m2-a')];
    click('m2-a'); out.m2c2 = [T('m2'), st('m2-a')];
    click('m2-b'); out.m2Other = [T('m2'), st('m2-a'), st('m2-b')];
    click('m2-b'); click('m2-b'); out.m2c3 = [T('m2'), st('m2-b')];

    // Seed from markup: no reorder, next click follows the state
    out.m3Seed = [T('m3'), JSON.stringify(document.getElementById('m3').ndsSort.getState()), st('m3-desc'), document.getElementById('m3-desc').getAttribute('aria-pressed')];

    // Odd id + <code> skip
    out.m4 = (click('m4-t'), T('a:b.c'));
    out.m5Wired = !!document.getElementById('m5').ndsSort;

    // Dropmenu icon sync
    click('m8-down');
    out.m8Icon = document.querySelector('#m8-menu .nds-dropmenu-trigger i').className;

    // NDS.Sort.refresh(root): new item joins the active sort; scoped
    click('m1-asc');
    const n0 = document.createElement('li'); n0.dataset.sortN = '0'; n0.textContent = 'z0';
    document.getElementById('m1').append(n0);
    NDS.Sort.refresh(document.getElementById('m2')); out.refreshOther = T('m1');
    NDS.init.refresh(document.getElementById('m1')); out.refreshOwn = T('m1');
    const n4 = document.createElement('li'); n4.dataset.sortN = '-1'; n4.textContent = 'neg';
    document.getElementById('m1').append(n4);
    NDS.Sort.refresh(document.getElementById('m1').firstElementChild); out.refreshInner = T('m1');

    // New list added after load joins via NDS.init.refresh
    const host = document.createElement('div');
    host.innerHTML = '<button type="button" id="m9-t" data-sort-target="m9" data-sort="n">n</button><ul id="m9"><li data-sort-n="2">2</li><li data-sort-n="1">1</li></ul>';
    document.getElementById('fx-markup').append(host);
    NDS.init.refresh(host);
    click('m9-t'); out.lateList = T('m9');

    // NDS.init.destroy(view) releases the wired list; refresh re-wires
    const m7 = document.getElementById('m7');
    const destroyed = NDS.init.destroy(document.getElementById('view'));
    out.destroy = [destroyed >= 1, !!m7.ndsSort, m7.hasAttribute('data-nds-sort-initialized')];
    click('m7-t'); out.afterDestroy = T('m7');
    NDS.init.refresh(document.getElementById('view'));
    click('m7-t'); out.rewired = T('m7');

    // ── create() ────────────────────────────────────────────────────────
    const mk = (html) => { const d = document.createElement('div'); d.innerHTML = html; document.getElementById('fx-markup').append(d); return d; };
    const rows = '<ul class="list"><li class="row" data-sort-p="30" data-sort-d="15/03/2026" data-sort-z="010">c</li><li class="row" data-sort-p="10" data-sort-d="03/04/2026" data-sort-z="9">a</li><li class="row" data-sort-p="20" data-sort-d="01/12/2025" data-sort-z="0100">b</li></ul>';
    const L = root => [...root.querySelectorAll('.row')].map(e => e.textContent).join(',');

    // items/triggers as selector; onChange before event; event detail
    const r1 = mk('<button class="t" data-sort="p" data-sort-order="desc">p</button>' + rows);
    const order = []; let detail, changeArg;
    r1.addEventListener('nds:sort:change', e => { order.push('event'); detail = e.detail; });
    const s1 = NDS.Sort.create(r1, { items: '.row', triggers: '.t', onChange: a => { order.push('onChange'); changeArg = a; } });
    r1.querySelector('.t').click();
    out.c1 = [L(r1), order.join('>'), detail.key, detail.order, detail.orderedItems.length, detail.sort === r1 && r1.ndsSort === s1, changeArg.key, changeArg.order, JSON.stringify(changeArg.state), changeArg.orderedItems.length];
    out.sameInstance = NDS.Sort.create(r1, { mode: 'cycle' }) === s1 && s1.options.mode === 'direct';
    r1.id = 'r1x';
    out.getInstance = [NDS.Sort.getInstance(r1) === s1, NDS.Sort.getInstance('#r1x') === s1, NDS.Sort.getInstance(document.body), NDS.Sort.create(null)];

    // apply / reset / getState / refresh no-op / destroy
    s1.setSort('p', 'asc'); out.apply = [L(r1), JSON.stringify(s1.getState())];
    s1.setSort(null); out.applyNull = [L(r1), JSON.stringify(s1.getState())];
    s1.setSort('d', 'asc'); out.dateSort = L(r1);
    s1.reset(); out.reset = L(r1);
    order.length = 0; s1.refresh(); out.refreshNoop = order.length;
    s1.destroy(); r1.querySelector('.t').click();
    out.destroyed = [L(r1), !!r1.ndsSort, r1.hasAttribute('data-nds-sort-initialized'), NDS.Sort.create(r1, { items: '.row', triggers: '.t' }) !== s1];

    // items as NodeList / array / function, triggers outside the root via function, reorderIn
    const r2 = mk('<button class="t2" data-sort="p">p</button>' + rows);
    const outside = mk('<button id="outside-t" data-sort="p" data-sort-order="desc">o</button>');
    const s2 = NDS.Sort.create(r2, { items: [...r2.querySelectorAll('.row')], triggers: () => [r2.querySelector('.t2'), outside.firstChild] });
    outside.firstChild.click(); out.arrayItems = L(r2);
    const r3 = mk(rows);
    const s3 = NDS.Sort.create(r3, { items: r3.querySelectorAll('.row'), triggers: [], reorderIn: r3.querySelector('.list') });
    s3.setSort('p', 'desc'); out.nodeList = L(r3);

    // selector out of scope warns once
    const r4 = mk(rows);
    NDS.Sort.create(r4, { items: '.row', triggers: '#outside-t' });

    // mode cycle + a11y sort + a11yTarget + keyFrom + accessor + types
    const r5 = mk('<table><thead><tr><th><button class="h" data-col="0">x</button></th></tr></thead></table>' + rows);
    const s5 = NDS.Sort.create(r5, {
      items: '.row', triggers: '.h', mode: 'cycle', a11y: 'sort',
      keyFrom: b => 'z', accessor: (item, k) => item.getAttribute('data-sort-' + k), types: { z: 'string' },
    });
    const th = r5.querySelector('th'), hb = r5.querySelector('.h');
    hb.click(); out.a11ySort1 = [L(r5), th.getAttribute('aria-sort'), th.getAttribute('data-state'), hb.getAttribute('data-state')];
    hb.click(); out.a11ySort2 = [th.getAttribute('aria-sort'), th.getAttribute('data-state')];
    hb.click(); out.a11ySort3 = [th.getAttribute('aria-sort'), th.getAttribute('data-state') || '', hb.getAttribute('data-state') || ''];
    s5.setSort('z', 'asc');
    s5.options.types = {}; s5.setSort('z', 'asc'); out.typesNumber = L(r5);

    // a11y none
    const r6 = mk('<button class="t6" data-sort="p">p</button>' + rows);
    NDS.Sort.create(r6, { items: '.row', triggers: '.t6', a11y: 'none' });
    r6.querySelector('.t6').click();
    out.a11yNone = [r6.querySelector('.t6').getAttribute('aria-pressed'), r6.querySelector('.t6').getAttribute('data-state')];

    // initialState wins over markup; urlSync wins over the markup seed and moves the state
    const r7 = mk('<button class="t7" data-sort="p" data-sort-order="desc" data-state="sorted-desc">p</button>' + rows);
    const s7 = NDS.Sort.create(r7, { items: '.row', triggers: '.t7', initialState: { key: 'd', order: 'asc' } });
    out.initialWins = [JSON.stringify(s7.getState()), L(r7)];
    const r8 = mk('<button class="t8" data-sort="n" data-sort-order="asc" data-state="sorted-asc">n</button><ul><li class="row" data-sort-n="1">1</li><li class="row" data-sort-n="3">3</li><li class="row" data-sort-n="2">2</li></ul>');
    const s8 = NDS.Sort.create(r8, { items: '.row', triggers: '.t8', urlSync: { keyParam: 'sk', orderParam: 'sd' } });
    out.seedOverUrl = [JSON.stringify(s8.getState()), L(r8), r8.querySelector('.t8').getAttribute('data-state') || ''];

    // urlSync: read on create, write, ascending drops order, other params stay
    const r9 = mk('<button class="t9" data-sort="n">n</button><ul><li class="row" data-sort-n="1">1</li><li class="row" data-sort-n="3">3</li><li class="row" data-sort-n="2">2</li></ul>');
    const s9 = NDS.Sort.create(r9, { items: '.row', triggers: '.t9', urlSync: { keyParam: 'sk', orderParam: 'sd' } });
    out.urlRead = [L(r9), JSON.stringify(s9.getState())];
    s9.setSort('n', 'asc'); out.urlAsc = location.search;
    s9.setSort('n', 'desc'); out.urlDesc = location.search;
    s9.reset(); out.urlReset = location.search;

    // URL guards: a key no trigger has never wins, values Sort did not write survive, the order is normalized
    history.replaceState({}, '', location.pathname + '?sk=zzz&sd=12345&keep=1#frag');
    const r10 = mk('<button class="t10" data-sort="p" data-sort-order="desc" data-state="sorted-desc">p</button>' + rows);
    const s10 = NDS.Sort.create(r10, { items: '.row', triggers: '.t10', urlSync: { keyParam: 'sk', orderParam: 'sd' } });
    out.urlForeignKey = JSON.stringify(s10.getState());
    s10.reset(); out.urlForeignKept = location.search + location.hash;
    s10.setSort('p', 'asc'); out.urlForeignOrderKept = location.search + location.hash;
    history.replaceState({}, '', location.pathname + '?sk=p&sd=DESC');
    const r11 = mk('<button class="t11" data-sort="p">p</button>' + rows);
    const s11 = NDS.Sort.create(r11, { items: '.row', triggers: '.t11', urlSync: { keyParam: 'sk', orderParam: 'sd' } });
    out.urlUpper = [JSON.stringify(s11.getState()), L(r11)];
    s11.setSort('p', 'bogus'); out.badOrder = JSON.stringify(s11.getState());
    // A trigger's order in another case still marks it; resetting one sort keeps another sort's order
    const r12 = mk('<button class="t12" data-sort="p" data-sort-order="DESC">p</button>' + rows);
    NDS.Sort.create(r12, { items: '.row', triggers: '.t12' });
    r12.querySelector('.t12').click();
    out.upperTrigger = [L(r12), r12.querySelector('.t12').getAttribute('aria-pressed')];
    history.replaceState({}, '', location.pathname + '?sk=b&sd=desc');
    const r13 = mk('<button class="t13" data-sort="a">a</button>' + rows);
    const s13 = NDS.Sort.create(r13, { items: '.row', triggers: '.t13', urlSync: { keyParam: 'sk', orderParam: 'sd' } });
    s13.reset(); out.otherSortKept = location.search;

    await NDS.init.audit();
    return out;
  });
  await page.waitForTimeout(300);
  const E = (name, got, want) => ok(name, JSON.stringify(got) === JSON.stringify(want), got);

  E('detectType number/date/string/empty', r.detect, ['number', 'date', 'string', 'string']);
  E('parseValue', r.parse, [9375, 0, '', true]);
  E('compare asc/desc/numeric text', r.compare, [-1, 1, -1]);
  E('markup: list wired + stamp', r.m1Wired, true);
  E('markup direct: sort, state, aria-pressed on/off', r.m1Desc, ['c,b,a', 'sorted-desc selected', 'true', '', 'false']);
  E('markup: trigger with no order sorts asc', r.m1NoOrder1, ['a,b,c', 'selected sorted-asc']);
  E('markup: trigger with no order never toggles', r.m1NoOrder2, 'a,b,c');
  E('markup: empty data-sort resets + clears state', r.m1Reset, ['c,a,b', '', '{"key":null,"order":null}']);
  E('markup: trigger far from the list', r.farTrigger, 'c,b,a');
  E('keyboard Enter', r.enter, 'a,b,c');
  E('keyboard Space', r.space, 'c,b,a');
  E('cycle mode from any one trigger', r.m2Mode, 'cycle');
  E('cycle: 1st click asc', r.m2c1, ['z1,y2,x3', 'sorted-asc selected']);
  E('cycle: 2nd click desc', r.m2c2, ['x3,y2,z1', 'selected sorted-desc']);
  E('cycle: other key starts asc, old state cleared', r.m2Other, ['x3,y2,z1', '', 'sorted-asc selected']);
  E('cycle: 3rd click restores', r.m2c3, ['y2,z1,x3', '']);
  E('seed: state read, no reorder, aria', r.m3Seed, ['9,5,1', '{"key":"n","order":"desc"}', 'sorted-desc selected', 'true']);
  E('odd id (CSS.escape)', r.m4, '1,2');
  E('trigger in <code> not wired', r.m5Wired, false);
  E('dropmenu trigger icon sync', r.m8Icon, 'nds-icon nds-hgi-sort-by-down-02');
  E('Sort.refresh scoped: other root leaves list alone', r.refreshOther, 'a,b,c,z0');
  E('init.refresh(list): new item joins sort', r.refreshOwn, 'z0,a,b,c');
  E('Sort.refresh(root inside list) re-sorts it', r.refreshInner, 'neg,z0,a,b,c');
  E('list added after load wired by init.refresh', r.lateList, '1,2');
  E('Init.destroy(view) releases list', r.destroy, [true, false, false]);
  E('after destroy: click does nothing', r.afterDestroy, '2,1');
  E('init.refresh re-wires', r.rewired, '1,2');
  E('create: selector forms, onChange>event, detail, onChange arg', r.c1, ['c,b,a', 'onChange>event', 'p', 'desc', 3, true, 'p', 'desc', '{"key":"p","order":"desc"}', 3]);
  E('create twice: same instance, options ignored', r.sameInstance, true);
  E('getInstance el/selector/none, create(null)', r.getInstance, [true, true, null, null]);
  E('apply + getState', r.apply, ['a,b,c', '{"key":"p","order":"asc"}']);
  E('apply(null) restores', r.applyNull, ['c,a,b', '{"key":null,"order":null}']);
  E('date detection DD/MM/YYYY', r.dateSort, 'b,c,a');
  E('reset()', r.reset, 'c,a,b');
  E('refresh() no-op with no sort', r.refreshNoop, 0);
  E('destroy(): listeners, backref, stamp; create again', r.destroyed, ['c,a,b', false, false, true]);
  E('items array + triggers function outside root', r.arrayItems, 'c,b,a');
  E('items NodeList + reorderIn', r.nodeList, 'c,b,a');
  E("a11y 'sort' asc: aria-sort, th state, trigger active; keyFrom/accessor/types string", r.a11ySort1, ['a,c,b', 'ascending', 'sorted-asc', 'active']);
  E("a11y 'sort' desc", r.a11ySort2, ['descending', 'sorted-desc']);
  E("a11y 'sort' cleared", r.a11ySort3, ['none', '', '']);
  E('types removed: detection as number', r.typesNumber, 'a,c,b');
  E("a11y 'none' writes no aria / state token", r.a11yNone, [null, 'sorted-asc']);
  E('initialState wins over markup seed, no reorder', r.initialWins, ['{"key":"d","order":"asc"}', 'c,a,b']);
  E('urlSync wins over markup seed', r.seedOverUrl, ['{"key":"n","order":"desc"}', '3,2,1', '']);
  E('urlSync read on create (?sk=n&sd=desc)', r.urlRead, ['3,2,1', '{"key":"n","order":"desc"}']);
  E('urlSync asc drops order, keeps other params', r.urlAsc, '?sk=n&keep=1');
  E('urlSync desc', r.urlDesc, '?sk=n&keep=1&sd=desc');
  E('urlSync reset clears both', r.urlReset, '?keep=1');
  E('urlSync: a key no trigger has never wins', r.urlForeignKey, '{"key":"p","order":"desc"}');
  E('urlSync: reset keeps a foreign key, order and hash', r.urlForeignKept, '?sk=zzz&sd=12345&keep=1#frag');
  E('urlSync: asc keeps a foreign order value', r.urlForeignOrderKept, '?sk=p&sd=12345&keep=1#frag');
  E('urlSync: DESC reads as desc', r.urlUpper, ['{"key":"p","order":"desc"}', 'c,b,a']);
  E('apply: an unknown order is asc', r.badOrder, '{"key":"p","order":"asc"}');
  E('a trigger with data-sort-order="DESC" sorts desc and shows pressed', r.upperTrigger, ['c,b,a', 'true']);
  E("urlSync: resetting one sort keeps another sort's key and order", r.otherSortKept, '?sk=b&sd=desc');

  const has = s => warns.some(w => w.includes(s));
  ok('warn: selector out of root (once)', warns.filter(w => w.includes('"#outside-t" matches')).length === 1, warns.filter(w => w.includes('#outside-t')).length);
  ok('audit: target names no element', has('data-sort-target="missing-list" names no element'), '');
  ok('audit: tbody of a table targeted', has('data-sort-target="m6" names a list a Filter or a Table'), '');
  ok('no console errors', errors.length === 0, errors);
  await page.close();
}

// ── Sub rows: a pair stays together on every route, and a refresh that changes nothing moves nothing ──
{
  const page = await browser.newPage();
  const body = (p) => [2, 1, 3].map(n => `<tr class="it" id="${p}${n}" data-sort-n="${n}"><td>${n}</td><td><button type="button" data-sub-toggle aria-controls="${p}${n}s">t</button></td></tr>`
    + (n === 3 ? '' : `<tr class="nds-sub" id="${p}${n}s"${n === 1 ? '' : ' hidden'}><td colspan="2"><input id="${p}${n}in"></td></tr>`)).join('');
  const head = (cell) => `<thead><tr><th>${cell}</th><th>x</th></tr></thead>`;
  const main = `<main>
    <table class="nds-table" id="T">${head('<button type="button" class="nds-sort-btn">N</button>')}<tbody id="tb">${body('t')}</tbody></table>
    <div class="nds-filter" data-filter-target="fb"><button type="button" id="f-asc" data-filter-target="fb" data-sort="n" data-sort-order="asc">a</button><button type="button" id="f-desc" data-filter-target="fb" data-sort="n" data-sort-order="desc">d</button></div>
    <table class="nds-table">${head('N')}<tbody id="fb" data-filter-items=".it">${body('f')}</tbody></table>
    <button type="button" id="k-asc" data-sort-target="kb" data-sort="n" data-sort-order="asc">a</button><button type="button" id="k-desc" data-sort-target="kb" data-sort="n" data-sort-order="desc">d</button>
    <table>${head('N')}<tbody id="kb">${body('k')}</tbody></table></main>`;
  await page.route('**/components/table.html*', async r => {
    const res = await r.fetch();
    await r.fulfill({ response: res, body: (await res.text()).replace(/<main[\s\S]*<\/main>/, () => main) });
  });
  await page.goto(`${BASE}/components/table.html`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => ['T', 'fb', 'kb'].every(id => document.getElementById(id)?.ndsSort), null, { timeout: 20000 });
  const r = await page.evaluate(() => {
    const $ = (id) => document.getElementById(id);
    const order = (id) => [...$(id).children].map(e => e.id.slice(1)).join(' ');
    const sort = $('T').ndsSort, out = {};
    let detail; $('T').addEventListener('nds:sort:change', e => { detail = e.detail; });
    sort.setSort(0, 'desc'); out.desc = order('tb');
    sort.setSort(0, 'asc'); out.asc = order('tb');
    out.items = detail.orderedItems.map(e => e.id).join(' ');
    $('t1in').focus();
    const watch = new MutationObserver(() => {}); watch.observe($('tb'), { childList: true });
    sort.refresh();
    out.still = [watch.takeRecords().length, document.activeElement.id];
    // Another row goes past: the open sub row and its focus stay.
    $('t2').cells[0].textContent = '9'; sort.refresh();
    out.other = [order('tb'), document.activeElement.id];
    sort.reset(); out.reset = order('tb');
    $('f-desc').click(); out.fDesc = order('fb'); $('f-asc').click(); out.fAsc = order('fb');
    $('k-desc').click(); out.kDesc = order('kb'); $('k-asc').click(); out.kAsc = order('kb');
    // Single-open still finds the right parent after the sorts.
    document.querySelector('#t2 [data-sub-toggle]').click();
    out.single = [$('t2s').hidden, $('t1s').hidden, document.querySelector('#t1 [data-sub-toggle]').getAttribute('aria-expanded')];
    return out;
  });
  const is = (name, got, want) => ok(`sub rows: ${name}`, JSON.stringify(got) === JSON.stringify(want), got);
  const ASC = '1 1s 2 2s 3', DESC = '3 2 2s 1 1s';
  is('table desc', r.desc, DESC); is('table asc', r.asc, ASC);
  is('not in orderedItems', r.items, 't1 t2 t3');
  is('refresh moves nothing, focus stays', r.still, [0, 't1in']);
  is('another row moves, focus stays', r.other, ['1 1s 3 2 2s', 't1in']);
  is('reset to the authored order', r.reset, '2 2s 1 1s 3');
  is('Filter desc', r.fDesc, DESC); is('Filter asc', r.fAsc, ASC);
  is('data-sort-target desc', r.kDesc, DESC); is('data-sort-target asc', r.kAsc, ASC);
  is('opening one closes the other', r.single, [false, true, 'false']);
  await page.close();
}

// ── Lazy stub: create() before the bundle returns a Promise ──────────────
{
  const page = await browser.newPage();
  let release; const gate = new Promise(r => (release = r));
  await page.route('**/assets/js/nds-delegated.min.js*', async r => { await gate; await r.continue(); });
  await page.goto(`${BASE}/components/sort.html`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.NDS?.Sort);
  const stub = await page.evaluate(() => {
    const d = document.createElement('div');
    d.innerHTML = '<ul><li class="row" data-sort-n="2">2</li><li class="row" data-sort-n="1">1</li></ul>';
    document.body.append(d);
    const p = NDS.Sort.create(d, { items: '.row', triggers: [] });
    window.__p = p; window.__d = d;
    return { isStub: !!NDS.Sort.__ndsStub, promise: typeof p?.then === 'function' };
  });
  release();
  const after = await page.evaluate(async () => {
    const inst = await window.__p;
    inst.setSort('n', 'asc');
    return [typeof inst.setSort, [...window.__d.querySelectorAll('.row')].map(e => e.textContent).join(',')];
  });
  ok('stub before bundle: create() returns a Promise', stub.isStub && stub.promise, stub);
  ok('Promise resolves to a working instance', JSON.stringify(after) === JSON.stringify(['function', '1,2']), after);
  await page.close();
}

await browser.close();
const failed = results.filter(r => !r.pass);
for (const r of results) console.log(`${r.pass ? 'pass' : 'FAIL'}  ${r.name}${r.pass ? '' : '  got: ' + JSON.stringify(r.got)}`);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
