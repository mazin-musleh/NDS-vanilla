// User Feedback on a routed fake origin: what Submit sends, Close, late replies, focus, the cookie, return visits, route changes.
//   node scripts/check-user-feedback.mjs    ENGINE=webkit for Safari. No server: runs the files in _js on the markup in _includes
//   OLD_JS=<dir> runs the files in <dir>, to prove a case fails on an older version
import { launch, ENGINE } from './lib/browser.mjs';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const JS = process.env.OLD_JS || '_js';
const files = ['core', 'validation', 'field', 'form', 'checkbox', 'radio', 'feedback', 'rating', 'user-feedback'].map((name) => readFileSync(`${JS}/nds-${name}.js`, 'utf8'));
const packs = Object.fromEntries(['ar', 'en'].map((lang) => [lang, readFileSync(`assets/i18n/${lang}.json`, 'utf8')]));
const sass = `require 'sass-embedded'; puts Sass.compile_string(File.read(ARGV[0]).sub("'../mixins'", "'mixins'"), load_paths: ['_sass']).css`;
const css = execFileSync('ruby', ['-e', sass, '_sass/components/_user-feedback.scss'], { encoding: 'utf8' }) + '[hidden]{display:none!important}';
const FORM = '<form class="nds-form">', API = '<form class="nds-form" action="/api" method="post">';
const survey = readFileSync('_includes/user-feedback.html', 'utf8').replace(FORM, API);
const stars = readFileSync('_includes/user-feedback-rating.html', 'utf8').replace(FORM, API);
const noForm = (html) => html.replace(API, '<div class="nds-form">').replace('</form>', '</div>');

const browser = await launch();
let fails = 0;
// reply(route, n) answers the nth send; none: 204.
const check = async (name, body, run, want, reply = (route) => route.fulfill({ status: 204 })) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = [], sent = [];
  page.on('pageerror', (e) => { if (!/ResizeObserver loop/.test(e.message)) errors.push(e.message); });
  await page.route('**/*', (route) => {
    const request = route.request(), url = new URL(request.url());
    if (url.pathname.endsWith('.json')) return route.fulfill({ contentType: 'application/json', body: packs[/(\w+)\.json/.exec(url.pathname)?.[1]] || '{}' });
    if (url.pathname === '/api') { sent.push(request.method() + url.search); return reply(route, sent.length); }
    return route.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en" dir="ltr"><head><title>t</title><style>${css}</style></head><body>${body}</body></html>` });
  });
  const open = async (path = '/a') => {
    await page.goto(`http://demo.test${path}`);
    await page.evaluate(() => {
      window.$ = (selector) => document.querySelector(selector);
      window.settle = (ms = 40) => new Promise((resolve) => setTimeout(resolve, ms));
      window.data = null;   // what the last Submit read, as text
      document.addEventListener('nds:user-feedback:submit', (e) => { data = [new URLSearchParams([...e.detail.data]).toString(), e.detail.answer]; });
      window.look = () => [$('.nds-user-feedback').dataset.state || 'question', $('.nds-user-feedback-status').textContent.trim()];
      window.focusIn = () => ['.nds-user-feedback-status', '.nds-user-feedback-submit-btn', '.nds-user-feedback-answer-btn', '.nds-user-feedback-details'].find((selector) => $(selector).contains(document.activeElement)) || document.activeElement.tagName;
    });
    for (const content of files) await page.addScriptTag({ content });
    await page.evaluate(() => { NDS.init ||= {}; NDS.init.isOwned ||= () => false; NDS.init.isPending ||= () => false; NDS.Form.init(); NDS.Rating.init(); NDS.UserFeedback.init(); return settle(); });
  };
  let got;
  try { await open(); got = await run(page, open, sent); } catch (e) { got = `threw: ${e.message.split('\n')[0]}`; }
  const pass = JSON.stringify(got) === JSON.stringify(want) && !errors.length;
  if (!pass) fails++;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)} ${errors.join(' | ')}`}`);
  await context.close();
};
const answer = (page, value) => page.click(`[data-answer="${value}"]`);
const fillNo = async (page) => { await answer(page, 'No'); await page.check('#feedback-no-long'); await page.check('#feedback-gender-male'); };
const submit = (page) => page.click('.nds-user-feedback-submit-btn');
const close = (page) => page.click('.nds-user-feedback-close');
const look = (page, ms = 80) => page.evaluate((n) => settle(n).then(look), ms);
const DONE = 'Your feedback is submitted!', FAILED = 'An error occurred, please try again';
const later = (status, ms = 400) => (route) => { setTimeout(() => route.fulfill({ status }).catch(() => {}), ms); };

