// Hero video and single hero, in a browser: builds its pages from the built home page and the hero
// canon into _site/check-hero-video/, then checks play/pause, the slider pause, reduced motion,
// phone files, failed and missing files, a swapped video, the audit rule, and CLS.
//   node scripts/check-hero-video.mjs [baseUrl]   needs a server on the built _site (bundle exec jekyll serve); SITE=<dir> for another build dir
//   VIDEO=<mp4> [VIDEO_SM=<mp4>]  a sample video; with none and no demo files, Chrome records a 2 s test clip
// A site rebuild deletes the pages; each run writes them again.
// ENGINE=webkit runs it as Safari.
import http from 'node:http';
import { launch, ENGINE } from './lib/browser.mjs';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const SITE = process.env.SITE || join(ROOT, '_site'); // the build the server serves
const TARGET = new URL((process.argv[2] || 'http://localhost:4002/NDS-vanilla').replace(/\/$/, ''));
const PREFIX = TARGET.pathname.replace(/\/$/, '');

// A server of our own in front of the site. WebKit's video requests never reach a Playwright route, and it
// takes 8 s to see a 404 from jekyll serve. failVideo answers for a video: truthy = 404.
let failVideo = null;
const videoRequests = [];
const server = http.createServer(async (q, r) => {
    if (q.url.endsWith('.mp4')) {
        videoRequests.push(q.url);
        if (await failVideo?.()) { r.writeHead(404, { 'cache-control': 'no-store' }); r.end(); return; }
    }
    const headers = { ...q.headers, host: TARGET.host };
    // No 304: jekyll serve can answer a cached video's range with one, which Chrome cannot play.
    for (const name of ['if-none-match', 'if-modified-since', 'if-range']) delete headers[name];
    const up = http.request({ hostname: TARGET.hostname, port: TARGET.port || 80, path: q.url, method: q.method, headers }, (s) => {
        r.writeHead(s.statusCode, { ...s.headers, 'cache-control': 'no-store' });
        s.pipe(r);
    });
    up.on('error', () => { if (!r.headersSent) r.writeHead(502); r.end(); });
    r.on('close', () => up.destroy()); // the browser drops a video request it no longer needs
    q.pipe(up);
});
await new Promise((resolve) => server.listen(0, resolve));
const BASE = `http://localhost:${server.address().port}${PREFIX}`;

// ── Pages ──
const media = join(SITE, 'docs-assets', 'video');
mkdirSync(media, { recursive: true });
const copies = [
    [process.env.VIDEO, 'hero.mp4'], [process.env.VIDEO_SM || process.env.VIDEO, 'hero_sm.mp4'],
    [join(SITE, 'assets/img/riyadhcenter_IQ.webp'), 'hero-poster.webp'], [join(SITE, 'assets/img/riyadhcenter_IQ_sm.webp'), 'hero-poster_sm.webp'],
];
// A given video always wins; the posters only fill a gap (the demo's own come with the build).
for (const [from, name] of copies) if (from && (name.endsWith('.mp4') || !existsSync(join(media, name)))) copyFileSync(from, join(media, name));
const browser = await launch();
for (const name of ['hero.mp4', 'hero_sm.mp4']) {
    if (existsSync(join(media, name))) continue;
    const page = await browser.newPage();
    const bytes = await page.evaluate(() => new Promise((resolve) => {
        const canvas = Object.assign(document.createElement('canvas'), { width: 320, height: 180 });
        const g = canvas.getContext('2d');
        const rec = new MediaRecorder(canvas.captureStream(30), { mimeType: 'video/mp4;codecs=avc1' });
        const chunks = [];
        rec.ondataavailable = (e) => chunks.push(e.data);
        rec.onstop = async () => resolve([...new Uint8Array(await new Blob(chunks).arrayBuffer())]);
        let f = 0;
        const draw = () => { g.fillStyle = `hsl(${f++ * 6} 60% 40%)`; g.fillRect(0, 0, 320, 180); if (rec.state === 'recording') requestAnimationFrame(draw); };
        rec.start(); draw();
        setTimeout(() => rec.stop(), 2000);
    }));
    writeFileSync(join(media, name), Buffer.from(bytes));
    await page.close();
}

