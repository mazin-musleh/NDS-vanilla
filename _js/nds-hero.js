/* NDS.Hero — public surface
 * Rides: (none — base component)
 * Methods:
 *   NDS.Hero.init()          wire every hero that holds a video.nds-hero-video
 *   NDS.Hero.create(el)      wire one hero (el = the hero section or anything in it); returns its instance (hero.ndsHero)
 *   NDS.Hero.play(el)        play the hero's videos, as the visitor's Play does (an autoplay slider too)
 *   NDS.Hero.pause(el)       pause the hero's videos, as the visitor's Pause does (an autoplay slider too)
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
 *     Turning the phone does not switch files. A failed file stops its own video only; with no
 *     video left to play, the hero's own button offers Play, which asks for the failed files again.
 *   - Swapped a video or the button in a live hero? NDS.init.mount(view) or create() wires it.
 *     In a slider, run NDS.init.destroy(hero) before the swap and mount(hero) after it, with the whole
 *     hero, not the slide: the slider holds its videos too.
 */
(() => {
    'use strict';

    const SELECTOR = 'video.nds-hero-video';

    // The browser's own pick, done once: the first <source> that fits the screen and the browser.
    function findSource(video) {
        return [...video.querySelectorAll('source')].find(source =>
            (!source.media || matchMedia(source.media).matches) && (!source.type || video.canPlayType(source.type))) || null;
    }

    // A file to play that has not failed. play() with no file never settles, and the slider waits on it.
    const isPlayable = video => (video.hasAttribute('src') || !!video.srcObject) && !video.error;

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
            this._isHeld = NDS.prefersReducedMotion || !!navigator.connection?.saveData
                || hero.querySelector('.nds-swiper .nds-pause')?.getAttribute('aria-pressed') === 'true'; // the slider was paused first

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
                // Failed: its pause tells the slider to go on. The other videos play on.
                video.addEventListener('error', () => {
                    if (this._hasPlayable()) this._syncVideo(video); else this._setHeld(true, true);
                }, { signal });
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
            // Reduced motion turned on during the visit. Only the change: a Play after it is the visitor's choice.
            let isReduced = NDS.prefersReducedMotion;
            const handleMotionChange = () => {
                const wasReduced = isReduced;
                isReduced = NDS.prefersReducedMotion;
                if (isReduced && !wasReduced) this._setHeld(true);
            };
            matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', handleMotionChange, { signal });
            signal.addEventListener('abort', NDS.onAttributeChange('html', ['data-a11y'], handleMotionChange));

            // Held for want of a file, not by choice: a rebuild with a good file starts as new.
            this._isFailHeld = !this._isHeld && !this._hasPlayable();
            if (this._isFailHeld) this._isHeld = true;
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

        _getAutoplaySwiper() {
            return this._hero.querySelector('.nds-swiper[data-swiper-autoplay]')?.ndsSwiper;
        }

        _hasPlayable() {
            return this._videos.some(isPlayable);
        }

        // False once a framework swapped a video or the button. A loop moves its videos: same set, any order.
        _isCurrent() {
            const videos = this._hero.querySelectorAll(SELECTOR);
            return videos.length === this._videos.length && [...videos].every(video => this._videos.includes(video))
                && this._hero.querySelector('.nds-hero-video-toggle') === this._toggle;
        }

        _syncToggle() {
            NDS.aria.pressed(this._toggle, this._isHeld);
        }

        _syncVideo(video) {
            if (!isPlayable(video)) { video.pause(); return; }
            // Off screen too: a slide's video is in and faded in before its slide comes.
            if (this._isStarted && !this._isHeld) video.preload = 'auto';
            if (!this._isStarted || this._isHeld || !this._onScreen.has(video)) { video.pause(); return; }
            // A refused play (autoplay policy) ends as a pause the visitor can undo. A failed file has its
            // own 'error' event. AbortError = our own pause() cut a pending play short, not a refusal.
            video.play().catch((e) => {
                if (e.name !== 'AbortError' && !video.error && !this.abortController.signal.aborted) this._setHeld(true);
            });
        }

        _syncAll() {
            this._videos.forEach(video => this._syncVideo(video));
        }

        _setHeld(isHeld, isFail = false) {
            if (isHeld) this._isFailHeld = isFail && (!this._isHeld || this._isFailHeld);
            if (isHeld === this._isHeld && (isHeld || this._isStarted)) return;
            if (!isHeld) {
                this._videos.forEach((video) => { if (video.error) video.load(); }); // Play asks for a failed file again
                if (!this._hasPlayable()) return;
                this._isStarted = true;
                this._isFailHeld = false;
            }
            this._isHeld = isHeld;
            this._syncToggle();
            this._syncAll();
        }

        destroy() {
            if (this.abortController.signal.aborted) return; // a repeat must not release a newer instance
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
        const old = hero.ndsHero;
        if (old?._isCurrent()) return old;
        old?.destroy();
        const instance = hero.ndsHero = new NdsHero(hero);
        // A rebuild keeps the visitor's pause or play.
        if (old && !old._isFailHeld && (old._isHeld || old._isStarted)) instance._setHeld(old._isHeld);
        // Held from the start (Save-Data): the slider waits too, so its button, the hero's, offers Play.
        else if (instance._isHeld && !instance._isFailHeld) instance._getAutoplaySwiper()?.pause();
        return instance;
    }

    // With autoplay the slider's button is the visitor's Play and Pause: the slides go with the videos.
    function play(el) {
        const instance = create(el);
        instance?._getAutoplaySwiper()?.play();
        instance?._setHeld(false);
    }

    function pause(el) {
        const instance = create(el);
        instance?._getAutoplaySwiper()?.pause();
        instance?._setHeld(true);
    }

    function destroy(el) {
        NDS.resolveElement(el)?.closest('.nds-hero-section')?.ndsHero?.destroy();
    }

    function init() {
        document.querySelectorAll(SELECTOR).forEach(create);
    }

    NDS.Hero = { init, create, play, pause, destroy };
})();
