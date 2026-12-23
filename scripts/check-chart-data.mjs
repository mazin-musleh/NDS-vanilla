// Chart data edge cases, in every type: zeros, no values ("No data", said in the chart's name too),
// numbers sent as text, negatives, labels that do not match the points, options set to 0, tooltips.
//   node scripts/check-chart-data.mjs [baseUrl]
// Needs a built site served. Exit 1 on a failed check, 2 when the server is unreachable.
import { launch } from './lib/browser.mjs';
const BASE = (process.argv[2] || 'http://127.0.0.1:4002/NDS-vanilla').replace(/\/$/, '');
const probe = await fetch(`${BASE}/components/chart.html`).catch(() => null);
if (!probe?.ok) { console.error(`cannot reach ${BASE}/components/chart.html`); process.exit(2); }

const browser = await launch();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.goto(`${BASE}/components/chart.html`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => document.querySelector('.nds-chart')?.ndsChart, null, { timeout: 20000 });
const got = await page.evaluate(async () => {
  const frames = () => new Promise(r => setTimeout(r, 300));
  // The tooltip is the last part a render adds.
  const drawn = async (el) => { for (let i = 0; i < 100 && !el.querySelector('.nds-chart-tooltip'); i++) await new Promise(r => setTimeout(r, 20)); };
  const host = document.createElement('div');
  host.style.cssText = 'width:400px';
  document.querySelector('main').prepend(host);
  const make = (type, series) => {
    const el = document.createElement('div');
    el.className = 'nds-chart';
    el.setAttribute('aria-label', 'Requests');
    host.append(el);
    NDS.Chart.create(el, { type, series, labels: ['Open', 'Closed', 'Late'].slice(0, series.length) });
    return el;
  };
  const read = (el) => ({
    text: el.querySelector('.nds-chart-empty-label')?.textContent ?? null,
    ring: el.querySelectorAll('.nds-chart-empty').length,
    slices: el.querySelectorAll('.nds-chart-slice').length,
    name: el.querySelector('svg')?.getAttribute('aria-label'),
    percents: [...el.querySelectorAll('.nds-chart-pie-label')].map(t => t.textContent).join(' '),
    height: Math.round(el.getBoundingClientRect().height),
  });
  const els = { normal: make('donut', [3, 2, 1]), zeros: make('donut', [0, 0, 0]), pie: make('pie', [0, 0, 0]), nulls: make('donut', [null, null, null]), none: make('donut', []), text: make('donut', ['3', '2', '1']), negative: make('donut', [5, -2, 5]) };
  await frames();
  const out = Object.fromEntries(Object.entries(els).map(([k, el]) => [k, read(el)]));
  out.fill = getComputedStyle(els.zeros.querySelector('.nds-chart-empty')).fill;
  els.normal.ndsChart.setOptions({ series: [0, 0, 0] }); out.toZeros = read(els.normal);
  els.normal.ndsChart.setOptions({ series: [3, 2, 1] }); out.back = read(els.normal);
  const unnamed = make('pie', [1, 2]);
  unnamed.ndsChart.setOptions({ labels: [] });
  const legendOf = (el) => [...el.querySelectorAll('.nds-chart-legend-label')].map(t => t.textContent).join(', ');
  const plain = make('bar', [{ data: [1] }, { name: 'B', data: [2] }]);
  await drawn(plain);
  out.names = [legendOf(unnamed), legendOf(plain)];
  document.documentElement.lang = 'ar';
  await new Promise(r => { document.addEventListener('nds:language:change', r, { once: true }); setTimeout(r, 3000); });
  await frames();
  out.arabic = read(els.nulls).text;
  plain.querySelector('.nds-chart-bar').dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
  out.namesArabic = [legendOf(unnamed), legendOf(plain), plain.querySelector('.nds-chart-tooltip strong').textContent];

  // Bar and line. A text number draws exactly as the number does.
  const axis = async (type, series, options = {}) => {
    const el = document.createElement('div');
    el.className = 'nds-chart';
    el.setAttribute('aria-label', 'Requests');
    host.append(el);
    NDS.Chart.create(el, { type, series, labels: ['x', 'y', 'z'], height: 240, ...options });
    await drawn(el);
    return el;
  };
  const svgOf = (el) => el.querySelector('svg')?.outerHTML;
  const one = (data) => [{ name: 'A', data }];
  const two = (map) => [{ name: 'A', data: [3, 2, 10].map(map) }, { name: 'B', data: [1, 12, 3].map(map) }];
  const values = { dataLabels: { show: true } };
  out.same = {};
  for (const [name, type, options] of [['bar', 'bar', values], ['stacked bar', 'bar', { ...values, bar: { stacked: true } }], ['line', 'line', {}]]) {
    out.same[name] = svgOf(await axis(type, two(Number), options)) === svgOf(await axis(type, two(String), options));
  }
  out.empty = {};
  for (const type of ['bar', 'line']) for (const [name, series] of [['no points', one([])], ['no series', []]]) {
    const el = await axis(type, series);
    out.empty[`${type}, ${name}`] = [read(el).text, read(el).name, el.querySelectorAll('.nds-chart-axis-label').length, /NaN/.test(el.innerHTML)];
  }
  const zeroBars = await axis('bar', one([0, 0, 0]), values);
  out.zeroBars = [read(zeroBars).text, [...zeroBars.querySelectorAll('.nds-chart-data-label')].map(t => t.textContent).join(' ')];
  const later = await axis('bar', []);
  later.ndsChart.setOptions({ series: one([1, 2, 3]) });
  out.later = [read(later).text, later.querySelectorAll('.nds-chart-bar').length];
  // A null reaches a line's format function as null, as before.
  let seen = [];
  await axis('line', one([1, null, 3]), { line: { crosshair: false }, dataLabels: { format: v => { seen.push(v); return String(v); } } });
  out.nullFormat = seen.includes(null);
  // Negative bars: [value label, going down from zero, label clear of the category labels].
  const bars = (el) => {
    const zeroY = +[...el.querySelectorAll('.nds-chart-axis-label')].find(t => t.textContent === '0').getAttribute('y') - 4;
    const names = [...el.querySelectorAll('.nds-chart-axis-label')].filter(t => /^[xyz]$/.test(t.textContent)).map(t => t.getBBox().y);
    return {
      sides: [...el.querySelectorAll('.nds-chart-bar')].map(b => { const r = b.getBBox(); return r.height < 1 ? '-' : Math.abs(r.y - zeroY) < 1 ? 'down' : Math.abs(r.y + r.height - zeroY) < 1 ? 'up' : 'off'; }).join(' '),
      labels: [...el.querySelectorAll('.nds-chart-data-label')].map(t => t.textContent).join(' '),
      clear: [...el.querySelectorAll('.nds-chart-data-label')].every(t => { const r = t.getBBox(); return r.y + r.height <= Math.min(...names) + 2; }),
    };
  };
  out.down = bars(await axis('bar', one([5, -2, 3]), values));
  out.allDown = bars(await axis('bar', one([-5, -2, -3]), values));
  out.stackDown = bars(await axis('bar', [{ name: 'A', data: [5, -2, 4] }, { name: 'B', data: [-3, -1, 2] }], { ...values, bar: { stacked: true } }));

  // Labels and points of different lengths: every label inside the SVG, bars only for real points.
  const six = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  out.labels = {};
  for (const type of ['bar', 'line']) for (const direction of ['ltr', 'rtl']) {
    const el = await axis(type, one([3, 1, 2]), { ...values, labels: six, direction, line: { spotlight: 'last' } });
    const box = el.querySelector('svg').getBoundingClientRect();
    const texts = [...el.querySelectorAll('svg text')].map(t => t.getBoundingClientRect());
    out.labels[`${type} ${direction}`] = [
      texts.every(r => r.left >= box.left - 1 && r.right <= box.right + 1),
      type === 'bar' ? el.querySelectorAll('.nds-chart-bar').length : el.querySelectorAll('.nds-chart-spotlight-halo').length,
    ];
  }
  const fewer = await axis('line', one([1, 2, 3]), { labels: ['a', 'b'] });
  out.fewer = [...fewer.querySelectorAll('.nds-chart-axis-label')].slice(-3).map(t => t.textContent).join(' ');
  const bare = document.createElement('div'); bare.className = 'nds-chart'; host.append(bare);
  NDS.Chart.create(bare, { type: 'bar' }); await drawn(bare);
  out.bare = read(bare).text;

  // A forced direction: the y labels stay beside the plot, whatever the page's direction is.
  out.forced = {};
  for (const direction of ['ltr', 'rtl']) {
    const el = await axis('bar', one([3, 1, 2]), { direction });
    const line = el.querySelector('.nds-chart-gridline').getBoundingClientRect();
    out.forced[direction] = [...el.querySelectorAll('.nds-chart-axis-label')].filter(t => /^\d$/.test(t.textContent)).map(t => t.getBoundingClientRect())
      .every(r => direction === 'ltr' ? r.right <= line.left + 1 : r.left >= line.right - 1);
  }

  const turned = await axis('bar', one([3, 2, 1]));
  turned.ndsChart.setOptions({ type: 'pie', series: [3, 2, 1] });
  out.turned = [read(turned).percents, turned.querySelector('.nds-chart-canvas + .nds-chart-legend') !== null];

  const sum = await axis('bar', [{ name: 'A', data: [0.1] }, { name: 'B', data: [0.2] }], { ...values, labels: ['x'], bar: { stacked: true } });
  out.sum = sum.querySelector('.nds-chart-data-label').textContent;

  // Area: closes at zero, not at the plot's floor.
  const area = await axis('line', one([-5, 5, -2]), { line: { area: true } });
  const zero = [...area.querySelectorAll('.nds-chart-axis-label')].find(t => t.textContent === '0').getAttribute('y') - 4;
  const areaEnd = +area.querySelector('g[mask] path').getAttribute('d').match(/([\d.]+) Z$/)[1];
  out.area = [Math.abs(areaEnd - zero) < 0.01, area.querySelectorAll('stop').length];
  out.areaUp = (await axis('line', one([1, 5, 2]), { line: { area: true } })).querySelectorAll('stop').length;

  const zeros = await axis('bar', one([3]), { labels: ['x'], bar: { borderRadius: 0 } });
  const thin = await axis('line', one([3, 1]), { line: { dotRadius: 0, width: 0 } });
  const solid = make('donut', [1, 1]); solid.ndsChart.setOptions({ donut: { size: 0 } });
  out.zeroOptions = [zeros.querySelector('.nds-chart-bar').getAttribute('d').match(/^M ([\d.]+)/)[1] === zeros.querySelector('.nds-chart-bar').getAttribute('d').match(/([\d.]+) [\d.]+ Z$/)[1],
    thin.querySelector('.nds-chart-dot').getAttribute('r'), thin.querySelector('.nds-chart-line').getAttribute('stroke-width'),
    solid.querySelector('.nds-chart-slice').getAttribute('d').startsWith('M 150 150')];

  const names = document.createElement('div'); names.className = 'nds-chart'; host.append(names);
  NDS.Chart.create(names, { type: 'pie', series: [1, 2, 3], labels: ['Open'] }); await drawn(names);
  out.legend = [...names.querySelectorAll('.nds-chart-legend-label')].map(t => t.textContent).join(', ');

  // Tooltips
  const tip = (el) => el.querySelector('.nds-chart-tooltip');
  const isOpen = (el) => (tip(el).getAttribute('data-state') || '').includes('visible');
  const a = await axis('bar', one([3, 2, 1])), b = await axis('bar', one([3, 2, 1]));
  const barA = a.querySelector('.nds-chart-bar'), barB = b.querySelector('.nds-chart-bar');
  const fire = (el, type, init = {}) => el.dispatchEvent(new (type.startsWith('pointer') ? PointerEvent : MouseEvent)(type, { bubbles: true, ...init }));
  fire(barA, 'mouseover'); const opened = isOpen(a);
  fire(barA, 'mouseout', { relatedTarget: barB });
  out.jump = [opened, isOpen(a)];
  const boxA = a.getBoundingClientRect();
  tip(a).style.width = '250px';
  fire(barA, 'mouseover', { clientX: boxA.left + 200, clientY: boxA.top + 60 });
  out.clamped = parseFloat(tip(a).style.left) >= 4;

  const flatBars = await axis('bar', one([3, 0, null]));
  const hits = [...flatBars.querySelectorAll('.nds-chart-bar-hit')], hitBox = hits[0].getBoundingClientRect();
  hits[0].scrollIntoView({ block: 'center' });
  const onScreen = hits[0].getBoundingClientRect();
  const under = document.elementFromPoint(onScreen.left + onScreen.width / 2, onScreen.top + 10);
  fire(under, 'mouseover');
  out.zeroTip = [hits.length, Math.round(hitBox.height), isOpen(flatBars), tip(flatBars).textContent];
  const zeroStack = await axis('bar', [{ name: 'A', data: [1, 0] }, { name: 'B', data: [0, 2] }], { bar: { stacked: true } });
  out.zeroStack = zeroStack.querySelectorAll('.nds-chart-bar-hit').length;

  const pen = await axis('line', one([1, null, 3]));
  const overlay = pen.querySelector('.nds-chart-overlay'), box = overlay.getBoundingClientRect();
  const at = (share, more = {}) => ({ pointerType: 'pen', pointerId: 7, isPrimary: true, clientX: box.left + box.width * share, clientY: box.top + 20, ...more });
  const tap = (share) => { fire(overlay, 'pointerdown', at(share, { buttons: 1 })); fire(overlay, 'pointerup', at(share)); };
  fire(overlay, 'pointermove', at(0.5)); out.nullTip = tip(pen).textContent;
  fire(overlay, 'pointerleave', at(1.2)); out.pen = [isOpen(pen)];
  fire(overlay, 'pointermove', at(0.5)); tap(0.5); fire(overlay, 'pointerleave', at(1.2)); out.pen.push(isOpen(pen));
  fire(overlay, 'pointermove', at(1)); out.penHover = tip(pen).textContent;
  tap(0.5); out.pen.push(isOpen(pen));

  const blank = await axis('bar', one([1, 2, 3]), { labels: ['a', null, 'c'] });
  out.blank = [...blank.querySelectorAll('.nds-chart-axis-label')].slice(-3).map(t => t.textContent);
  const caller = { line: { area: false } };
  const live = await axis('line', one([1, 2, 3]), caller);
  caller.line.area = true; live.ndsChart.setOptions({ height: 200 });
  out.leak = live.querySelectorAll('stop').length;
  const flat = await axis('line', one([1, 2, 3]), { height: 60, line: { area: true } });
  out.flat = /NaN/.test(flat.innerHTML);
  host.remove();
  return out;
});
await browser.close();