const cases = [
  // ── What Submit sends ──
  () => check('Submit sends once, shows success and remembers it', survey, async (p, open, sent) => {
    await fillNo(p); await p.dblclick('.nds-user-feedback-submit-btn'); const now = await look(p); const cookie = await p.evaluate(() => document.cookie); await open(); return [sent, now, cookie, await look(p)];
  }, [['POST'], ['status', DONE], 'nds-feedback_a=submitted', ['status', DONE]]),
  () => check('the answer goes out, and the other answer\'s reasons do not', survey, async (p) => {
    await answer(p, 'Yes'); await p.check('#feedback-yes-relevant'); await p.check('#feedback-yes-written'); await fillNo(p); await submit(p);
    return [await p.evaluate(() => data), await p.evaluate(() => [$('#feedback-yes-relevant').checked, $('#feedback-yes-relevant').disabled])];
  }, [['why-no=too-long&gender=male&comment=&useful=No', 'No'], [true, false]]),
  () => check('a <div class="nds-form"> in a page-wide form sends that form', `<form action="/api" method="post"><input type="hidden" name="token" value="t">${noForm(survey)}</form>`, async (p, open, sent) => {
    await fillNo(p); await submit(p); const now = await look(p); return [sent, await p.evaluate(() => data[0]), now[0]];
  }, [['POST'], 'token=t&why-no=too-long&gender=male&comment=&useful=No', 'status']),
  () => check('with no <form>, a listener gets the widget\'s fields', noForm(survey), async (p) => {
    await fillNo(p); await p.fill('#feedback-comment', 'hi'); await submit(p); return p.evaluate(() => data[0]);
  }, 'why-no=too-long&gender=male&comment=hi&useful=No'),
  () => check('method="get" puts the data in the address', survey.replace('method="post"', 'method="get"'), async (p, open, sent) => { await fillNo(p); await submit(p); const now = await look(p); return [sent, now[0]]; }, [['GET?why-no=too-long&gender=male&comment=&useful=No'], 'status']),
  () => check('a 200 with a body that is not JSON is a success', survey, async (p) => { await fillNo(p); await submit(p); return look(p); }, ['status', DONE], (route) => route.fulfill({ status: 200, contentType: 'application/json', body: 'OK' })),
  () => check('setStatus() takes an id', survey.replace('class="nds-user-feedback"', 'class="nds-user-feedback" id="w"'), async (p) => {
    await p.evaluate(() => document.addEventListener('nds:user-feedback:submit', (e) => e.preventDefault())); await fillNo(p); await submit(p); await p.evaluate(() => NDS.UserFeedback.setStatus('w')); return look(p);
  }, ['status', DONE]),

  // ── Close, errors, late replies ──
  () => check('Close clears errors and puts every field back', survey.replace('<div class="nds-user-feedback-comment">', '<div class="nds-user-feedback-comment"><input id="t" name="t" value="first"><select id="s"><option>1<option>2</select><textarea id="t2"></textarea><input type="checkbox" id="c" checked>'), async (p) => {
    await answer(p, 'No'); await submit(p); const errors = () => p.evaluate(() => document.querySelectorAll('.nds-form-group[data-status]').length); const before = await errors();
    await p.fill('#t', 'x'); await p.selectOption('#s', '2'); await p.fill('#t2', 'x'); await p.uncheck('#c'); await p.check('#feedback-no-other'); await close(p);
    return [before, await errors(), await p.evaluate(() => [$('#t').value, $('#s').value, $('#t2').value, $('#c').checked, $('#feedback-no-other').checked])];
  }, [2, 0, ['first', '1', '', true, false]]),
  () => check('Close clears the stars and their error', stars, async (p) => {
    await answer(p, 'rate'); await submit(p); await p.locator('.nds-user-feedback-details .nds-rating-star').nth(3).click(); await close(p);
    return p.evaluate(() => [$('.nds-user-feedback-details .nds-rating').ndsRating.getValue(), $('[data-rating-value]').value, document.querySelectorAll('[data-status="error"]').length]);
  }, [0, '0', 0]),
  () => check('a late error after Close stays quiet', survey, async (p) => { await fillNo(p); await submit(p); await close(p); return look(p, 700); }, ['question', ''], later(500)),
  () => check('a late success leaves a form opened again, and is remembered', survey, async (p) => {
    await fillNo(p); await submit(p); await close(p); await answer(p, 'Yes'); await p.check('#feedback-yes-relevant'); const now = await look(p, 700); return [now, await p.evaluate(() => [$('#feedback-yes-relevant').checked, document.cookie])];
  }, [['details', ''], [true, 'nds-feedback_a=submitted']], later(204)),
  () => check('a retry drops the old error while it waits', survey, async (p) => { await fillNo(p); await submit(p); const first = await look(p); await submit(p); return [first, await look(p, 60), await look(p, 700)]; },
    [['details', FAILED], ['details', ''], ['status', DONE]], (route, n) => (n === 1 ? route.fulfill({ status: 500 }) : later(204)(route))),
  () => check('an answer other than Yes or No opens with no reasons', survey.replace('data-answer="No"', 'data-answer="Maybe"'), async (p) => {
    await answer(p, 'Yes'); await answer(p, 'Maybe'); return p.evaluate(() => [$('.nds-user-feedback').hasAttribute('data-answer'), $('.nds-why-yes').getClientRects().length]);
  }, [false, 0]),

  () => check('Close keeps what the page filled in after create, and an author\'s hint', survey.replace('<div class="nds-user-feedback-comment">', '<div class="nds-user-feedback-comment"><input id="mail"><select id="late"></select><div class="nds-form-container" id="hint" data-status="help"><input></div>'), async (p) => {
    await p.evaluate(() => { $('#mail').value = 'me@x'; $('#late').innerHTML = '<option>a<option>b'; }); await answer(p, 'No'); await p.fill('#mail', 'other'); await p.selectOption('#late', 'b'); await close(p);
    return p.evaluate(() => [$('#mail').value, $('#late').value, $('#hint').dataset.status]);
  }, ['me@x', 'a', 'help']),
  () => check('Close resets fields and options that came after the form opened, and a select that had no pick', survey.replace('<div class="nds-user-feedback-comment">', '<div class="nds-user-feedback-comment"><select id="late"></select><select id="none"><option>a<option>b</select><p id="add"></p>'), async (p) => {
    await p.evaluate(() => { $('#none').selectedIndex = -1; }); await answer(p, 'No'); await p.evaluate(() => { $('#late').innerHTML = '<option>a<option>b'; $('#add').innerHTML = '<input id="mail" value="x">'; });
    await p.selectOption('#late', 'b'); await p.selectOption('#none', 'b'); await p.fill('#mail', 'typed'); await close(p); return p.evaluate(() => [$('#late').value, $('#none').selectedIndex, $('#mail').value]);
  }, ['a', -1, 'x']),
  () => check('destroy then create on an open form keeps the answer', survey, async (p) => {
    await fillNo(p); await p.evaluate(() => { const el = $('.nds-user-feedback'); NDS.UserFeedback.destroy(el); NDS.UserFeedback.create(el); }); await submit(p); return p.evaluate(() => data);
  }, ['why-no=too-long&gender=male&comment=&useful=No', 'No']),
  () => check('a 2 MB reply is a success', survey, async (p) => { await fillNo(p); await submit(p); return look(p, 500); }, ['status', DONE], (route) => route.fulfill({ status: 200, contentType: 'text/html', body: 'x'.repeat(2e6) })),

  // ── Focus and scroll ──
  () => check('focus follows a send of your own that disables Submit', survey, async (p) => {
    await p.evaluate(() => { let n = 0; document.addEventListener('nds:user-feedback:submit', (e) => { e.preventDefault(); const button = $('.nds-user-feedback-submit-btn'); button.disabled = true; setTimeout(() => { button.disabled = false; NDS.UserFeedback.setStatus(e.target, n++ ? 'success' : 'error'); }, 60); }); });
    await fillNo(p); const send = async () => { await p.focus('.nds-user-feedback-submit-btn'); await p.keyboard.press('Enter'); return p.evaluate(() => settle(250).then(focusIn)); }; return [await send(), await send()];
  }, ['.nds-user-feedback-submit-btn', '.nds-user-feedback-status']),
  () => check('keyboard focus follows: open, Close, error, success', stars, async (p) => {
    const at = () => p.evaluate(() => settle(150).then(focusIn)); const press = async (selector) => { await p.focus(selector); await p.keyboard.press('Enter'); return at(); };
    const opened = await press('[data-answer="rate"]'), closed = await press('.nds-user-feedback-close'); await press('[data-answer="rate"]'); await p.keyboard.press('End');
    return [opened, closed, await press('.nds-user-feedback-submit-btn'), await press('.nds-user-feedback-submit-btn')];
  }, ['.nds-user-feedback-details', '.nds-user-feedback-answer-btn', '.nds-user-feedback-submit-btn', '.nds-user-feedback-status'], (route, n) => route.fulfill({ status: n === 1 ? 500 : 204 })),
  () => check('focus the visitor moved away stays there', `${survey}<input id="z">`, async (p) => { await fillNo(p); await submit(p); await p.focus('#z'); await look(p, 700); return p.evaluate(() => document.activeElement.id); }, 'z', later(204)),
  () => check('a tall section around the widget does not scroll the page away', `<section style="padding:3000px 0">${/<form[\s\S]*<\/form>/.exec(survey)[0]}</section>`, async (p) => {
    await fillNo(p); await submit(p); await look(p, 900); return p.evaluate(() => { const top = $('.nds-user-feedback').getBoundingClientRect().top; return top > 0 && top < innerHeight; });
  }, true),

  // ── The cookie, return visits, routes, language ──
  () => check('the star recap shows the score now, and hides on a return visit', stars, async (p, open) => {
    const recap = () => p.evaluate(() => [$('.nds-user-feedback-recap').getClientRects().length > 0, $('[data-rating-score]').textContent]);
    await answer(p, 'rate'); await p.locator('.nds-user-feedback-details .nds-rating-star').nth(3).click(); await submit(p); await look(p); const now = await recap(); await open(); return [now, (await recap())[0]];
  }, [[true, '(4.0)'], false]),
  () => check('a path with ; is remembered', survey, async (p, open) => { await open('/a;id=1'); await fillNo(p); await submit(p); await look(p); await open('/a;id=1'); return look(p); }, ['status', DONE]),
  () => check('a route change during a send saves the page it was sent from', survey, async (p) => {
    await fillNo(p); await submit(p); await p.evaluate(() => { NDS.UserFeedback.destroy($('.nds-user-feedback')); history.pushState({}, '', '/b'); }); await look(p, 700); return p.evaluate(() => document.cookie);
  }, 'nds-feedback_a=submitted', later(204)),
  () => check('a widget kept for the next page asks again', survey, async (p) => {
    await fillNo(p); await submit(p); await look(p); await p.evaluate(() => { const el = $('.nds-user-feedback'); NDS.UserFeedback.destroy(el); history.pushState({}, '', '/b'); NDS.UserFeedback.create(el); });
    return [await look(p), await p.evaluate(() => [$('#feedback-no-long').checked, $('.nds-user-feedback-question').getClientRects().length > 0])];
  }, [['question', ''], [false, true]]),
  () => check('the message follows a live language change', survey, async (p) => {
    await fillNo(p); await submit(p); await look(p); const ar = await p.evaluate(async () => { document.documentElement.lang = 'ar'; await settle(400); return look()[1] !== 'Your feedback is submitted!' && look()[1].length > 0; }); return ar;
  }, true),
];
// Five at a time: twenty contexts at once slow each other past the waits.
await Promise.all(Array.from({ length: 5 }, async () => { while (cases.length) await cases.shift()(); }));
await browser.close();
console.log(`\n${ENGINE}: ${fails ? `${fails} failed` : 'all passed'}`);
process.exit(fails ? 1 : 0);
