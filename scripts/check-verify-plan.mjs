// nds-verify ends by naming a page its NDS-PLAN.md marks done that has audit errors in the run, and
// takes no picture of a "part" state unless the project's own CSS moves or sizes it.
// Stub pages with a stub audit, so no build is needed.
//   node scripts/check-verify-plan.mjs
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TOOL = join(ROOT, 'scripts/release-template/nds-verify.mjs');
const DIR = join(ROOT, 'tmp/check-verify-plan');
rmSync(DIR, { recursive: true, force: true });
mkdirSync(DIR, { recursive: true });
let fails = 0;
const ok = (name, pass, detail = '') => { if (!pass) fails++; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '\n' + detail}`); };

const CSS = { '/clean-knob': '.app .nds-btn { --btn-radius: 2px } p { margin: 0 }', '/clean-brand': '.nds-btn { color: red; border-radius: 0 9px; font-family: serif }', '/clean-scoped': '.app .nds-btn, .app-btn { padding: 9px }', '/clean-bare': 'button { margin: 9px }',
    '/clean-elsewhere': '.nds-btn { padding: 9px }', '/clean-opened': '.nds-menu { padding: 9px }' };
// What each later check must name, beside its look-alike that it must not.
const BODY = {
    '/clean-gaps': `<div class="nds-card nds-hollow"></div><div class="nds-chart"></div><div class="nds-card">Text</div>
        <main><section id="late"><h2>Late</h2><div class="nds-section-body"><ul></ul></div></section><section><div class="nds-section-body">Text</div></section></main>
        <div class="nds-chart nds-ok"><svg width="90" height="20"><rect width="90" height="20" fill="#0b3a6e"/></svg></div><div class="nds-chart nds-sunk" style="background:#242a30"><svg width="90" height="20"><rect width="90" height="20" fill="#0b3a6e"/></svg></div>
        <table class="nds-bare"><thead><tr><th>Name</th></tr></thead><tbody></tbody></table><a href="#">Nowhere</a><a href="/clean">Somewhere</a><a href="">Somewhere again</a><a class="nds-digital-stamp-registration" href="#">[DGA registration number]</a>
        <script>fetch('/api/items/12'); fetch('/api/tested'); fetch('/data.js')</script>`,
    '/clean-dialog': '<div class="nds-chart nds-under"></div><dialog open><div class="nds-card nds-inside"></div></dialog>',
};
// The path's last word picks the audit's answer.
const server = createServer((req, res) => {
    const path = req.url.split('?')[0];
    const severity = /clean/.test(path) ? null : /warn/.test(path) ? 'warn' : 'error';
    const findings = /knob|brand/.test(path) ? [{ severity: 'warn', rule: 'shared', message: 'same' }] : severity ? [{ severity, rule: 'stub', message: 'broken' }] : [];
    res.writeHead(200, { 'content-type': 'text/html' }).end(`<!doctype html><html lang="en" data-nds-loaded><title>t</title><link rel="icon" href="data:,">${CSS[path] ? `<style>${CSS[path]}</style>` : ''}<p>Page</p><button class="nds-btn app-btn">Go</button><div class="nds-menu" hidden>Menu</div>${BODY[path] || ''}
        <script>window.NDS = { init: { audit: async () => ${JSON.stringify(findings)} } }</script></html>`);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;

// Runs the tool on these paths with this plan; returns the lines of its mismatch block.
async function run(paths, plan, base = origin) {
    if (plan) writeFileSync(join(DIR, 'NDS-PLAN.md'), plan); else rmSync(join(DIR, 'NDS-PLAN.md'), { force: true });
    writeFileSync(join(DIR, 'config.json'), JSON.stringify({ base, widths: [1280], themes: ['light'], pages: paths.map((path) => ({ path })) }));
    const child = spawn(process.execPath, [TOOL, 'config.json', '--text'], { cwd: DIR });
    let out = '';
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { out += d; });
    const timer = setTimeout(() => { out += '\nTIMED OUT after 60 s'; child.kill(); }, 60000);
    const code = await new Promise((r) => child.on('exit', r));
    clearTimeout(timer);
    const block = out.split('NDS-PLAN.md does not match this run:\n')[1]?.split('\nSet each')[0];
    return { out, code, lines: block ? block.trim().split(/\r?\n/) : [] };
}
const table = (...rows) => `Managed by NDS IQ\n\n| Page | Route | Legacy libraries | NDS target | Status |\n|---|---|---|---|---|\n${rows.map(([page, route, status]) => `| ${page} | ${route} | none | \`/cart\` look | ${status} |`).join('\n')}\n`;
const expect = async (name, paths, plan, wanted, base) => {
    const r = await run(paths, plan, base);
    const got = r.lines.map((l) => l.split(' in the plan')[0]);
    ok(name, JSON.stringify(got) === JSON.stringify(wanted) && !/run stopped|TIMED OUT/.test(r.out), r.out);
};

await expect('names both done statuses, and only pages with errors', ['/cart', '/orders', '/clean', '/warn', '/open'], table(
    ['Cart', '`/cart`', '**Awaiting Verification**'], ['Orders', '`/orders/` (`src/Orders.js`)', 'Built and Verified'], ['Clean', '/clean', 'Awaiting Verification'],
    ['Warn', '/warn', 'Awaiting Verification'], ['Open', '/open', 'In Progress']), ['/cart: Awaiting Verification', '/orders: Built and Verified']);
await expect('a route with a parameter matches, and an exact row wins over it', ['/items/42', '/items/new'], table(
    ['Item', '`/items/:id`', 'Awaiting Verification'], ['New item', '`/items/new`', 'Planned']), ['/items/42: Awaiting Verification']);
await expect('the home row takes no other page', ['/', '/other'], table(['Home', '`/`', 'Awaiting Verification']), ['/: Awaiting Verification']);
await expect('a hash route and a query match', ['/app/#/records?tab=2', '/list?page=2'], table(
    ['Records', '`#/old`; `/app/#/records`', 'Awaiting Verification'], ['List', '`/list`', 'Awaiting Verification']), ['/app/#/records?tab=2: Awaiting Verification', '/list?page=2: Awaiting Verification']);
