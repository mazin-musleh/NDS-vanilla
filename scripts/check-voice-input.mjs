// Voice Input with a fake speech engine: typing while the mic is open, what closes the mic, change, maxlength, the target, labels, tones.
//   node scripts/check-voice-input.mjs    ENGINE=webkit for Safari. No server: runs the files in _js
//   OLD_JS=<dir> runs the files in <dir>, to prove a case fails on an older version
//   ponytail: the fake proves how NDS reacts, not how a real microphone behaves; test that by hand.
import { launch, ENGINE } from './lib/browser.mjs';
import { readFileSync } from 'node:fs';
const JS = process.env.OLD_JS || '_js';
const files = ['core', 'validation', 'field', 'typing', 'form', 'feedback', 'voice-input'].map((name) => readFileSync(`${JS}/nds-${name}.js`, 'utf8'));
const packs = Object.fromEntries(['ar', 'en'].map((lang) => [lang, readFileSync(`assets/i18n/${lang}.json`, 'utf8')]));

const browser = await launch();
const field = (id, attributes = '', { before = '', container = '', after = '' } = {}) => `<div class="nds-form-container" id="c-${id}" ${container}><div class="nds-form-header"><label for="${id}"><span class="nds-label">L</span></label></div><div class="nds-form-control"><input type="text" id="${id}" ${attributes}><div class="nds-form-action">${before}<button id="m-${id}" class="nds-btn nds-voice-input" type="button" aria-label="Start voice input" aria-pressed="false">mic</button></div></div>${after}</div>`;

let fails = 0;
const check = async (name, body, run, want, { head = '', clock = false } = {}) => {
  const context = await browser.newContext();   // its own: the fake clock covers a whole context
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => { if (!/ResizeObserver loop/.test(e.message)) errors.push(e.message); });
  let got;
  try {
    if (clock) await page.clock.install();
    await page.setContent(`<!doctype html><html lang="en" dir="ltr"><head>${head}<title>t</title></head><body>${body}</body></html>`);
    await page.evaluate(() => {
      window.recs = []; window.tones = []; window.events = [];
      window.SpeechRecognition = window.webkitSpeechRecognition = class {
        constructor() { recs.push(this); this.aborted = false; }
        start() { if (!window.isPrompting) this.onstart?.(); }
        abort() { this.aborted = true; }
        say(transcript, isFinal) { const result = [{ transcript }]; result.isFinal = !!isFinal; this.onresult?.({ resultIndex: 0, results: [result] }); }
      };
      window.AudioContext = class {
        state = 'running'; currentTime = 0;
        createOscillator() { return { connect: (g) => g, frequency: { setValueAtTime: (f) => tones.push(f) }, start() {}, stop() {} }; }
        createGain() { return { connect: (d) => d, gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} } }; }
      };
      for (const type of ['input', 'change']) document.addEventListener(type, (e) => events.push(`${type}:${e.target.value}`), true);
      window.$ = (id) => document.getElementById(id);
      window.isOn = (id = 'm-a') => $(id).getAttribute('aria-pressed') === 'true';
      window.say = (text, isFinal) => recs.at(-1).say(text, isFinal);
    });
    for (const content of files) await page.addScriptTag({ content });
    await page.evaluate(() => { NDS.Form.init(); NDS.VoiceInput.init(); });
    got = await run(page);
  } catch (e) { got = `threw: ${e.message.split('\n')[0]}`; }
  const pass = JSON.stringify(got) === JSON.stringify(want) && !errors.length;
  if (!pass) fails++;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)} ${errors.join(' | ')}`}`);
  await context.close();
};
const say = (page, text, isFinal) => page.evaluate(([t, f]) => say(t, f), [text, isFinal]);
const state = (page) => page.evaluate(() => ({ value: $('a').value, on: isOn() }));
const caret = (page, at) => page.evaluate((n) => { $('a').focus(); $('a').setSelectionRange(n, n); }, at);

