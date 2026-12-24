// Rating: hover preview, keys, disabled groups, re-rendered stars, first scores, the hidden input, reset, the vote menu.
//   node scripts/check-rating.mjs    ENGINE=webkit for Safari. No server: runs the files in _js and compiles _rating.scss
//   OLD_JS=<dir> runs the files (and _rating.scss) in <dir>, to prove a case fails on an older version
import { launch, ENGINE } from './lib/browser.mjs';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const JS = process.env.OLD_JS || '_js';
const files = ['core', 'validation', 'field', 'form', 'feedback', 'popup', 'dropmenu', 'rating'].map((name) => readFileSync(`${JS}/nds-${name}.js`, 'utf8'));
const packs = Object.fromEntries(['ar', 'en'].map((lang) => [lang, readFileSync(`assets/i18n/${lang}.json`, 'utf8')]));
const sass = `require 'sass-embedded'; puts Sass.compile_string(File.read(ARGV[0]).sub("'../mixins'", "'mixins'"), load_paths: ['_sass']).css`;
const css = execFileSync('ruby', ['-e', sass, process.env.OLD_JS ? `${JS}/_rating.scss` : '_sass/components/_rating.scss'], { encoding: 'utf8' })
  + '.nds-rating{--star-color:rgb(0,0,0);--star-selected:rgb(1,1,1);--star-hovered:rgb(1,1,1);--star-pressed:rgb(1,1,1)} button{border:0;padding:0} [hidden]{display:none!important}';

const vote = (attributes = 'data-rating="0"', n = 5) => `<div class="nds-rating" id="r" ${attributes}>${'<button class="nds-rating-star" type="button"></button>'.repeat(n)}</div>`;
const average = (attributes = 'data-rating="3.9"', id = 'avg') => `<div class="nds-rating" id="${id}" ${attributes}>${'<span class="nds-rating-star"></span>'.repeat(5)}</div>`;
const input = '<input type="hidden" name="score" id="h" value="0" data-rating-value>';
const group = (inner, attributes = '') => `<fieldset class="nds-form-group" id="g" ${attributes}><legend>Q</legend>${inner}</fieldset>`;

const browser = await launch();
let fails = 0;
const check = async (name, body, run, want) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => { if (!/ResizeObserver loop/.test(e.message)) errors.push(e.message); });
  let got;
  try {
    await page.route('**/*.json*', (route) => route.fulfill({ contentType: 'application/json', body: packs[/(\w+)\.json/.exec(route.request().url())?.[1]] || '{}' }));
    await page.setContent(`<!doctype html><html lang="en" dir="ltr"><head><title>t</title><style>${css}</style></head><body>${body}</body></html>`);
    await page.evaluate(() => {
      window.events = [];
      document.addEventListener('nds:rating:change', (e) => events.push(e.detail.value));
      window.$ = (id) => document.getElementById(id);
      window.score = (id = 'r') => $(id).ndsRating.getValue();
      // What the user sees: stars in the filled color, plus the half's.
      window.lit = (id = 'r') => [...$(id).querySelectorAll('.nds-rating-star')].filter((star) => getComputedStyle(star).color === 'rgb(1, 1, 1)').length;
      window.star = (n, id = 'r') => $(id).querySelectorAll('.nds-rating-star')[n - 1];
      window.posted = (id = 'f') => new FormData($(id)).get('score');
      window.settle = () => new Promise((resolve) => setTimeout(resolve, 30));
    });
    for (const content of files) await page.addScriptTag({ content });
    await page.evaluate(() => { NDS.init ||= {}; NDS.init.isOwned ||= () => false; NDS.init.isPending ||= () => false; NDS.Form.init(); NDS.Rating.init(); NDS.Dropmenu.init(); return settle(); });
    got = await run(page);
  } catch (e) { got = `threw: ${e.message.split('\n')[0]}`; }
  const pass = JSON.stringify(got) === JSON.stringify(want) && !errors.length;
  if (!pass) fails++;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)} ${errors.join(' | ')}`}`);
  await context.close();
};
const clickStar = (page, n) => page.locator('#r .nds-rating-star').nth(n - 1).click();

