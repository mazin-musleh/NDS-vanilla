// Slider with a real mouse and keyboard: thumbs that meet, different steps, events, late states and inputs, resets, width, refs.
//   node scripts/check-slider.mjs    ENGINE=webkit for Safari. No server: runs the files in _js on the canon blocks of components/slider.md
//   OLD_JS=<dir> runs the files in <dir>, to prove a case fails on an older version
import { launch, ENGINE } from './lib/browser.mjs';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const JS = process.env.OLD_JS || '_js';
const files = ['core', 'validation', 'field', 'form', 'feedback', 'numbers', 'slider'].map((name) => readFileSync(`${JS}/nds-${name}.js`, 'utf8'));
const packs = Object.fromEntries(['ar', 'en'].map((lang) => [lang, readFileSync(`assets/i18n/${lang}.json`, 'utf8')]));
const sass = `require 'sass-embedded'; puts Sass.compile_string(File.read(ARGV[0]).sub("'../mixins'", "'mixins'"), load_paths: ['_sass']).css`;
const css = execFileSync('ruby', ['-e', sass, '_sass/components/_slider.scss'], { encoding: 'utf8' }) + '.nds-form-control{display:flex;gap:12px}body{margin:40px;width:400px;font:16px sans-serif}';
const doc = readFileSync('components/slider.md', 'utf8').replace(/\r/g, '');
const canon = (id) => new RegExp(`id="${id}"[^>]*>\\n([\\s\\S]*?)</script>`).exec(doc)[1];
const one = canon('slider-single'), two = canon('slider-range');
const single = (min, max, step, value) => one.replace('min="0" max="20000" step="500" value="5000"', `min="${min}" max="${max}" step="${step}" value="${value}"`).replace('>5000<', `>${value}<`);
const range = (low, high, lowStep = 1000, highStep = 1000, max = 100000) => two.replace(/max="100000" step="1000" value="20000"/, `max="${max}" step="${lowStep}" value="${low}"`).replace(/max="100000" step="1000" value="60000"/, `max="${max}" step="${highStep}" value="${high}"`);

const browser = await launch();
let fails = 0;
const check = async (name, body, run, want, lang = 'en') => {
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => { if (!/ResizeObserver loop/.test(e.message)) errors.push(e.message); });
  await page.route('**/*', (route) => {
    const pack = /(\w+)\.json/.exec(route.request().url());
    return route.fulfill(pack ? { contentType: 'application/json', body: packs[pack[1]] || '{}' }
      : { contentType: 'text/html', body: `<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><head><title>t</title><style>${css}</style></head><body>${body}</body></html>` });
  });
  let got;
  try {
    await page.goto('http://demo.test/');
    await page.evaluate(() => {
      window.$ = (selector) => document.querySelector(selector);
      window.settle = (ms = 80) => new Promise((resolve) => setTimeout(resolve, ms));
      window.values = () => [...document.querySelectorAll('.nds-slider')].map((input) => Number(input.value));
      window.seen = [];   // [event, value of each thumb], as a listener on the input itself reads them
      document.querySelectorAll('.nds-slider').forEach((input) => ['input', 'change'].forEach((type) => input.addEventListener(type, () => seen.push([type, ...values()]))));
    });
    for (const content of files) await page.addScriptTag({ content });
    await page.evaluate(() => { NDS.init ||= {}; NDS.init.isOwned ||= () => false; NDS.init.isPending ||= () => false; NDS.Form.init(); NDS.Slider.init(); return settle(); });
    got = await run(page);
  } catch (e) { got = `threw: ${e.message.split('\n')[0]}`; }
  const pass = JSON.stringify(got) === JSON.stringify(want) && !errors.length;
  if (!pass) fails++;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)} ${[...new Set(errors)].join(' | ')}`}`);
  await context.close();
};
// Drag from one fraction of the bar to another, released there.
const drag = async (page, from, to) => {
  const box = await page.locator('.nds-slider-track').first().boundingBox();
  const isRtl = await page.evaluate(() => document.documentElement.dir === 'rtl');
  const x = (at) => box.x + 6 + (box.width - 12) * (isRtl ? 1 - at : at), y = box.y + box.height / 2;
  await page.mouse.move(x(from), y); await page.mouse.down();
  await page.mouse.move(x((from + to) / 2), y, { steps: 4 }); await page.mouse.move(x(to), y, { steps: 4 });
  await page.mouse.up();
};
const values = (page) => page.evaluate(() => settle(40).then(values));

