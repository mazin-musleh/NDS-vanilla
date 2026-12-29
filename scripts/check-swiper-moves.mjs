// Moves, keys, focus, copies, sources and teardown of a swiper, on mounted fixtures. Fails on any miss.
//   node scripts/check-swiper-moves.mjs [baseUrl]      ENGINE=webkit runs it as Safari
// Needs the dev server up. One line per case; exit 1 on a miss.
import { ENGINE, launch } from './lib/browser.mjs';

const BASE = (process.argv[2] || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, '');
const ONE = '--max-slides: 1; --mid-slides: 1; --min-slides: 1';
const PAUSE = '<button type="button" class="nds-btn nds-pause" hidden aria-label="Pause"></button>';
const fixture = (attrs = '', { slides = 5, style = ONE, body = () => '' } = {}) => `
<div id="sw" class="nds-swiper" ${attrs} style="${style}">
  <div class="nds-swiper-wrapper">
    ${Array.from({ length: slides }, (_, i) => `<div class="nds-swiper-slide"><div class="nds-card" style="height:120px">Slide ${i}${body(i)}</div></div>`).join('')}
  </div>
  <div class="nds-swiper-navigation" hidden>
    <div class="nds-swiper-buttons">
      <button type="button" class="nds-btn nds-icon-only nds-md nds-prev" aria-label="Previous slide"></button>
      <button type="button" class="nds-btn nds-icon-only nds-md nds-next" aria-label="Next slide"></button>${PAUSE}
    </div>
    <div class="nds-swiper-pagination"></div>
  </div>
</div>`;