const home = readFileSync(join(SITE, 'index.html'), 'utf8').replace(/<video[\s\S]*?<\/video>/g, ''); // the home's own video slide: each page sets its own
const pictureEnd = home.indexOf('</picture>', home.indexOf('nds-hero-image-wrapper')) + '</picture>'.length;
const video = `<video id="hv1" class="nds-hero-image nds-hero-video" muted loop playsinline preload="none" aria-hidden="true"><source media="(max-width: 768px)" src="${PREFIX}/docs-assets/video/hero_sm.mp4" type="video/mp4"><source src="${PREFIX}/docs-assets/video/hero.mp4" type="video/mp4"></video>`;
const canon = readFileSync(join(ROOT, 'ui-shell/hero.md'), 'utf8').match(/id="hero-video" data-canon>([\s\S]*?)<\/script>/)[1].replaceAll('../docs-assets', `${PREFIX}/docs-assets`);
const heroStart = home.indexOf('<section class="nds-hero-section"'), heroEnd = home.indexOf('</section>', heroStart) + '</section>'.length;
const dir = join(SITE, 'check-hero-video');
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'autoplay.html'), home.slice(0, pictureEnd) + video + home.slice(pictureEnd));
// The video in the last slide: leaving it forward, the slider jumps to a copy of it first.
const lastPictureEnd = home.lastIndexOf('</picture>', heroEnd) + '</picture>'.length;
writeFileSync(join(dir, 'wrap.html'), home.slice(0, lastPictureEnd) + video + home.slice(lastPictureEnd));
writeFileSync(join(dir, 'video.html'), home.slice(0, heroStart) + canon + home.slice(heroEnd));
// A slider with no autoplay: the video slide's toggle in the slider's button row.
const toggle = '<button type="button" class="nds-btn nds-subtle nds-oncolor nds-icon-only nds-hero-video-toggle" aria-label="Pause video"><i class="nds-icon nds-hgi-pause" aria-hidden="true"></i></button>';
const slider = (home.slice(0, pictureEnd) + video + home.slice(pictureEnd)).replace(' data-swiper-autoplay', '');
const buttonsAt = slider.indexOf('<div class="nds-swiper-buttons">', heroStart) + '<div class="nds-swiper-buttons">'.length;
writeFileSync(join(dir, 'slider.html'), slider.slice(0, buttonsAt) + toggle + slider.slice(buttonsAt));
// A failed file: missing.mp4 is never there. A video with no file for this screen.
const bad = video.replace('id="hv1"', 'id="hv2"').replace(/<source[\s\S]*(?=<\/video>)/, `<source src="${PREFIX}/docs-assets/video/missing.mp4" type="video/mp4">`);
const noFile = video.replace(/<source[\s\S]*(?=<\/video>)/, `<source media="(min-width: 5000px)" src="${PREFIX}/docs-assets/video/hero.mp4" type="video/mp4">`);
const secondPictureEnd = home.indexOf('</picture>', pictureEnd) + '</picture>'.length;
writeFileSync(join(dir, 'failed.html'), home.slice(0, pictureEnd) + bad + home.slice(pictureEnd));
writeFileSync(join(dir, 'no-file.html'), home.slice(0, pictureEnd) + noFile + home.slice(pictureEnd));
writeFileSync(join(dir, 'one-failed.html'), home.slice(0, pictureEnd) + video + home.slice(pictureEnd, secondPictureEnd) + bad + home.slice(secondPictureEnd));