await expect('a base in a folder matches a plan that writes the folder', ['/cart'], table(['Cart', '`/shop/cart`', 'Awaiting Verification']), ['/cart: Awaiting Verification'], `${origin}/shop`);
await expect('a page the plan does not name gets no claim', ['/other'], table(['Cart', '/cart', 'Awaiting Verification']), []);
await expect('no plan, no claim', ['/cart'], null, []);

// The second state is a "part": which pages picture it?
rmSync(join(DIR, 'NDS-PLAN.md'), { force: true });
const paths = ['/clean', ...Object.keys(CSS)];
writeFileSync(join(DIR, 'config.json'), JSON.stringify({ base: origin, widths: [1280, 390], themes: ['light'],
    pages: paths.map((path) => ({ path, states: [{ name: 'default', part: true }, { name: 'open', part: true,
        ...(/elsewhere|opened/.test(path) && { run: "document.querySelector('.nds-menu').hidden = false" }) }] })) }));
const child = spawn(process.execPath, [TOOL, 'config.json', '--out', 'out'], { cwd: DIR, stdio: 'ignore' });
const timer = setTimeout(() => child.kill(), 60000);
await new Promise((r) => child.on('exit', r));
clearTimeout(timer);
const pictured = (state) => paths.filter((path) => existsSync(join(DIR, 'out', path.slice(1), `sheet-${state}.png`))).join(' ');
const told = readFileSync(join(DIR, 'out', 'report.txt'), 'utf8').split('Problems:')[1];
ok('a finding many states share is one line', told.split('audit: warn shared').length === 2 && /Also in \d+ more state/.test(told), told);
ok('a page\'s first state is always pictured', pictured('default') === paths.join(' '), pictured('default'));
ok('a part is pictured only when project CSS moves or sizes what it opened, not for a brand', pictured('open') === '/clean-scoped /clean-bare /clean-opened', pictured('open'));

writeFileSync(join(DIR, 'config.json'), JSON.stringify({ base: origin, widths: [1280], themes: ['light'],
    pages: [{ path: '/clean-gaps', states: [{ name: 'default' }, { name: 'failed', fail: '/api/tested', part: true }] }, { path: '/clean-dialog' }] }));
const late = spawn(process.execPath, [TOOL, 'config.json', '--out', 'gaps'], { cwd: DIR, stdio: 'ignore' });
const lateTimer = setTimeout(() => late.kill(), 60000);
await new Promise((r) => late.on('exit', r));
clearTimeout(lateTimer);
const gaps = readFileSync(join(DIR, 'gaps', 'report.txt'), 'utf8').split('Problems:')[1];
ok('names the empty section, card, chart and table, not the full ones', /blank: 4 part\(s\) show nothing: div\.nds-card\.nds-hollow, div\.nds-chart, section#late div\.nds-section-body, table\.nds-bare \(no rows\)/.test(gaps), gaps);
ok('names the empty card in an open dialog, not the chart under it', /nds-inside/.test(gaps) && !/nds-under/.test(gaps), gaps);
ok('names the chart whose color sinks into its background only', /main color of 1 chart\(s\) .*nds-sunk 1\.\d:1/.test(gaps), gaps);
ok('names the link to nowhere only', /sample: 1 .*"Nowhere"/.test(gaps) && !/Somewhere|DGA/.test(gaps), gaps);
ok('names the request no state fails, not the tested one or a script', /when GET \/api\/items\/:id fails/.test(gaps) && !/tested fails|data\.js/.test(gaps), gaps);
ok('a state that fails a request is pictured, whatever its mark', existsSync(join(DIR, 'gaps', 'clean-gaps', 'sheet-failed.png')));

// The re-check command names the failing page and state only, and runs as printed.
writeFileSync(join(DIR, 'config.json'), JSON.stringify({ base: origin, widths: [1280], themes: ['light'],
    pages: [{ path: '/clean' }, { path: '/clean-b' }, { path: '/', states: [{ name: 'default', path: '/clean' }, { name: 'bad one', path: '/broken' }] }] }));
const verify = (args) => new Promise((done) => {
    const p = spawn(process.execPath, [TOOL, 'config.json', '--text', ...args], { cwd: DIR });
    let out = '';
    p.stdout.on('data', (d) => { out += d; });
    p.on('exit', () => done(out));
});
const first = await verify([]);
const [, only, names] = first.match(/--only "([^"]+)" --states "([^"]+)"/) || [];
ok('names the failing state for the re-check', only === '/' && names === 'bad one', first);
const again = await verify(['--only', only || 'none', '--states', names || 'none']);
ok('the re-check runs that state alone', /^\/ \[bad one\]/m.test(again) && !/clean-b/.test(again), again);
ok('a clean run says no second run', /need no second run/.test(await verify(['--only', '/clean-b'])));

server.close();
rmSync(DIR, { recursive: true, force: true });
console.log(fails ? `\n${fails} failed` : '\nall passed');
process.exit(fails ? 1 : 0);
