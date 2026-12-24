// Code: colors of nested CSS, regex literals and quoted `>`, the language guess, highlight() after a text change, print.
//   node scripts/check-code.mjs [baseUrl]    ENGINE=webkit for Safari
//   Serves the bundles in assets/js; OLD_JS=<dir> serves those in <dir>, to prove a case fails on an older build
import { launch, ENGINE } from './lib/browser.mjs';
import { existsSync, readFileSync } from 'node:fs';
const BASE = (process.argv[2] || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const JS = process.env.OLD_JS || 'assets/js';

const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on('pageerror', (e) => { if (!/ResizeObserver loop/.test(e.message)) errors.push(e.message); });
await page.route('**/assets/js/*.min.js*', (r) => {
  const name = new URL(r.request().url()).pathname.split('/').pop();
  if (name.startsWith('nds-cookies')) return r.fulfill({ body: '', contentType: 'text/javascript' });
  const file = [`${JS}/${name}`, `assets/js/${name}`].find((f) => existsSync(f));
  return file ? r.fulfill({ body: readFileSync(file), contentType: 'text/javascript' }) : r.continue();
});
await page.goto(`${BASE}/components/code.html`, { waitUntil: 'load' });
await page.waitForFunction(() => window.NDS?.init?.mount);
await page.evaluate(async () => {
  await NDS.loadBundle('code');
  await NDS.init.ready;
  // A fresh block; `button` adds a copy button with those classes.
  window.block = (className, text, button) => {
    document.querySelector('#code-test')?.remove();
    const host = document.createElement('div');
    host.id = 'code-test';
    host.innerHTML = `<div class="nds-code">${button ? `<div class="nds-code-action"><button class="nds-btn nds-subtle nds-copy ${button}" aria-label="Copy"><i class="hgi hgi-stroke hgi-copy-01"></i></button></div>` : ''}<code class="${className}"></code></div>`;
    document.querySelector('main').prepend(host);
    const code = host.querySelector('code');
    code.textContent = text;
    return code;
  };
  window.spans = (code) => [...code.querySelectorAll('[class^="nds-syntax-"]')].map((s) => `${s.className.slice(11)}:${s.textContent}`);
  window.tag = (code) => code.closest('.nds-code').querySelector('.nds-code-lang')?.textContent;
});

let fails = 0;
const ok = (name, pass, detail = '') => { if (!pass) fails++; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : '\n      ' + detail}`); };
const check = async (name, run, arg) => {
  try { const got = await page.evaluate(run, arg); ok(name, got === true, JSON.stringify(got)); } catch (e) { ok(name, false, e.message.split('\n')[0]); }
};
// Every span in `want` is there, and the text is what went in.
const colors = (name, className, text, want) => check(name, ({ className, text, want }) => {
  const code = block(className, text); NDS.Code.highlight(code);
  const got = spans(code);
  return (want.every((w) => got.includes(w)) && code.textContent === text) || { got, text: code.textContent };
}, { className, text, want });

await colors('CSS: a nested pseudo-class', 'lang-css', '.a { &:hover { color: red; } margin: 0; }', ['keyword::hover', 'property:color', 'value:red', 'property:margin', 'value:0']);
await colors('CSS: a nested @media, last declaration with no semicolon', 'lang-css', '.a { @media (min-width: 640px) { color: red } margin: 0 }', ['selector:@media (min-width: 640px)', 'property:color', 'value:red', 'property:margin']);
await colors('CSS: a top-level @media still holds rules', 'lang-css', '@media print { a:hover { color: red; } }\n.b { top: 0; }', ['keyword::hover', 'property:color', 'selector:.b', 'property:top']);
await colors('CSS: a custom property', 'lang-css', ':root { --a: 1px; --b: {}; color: red; }', ['property:--a', 'value:1px', 'property:color']);
await colors('CSS: a template value is not a nested rule', 'lang-css', '.a { width: calc(#{$x} + 1px); }', ['property:width']);
await colors('CSS: a {{ }} value is not a nested rule', 'lang-css', '.a { color: {{ c }}; }', ['property:color']);
await colors('CSS: delimiters in a string and a url()', 'lang-css', '.a::before { content: "};"; background: url(data:image/png;base64,iV//BO=); color: red; }', ['value:"};"', 'value:url(data:image/png;base64,iV//BO=)', 'property:color']);
await colors('JS: a quote in a regex literal', 'lang-js', "const a = s.replace(/'/g, '');\nconst b = 'x'; return b;", ["string:'x'", 'keyword:return']);
await colors('JS: a string continued on the next line', 'lang-js', '"a\\\nb"; const n = "q"', ['string:"q"', 'keyword:const']);
await colors('JS: a word after a spread, a word as a member', 'lang-js', '[...new Set(x)]; p.catch(f)', ['keyword:new', 'builtin:Set']);
await check('JS: .catch stays plain', () => { const c = block('lang-js', 'p.catch(f)'); NDS.Code.highlight(c); return spans(c).length === 0 || spans(c); });
await colors('HTML: a > in a quoted attribute', 'lang-html', '<button onclick="if (a > b) go()" class="x">Go</button>', ['value:"if (a > b) go()"', 'attr:class', 'value:"x"']);
await colors('HTML: a quote left open', 'lang-html', "<p class=\"x>don't</p>\n<b>y</b>", ['tag:p', 'tag:b']);

await check('the guess: CSS with var(), @import and .export-btn, and JS', () => {
  const guess = (text) => NDS.Code.detectLanguage(document.createElement('code'), text);
  const got = ['.a { color: var(--p); }', '@import url("a.css"); .a { top: 0; }', '.export-btn { top: 0; }', 'my-let { top: 0; }',
    'var a = 1;', 'const {a} = b;', 'export{a}', 'await import("x")', 'if (a) { function b() {} }', '<b>x</b>'].map(guess).join();
  return got === 'css,css,css,css,javascript,javascript,javascript,javascript,javascript,html' || got;
});
await check('the guess on a 40,000 letter word is fast', () => {
  const from = performance.now(); NDS.Code.detectLanguage(document.createElement('code'), 'a'.repeat(40000));
  const ms = performance.now() - from;
  return ms < 200 || ms;
});
await check('CRLF text keeps its lines', () => {
  const code = block('lang-js', 'a\r\n\r\nb'); NDS.Code.highlight(code); NDS.Code.highlight(code);
  return code.textContent === 'a\n\nb' || code.textContent;
});
await check('highlight() again keeps leading blank lines; new text drops its first newline', () => {
  const code = block('lang-js', '\n\n\nfoo()');
  for (let i = 0; i < 3; i++) NDS.Code.highlight(code);
  const again = code.textContent;
  code.textContent = '\nbar()'; NDS.Code.highlight(code);
  return (again === '\n\nfoo()' && code.textContent === 'bar()') || { again, now: code.textContent };
});
await check('the language tag follows the block; an authored one stays', () => {
  const code = block('lang-css', 'a { top: 0; }'); NDS.Code.highlight(code);
  const first = tag(code);
  code.className = 'lang-js'; code.textContent = 'let a'; NDS.Code.highlight(code);
  const second = tag(code), count = code.parentElement.querySelectorAll('.nds-code-lang.lang-js').length;
  const other = block('lang-css', 'a'); other.insertAdjacentHTML('beforebegin', '<span class="nds-tag nds-code-lang">Mine</span>'); NDS.Code.highlight(other);
  return (first === 'CSS' && second === 'JavaScript' && count === 1 && tag(other) === 'Mine') || { first, second, count, other: tag(other) };
});
await check('the tab stop follows the text', () => {
  const code = block('lang-js', 'a'); NDS.Code.highlight(code);
  const stops = [code.getAttribute('tabindex')];
  for (const text of ['x'.repeat(900), 'a']) { code.textContent = text; NDS.Code.highlight(code); stops.push(code.getAttribute('tabindex')); }
  return stops.join() === ',0,' || stops;
});
await check('a hidden block keeps its tab stop', () => {
  const code = block('lang-js', 'x'.repeat(900)); NDS.Code.highlight(code);
  code.hidden = true; code.style.display = 'none'; NDS.Code.highlight(code);
  return code.getAttribute('tabindex') === '0' || code.getAttribute('tabindex');
});
await check('a copy button keeps its authored size', () => {
  const sizes = ['nds-lg', 'nds-sm', ''].map((size) => { const code = block('lang-js', 'a', size || 'plain'); NDS.Code.init(); return code.parentElement.querySelector('button').matches('.nds-icon-only.nds-md'); });
  return sizes.join() === 'false,false,true' || sizes;
});

await page.emulateMedia({ media: 'print' });
await check('print shows the whole block, long lines and table rows wrapped', () => {
  const got = [['lang-js', `${'x'.repeat(900)}\n`.repeat(3) + 'a\n'.repeat(200)], ['lang-markdown', `| ${'cell '.repeat(300)} |\n`.repeat(60)]].map(([className, text]) => {
    const code = block(className, text); NDS.Code.highlight(code);
    return code.clientHeight >= code.scrollHeight && code.clientWidth >= code.scrollWidth && code.clientHeight > 900;
  });
  return got.join() === 'true,true' || got;
});

ok('no page errors', errors.length === 0, errors.join(' | '));
await browser.close();
console.log(`\n${ENGINE}: ${fails ? `${fails} failed` : 'all passed'}`);
process.exit(fails ? 1 : 0);