// ── Checks ──
let fails = 0;
const ok = (name, pass, detail = '') => { if (!pass) fails++; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`); };

async function open(path, opts = {}) {
    const page = await browser.newPage(opts.phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: opts.reduced ? 'reduce' : 'no-preference' }
        : { viewport: { width: 1280, height: 800 }, reducedMotion: opts.reduced ? 'reduce' : 'no-preference' });
    page.errors = [];
    page.on('pageerror', (e) => page.errors.push(e.message));
    await page.addInitScript(() => {
        window.__cls = 0;
        new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
    });
    failVideo = opts.failVideo || null;
    await page.goto(BASE + path, { waitUntil: 'load' });
    await page.addStyleTag({ content: '#nds-cookies-panel { display: none !important; }' });
    return page;
}
const state = (page) => page.evaluate(() => {
    const v = document.querySelector('video.nds-hero-video'), t = document.querySelector('.nds-hero-video-toggle');
    return {
        playing: v ? (v.getAttribute('data-state') || '') : null, paused: v?.paused, src: v?.currentSrc || '',
        pressed: t?.getAttribute('aria-pressed'), toggleHidden: t ? t.closest('[hidden]') !== null || t.hidden : null,
        videos: document.querySelectorAll('video').length,
    };
});

// 1. One-slide video hero, desktop
{
    const page = await open('/check-hero-video/video.html');
    await page.waitForFunction(() => (v => v?.getAttribute('data-state') === 'ready' && !v.paused)(document.querySelector('video.nds-hero-video')), null, { timeout: 15000 }).catch(() => {});
    let s = await state(page);
    ok('video plays after load', s.playing === 'ready' && !s.paused, JSON.stringify(s));
    ok('desktop file picked', s.src.endsWith('/hero.mp4'), s.src);
    const single = await page.evaluate(() => {
        const t = document.querySelector('.nds-hero-video-toggle'), row = document.querySelector('.nds-hero-controls');
        const r = t.getBoundingClientRect(), hero = document.querySelector('main > .nds-hero-section').getBoundingClientRect();
        return { title: getComputedStyle(document.querySelector('.nds-hero-section .nds-section-title')).color, noSwiper: !document.querySelector('main > .nds-hero-section .nds-swiper'), color: getComputedStyle(t).color, vis: getComputedStyle(row).visibility, nearBottom: Math.round(hero.bottom - r.bottom) };
    });
    ok('single hero: no slider, white toggle in the bottom row', single.title === 'rgb(255, 255, 255)' && single.noSwiper && single.color === 'rgb(255, 255, 255)' && single.vis === 'visible' && single.nearBottom > 0 && single.nearBottom < 60, JSON.stringify(single));
    ok('toggle visible, not pressed', s.toggleHidden === false && s.pressed === 'false', `${s.toggleHidden} ${s.pressed}`);
    await page.click('.nds-hero-video-toggle');
    s = await state(page);
    ok('toggle pauses', s.paused && s.pressed === 'true', `${s.paused} ${s.pressed}`);
    await page.click('.nds-hero-video-toggle');
    await page.waitForTimeout(300);
    s = await state(page);
    ok('toggle plays again', !s.paused && s.pressed === 'false', `${s.paused} ${s.pressed}`);
    await page.evaluate(() => window.scrollTo(0, 2000));
    await page.waitForTimeout(400);
    s = await state(page);
    ok('off screen: video paused', s.paused);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    s = await state(page);
    ok('back on screen: video plays', !s.paused, JSON.stringify(s));
    const cls = await page.evaluate(() => window.__cls);
    ok('CLS ~0', cls < 0.01, cls.toFixed(4));
    ok('no page errors', !page.errors.length, page.errors.join(' | '));
    await page.close();
}

// 3. Autoplay slider with a video slide
{
    const page = await open('/check-hero-video/autoplay.html');
    await page.waitForFunction(() => document.querySelector('.nds-swiper.nds-hero')?.hasAttribute('data-nds-swiper-initialized'), null, { timeout: 10000 });
    let s = await state(page);
    ok('loop clones carry no video', s.videos === 1, `${s.videos} videos`);
    await page.waitForFunction(() => (v => v?.getAttribute('data-state') === 'ready' && !v.paused)(document.querySelector('video.nds-hero-video')), null, { timeout: 15000 }).catch(() => {});
    s = await state(page);
    ok('autoplay hero: video plays', !s.paused, JSON.stringify(s));
    const waits = await page.evaluate(async () => {
        const sw = document.querySelector('.nds-swiper.nds-hero'), v = document.querySelector('video.nds-hero-video');
        const ring = () => parseFloat(sw.querySelector('.nds-pause').style.getPropertyValue('--progress-duration'));
        const onVideo = ring();
        sw.ndsSwiper.next(); await new Promise(r => setTimeout(r, 1200));
        const other = ring();
        while (sw.ndsSwiper.realIndex !== 0) { sw.ndsSwiper.next(); await new Promise(r => setTimeout(r, 1200)); }
        return { onVideo, clip: Math.round(v.duration * 1000), other };
    });
    ok('autoplay: the video slide waits for its clip, others for the row wait', Math.abs(waits.onVideo - Math.max(5000, waits.clip)) < 2 && waits.other === 5000, JSON.stringify(waits));
    await page.waitForTimeout(1500); // let the ring run a little
    await page.mouse.move(640, 300); // over the hero; hover() on a selector can scroll the row to a copy
    const ringAt = () => page.evaluate(() => Math.round(document.querySelector('.nds-hero .nds-pause .nds-progress-circle').getAnimations({ subtree: true }).find((x) => x.animationName === 'swiper-ring-spin')?.currentTime || 0));
    // Read in the click itself: the ring of a video's slide runs on under the pointer.
    await page.evaluate(() => document.querySelector('.nds-hero .nds-pause').addEventListener('click', () => {
        window.__ring = Math.round(document.querySelector('.nds-hero .nds-pause .nds-progress-circle').getAnimations({ subtree: true }).find((x) => x.animationName === 'swiper-ring-spin')?.currentTime || 0);
    }, { capture: true, once: true }));
    await page.click('.nds-hero .nds-pause');
    const beforePause = await page.evaluate(() => window.__ring);
    s = await state(page);
    const swiperPressed = await page.getAttribute('.nds-hero .nds-pause', 'aria-pressed');
    ok('slider pause stops the video', s.paused && swiperPressed === 'true', `${s.paused} ${swiperPressed}`);
    const afterPause = await ringAt();
    ok('video slide: pause keeps the ring where it was', beforePause > 300 && Math.abs(afterPause - beforePause) < 150, `${beforePause} → ${afterPause}`);
    await page.click('.nds-hero .nds-pause');
    await page.waitForTimeout(1200);
    s = await state(page);
    const atVideo = await page.evaluate(() => {
        const swiper = document.querySelector('.nds-swiper.nds-hero');
        const slides = [...swiper.querySelectorAll(':scope > .nds-swiper-wrapper > .nds-swiper-slide:not(.nds-swiper-clone)')];
        return slides.indexOf(document.querySelector('video.nds-hero-video').closest('.nds-swiper-slide')) === swiper.ndsSwiper.realIndex;
    });
    ok('after play: stays on the video slide, video plays', atVideo && !s.paused, `atVideo ${atVideo} paused ${s.paused}`);
    const api = await page.evaluate(async () => {
        const hero = document.querySelector('.nds-hero-section'), v = hero.querySelector('video.nds-hero-video'), button = hero.querySelector('.nds-pause');
        NDS.Hero.pause(hero);
        const paused = { video: v.paused, pressed: button.getAttribute('aria-pressed') };
        NDS.Hero.play(hero); await new Promise(r => setTimeout(r, 300));
        return { paused, played: { video: v.paused, pressed: button.getAttribute('aria-pressed') } };
    });
    ok('NDS.Hero.pause() and play() take the slider along', api.paused.video && api.paused.pressed === 'true' && !api.played.video && api.played.pressed === 'false', JSON.stringify(api));
    ok('no page errors', !page.errors.length, page.errors.join(' | '));
    await page.close();
}

// 3b. Wrap-around: the slider jumps to a copy of the video's slide; the video goes with it
{
    const page = await open('/check-hero-video/wrap.html');
    await page.waitForFunction(() => (v => v?.getAttribute('data-state') === 'ready' && !v.paused)(document.querySelector('video.nds-hero-video')), null, { timeout: 15000 }).catch(() => {});
    await page.mouse.move(640, 300); // over the hero; hover() on a selector can scroll the row to a copy
    const where = () => page.evaluate(() => {
        const v = document.querySelector('video.nds-hero-video'), slide = v.closest('.nds-swiper-slide'), r = slide.getBoundingClientRect();
        return { clone: slide.classList.contains('nds-swiper-clone'), onScreen: r.right > 100 && r.left < innerWidth - 100, paused: v.paused };
    });
    // On the video's slide, the last, first: autoplay may have moved on.
    await page.evaluate(async () => { const sw = document.querySelector('.nds-swiper.nds-hero').ndsSwiper; while (sw.realIndex !== sw._realCount - 1) { sw.next(); await new Promise(r => setTimeout(r, 1200)); } });
    const resting = await where();
    ok('on its slide: the video is on screen, playing', resting.onScreen && !resting.paused, JSON.stringify(resting));
    // Read on the way out, not after a fixed wait: each engine scrolls at its own speed.
    await page.evaluate(() => {
        const v = document.querySelector('video.nds-hero-video');
        const look = () => {
            const slide = v.closest('.nds-swiper-slide'), r = slide.getBoundingClientRect();
            if (Math.abs(r.left) < 20) return requestAnimationFrame(look);
            window.__leaving = { clone: slide.classList.contains('nds-swiper-clone'), onScreen: r.right > 100 && r.left < innerWidth - 100, paused: v.paused };
        };
        document.querySelector('.nds-hero .nds-next').addEventListener('click', () => requestAnimationFrame(look), { once: true });
    });
    await page.click('.nds-hero .nds-next');
    const leaving = await page.waitForFunction(() => window.__leaving, null, { timeout: 5000 }).then((h) => h.jsonValue(), () => ({}));
    ok('wrap: the video leaves with its slide copy, still playing', leaving.clone && leaving.onScreen && !leaving.paused, JSON.stringify(leaving));
    await page.waitForTimeout(1200);
    await page.click('.nds-hero .nds-prev'); await page.waitForTimeout(150);
    const arriving = await where();
    ok('wrap back: the copy coming in has the video', arriving.clone && arriving.onScreen, JSON.stringify(arriving));
    await page.waitForTimeout(1350);
    const back = await where();
    ok('wrap back: the video is home in the real slide, playing', !back.clone && back.onScreen && !back.paused, JSON.stringify(back));
    ok('no page errors', !page.errors.length, page.errors.join(' | '));
    await page.close();
}

// 4. Reduced motion: never loads
{
    videoRequests.length = 0; // the last page's
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    await page.goto(BASE + '/check-hero-video/video.html', { waitUntil: 'load' });
    await page.waitForTimeout(3000);
    const s = await state(page);
    ok('reduced motion: stays paused, offers Play', s.paused && s.pressed === 'true', `${s.pressed}`);
    // Playwright's WebKit downloads even a bare <video preload="none">, so there it says nothing about the hero.
    if (ENGINE === 'webkit') console.log('SKIP  reduced motion: no video download  — this WebKit ignores preload="none"');
    else ok('reduced motion: no video download', !videoRequests.length, `${videoRequests.length} requests`);
    await page.close();
}

// 4b. Save-Data in an autoplay slider: the slider's button offers Play too
{
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));
    await page.goto(BASE + '/check-hero-video/autoplay.html', { waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelector('.nds-hero-section')?.ndsHero, null, { timeout: 10000 });
    const s = await page.evaluate(() => ({ paused: document.querySelector('video.nds-hero-video').paused, pressed: document.querySelector('.nds-hero .nds-pause').getAttribute('aria-pressed') }));
    ok('Save-Data: the autoplay slider waits and offers Play', s.paused && s.pressed === 'true', JSON.stringify(s));
    await page.close();
}

// 5. Phone: the phone file
{
    const page = await open('/check-hero-video/video.html', { phone: true });
    await page.waitForTimeout(3000);
    const s = await state(page);
    ok('phone file picked', s.src.endsWith('/hero_sm.mp4'), s.src);
    const cls = await page.evaluate(() => window.__cls);
    ok('phone CLS ~0', cls < 0.01, cls.toFixed(4));
    await page.close();
}

// 11. Slider with no autoplay: the toggle sits in the button row; the video pauses with its slide
{
    const page = await open('/check-hero-video/slider.html');
    await page.waitForFunction(() => document.querySelector('.nds-swiper.nds-hero')?.hasAttribute('data-nds-swiper-initialized'), null, { timeout: 10000 });
    await page.waitForFunction(() => (v => v?.getAttribute('data-state') === 'ready' && !v.paused)(document.querySelector('video.nds-hero-video')), null, { timeout: 15000 }).catch(() => {});
    let s = await state(page);
    const inRow = await page.evaluate(() => !!document.querySelector('.nds-swiper-buttons .nds-hero-video-toggle') && getComputedStyle(document.querySelector('.nds-swiper-navigation')).display !== 'none');
    ok('slider: toggle in the button row, video plays', inRow && !s.paused && s.pressed === 'false', JSON.stringify(s));
    await page.click('.nds-hero .nds-next'); await page.waitForTimeout(1200);
    s = await state(page);
    ok('slider: another slide shows, the video pauses', s.paused, JSON.stringify(s));
    const rewound = await page.evaluate(() => document.querySelector('video.nds-hero-video').currentTime);
    ok('slider: off screen, the video rewinds to the start', rewound < 0.01, `currentTime ${rewound}`);
    await page.click('.nds-hero .nds-prev'); await page.waitForTimeout(1200);
    s = await state(page);
    ok('slider: back on its slide, it plays again', !s.paused, JSON.stringify(s));
    await page.click('.nds-hero-video-toggle');
    s = await state(page);
    const icon = await page.evaluate(() => {
        const read = (el, name) => getComputedStyle(el).getPropertyValue(name), play = read(document.documentElement, '--nds-icon-play');
        return !!play && read(document.querySelector('.nds-hero-video-toggle .nds-icon'), '--nds-icon') === play;
    });
    ok('slider: toggle pauses and shows the play icon', s.paused && s.pressed === 'true' && icon, `${s.paused} ${s.pressed} play icon ${icon}`);
    const findings = await page.evaluate(async () => { await NDS.init.audit(); return NDS.audit.run({ quiet: true }).filter(f => f.rule === 'hero-video').map(f => f.rule); });
    ok('slider: audit has no hero findings', !findings.length, findings.join(' '));
    ok('no page errors', !page.errors.length, page.errors.join(' | '));
    await page.close();
}

// 12. Audit: a video with no pause button
{
    const page = await open('/check-hero-video/autoplay.html');
    const rules = await page.evaluate(async () => {
        document.querySelector('.nds-swiper.nds-hero').removeAttribute('data-swiper-autoplay');
        await NDS.init.audit();
        return NDS.audit.run({ quiet: true }).map(f => f.rule);
    });
    ok('audit: flags a video with no pause button', rules.includes('hero-video'), rules.join(' '));
    await page.close();
}

// 14. Right to left: the toggle sits on the start side, the right
{
    const page = await open('/check-hero-video/video.html');
    const x = await page.evaluate(() => { document.documentElement.dir = 'rtl'; const r = document.querySelector('.nds-hero-video-toggle').getBoundingClientRect(); return Math.round(r.right); });
    ok('rtl: toggle on the right', x > 1280 - 120, `right edge ${x}`);
    await page.close();
}

const playing = (page, id = '') => page.waitForFunction((sel) => (v => v?.getAttribute('data-state') === 'ready' && !v.paused)(document.querySelector(sel)), `video.nds-hero-video${id}`, { timeout: 15000 }).then(() => true, () => false);
const slideLeft = (page) => page.waitForFunction(() => document.querySelector('.nds-swiper.nds-hero')?.ndsSwiper?.realIndex > 0, null, { timeout: 15000 }).then(() => true, () => false);
const turn = async (page, way) => { await page.evaluate((w) => document.querySelector('.nds-swiper.nds-hero').ndsSwiper[w](), way); await page.waitForTimeout(1200); };

// 15. Autoplay goes on past a video that fails late, or that has no file for the screen
{
    const page = await open('/check-hero-video/failed.html', { failVideo: () => new Promise(r => setTimeout(r, 1500, true)) });
    ok('autoplay: a failed video does not stop the slider', await slideLeft(page));
    ok('no page errors', !page.errors.length, page.errors.join(' | '));
    await page.close();
}
{
    const page = await open('/check-hero-video/no-file.html');
    ok('autoplay: a video with no file for the screen does not stop the slider', await slideLeft(page));
    await page.close();
}

// 16. One failed file: the hero's other video plays on
{
    const page = await open('/check-hero-video/one-failed.html');
    const started = await playing(page, '#hv1');
    await turn(page, 'next');
    const failed = await page.evaluate(() => (v => !!v.error && v.paused)(document.getElementById('hv2')));
    await turn(page, 'prev');
    const s = await page.evaluate(() => ({ paused: document.getElementById('hv1').paused, pressed: document.querySelector('.nds-hero .nds-pause').getAttribute('aria-pressed') }));
    ok('one failed file: the other video plays on', started && failed && !s.paused && s.pressed === 'false', JSON.stringify({ started, failed, ...s }));
    await page.close();
}

// 17. Play asks for a failed file again; a play() that fails after destroy() writes nothing
{
    let isDown = true;
    const page = await open('/check-hero-video/video.html', { failVideo: () => isDown });
    await page.waitForFunction(() => document.querySelector('.nds-hero-video-toggle').getAttribute('aria-pressed') === 'true', null, { timeout: 10000 }).catch(() => {});
    let s = await state(page);
    ok('failed file: the button offers Play', s.paused && s.pressed === 'true', JSON.stringify(s));
    await page.click('.nds-hero-video-toggle'); await page.waitForTimeout(800);
    s = await state(page);
    ok('still failing: the button offers Play again', s.paused && s.pressed === 'true', JSON.stringify(s));
    const leftover = await page.evaluate(async () => {
        const hero = document.querySelector('.nds-hero-section');
        NDS.Hero.play(hero); NDS.Hero.destroy(hero);
        await new Promise(r => setTimeout(r, 500));
        const pressed = document.querySelector('.nds-hero-video-toggle').getAttribute('aria-pressed');
        NDS.Hero.create(hero);
        return pressed;
    });
    ok('destroy during a failing play: the button is released', leftover === null, `${leftover}`);
    isDown = false;
    await page.waitForTimeout(800);
    if ((await state(page)).pressed === 'true') await page.click('.nds-hero-video-toggle');
    const plays = await playing(page);
    s = await state(page);
    ok('the file is back: Play loads it', plays && s.pressed === 'false', JSON.stringify(s));
    ok('no page errors', !page.errors.length, page.errors.join(' | '));
    await page.close();
}

// 18. Reduced motion turned on during the visit: the panel's mode, then the system's
for (const how of ['panel', 'system']) {
    const turnOn = (page) => (how === 'system' ? page.emulateMedia({ reducedMotion: 'reduce' }) : page.evaluate(() => document.documentElement.setAttribute('data-a11y', 'reduce-motion')));
    const page = await open('/check-hero-video/video.html');
    await playing(page);
    await turnOn(page); await page.waitForTimeout(300);
    let s = await state(page);
    ok(`reduced motion on (${how}): the video stops`, s.paused && s.pressed === 'true', JSON.stringify(s));
    await page.click('.nds-hero-video-toggle');
    await page.evaluate(() => document.documentElement.setAttribute('data-a11y', (document.documentElement.getAttribute('data-a11y') || '') + ' check-other'));
    await page.waitForTimeout(400);
    s = await state(page);
    ok(`reduced motion on (${how}): Play is the visitor's choice, another panel mode leaves it`, !s.paused && s.pressed === 'false', JSON.stringify(s));
    await page.close();

    const row = await open('/check-hero-video/autoplay.html');
    await playing(row);
    await row.click('.nds-hero .nds-pause'); await row.click('.nds-hero .nds-pause'); // the visitor chose Play before
    await turnOn(row); await row.waitForTimeout(300);
    s = { paused: (await state(row)).paused, pressed: await row.getAttribute('.nds-hero .nds-pause', 'aria-pressed') };
    ok(`reduced motion on (${how}): the slider and its video stop together`, s.paused && s.pressed === 'true', JSON.stringify(s));
    await row.close();
}