await Promise.all([
  // ── Works as before ──
  check('a click and the arrows pick; Up is more', vote(), async (p) => {
    await clickStar(p, 3); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowUp'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Home');
    return p.evaluate(() => [events, $('r').dataset.rating, document.activeElement === star(1)]);
  }, [[3, 4, 5, 4, 1], '1', true]),
  check('half stars stay on an average', average('data-rating="3.5"'), (p) => p.evaluate(() => [lit('avg'), star(4, 'avg').dataset.state, $('avg').getAttribute('aria-label')]), [3, 'half', '3.5 of 5']),

  // ── Hover ──
  check('the space beside the stars keeps the score on screen', `<div style="width:600px">${vote('data-rating="4"')}</div>`, async (p) => {
    await p.mouse.move(500, 16); const beside = await p.evaluate(() => lit()); await p.locator('.nds-rating-star').nth(1).hover();
    const over = await p.evaluate(() => lit()); await p.mouse.move(500, 300); return [beside, over, await p.evaluate(() => lit())];
  }, [4, 2, 4]),
  check('a pick, then the arrows, show under a pointer that stays', vote(), async (p) => {
    await clickStar(p, 2); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); return p.evaluate(() => lit());
  }, 4),
  check('a form reset shows under a pointer that stays', `<form id="f">${vote()}</form>`, async (p) => {
    await clickStar(p, 4); return p.evaluate(async () => { $('f').reset(); await settle(); return [score(), lit()]; });
  }, [0, 0]),

  // ── Keys ──
  check('browser shortcuts are left alone', vote('data-rating="3"'), async (p) => {
    return p.evaluate(() => ['altKey', 'ctrlKey', 'metaKey'].map((key) => star(3).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', [key]: true, bubbles: true, cancelable: true }))).concat(score()));
  }, [true, true, true, 3]),
  check('one Escape closes a dialog around it', `<dialog id="d">${vote()}</dialog>`, async (p) => {
    await p.evaluate(() => { $('d').showModal(); star(1).focus(); }); await p.keyboard.press('Escape'); return p.evaluate(() => $('d').open);
  }, false),
  check('the vote menu opened with Enter reaches the stars, then Vote', `<div class="nds-dropmenu"><button class="nds-dropmenu-trigger" id="t" type="button">x</button><div class="nds-dropmenu-menu nds-rating-menu" hidden><div class="nds-dropmenu-item" data-no-auto-close>${vote()}</div><button type="button" id="v" class="nds-dropmenu-item">Vote</button></div></div>`, async (p) => {
    await p.focus('#t'); await p.keyboard.press('Enter'); const first = await p.evaluate(() => document.activeElement === star(1));
    await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Tab');
    const next = await p.evaluate(() => document.activeElement.id); await p.keyboard.press('Shift+Tab');
    return [first, next, await p.evaluate(() => [document.activeElement === star(3), score()])];
  }, [true, 'v', [true, 3]]),

  check('arrows in the menu pass the stars; Tab stops there', `<div class="nds-dropmenu"><button class="nds-dropmenu-trigger" id="t" type="button">x</button><div class="nds-dropmenu-menu" hidden><button type="button" id="a" class="nds-dropmenu-item">A</button><div class="nds-dropmenu-item" data-no-auto-close>${vote('data-rating="3"')}</div><button type="button" id="v" class="nds-dropmenu-item">Vote</button></div></div>`, async (p) => {
    await p.focus('#t'); await p.keyboard.press('Enter'); await p.keyboard.press('ArrowDown'); const arrow = await p.evaluate(() => document.activeElement.id);
    await p.evaluate(() => $('a').focus()); await p.keyboard.press('Tab'); return [arrow, await p.evaluate(() => [document.activeElement === star(3), score()])];
  }, ['v', [true, 3]]),

  // ── Disabled ──
  check('stars the page disabled itself stay so after the group', group(vote('data-rating="0"').replaceAll('type="button"', 'type="button" disabled')), (p) => p.evaluate(() => {
    NDS.state.add($('g'), 'disabled'); NDS.state.remove($('g'), 'disabled'); const kept = star(1).disabled; NDS.Rating.enable('r'); return [kept, star(1).disabled, star(1).hasAttribute('aria-disabled')];
  }), [true, false, false]),
  check('a rating put back into a group that is on again works', group(vote(), 'data-state="disabled"'), (p) => p.evaluate(async () => {
    const el = $('r'); el.remove(); await settle(); NDS.state.remove($('g'), 'disabled'); $('g').append(el); await settle(); return star(1).disabled;
  }), false),
  check('one disabled star does not stop the others', vote().replace('type="button"', 'type="button" disabled'), async (p) => { await clickStar(p, 4); return p.evaluate(() => score()); }, 4),
  check('a disabled group holds the stars, and lets them go', group(vote() + input, 'data-state="disabled"'), (p) => p.evaluate(async () => {
    const held = [star(1).disabled, $('r').ndsRating.isDisabled(), $('h').disabled];
    NDS.state.remove($('g'), 'disabled'); const free = [star(1).disabled, $('r').ndsRating.isDisabled(), $('h').disabled];
    NDS.state.add($('g'), 'disabled'); return [held, free, star(1).disabled];
  }), [[true, true, true], [false, false, false], true]),
  check('a group that is enabled again keeps a rating disabled on its own', group(vote() + input), (p) => p.evaluate(() => {
    $('r').ndsRating.disable(); NDS.state.add($('g'), 'disabled'); NDS.state.remove($('g'), 'disabled'); return [star(1).disabled, $('h').disabled];
  }), [true, true]),
  check('no preview in a native disabled fieldset', `<fieldset disabled>${vote('data-rating="2"')}</fieldset>`, async (p) => {
    const box = await p.locator('.nds-rating-star').nth(3).boundingBox(); await p.mouse.move(box.x + 5, box.y + 5);
    return p.evaluate(() => [lit(), getComputedStyle(star(4)).cursor, $('r').ndsRating.isDisabled()]);
  }, [2, 'default', true]),
  check('a disabled rating posts nothing until it is enabled', `<form id="f">${group(vote('data-rating="3"') + input)}</form>`, (p) => p.evaluate(() => {
    const before = posted(); $('r').ndsRating.disable(); const off = posted(); NDS.Rating.enable('r'); return [before, off, posted()];
  }), ['3', null, '3']),
  check('enable() leaves an average display only', average(), async (p) => {
    await p.evaluate(() => NDS.Rating.enable('avg')); await p.locator('.nds-rating-star').nth(4).click(); return p.evaluate(() => [score('avg'), events]);
  }, [3.9, []]),

  // ── Re-rendered markup ──
  check('stars a framework replaces still work', group(vote('data-rating="2"') + input), async (p) => {
    await p.evaluate(() => { $('r').replaceChildren(...[...$('r').children].map(() => { const b = document.createElement('button'); b.type = 'button'; b.className = 'nds-rating-star'; return b; })); return settle(); });
    const shown = await p.evaluate(() => lit()); await clickStar(p, 4); return [shown, await p.evaluate(() => [score(), $('h').value, events])];
  }, [2, [4, '4', [4]]]),
  check('stars that arrive late work', '<div class="nds-rating" id="r" data-rating="2"></div>', async (p) => {
    await p.evaluate(() => { $('r').innerHTML = '<button class="nds-rating-star" type="button"></button>'.repeat(5); return settle(); });
    const role = await p.evaluate(() => [$('r').getAttribute('role'), $('r').getAttribute('aria-label')]); await clickStar(p, 4); return [role, await p.evaluate(() => score())];
  }, [['radiogroup', null], 4]),
  check('an average that becomes a vote, and back', average('data-rating="3"', 'r'), async (p) => {
    const swap = (tag) => p.evaluate((name) => { $('r').innerHTML = `<${name} class="nds-rating-star"></${name}>`.repeat(5); return settle(); }, tag);
    const look = () => p.evaluate(() => [$('r').getAttribute('role'), $('r').getAttribute('aria-label'), $('r').dataset.state || '']);
    await swap('button'); const asVote = await look(); await swap('span'); const asAverage = await look(); await clickStar(p, 5);
    return [asVote, asAverage, await p.evaluate(() => score())];
  }, [['radiogroup', null, 'interactive'], ['img', '3 of 5', ''], 3]),
  check('data-rating written from outside shows, with no event', group(vote('data-rating="2"') + input), (p) => p.evaluate(async () => {
    $('r').dataset.rating = '5'; await settle(); return [score(), lit(), $('h').value, events];
  }), [5, 5, '5', []]),
  check('one created off the page joins its group and form', `<form id="f">${group(input)}</form>`, async (p) => {
    await p.evaluate((html) => { const box = document.createElement('div'); box.innerHTML = html; NDS.Rating.create(box.firstChild); $('g').append(box.firstChild); return settle(); }, vote());
    await clickStar(p, 4); return p.evaluate(async () => { const picked = posted(); $('f').reset(); await settle(); return [picked, posted()]; });
  }, ['4', '0']),
  check('stars that arrive in steps keep the score', '<div class="nds-rating" id="r" data-rating="4"></div>', (p) => p.evaluate(async () => {
    const add = (n) => $('r').insertAdjacentHTML('beforeend', '<button class="nds-rating-star" type="button"></button>'.repeat(n));
    add(2); await settle(); add(3); await settle(); const all = score(); $('r').dataset.rating = '8'; add(5); await settle(); return [all, score()];
  }), [4, 8]),
  check('destroy() leaves no hover or pointer look', vote(), async (p) => {
    await p.locator('.nds-rating-star').nth(2).hover(); return p.evaluate(() => { NDS.Rating.destroy('r'); return [$('r').dataset.state || '', star(1).dataset.state || '']; });
  }, ['', '']),

  // ── First score and the form ──
  check('a first score past the last star is the last star', vote('data-rating="9"') + average('data-rating="-2"'), async (p) => {
    await p.keyboard.press('Tab'); return p.evaluate(() => [score(), document.activeElement === star(5), $('avg').getAttribute('aria-label')]);
  }, [5, true, '0 of 5']),
  check('with no data-rating the saved input value is the score', `<form id="f">${group(vote('') + input.replace('value="0"', 'value="4"'))}</form>`, (p) => p.evaluate(() => [score(), lit(), posted()]), [4, 4, '4']),
  ...[['before', average() + vote()], ['after', vote() + average()]].map(([place, inner]) => check(`an average ${place} the vote: the input and required are the vote's`, group(inner + input, 'data-required'), async (p) => {
    const empty = await p.evaluate(() => [$('h').value, NDS.Rating.validate('g').valid]); await clickStar(p, 2);
    return [empty, await p.evaluate(() => [$('h').value, NDS.Rating.validate('g').valid, NDS.Rating.getValue('g')])];
  }, [['0', false], ['2', true, 2]])),
  check('reset reaches a rating that starts disabled', `<form id="f">${group(vote('data-rating="1" data-state="disabled"') + input)}</form>`, (p) => p.evaluate(async () => {
    $('r').ndsRating.setValue(4); $('f').reset(); await settle(); return [score(), $('h').value];
  }), [1, '1']),
  check('reset leaves an average with no input alone', `<form id="f">${average()}</form>`, (p) => p.evaluate(async () => {
    $('avg').ndsRating.setValue(4.5); $('f').reset(); await settle(); return score('avg');
  }), 4.5),
  check('validate() on a rating with no group reads its score', vote('data-rating="4"'), (p) => p.evaluate(() => NDS.Rating.validate('r').rating), 4),
  check('a required group is announced', group(vote(), 'data-required'), (p) => p.evaluate(() => $('r').getAttribute('aria-required')), 'true'),
]);
await browser.close();
console.log(`\n${ENGINE}: ${fails ? `${fails} failed` : 'all passed'}`);
process.exit(fails ? 1 : 0);
