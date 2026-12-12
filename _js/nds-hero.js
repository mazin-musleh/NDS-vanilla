/* NDS.Hero — public surface
 * Rides: (none — base component)
 * Methods:
 *   NDS.Hero.init()          wire every hero that holds a video.nds-hero-video
 *   NDS.Hero.create(el)      wire one hero (el = the hero section or anything in it); returns its instance (hero.ndsHero)
 *   NDS.Hero.play(el)        play the hero's videos, as the visitor's Play does
 *   NDS.Hero.pause(el)       pause the hero's videos, as the visitor's Pause does
 *   NDS.Hero.destroy(el)     unwire one hero
 *   instance.destroy()
 * Events:
 *   (none — each video fires its own play and pause)
 * Hooks:
 *   video.nds-hero-video     in .nds-hero-image-wrapper after the <picture>, with nds-hero-image:
 *                            muted loop playsinline preload="none", no autoplay, no poster.
 *                            In a single hero or in any slide of a hero slider
 *   .nds-hero-video-toggle   the hero's one pause button for all its videos: in .nds-hero-controls with
 *                            no slider, else in .nds-swiper-buttons; aria-pressed while paused.
 *                            An autoplay slider has none: its .nds-pause stops the videos too
 *   written by the component: data-state="ready" on a video once its first frame is in (the CSS fades it in)
 * Gotchas:
 *   - Starts after the window load event, in idle time, so the picture stays the LCP. With reduced
 *     motion or Save-Data it never starts; the picture stays and the button offers Play.
 *   - A video plays only while on screen. A slide out of view is clipped by the slider, so a video
 *     pauses with its slide and plays again when the slide returns: no slider code involved.
 *     Off screen a playing video rewinds, so it starts over each time it comes back; a paused one keeps its frame.
 *   - Plays one file: the first <source> whose media and type match when the hero starts, set as src.
 *     Turning the phone does not switch files.
 */
(() => {
    'use strict';

    const SELECTOR = 'video.nds-hero-video';

    // The browser's own pick, done once: the first <source> that fits the screen and the browser.
    function findSource(video) {
        return [...video.querySelectorAll('source')].find(source =>
            (!source.media || matchMedia(source.media).matches) && (!source.type || video.canPlayType(source.type))) || null;
    }

    class NdsHero {
        constructor(hero) {
            this._hero = hero;
            this.abortController = new AbortController();
            const { signal } = this.abortController;
            this._videos = [...hero.querySelectorAll(SELECTOR)];
            this._toggle = hero.querySelector('.nds-hero-video-toggle');
            this._onScreen = new Set();
            // started: the page has loaded, or the visitor pressed Play. held: paused by choice.
            this._isStarted = false;
            this._isHeld = NDS.prefersReducedMotion || !!navigator.connection?.saveData;

            this._videos.forEach((video) => {
                // As src, a failed file stays failed: no fall-through to the next <source> (a phone fetching
                // the desktop file), and play() rejects instead of hanging, so the button offers Play.
                if (!video.hasAttribute('src')) {
                    const source = findSource(video);
                    if (source) video.src = source.src;
                }
                // Already loaded (a re-create): loadeddata will not fire again.
                if (video.readyState >= 2) NDS.state.add(video, 'ready');
                else video.addEventListener('loadeddata', () => NDS.state.add(video, 'ready'), { once: true, signal });
                signal.addEventListener('abort', NDS.onIntersect(video, (entry) => {
                    // Ratio, not isIntersecting: a slide moved off beside the viewport still touches its edge,
                    // and a threshold of 0 never reports that move.
                    if (entry.intersectionRatio >= 0.01) this._onScreen.add(video);
                    // Rewound out of sight: each visit starts the clip, as an autoplay slider's wait for it does.
                    // Held, it keeps the visitor's frame: the clip's first frame may be black.
                    else if (this._onScreen.delete(video) && !this._isHeld) video.currentTime = 0;
                    this._syncVideo(video);
                }, { threshold: 0.01 }));
            });
            this._toggle?.addEventListener('click', () => this._setHeld(!this._isHeld), { signal });
            // An autoplay slider's pause button stops the videos too.
            hero.addEventListener('nds:swiper:pause', () => this._setHeld(true), { signal });
            hero.addEventListener('nds:swiper:play', () => this._setHeld(false), { signal });

            this._syncToggle();
            if (this._isHeld) return;
            const start = () => NDS.onIdle(() => {
                if (signal.aborted) return;
                this._isStarted = true;
                this._syncAll();
            });
            if (document.readyState === 'complete') start();
            else window.addEventListener('load', start, { once: true, signal });
        }

        _syncToggle() {
            NDS.aria.pressed(this._toggle, this._isHeld);
        }

        _syncVideo(video) {
            // Off screen too: a slide's video is in and faded in before its slide comes.
            if (this._isStarted && !this._isHeld) video.preload = 'auto';
            if (!this._isStarted || this._isHeld || !this._onScreen.has(video)) { video.pause(); return; }
            // A refused play (autoplay policy, a file it cannot play) ends as a pause the visitor can undo.
            // AbortError = our own pause() cut a pending play short, not a refusal.
            video.play().catch((e) => { if (e.name !== 'AbortError') this._setHeld(true); });
        }

        _syncAll() {
            this._videos.forEach(video => this._syncVideo(video));
        }

        _setHeld(isHeld) {
            if (isHeld === this._isHeld && (isHeld || this._isStarted)) return;
            this._isHeld = isHeld;
            if (!isHeld) this._isStarted = true;
            this._syncToggle();
            this._syncAll();
        }

        destroy() {
            this.abortController.abort();
            this._videos.forEach((video) => {
                video.pause();
                NDS.state.remove(video, 'ready'); // back to the picture
            });
            this._toggle?.removeAttribute('aria-pressed');
            delete this._hero.ndsHero;
        }
    }

    function create(el) {
        const hero = NDS.resolveElement(el)?.closest('.nds-hero-section');
        if (!hero?.querySelector(SELECTOR)) return null;
        if (!hero.ndsHero) hero.ndsHero = new NdsHero(hero);
        return hero.ndsHero;
    }

    function play(el) {
        create(el)?._setHeld(false);
    }

    function pause(el) {
        create(el)?._setHeld(true);
    }

    function destroy(el) {
        NDS.resolveElement(el)?.closest('.nds-hero-section')?.ndsHero?.destroy();
    }

    function init() {
        document.querySelectorAll(SELECTOR).forEach(create);
    }

    NDS.Hero = { init, create, play, pause, destroy };
})();