// 19. A rebuilt hero keeps to its paused slider
{
    const page = await open('/check-hero-video/autoplay.html');
    await playing(page);
    await page.click('.nds-hero .nds-pause');
    await page.evaluate(() => { const hero = document.querySelector('.nds-hero-section'); NDS.Hero.destroy(hero); NDS.Hero.create(hero); });
    await page.waitForTimeout(2500);
    ok('rebuilt under a paused slider: the video stays paused', (await state(page)).paused);
    await page.close();
}

// 20. A framework swaps the video node
const swap = (page) => page.evaluate(() => {
    const old = document.querySelector('video.nds-hero-video'), fresh = old.cloneNode(true);
    fresh.removeAttribute('src'); fresh.removeAttribute('data-state'); fresh.id = 'fresh';
    old.replaceWith(fresh);
});
{
    const page = await open('/check-hero-video/video.html');
    await playing(page);
    await swap(page); await page.evaluate(() => NDS.init.mount(document.getElementById('fresh')));
    ok('swapped video: plays after mount', await playing(page, '#fresh') && (await state(page)).pressed === 'false');
    await page.click('.nds-hero-video-toggle');
    await swap(page); await page.evaluate(() => NDS.init.mount(document.getElementById('fresh'))); await page.waitForTimeout(1500);
    const s = await state(page);
    ok('swapped video: the visitor\'s pause stays', s.paused && s.pressed === 'true', JSON.stringify(s));
    ok('no page errors', !page.errors.length, page.errors.join(' | '));
    await page.close();
}
{
    const page = await open('/check-hero-video/autoplay.html');
    await playing(page);
    await page.evaluate(() => NDS.init.destroy(document.querySelector('.nds-hero-section')));
    await swap(page);
    await page.evaluate(() => NDS.init.mount(document.querySelector('.nds-hero-section')));
    const plays = await playing(page, '#fresh');
    await turn(page, 'next');
    const s = await state(page);
    ok('swapped video in a slider: destroy, swap, mount plays the new one only', plays && s.videos === 1, JSON.stringify({ plays, videos: s.videos }));
    await page.close();
}

await browser.close();
console.log(fails ? `${fails} failed` : 'all passed');
process.exit(fails ? 1 : 0);
