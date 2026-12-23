// Chart data edge cases, in every type: zeros, no values ("No data", said in the chart's name too),
// numbers sent as text, and negatives.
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
  document.documentElement.lang = 'ar';
  await new Promise(r => { document.addEventListener('nds:language:change', r, { once: true }); setTimeout(r, 3000); });
  await frames();
  out.arabic = read(els.nulls).text;

  // Bar and line. A text number draws exactly as the number does.
  const axis = async (type, series, options = {}) => {
    const el = document.createElement('div');
    el.className = 'nds-chart';
    el.setAttribute('aria-label', 'Requests');
    host.append(el);
    NDS.Chart.create(el, { type, series, labels: ['x', 'y', 'z'], height: 240, ...options });
    await frames();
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
is('no page errors', errors, []);
process.exit(failed ? 1 : 0);