let failed = 0;
const is = (name, value, want) => {
  const pass = JSON.stringify(value) === JSON.stringify(want);
  if (!pass) failed++;
  console.log(`${pass ? 'pass' : 'FAIL'}  ${name}${pass ? '' : `  got ${JSON.stringify(value)}, want ${JSON.stringify(want)}`}`);
};
const empty = (r) => [r.text, r.ring, r.slices, r.name];
is('zeros: ring with 0', empty(got.zeros), ['0', 1, 0, 'Requests: 0']);
is('pie zeros: disc with 0', empty(got.pie), ['0', 1, 0, 'Requests: 0']);
is('nulls: No data', empty(got.nulls), ['No data', 1, 0, 'Requests: No data']);
is('no values: No data', empty(got.none), ['No data', 1, 0, 'Requests: No data']);
is('same height as a full donut', got.zeros.height, got.back.height);
is('live update to zeros keeps the height', [got.toZeros.text, got.toZeros.height], ['0', got.back.height]);
is('and back to slices', [got.back.ring, got.back.slices, got.back.name], [0, 3, 'Requests']);
is('text numbers draw slices', got.text.percents, got.back.percents);
is('a negative takes nothing from the others', got.negative.percents, '50.0% 50.0%');
is('ring has a color of its own', got.fill !== 'rgb(0, 0, 0)' && got.fill !== 'none', true);
is('Arabic word', got.arabic, 'لا توجد بيانات');
for (const [name, same] of Object.entries(got.same)) is(`${name}: text numbers draw as numbers`, same, true);
for (const [name, value] of Object.entries(got.empty)) is(`${name}: No data, no axis values`, value, ['لا توجد بيانات', 'Requests: لا توجد بيانات', 0, false]);
is('bar zeros keep the axes and 0', got.zeroBars, [null, '0 0 0']);
is('an empty bar chart draws when data arrives', got.later, [null, 3]);
is('a null still reaches the format function', got.nullFormat, true);
is('a negative bar goes down, its value under it', got.down, { sides: 'up down up', labels: '5 -2 3', clear: true });
is('all negative', got.allDown, { sides: 'down down down', labels: '-5 -2 -3', clear: true });
is('stacked: up and down from zero, one total', got.stackDown, { sides: 'up down down off up off', labels: '2 -3 6', clear: true });
for (const [name, value] of Object.entries(got.labels)) is(`${name}: 6 labels, 3 points`, value, [true, name.startsWith('bar') ? 3 : 1]);
is('fewer labels than points', got.fewer, 'a b 3');
is('no series option', got.bare, 'لا توجد بيانات');
is('forced direction: y labels beside the plot', got.forced, { ltr: true, rtl: true });
is('bar to pie takes the pie defaults', got.turned, ['50.0% 33.3% 16.7%', true]);
is('stacked decimals', got.sum, '0.3');
is('area with negatives closes at zero and fades both ways', got.area, [true, 5]);
is('area with none keeps one fade', got.areaUp, 3);
is('0 counts: corners, dots, line, donut hole', got.zeroOptions, [true, '0', '0', true]);
is('pie legend names every slice', got.legend, 'Open, العنصر 2, العنصر 3');
is('default names', got.names, ['Item 1, Item 2', 'Series 1, B']);
is('default names in Arabic', got.namesArabic, ['العنصر 1, العنصر 2', 'السلسلة 1, B', 'السلسلة 1']);
is('tooltip closes when the pointer jumps to another chart', got.jump, [true, false]);
is('tooltip stays inside the start edge', got.clamped, true);
is('a zero bar has a tooltip', got.zeroTip, [2, 20, true, 'Ay: 0']);
is('a zero part of a stack adds no hover area', got.zeroStack, 0);
is('a null point reads 0 in the tooltip', got.nullTip, 'yA: 0');
is('pen: hover leaves, tap pins, second tap clears', got.pen, [false, true, false]);
is('pen: a hover past leaves the pin', got.penHover, 'yA: 0');
is('a null label stays blank', got.blank, ['a', '', 'c']);
is('an edit to the caller\'s object stays out', got.leak, 0);
is('a plot with no height has no NaN', got.flat, false);
is('no page errors', errors, []);
process.exit(failed ? 1 : 0);