const browser = await launch();
let failed = 0;
const check = (name, ok, detail = '') => {
    if (!ok) failed++;
    console.log(`${ok ? 'pass' : 'FAIL'}  ${name}${detail !== '' ? `  (${detail})` : ''}`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const same = (name, got, want) => check(name, JSON.stringify(got) === JSON.stringify(want), JSON.stringify(got));

async function open(html) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(`${BASE}/playground.html`, { waitUntil: 'load' });
    await page.evaluate(() => NDS.init.ready);
    await page.evaluate((html) => {
        const host = document.createElement('div');
        host.innerHTML = html;
        document.querySelector('main, body').prepend(host);
        NDS.init.mount(host);
    }, html);
    await page.waitForSelector('#sw[data-nds-swiper-initialized]', { state: 'attached' });
    await page.evaluate(() => document.getElementById('sw').scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.mouse.move(0, 0);
    await wait(400);
    return page;
}
const slide = (page) => page.evaluate(() => document.getElementById('sw').ndsSwiper.realIndex);
const jump = async (page, i) => { await page.evaluate((i) => document.getElementById('sw').ndsSwiper.goTo(i, { instant: true }), i); await wait(300); };
// The slide the user sees at the start of the row, not the one the script reports.
const shown = (page) => page.evaluate(() => {
    const row = document.querySelector('#sw .nds-swiper-wrapper'), view = row.getBoundingClientRect(), rtl = document.documentElement.dir === 'rtl';
    const gap = (el) => { const r = el.getBoundingClientRect(); return Math.abs(rtl ? r.right - view.right : r.left - view.left); };
    return Number([...row.children].sort((a, b) => gap(a) - gap(b))[0].textContent.match(/Slide (\d+)/)[1]);
});

const cases = {
    async clicks() {
        for (const attrs of ['', 'data-swiper-loop']) for (const gap of [80, 200]) {
            const page = await open(fixture(attrs, { slides: 8 }));
            const box = await page.locator('#sw .nds-next').boundingBox();
            await page.mouse.move(box.x + 5, box.y + 5);
            for (let i = 0; i < 4; i++) { await page.mouse.down(); await page.mouse.up(); await wait(gap); }
            await wait(1800);
            same(`${attrs || 'plain'}: 4 clicks ${gap} ms apart move 4 slides`, [await slide(page), await shown(page)], [4, 4]);
            await page.close();
        }
        const page = await open(fixture('', { slides: 9, style: '--max-slides: 3; --mid-slides: 3; --min-slides: 3' }));
        await page.evaluate(() => { const s = document.getElementById('sw').ndsSwiper; s.next(); setTimeout(() => s.next(), 150); });
        await wait(1800);
        same('two quick pages stay on the page grid', await slide(page), 6);
        await page.evaluate(() => { const s = document.getElementById('sw').ndsSwiper; s.prev(); setTimeout(() => s.next(), 100); });
        await wait(1800);
        same('a turn back mid-move returns to the start of it', await slide(page), 6);
        await page.close();
    },
    async flags() {
        for (const [attrs, want] of [
            ['data-swiper-loop="false" data-swiper-autoplay="400"', [0, true]],
            ['data-swiper-loop data-swiper-autoplay="false"', [2, true]],
            ['data-swiper-loop data-swiper-autoplay="0"', [2, true]],
            ['data-swiper-loop="true" data-swiper-autoplay', [2, false]],
        ]) {
            const page = await open(fixture(attrs));
            same(`${attrs}: copies, pause button hidden`, await page.evaluate(() => [document.querySelectorAll('#sw .nds-swiper-clone').length, document.querySelector('#sw .nds-pause').hidden]), want);
            await page.close();
        }
    },
    // Tab stops at the slides on screen, then the buttons, once at the bullets, and out.
    async tabStops() {
        const three = '--max-slides: 3; --mid-slides: 3; --min-slides: 3; --peek: 60px';
        const body = (i) => `<button type="button" id="b${i}">b${i}</button>`;
        const at = (page) => page.evaluate(() => { const el = document.activeElement; return el.id || (el.matches('.nds-bullet') ? `dot${el.dataset.page}` : el.matches('.nds-prev') ? 'prev' : el.matches('.nds-next') ? 'next' : el.tagName); });
        const walk = async (page, key, count) => { const got = []; for (let i = 0; i < count; i++) { await page.keyboard.press(key); await wait(40); got.push(await at(page)); } return got.join(' '); };
        const swiper = (attrs) => `<button type="button" id="before">x</button>${fixture(attrs, { slides: 9, style: three, body })}<button type="button" id="after">x</button>`;
        for (const dir of ['ltr', 'rtl']) {
            const page = await open(swiper('')), next = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight', name = (text) => `tab stops, ${dir}: ${text}`;
            await page.evaluate((dir) => { document.documentElement.dir = dir; }, dir); await wait(500);
            await page.focus('#before');
            same(name('first page'), await walk(page, 'Tab', 7), 'sw b0 b1 b2 next dot0 after');
            same(name('and back'), await walk(page, 'Shift+Tab', 7), 'dot0 next b2 b1 b0 sw before');
            await walk(page, 'Tab', 3);
            await page.keyboard.press(next);
            same(name('an arrow key from a slide that leaves goes to the swiper'), await at(page), 'sw');
            await wait(900);
            same(name('second page'), await walk(page, 'Tab', 7), 'b3 b4 b5 prev next dot1 after');
            await walk(page, 'Shift+Tab', 1);
            await page.keyboard.press(next);
            same(name('an arrow key on a dot goes to the next dot'), await at(page), 'dot2');
            await wait(900);
            same(name('and moves the row'), await slide(page), 6);
            await page.keyboard.press(next);
            same(name('the last dot stays'), await at(page), 'dot2');
            same(name('back into the last page'), await walk(page, 'Shift+Tab', 2), 'prev b8');
            await wait(100);
            same(name('no slide stays inert'), await page.evaluate(() => document.querySelectorAll('#sw [inert], #sw[inert]').length), 0);
            await page.close();
        }
        const loop = await open(swiper('data-swiper-loop'));
        await loop.focus('#sw');
        await loop.keyboard.press('ArrowRight');   // LTR or RTL page: a wrap or a step, both land on a full page
        await loop.keyboard.press('ArrowRight'); await loop.keyboard.press('ArrowRight');
        const ids = await walk(loop, 'Tab', 3);
        const first = await slide(loop);
        same('tab stops, loop: Tab in the middle of a wrap lands on the slides on screen', ids, [0, 1, 2].map((n) => `b${first + n}`).join(' '));
        await loop.close();
        const bare = await open(swiper('').replace(/<div class="nds-swiper-navigation"[\s\S]*?<div class="nds-swiper-pagination"><\/div>\s*<\/div>/, ''));
        await bare.focus('#after');
        same('tab stops, no buttons: Shift+Tab from after the row enters the slides on screen', await walk(bare, 'Shift+Tab', 2), 'b2 b1');
        await bare.close();
    },
    // Focus on a slide that only peeks in (a script, a screen reader) brings in the whole slide.
    async tabPeek() {
        for (const attrs of ['', 'data-swiper-loop']) for (const [dir, view] of [['ltr', 1], ['rtl', 1], ['ltr', 3]]) {
            const page = await open(fixture(attrs, { slides: 8, style: `--max-slides: ${view}; --mid-slides: ${view}; --min-slides: ${view}; --peek: 200px`, body: (i) => `<button type="button" id="b${i}">b${i}</button>` }));
            if (dir === 'rtl') { await page.evaluate(() => { document.documentElement.dir = 'rtl'; }); await wait(500); }
            await page.focus('#sw .nds-swiper-slide:not(.nds-swiper-clone) button');
            const cut = [];
            for (const key of [1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0]) {
                await page.keyboard.press('Shift'); // keyboard modality, so focus() is focus-visible
                await page.focus(`#sw .nds-swiper-slide:not(.nds-swiper-clone) #b${key}`);
                await wait(900);
                const got = await page.evaluate(() => {
                    const el = document.activeElement, slide = el.closest('.nds-swiper-slide')?.getBoundingClientRect(), row = document.querySelector('#sw .nds-swiper-wrapper').getBoundingClientRect();
                    return [el.id, !!slide && slide.left >= row.left - 2 && slide.right <= row.right + 2];
                });
                if (!got[1]) cut.push(`${key} ${got[0]}`);
            }
            same(`${attrs || 'plain'} ${dir}, ${view} in view: a focused slide shows whole`, cut, []);
            await page.close();
        }
    },
    async pageKeys() {
        const page = await open(`${fixture()}<div style="height:3000px"></div>`);
        const top = () => page.evaluate(() => Math.round(scrollY));
        await page.hover('#sw .nds-swiper-wrapper');
        await page.keyboard.press('ArrowLeft'); await wait(900);
        same('an arrow with the pointer on the row moves it', await slide(page), 1);
        const before = await top();
        await page.keyboard.press('End'); await wait(1200);
        check('End with the pointer on the row scrolls the page', (await top()) > before + 500 && (await slide(page)) === 1, `${before} -> ${await top()}`);
        await page.evaluate(() => document.getElementById('sw').focus());
        await page.keyboard.press('End'); await wait(1200);
        same('End with the focus in the swiper goes to the last page', await slide(page), 4);
        await page.close();
    },
    async resizeEvent() {
        const page = await open(fixture('', { slides: 6, style: '--max-slides: 3; --mid-slides: 2; --min-slides: 1' }));
        await page.setViewportSize({ width: 400, height: 800 }); await wait(500);
        await jump(page, 5);
        await page.evaluate(() => { window.__seen = []; document.getElementById('sw').addEventListener('nds:swiper:change', (e) => window.__seen.push(e.detail.index)); });
        await page.setViewportSize({ width: 390, height: 800 }); await wait(500);
        same('a new width on the same slide sends no change', await page.evaluate(() => window.__seen), []);
        await page.setViewportSize({ width: 1280, height: 800 }); await wait(900);
        const seen = await page.evaluate(() => window.__seen);
        same('a resize that changes the slide reports it', [seen.at(-1), await slide(page), await shown(page)], [3, 3, 3]);
        await page.close();
    },
    async hiddenGoTo() {
        for (const attrs of ['', 'data-swiper-loop', 'data-swiper-loop data-swiper-autoplay="60000"']) for (const isShownFirst of [false, true]) {
            const page = await open(`<div id="box" ${isShownFirst ? '' : 'style="display:none"'}>${fixture(attrs, { slides: 6 })}</div>`);
            const during = await page.evaluate(async () => {
                const box = document.getElementById('box'), el = document.getElementById('sw'), seen = [];
                box.style.display = 'none';
                await new Promise((r) => setTimeout(r, 200));
                el.addEventListener('nds:swiper:change', (e) => seen.push(e.detail.index));
                el.ndsSwiper.goTo(3); el.ndsSwiper.next();
                const at = el.ndsSwiper.realIndex;
                box.style.display = '';
                await new Promise((r) => setTimeout(r, 900));
                return [at, seen.at(-1), [...el.querySelectorAll('.nds-bullet')].findIndex((b) => b.hasAttribute('aria-current'))];
            });
            same(`${attrs || 'plain'}, ${isShownFirst ? 'hidden later' : 'hidden at start'}: goTo(3) and next() hold when it shows`, [...during, await slide(page), await shown(page)], [4, 4, 4, 4, 4]);
            await page.close();
        }
        // The gallery case: reset while closed, then open and go to a slide at once. And the same after a turn of the phone.
        for (const attrs of ['', 'data-swiper-loop']) for (const width of [1280, 800]) {
            const page = await open(`<div id="box">${fixture(attrs, { slides: 6 })}</div>`);
            await jump(page, 2);
            await page.evaluate(() => { document.getElementById('box').style.display = 'none'; document.getElementById('sw').ndsSwiper.goTo(0); });
            if (width !== 1280) await page.setViewportSize({ width, height: 800 });
            await wait(300);
            await page.evaluate(() => { document.getElementById('box').style.display = ''; document.getElementById('sw').ndsSwiper.goTo(4, { instant: true }); });
            await wait(700);
            same(`${attrs || 'plain'}: shown${width === 1280 ? '' : ' at a new width'}, then goTo(4) at once`, [await slide(page), await shown(page)], [4, 4]);
            await page.close();
        }
        const hero = await open(`<div id="box" style="display:none">${fixture().replace('nds-swiper"', 'nds-swiper nds-hero"').replace(/nds-swiper-slide"/g, (m, at, all) => (all.indexOf(m) === at ? m : `${m} hidden`))}</div>`);
        await hero.evaluate(() => { document.getElementById('sw').ndsSwiper.goTo(2); document.getElementById('box').style.display = ''; });
        await wait(1200);
        same('hero with hidden slides: goTo(2) while hidden', [await slide(hero), await shown(hero)], [2, 2]);
        await hero.close();
        const page = await open(`<div id="box" style="display:none">${fixture().replace('nds-swiper"', 'nds-swiper nds-spotlight"')}</div>`);
        await page.evaluate(() => { document.getElementById('sw').ndsSwiper.goTo(3); document.getElementById('box').style.display = ''; });
        await wait(900);
        same('spotlight: goTo(3) while hidden', [await slide(page), await page.$eval('#sw .nds-swiper-slide:not(.nds-swiper-clone)[data-state~="active"]', (el) => el.textContent.trim())], [3, 'Slide 3']);
        await page.close();
    },
    async seam() {
        // [slides, per view, clicks, dir]: the row is still short of its target when the next click wraps it.
        await Promise.all([[7, 3, 3, 1], [6, 3, 3, 1], [7, 3, 3, -1], [3, 1, 5, 1], [3, 1, 5, -1]].map(async ([slides, per, clicks, dir]) => {
            const page = await open(fixture('data-swiper-loop', { slides, style: `--max-slides: ${per}; --mid-slides: ${per}; --min-slides: ${per}` }));
            for (let i = 0; i < clicks; i++) { await page.evaluate((d) => document.getElementById('sw').ndsSwiper[d > 0 ? 'next' : 'prev'](), dir); await wait(80); }
            await wait(1800);
            const want = ((dir * per * clicks) % slides + slides) % slides;
            same(`loop of ${slides}, ${per} per view: ${clicks} quick ${dir > 0 ? 'next' : 'prev'} wrap in full pages`, [await slide(page), await shown(page)], [want, want]);
            await page.close();
        }));
    },
    async midMove() {
        const page = await open(fixture('data-swiper-loop', { slides: 5 }));
        const got = await page.evaluate(async () => {
            const el = document.getElementById('sw'), seen = [];
            el.addEventListener('nds:swiper:change', (e) => seen.push(e.detail.index));
            el.ndsSwiper.next();
            el.style.width = '600px';
            await new Promise((r) => setTimeout(r, 900));
            return [el.ndsSwiper.realIndex, seen.at(-1)];
        });
        same('a resize during a move lands it and still reports it', got, [1, 1]);
        await page.evaluate(async () => {
            const el = document.getElementById('sw');
            el.ndsSwiper.goTo(4);
            el.style.display = 'none';
            await new Promise((r) => setTimeout(r, 300));
            el.style.display = '';
        });
        await wait(900);
        const at = await slide(page);
        await page.evaluate(() => document.getElementById('sw').ndsSwiper.next());
        await wait(1200);
        same('hidden during a move, next goes on from the slide on screen', await slide(page), (at + 1) % 5);
        await page.close();
    },
    async interrupted() {
        const page = await open(fixture('', { slides: 8 }));
        await page.evaluate(() => {
            const s = document.getElementById('sw').ndsSwiper;
            s.goTo(6);
            setTimeout(() => { s.wrapper.dispatchEvent(new WheelEvent('wheel')); s.wrapper.scrollTo({ left: s.wrapper.scrollLeft, behavior: 'instant' }); }, 60);
        });
        await wait(900);
        const at = await slide(page);
        await page.evaluate(() => document.getElementById('sw').ndsSwiper.next());
        await wait(1200);
        same('after a stopped move, next goes on from the slide on screen', await slide(page) - at, 1);
        await page.close();
    },
    async keys() {
        // Two silent seconds, so the players have something to seek in.
        const wav = Buffer.alloc(44 + 16000, 128);
        wav.write('RIFF', 0); wav.writeUInt32LE(36 + 16000, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
        wav.writeUInt32LE(8000, 24); wav.writeUInt32LE(8000, 28); wav.writeUInt16LE(1, 32); wav.writeUInt16LE(8, 34); wav.write('data', 36); wav.writeUInt32LE(16000, 40);
        const src = `data:audio/wav;base64,${wav.toString('base64')}`;
        const wide = `<video controls width="200" src="${src}"></video><audio controls src="${src}"></audio><div class="box" tabindex="0" style="overflow:auto;width:80px"><div style="width:500px">wide</div></div><a href="#x">link</a>`;
        const page = await open(fixture('', { body: () => wide }));
        for (const [selector, want] of [['video', 0], ['audio', 0], ['.box', 0], ['a', 1]]) {
            await jump(page, 0);
            await page.focus(`#sw ${selector}`);
            await page.evaluate(() => addEventListener('keydown', (e) => { window.__taken = e.defaultPrevented; }, { once: true }));
            await page.keyboard.press('ArrowLeft');
            await wait(900);
            // WebKit's player here does not seek on an arrow, so the browser scrolls the row: only the swiper's part counts.
            if (ENGINE === 'webkit' && selector !== '.box' && !want) { same(`the swiper leaves the arrow to ${selector}`, await page.evaluate(() => window.__taken), false); continue; }
            same(`arrow on ${selector} ${want ? 'moves the row' : 'stays with it'}`, await slide(page), want);
        }
        await page.close();
    },
    async focus() {
        const page = await open(fixture('', { slides: 3 }));
        await page.focus('#sw .nds-next');
        await page.keyboard.press('Enter'); await wait(900);
        same('Enter moves one slide', await slide(page), 1);
        await page.keyboard.press('Space'); await wait(900);
        same('Space moves one slide', await slide(page), 2);
        const next = () => page.evaluate(() => { const b = document.querySelector('#sw .nds-next'); return [document.activeElement === b, b.disabled, b.getAttribute('aria-disabled')]; });
        same('at the end the button keeps the focus and reads as disabled', await next(), [true, false, 'true']);
        await page.keyboard.press('Enter'); await wait(300);
        same('a press there does nothing', await slide(page), 2);
        await page.keyboard.press('ArrowRight'); await wait(900);
        same('and the arrow keys still work', [await slide(page), await next()], [1, [true, false, null]]);
        await page.keyboard.press('ArrowLeft'); await wait(900);
        await page.keyboard.press('Tab');
        same('Tab goes on, not back over the slides, and the button is then disabled', [await page.evaluate(() => !!document.activeElement.closest('.nds-swiper-slide') || document.activeElement.id === 'sw'), await next()], [false, [false, true, null]]);
        await page.close();
    },
    async form() {
        const body = (i) => `<input type="radio" name="pick" value="${i}" ${i ? '' : 'checked'}><input name="text" value="v${i}" required>`;
        const page = await open(`<form id="form">${fixture('data-swiper-loop', { slides: 3, body })}</form>`);
        same('a loop in a form sends each field once and keeps the choice', await page.evaluate(() => {
            document.querySelectorAll('.nds-swiper-clone [required]').forEach((el) => { el.value = ''; });
            const form = document.getElementById('form');
            return [[...new FormData(form)].map((x) => x.join('=')).join('&'), form.checkValidity()];
        }), ['pick=0&text=v0&text=v1&text=v2', true]);
        await page.close();
    },
    async direction() {
        for (const attrs of ['', 'data-swiper-loop']) {
            const page = await open(fixture(attrs, { slides: 6 }));
            await jump(page, 3);
            await page.evaluate(() => { document.documentElement.dir = 'ltr'; });
            await wait(900);
            same(`${attrs || 'plain'}: a direction change keeps the slide`, [await slide(page), await shown(page)], [3, 3]);
            await page.close();
        }
    },
    async resize() {
        for (const attrs of ['', 'data-swiper-loop']) {
            const page = await open(fixture(attrs, { slides: 9, style: '--max-slides: 3; --mid-slides: 2; --min-slides: 1' }));
            await jump(page, 6);
            const seen = [];
            for (const width of [800, 400, 1280]) {
                await page.setViewportSize({ width, height: 800 });
                await wait(700);
                seen.push(await slide(page), await shown(page));
            }
            same(`${attrs || 'plain'}: a new width keeps the slide`, seen, [6, 6, 6, 6, 6, 6]);
            await page.close();
        }
    },
    async hidden() {
        const page = await open(`<div id="box">${fixture('data-swiper-loop')}</div>`);
        await jump(page, 2);
        await page.evaluate(() => { document.getElementById('box').style.display = 'none'; });
        await wait(300);
        const during = await slide(page);
        await page.evaluate(() => { document.getElementById('box').style.display = ''; });
        await wait(600);
        same('hidden and shown again keeps the slide', [during, await slide(page), await shown(page)], [2, 2, 2]);
        await page.close();
    },
    async sources() {
        const list = ['https://a.test/w_300,h_200/a.jpg 1x,https://a.test/b.jpg 2x', 'a.jpg  300w,\n   b c.jpg 600w', 'a.jpg, b.jpg 2x', 'data:image/gif;base64,R0lG 1x'];
        const page = await open(fixture('', { slides: 5, body: (i) => (list[i] ? `<img class="set" srcset="${list[i]}" alt="">` : '<picture><source data-srcset="late.webp"><img src="data:," alt=""></picture>') }));
        same('srcset: a comma in a URL, double spaces and unencoded spaces', await page.$$eval('#sw .set', (els) => els.map((el) => el.getAttribute('srcset'))),
            ['https://a.test/w_300,h_200/a.jpg 1x, https://a.test/b.jpg 2x', 'a.jpg 300w, b%20c.jpg 600w', 'a.jpg, b.jpg 2x', 'data:image/gif;base64,R0lG 1x']);
        await page.close();
        const lazy = await open(fixture('', { slides: 3, body: () => '<picture><source data-srcset="late.webp"><img src="data:," alt=""></picture>' }));
        await wait(300);
        check('a lazy <source> beside a plain <img> loads', await lazy.$eval('#sw source', (el) => el.getAttribute('srcset') === 'late.webp'));
        await lazy.close();
    },
    async live() {
        const page = await open(fixture('data-swiper-loop data-swiper-autoplay="3000"', { slides: 4, body: (i) => (i === 1 ? '<video muted></video>' : '') }));
        await page.evaluate(() => {
            const video = document.querySelector('#sw video');
            Object.defineProperty(video, 'duration', { get: () => Infinity });
            document.getElementById('sw').ndsSwiper.goTo(1);
        });
        await wait(1800);
        const ring = await page.$eval('#sw .nds-pause', (el) => el.style.getPropertyValue('--progress-duration'));
        same('a live video keeps the wait of the row', [await slide(page), ring], [1, '3000ms']);
        await page.close();
    },
    async teardown() {
        for (const attrs of ['', 'data-swiper-loop data-swiper-autoplay="60000"']) {
            const page = await open(fixture(`data-state="mine" ${attrs}`));
            same(`${attrs ? 'autoplay' : 'plain'}: destroy puts the markup back`, await page.evaluate(() => {
                const el = document.getElementById('sw'), state = el.dataset.state;
                NDS.Swiper.destroy(el);
                return [state, el.dataset.state, el.querySelector('.nds-pause').hidden, el.querySelectorAll('.nds-swiper-clone, .nds-bullet').length];
            }), [attrs ? 'mine' : 'mine at-start', 'mine', true, 0]);
            await page.close();
        }
        const page = await open(fixture());
        check('a second destroy() leaves the new instance alone', await page.evaluate(() => {
            const el = document.getElementById('sw'), old = el.ndsSwiper;
            old.destroy();
            const next = NDS.Swiper.create(el);
            old.destroy();
            return el.ndsSwiper === next && el.hasAttribute('data-nds-swiper-initialized') && el.querySelectorAll('.nds-bullet').length === 5;
        }));
        await page.close();
    },
};

try {
    // Side by side: each case has its own pages.
    await Promise.all(Object.entries(cases).map(([name, run]) => run().catch((e) => check(`${name} ran`, false, e.message.split('\n')[0]))));
} finally {
    await browser.close();
}
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