await Promise.all([
  // ── Text ──
  check('text typed after the spoken words stays, and so does the caret', field('a'), async (p) => {
    await p.click('#m-a'); await say(p, 'hello'); await p.keyboard.type(' TYPED'); await say(p, 'hello world', true); await p.keyboard.type('!');
    return p.evaluate(() => $('a').value);
  }, 'hello world TYPED!'),
  check('text typed before the spoken words stays', field('a'), async (p) => {
    await p.click('#m-a'); await say(p, 'hello'); await caret(p, 0); await p.keyboard.type('Oh '); await say(p, 'hello world', true);
    return p.evaluate(() => $('a').value);
  }, 'Oh hello world'),
  check('text typed before the first word stays', field('a'), async (p) => {
    await p.click('#m-a'); await p.keyboard.type('Dear'); await say(p, 'Sara', true);
    return p.evaluate(() => $('a').value);
  }, 'Dear Sara'),
  check('a value a script sets wins and closes the mic', field('a'), async (p) => {
    await p.click('#m-a'); await p.evaluate(() => { say('ri'); NDS.setValue($('a'), 'Jeddah'); say('ri yad', true); });
    return state(p);
  }, { value: 'Jeddah', on: false }),
  check('words go in at the caret, with no space before punctuation or after a bracket', field('a', 'value="Send to , please ()"'), async (p) => {
    await caret(p, 8); await p.click('#m-a'); await say(p, 'Riyadh', true);
    await caret(p, 24); await p.click('#m-a'); await say(p, 'today', true);
    return p.evaluate(() => $('a').value);
  }, 'Send to Riyadh, please (today)'),
  check('the caret counts after Tab passes another button', field('a', 'value="one two"', { before: '<button type="button" id="clear">c</button>' }), async (p) => {
    await caret(p, 3); await p.evaluate(() => { $('clear').focus(); $('m-a').focus(); }); await p.keyboard.press('Enter'); await say(p, 'X', true);
    return p.evaluate(() => $('a').value);
  }, 'one X two'),
  check('maxlength trims the words', field('a', 'maxlength="8" value="Hi you"'), async (p) => {
    await caret(p, 2); await p.click('#m-a'); await say(p, 'wonderful', true);
    return p.evaluate(() => $('a').value);
  }, 'Hi w you'),
  check('a stop after an interim sends one change; a final sends one', field('a'), async (p) => {
    await p.click('#m-a'); await say(p, 'hello wor'); await p.click('#m-a');
    const stopped = await p.evaluate(() => events.splice(0));
    await p.evaluate(() => { $('a').value = ''; }); await p.click('#m-a'); await say(p, 'x', true);
    return [stopped, await p.evaluate(() => events)];
  }, [['input:hello wor', 'change:hello wor'], ['input:x', 'change:x']]),

  check('typing keeps the mic open in a field the app writes in capitals', field('a'), async (p) => {
    await p.evaluate(() => $('a').addEventListener('input', () => { const at = $('a').selectionStart; $('a').value = $('a').value.toUpperCase(); $('a').setSelectionRange(at, at); }));
    await p.click('#m-a'); await say(p, 'hello'); await p.keyboard.type(' you'); const on = await p.evaluate(() => isOn()); await say(p, 'hello to', true);
    return [on, await p.evaluate(() => $('a').value)];
  }, [true, 'HELLO TO YOU']),
  check('a full field sends no event', field('a', 'maxlength="2" value="Hi"'), async (p) => {
    await p.click('#m-a'); await say(p, 'x', true); return p.evaluate(() => events);
  }, []),
  check('Enter after an interim: change comes before the app reads the form', `<form id="f">${field('a')}<button>Send</button></form>`, async (p) => {
    await p.evaluate(() => $('f').addEventListener('submit', (e) => { e.preventDefault(); events.push('submit'); }));
    await p.click('#m-a'); await say(p, 'hi'); await p.keyboard.press('Enter'); return p.evaluate(() => events.map((e) => e.split(':')[0]).join());
  }, 'input,change,submit'),

  // ── The target ──
  check('a <meta> with the same name is not the target', '<textarea name="description" id="a"></textarea><button id="m-a" type="button" class="nds-voice-input" data-voice-target="description">m</button>', async (p) => {
    await p.click('#m-a'); await say(p, 'x', true); return state(p);
  }, { value: 'x', on: false }, { head: '<meta name="description" content="c">' }),
  check('the same name in two forms: the button fills its own', '<form><input name="q" id="a"></form><form><input name="q" id="b"><button id="m-a" type="button" class="nds-voice-input" data-voice-target="q">m</button></form>', async (p) => {
    await p.click('#m-a'); await say(p, 'x', true); return p.evaluate(() => [$('a').value, $('b').value]);
  }, ['', 'x']),
  check('an id that starts with a digit, and an id on a <div>', '<input id="1a"><div id="box"></div><button id="m-a" type="button" class="nds-voice-input" data-voice-target="1a">m</button><button id="m-b" type="button" class="nds-voice-input" data-voice-target="box" aria-pressed="false">m</button>', async (p) => {
    await p.click('#m-a'); await say(p, 'x', true); await p.click('#m-b'); return p.evaluate(() => [$('1a').value, isOn('m-b')]);
  }, ['x', false]),
  check('a custom element with a text value is a target', '<x-field id="a"></x-field><button id="m-a" type="button" class="nds-voice-input" data-voice-target="a">m</button>', async (p) => {
    await p.evaluate(() => customElements.define('x-field', class extends HTMLElement { value = ''; }));
    await p.click('#m-a'); await say(p, 'x', true); return p.evaluate(() => $('a').value);
  }, 'x'),
  check('a field in a disabled fieldset takes none', '<fieldset disabled><input id="a"></fieldset><button id="m-a" type="button" class="nds-voice-input" data-voice-target="a">m</button>', async (p) => {
    await p.click('#m-a'); return p.evaluate(() => recs.length);
  }, 0),
  check('a read-only field takes no dictation', field('a', 'readonly value="keep"'), async (p) => {
    await p.evaluate(() => $('m-a').click()); return [await state(p), await p.evaluate(() => recs.length)];
  }, [{ value: 'keep', on: false }, 0]),

  // ── What closes the mic ──
  check('a click toggles it', field('a'), async (p) => {
    await p.click('#m-a'); const on = await p.evaluate(() => isOn()); await p.click('#m-a'); return [on, await p.evaluate(() => isOn())];
  }, [true, false]),
  check('leaving through the mic button closes it', `${field('a')}<input id="z">`, async (p) => {
    await p.click('#m-a'); await p.evaluate(() => $('m-a').focus()); const onMic = await p.evaluate(() => isOn());
    await p.evaluate(() => $('z').focus()); return [onMic, await p.evaluate(() => isOn()), await p.evaluate(() => recs[0].aborted)];
  }, [true, false, true]),
  check('a right-click on the mic does not hold it open', `${field('a')}<input id="z">`, async (p) => {
    await p.click('#m-a'); await p.click('#m-a', { button: 'right' }); await p.evaluate(() => $('z').focus()); return p.evaluate(() => isOn());
  }, false),
  check('a press dragged off the mic, then another field, closes it', `${field('a')}<input id="z" style="margin:80px">`, async (p) => {
    await p.click('#m-a'); const box = await p.locator('#m-a').boundingBox();
    await p.mouse.move(box.x + 3, box.y + 3); await p.mouse.down(); await p.mouse.move(400, 400); await p.mouse.up(); await p.click('#z');
    return p.evaluate(() => isOn());
  }, false),
  check('the window losing focus keeps it; a hidden page closes it', field('a'), async (p) => {
    await p.click('#m-a');
    const kept = await p.evaluate(() => { $('a').dispatchEvent(new FocusEvent('blur')); return isOn(); });
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true }); document.dispatchEvent(new Event('visibilitychange')); });
    return [kept, await p.evaluate(() => isOn())];
  }, [true, false]),
  check('a mic with no type does not send the form', `<form id="f">${field('a').replace(' type="button"', '')}</form>`, async (p) => {
    await p.evaluate(() => { window.sent = 0; $('f').addEventListener('submit', (e) => { sent++; e.preventDefault(); }); });
    await p.click('#m-a'); return p.evaluate(() => [sent, isOn()]);
  }, [0, true]),
  check('30 seconds count from when the mic opens; an unanswered prompt ends too', field('a'), async (p) => {
    await p.evaluate(() => { window.isPrompting = true; }); await p.click('#m-a');
    await p.clock.runFor(25000); await p.evaluate(() => recs[0].onstart()); await p.clock.runFor(25000);
    const open = await p.evaluate(() => isOn()); await p.clock.runFor(6000); const closed = await p.evaluate(() => isOn());
    await p.evaluate(() => $('m-a').click()); await p.clock.runFor(31000);
    return [open, closed, await p.evaluate(() => isOn())];
  }, [true, false, false], { clock: true }),

  // ── What the user sees and hears ──
  check('tones: open and close once each, an error has its own', field('a'), async (p) => {
    await p.click('#m-a'); await say(p, 'x', true); await p.click('#m-a'); await p.click('#m-a');
    await p.click('#m-a'); await p.evaluate(() => recs.at(-1).onend()); await p.click('#m-a'); await p.evaluate(() => recs.at(-1).onerror({ error: 'network' }));
    return p.evaluate(() => tones.join());
  }, '800,400,800,400,800,400,800,200'),
  check('a mic message gives the field its own error back', field('a', '', { container: 'data-status="error"', after: '<span class="nds-feedback nds-outline" data-status="error"><span class="nds-feedback-message">Server says no</span></span>' }), async (p) => {
    await p.click('#m-a'); await p.evaluate(() => recs[0].onerror({ error: 'no-speech' }));
    const during = await p.evaluate(() => $('c-a').getAttribute('data-message')); await p.clock.runFor(5000);
    return [during, await p.evaluate(() => [$('c-a').getAttribute('data-status'), $('c-a').querySelector('.nds-feedback-message')?.textContent])];
  }, ['No speech detected', ['error', 'Server says no']], { clock: true }),
  check('an error with no text comes back too, and a plain field ends clear', field('a', '', { container: 'data-status="error"' }) + field('b'), async (p) => {
    for (const id of ['a', 'b']) { await p.click(`#m-${id}`); await p.evaluate(() => recs.at(-1).onerror({ error: 'no-speech' })); }
    await p.clock.runFor(5000);
    return p.evaluate(() => ['a', 'b'].map((id) => $(`c-${id}`).getAttribute('data-status')));
  }, ['error', null], { clock: true }),
  check('a permanent hint comes back itself; a hidden error and a bare icon do not show', field('a', '', { after: '<span class="nds-feedback" data-status="warning" data-permanent><span class="nds-feedback-message">Hint</span></span>' })
    + field('b', '', { after: '<span class="nds-feedback" data-status="error" hidden><span class="nds-feedback-message">Invalid</span></span>' }) + field('d', '', { after: '<span class="nds-feedback" data-status="error"></span>' }), async (p) => {
    for (const id of ['a', 'b', 'd']) { await p.click(`#m-${id}`); await p.evaluate(() => recs.at(-1).onerror({ error: 'no-speech' })); }
    await p.clock.runFor(5000);
    return p.evaluate(() => ['a', 'b', 'd'].map((id) => [$(`c-${id}`).getAttribute('data-status'), [...$(`c-${id}`).querySelectorAll('.nds-feedback:not([hidden]) .nds-feedback-message')].map((el) => el.textContent).join()]));
  }, [[null, 'Hint'], [null, ''], [null, '']], { clock: true }),
  check('the label follows a language switch', field('a'), async (p) => {
    await p.click('#m-a'); await say(p, 'x', true); const english = await p.evaluate(() => $('m-a').getAttribute('aria-label'));
    await p.evaluate(async (packs) => {
      for (const lang in packs) { NDS.i18n._files[lang] = JSON.parse(packs[lang]); NDS.i18n._loads[lang] = Promise.resolve(NDS.i18n._files[lang]); }
      const changed = new Promise((done) => document.addEventListener('nds:language:change', done, { once: true }));
      document.documentElement.lang = 'ar'; NDS.i18n._switchLanguage(); await changed;
    }, packs);
    return [english, await p.evaluate(() => $('m-a').getAttribute('aria-label'))];
  }, ['Start voice input (English)', 'بدء الإدخال الصوتي (العربية)']),
  check('a page in a third language names that language', field('a'), async (p) => {
    await p.evaluate(() => { document.documentElement.lang = 'fr'; }); await p.click('#m-a'); await say(p, 'x', true);
    return p.evaluate(() => [recs[0].lang, $('m-a').getAttribute('aria-label')]);
  }, ['fr', 'Start voice input (French)']),
]);

await browser.close();
console.log(`\n${ENGINE}: ${fails ? `${fails} failed` : 'all passed'}`);
process.exit(fails ? 1 : 0);