const cases = [
  // ── Thumbs that meet ──
  () => check('a thumb dragged past the other stops at it', two, async (p) => { await drag(p, 0.2, 0.9); const up = await values(p); await p.evaluate(() => NDS.Slider.setValues('.nds-slider-range', [20000, 60000])); await drag(p, 0.6, 0.05); return [up, await values(p)]; }, [[60000, 60000], [20000, 20000]]),
  () => check('the same on an Arabic page', two, async (p) => { await drag(p, 0.2, 0.9); return values(p); }, [60000, 60000], 'ar'),
  () => check('both at the top end, the lowest comes back down', range(100000, 100000), async (p) => { await drag(p, 1, 0.4); return values(p); }, [40000, 100000]),
  () => check('both at the bottom end, the highest goes up', range(0, 0), async (p) => { await drag(p, 0, 0.6); return values(p); }, [0, 60000]),
  () => check('different steps: no crash, and the lowest stays the lowest', range(22, 60, 1, 5, 100), async (p) => { await drag(p, 0.6, 0.1); return values(p); }, [22, 25]),
  () => check('start values that cross are put right', range(62, 20, 1, 5, 100), (p) => values(p), [62, 65]),
  () => check('the lowest thumb moved before the script came gives way itself', two, (p) => p.evaluate(async () => { NDS.Slider.destroy(); $('.nds-slider-min').focus(); $('.nds-slider-min').value = 80000; NDS.Slider.init(); return values(); }), [60000, 60000]),
  () => check('no listener reads crossed thumbs; one change, on release', two, async (p) => { await drag(p, 0.2, 0.9); return p.evaluate(() => settle().then(() => [seen.filter(([, low, high]) => low > high).length, seen.filter(([type]) => type === 'change')])); }, [0, [['change', 60000, 60000]]]),
  () => check('a key past the other thumb changes nothing', range(60000, 60000), async (p) => { await p.focus('.nds-slider-min'); await p.keyboard.press('End'); return values(p); }, [60000, 60000]),
  () => check('an input event you fire moves only its own thumb', two, (p) => p.evaluate(() => { $('.nds-slider-min').value = 90000; $('.nds-slider-min').dispatchEvent(new Event('input', { bubbles: true })); return values(); }), [60000, 60000]),

  // ── States ──
  () => check('an error clears when the user moves the thumb', `<form class="nds-form">${one}</form>`, async (p) => { await p.evaluate(() => NDS.Form.setStatus($('.nds-slider-container'), 'error', 'Too low')); await drag(p, 0.25, 0.6); return p.evaluate(() => [$('.nds-slider-container').dataset.status || null, document.querySelectorAll('.nds-feedback-message').length]); }, [null, 0]),
  () => check('in a group too, on the field and on the group', `<form class="nds-form"><div class="nds-form-group">${one}</div></form>`, async (p) => {
    const out = []; for (const selector of ['.nds-slider-container', '.nds-form-group']) { await p.evaluate((s) => NDS.Form.setStatus($(s), 'error', 'Too low'), selector); await p.focus('.nds-slider'); await p.keyboard.press('ArrowRight'); out.push(await p.evaluate((s) => $(s).dataset.status || null, selector)); } return out;
  }, [null, null]),
  () => check('a status your own listener sets stays', `<form class="nds-form">${one}</form>`, async (p) => {
    await p.evaluate(() => $('.nds-slider').addEventListener('input', () => NDS.Form.setStatus($('.nds-slider-container'), 'error', 'Too high'))); await p.focus('.nds-slider'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); return p.evaluate(() => $('.nds-slider-container').dataset.status);
  }, 'error'),
  () => check('a thumb removed in a drag leaves no stray change', two, async (p) => {
    const box = await p.locator('.nds-slider-track').boundingBox(); await p.mouse.move(box.x + 6 + (box.width - 12) * 0.2, box.y + 12); await p.mouse.down(); await p.mouse.move(box.x + box.width * 0.9, box.y + 12, { steps: 6 });
    await p.evaluate(() => { window.gone = $('.nds-slider-min'); window.strays = 0; gone.remove(); gone.addEventListener('change', () => strays++); }); await p.mouse.up(); await p.mouse.click(5, 5); await p.mouse.click(5, 5); return p.evaluate(() => settle().then(() => strays));
  }, 0),
  () => check('disabled and readonly set on the input reach the field, and leave it', one, (p) => p.evaluate(async () => {
    const input = $('.nds-slider'), out = []; for (const [name, on] of [['disabled', true], ['disabled', false], ['readOnly', true], ['readOnly', false]]) { input[name] = on; await settle(); out.push($('.nds-slider-container').dataset.state || null); } return out;
  }), ['disabled', null, 'readonly', null]),
  () => check('a range takes them on both thumbs, and gives them back', two, (p) => p.evaluate(async () => {
    const both = () => [...document.querySelectorAll('.nds-slider')].map((input) => input.disabled); $('.nds-slider-max').disabled = true; await settle(); const on = both(); $('.nds-slider-max').disabled = false; await settle(); return [on, both()];
  }), [[true, true], [false, false]]),
  () => check('read-only: the step keys hold, with a modifier too', one.replace('class="nds-slider"', 'class="nds-slider" readonly'), async (p) => { await p.focus('.nds-slider'); for (const key of ['ArrowRight', 'End', 'Control+ArrowRight', 'Alt+ArrowLeft', 'Meta+ArrowLeft']) await p.keyboard.press(key); return values(p); }, [5000]),

  // ── Output ──
  () => check('decimals fit the reserved width', single(0, 1, 0.05, 0.5), (p) => p.evaluate(() => { NDS.Slider.setValue('slider-budget', 0.55); const out = $('.nds-slider-value'), text = document.createRange(); text.selectNodeContents(out); return [out.textContent, text.getBoundingClientRect().width <= out.getBoundingClientRect().width + 0.5]; }), ['0.55', true]),
  () => check('a minus stays left of its number on an Arabic page', single(-50, 50, 1, -20), (p) => p.evaluate(() => {
    const text = $('.nds-slider-value').firstChild, at = text.data.indexOf('-'), range = document.createRange(); const left = (from, to) => { range.setStart(text, from); range.setEnd(text, to); return range.getBoundingClientRect().left; };
    return [NDS.Slider.getValue('slider-budget'), left(at, at + 1) < left(at + 1, text.length)];
  }), [-20, true], 'ar'),

  // ── Lifecycle ──
  () => check('a reset reaches a slider outside its form', `<form id="f"></form>${one.replace('class="nds-slider"', 'class="nds-slider" form="f"')}`, (p) => p.evaluate(async () => { NDS.Slider.setValue('slider-budget', 15000); $('#f').reset(); await settle(); return [$('.nds-slider-value').textContent, $('.nds-slider-track').style.getPropertyValue('--slider-fill-end')]; }), ['5,000', '25%']),
  () => check('inputs added after their container start it', one, (p) => p.evaluate(async () => {
    const late = document.createElement('div'); late.className = 'nds-slider-container'; document.body.append(late); await settle(); const before = late.hasAttribute('data-nds-slider-initialized');
    late.innerHTML = '<div class="nds-slider-track"><input type="range" class="nds-slider" value="75"></div><output class="nds-slider-value"></output>'; await settle(); return [before, late.hasAttribute('data-nds-slider-initialized'), late.querySelector('output').textContent, late.querySelector('.nds-slider-track').style.getPropertyValue('--slider-fill-end')];
  }), [false, true, '75', '75%']),
  () => check('an input put in its control later paints, and can be locked', one, (p) => p.evaluate(async () => {
    const old = $('.nds-slider'), track = $('.nds-slider-track'); const next = old.cloneNode(); old.remove(); await settle(); next.setAttribute('value', '10000'); next.value = 10000; track.append(next); await settle(); next.disabled = true; await settle();
    return [$('.nds-slider-value').textContent, track.style.getPropertyValue('--slider-fill-end'), $('.nds-slider-container').dataset.state];
  }), ['10,000', '50%', 'disabled']),
  () => check('null stops or measures nothing; no argument still means all', one + two, (p) => p.evaluate(() => { const count = () => document.querySelectorAll('[data-nds-slider-initialized]').length; NDS.Slider.destroy(null); NDS.Slider.refresh(null); NDS.Slider.destroy(undefined); const kept = count(); NDS.Slider.destroy(); return [kept, count()]; }), [2, 0]),
  () => check('create(), refresh() and destroy() take an input in the slider', one, (p) => p.evaluate(async () => {
    const container = $('.nds-slider-container'), input = $('.nds-slider'), on = () => container.hasAttribute('data-nds-slider-initialized'); NDS.Slider.destroy(input); const off = on(); const made = NDS.Slider.create('slider-budget') === container; input.max = 10000; NDS.Slider.refresh(input); await settle();
    return [off, made, on(), input.hasAttribute('data-nds-slider-initialized'), $('.nds-slider-track').style.getPropertyValue('--slider-fill-end')];
  }), [false, true, true, false, '50%']),
];
// Four at a time: more pages at once slow the drags.
await Promise.all(Array.from({ length: 4 }, async () => { while (cases.length) await cases.shift()(); }));
await browser.close();
console.log(`\n${ENGINE}: ${fails ? `${fails} failed` : 'all passed'}`);
process.exit(fails ? 1 : 0);
