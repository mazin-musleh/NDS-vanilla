/* NDS.Swiper — public surface
 * Rides: (none — base component)
 * Methods:
 *   NDS.Swiper.init()              scan + initialize .nds-swiper
 *   NDS.Swiper.create(el)           instance one swiper
 *   NDS.Swiper.destroy(el)          tear one down — the NDS.init.destroy entry point
 *   instance.next() / .prev()       move by one page
 *   instance.goTo(index, { instant })  move to a slide index, clamped to the
 *                                   last page (a loop has none); instant: true skips the scroll
 *   instance.syncState()            sync buttons, bullets and classes to the current slide
 *   instance.wrapper / .currentIndex / .lastIndex / .slidesPerView   read-only state
 *   instance.realIndex              the current slide, clones not counted (currentIndex counts them)
 *   instance.toRealIndex(index)     a row index (clones counted) → its slide
 *   instance.goToFull(index, { instant })   move to a row index; every move runs through it
 *   instance.play() / .pause()      start and stop an autoplay row
 *   instance.destroy()
 * Events:
 *   nds:swiper:change (bubbles)     detail.index = the current real slide. A move past several slides can
 *                                   fire on its way, and a loop can repeat an index
 *   nds:swiper:pause (bubbles)      detail {} — autoplay paused (the pause button, pause(), reduced motion)
 *   nds:swiper:play (bubbles)       detail {} — autoplay plays again after a pause
 * Hooks (knobs set on the swiper container, inline or in a class; never inherited):
 *   .nds-spotlight                               the open slide rests in the middle at full size,
 *                                                the ones beside it shrink toward it. Loops,
 *                                                one slide at a time; a wide row shows three
 *                                                whole slides, a narrow one trims the sides.
 *                                                Wider content grows its slide and still
 *                                                centres. Per-view knobs and --peek are not read
 *   --max-slides · --mid-slides · --min-slides   slides per view at desktop / tablet /
 *                                                mobile, default 1 each; CSS sizes the row
 *                                                from them before any JS runs
 *   --peek                                       length of the next slide left showing
 *   --gap                                        gap between slides
 *   data-swiper-loop                             endless row (false = off, as for autoplay): clones at both ends, a silent
 *                                                jump when the scroll rests on one. Needs
 *                                                more slides than the largest tier's count,
 *                                                else ignored. goTo() indices stay real
 *   data-swiper-autoplay                         a looping row moves by itself every N ms
 *                                                (default 5000); no loop, no autoplay.
 *                                                Waits on hover, a touch, keyboard focus, a
 *                                                hidden tab or off screen (a video's slide
 *                                                goes on under the pointer or with focus on
 *                                                the row's buttons). Starts paused for
 *                                                reduced motion
 *   .nds-pause                                   optional button: pause and play. aria-pressed
 *                                                while paused, with a play icon;
 *                                                hidden with no autoplay.
 *                                                With .nds-progress its ring counts down the
 *                                                wait (the script writes --progress-duration)
 *                                                and stops whenever the row waits. A press on Play
 *                                                starts the row under the pointer or focus still on it.
 *                                                In a hero it pauses the hero's videos too (nds-hero.js).
 *                                                A slide with a video waits for its whole clip,
 *                                                on the clip's clock: its ring waits while it loads
 *   on a slide's <img>: data-src · data-srcset   lazy sources, written to src/srcset when
 *                                                the slide nears the viewport; once the
 *                                                images on screen finish, the page either
 *                                                side loads ahead at low priority
 *   written by the component: --slides on the container, data-swiper-peek while peeking,
 *                             .nds-swiper-clone slides (aria-hidden, focusables dropped from
 *                             the tab order, data-swiper-clone = the real twin's index, no <video>:
 *                             a slide's one video moves to the twin on screen) when
 *                             looping; data-state on each spotlight slide: "active" on the
 *                             open one and every loop clone of it, "after" on those after it;
 *                             data-swiper-moving on the wrapper while it scrolls, inside
 *                             a section's .nds-breakout (lifts the gutter mask)
 *   written by the loader pre-reveal: the same --slides and peek state, plus
 *                                     data-swiper-preset (skeleton row = final row) and
 *                                     data-swiper-single when the slides fit one page
 *                                     (drops the nav reserve, which init would keep hidden)
 * Gotchas:
 *   - Positioning is CSS scroll-snap. JS only syncs the navigation, the pagination dots
 *     and lazy loading — a swiper still scrolls with JS disabled. A move animates per
 *     the wrapper's scroll-behavior (smooth by default; set auto for an instant switch).
 *   - The markup is .nds-swiper-wrapper holding .nds-swiper-slide items, plus optional
 *     .nds-swiper-navigation (with .nds-prev / .nds-next) and .nds-swiper-pagination.
 *   - The instance lives on the element as el.ndsSwiper.
 *   - Tab stops only in the slides on screen, and once on the bullets; the arrow keys move the row.
 *   - A swiper in a section nobody has scrolled to sets up when the section first draws
 *     (NDS.whenDrawn): until then it has no data-nds-swiper-initialized, bullets or clones.
 *     A method call sets it up at once.
 *   - A looping swiper sets its track's scrollLeft at init, which fires one scroll event
 *     on the wrapper. A "first interaction" gate that listens for scroll in capture
 *     mode counts it — listen without capture, or ignore element scrolls.
 */
(function () {
    'use strict';

    // English defaults; the assets/i18n/{lang}.json pack overrides them.
    const strings = NDS.i18n.getStrings('swiper', {
        go_to_page: 'Go to page {n}',
        pause_slides: 'Pause slides',
    });

    // ==============================================
    // UTILITIES
    // ==============================================

    // A comma ends a candidate only after a descriptor or before a space: a URL can hold one (w_300,h_200).
    function fixSrcsetSpaces(srcsetValue) {
        if (!srcsetValue) return srcsetValue;

        return srcsetValue.replace(/[\t\n\f\r]+/g, ' ')
            .replace(/( [\d.]+[wxh]) *,|, /g, (match, descriptor = '') => descriptor + '\n')
            .split('\n').map(candidate => candidate.trim()).filter(Boolean)
            .map(candidate => {
                const [, url, descriptor = ''] = candidate.match(/^(.*?)((?: +[\d.]+[wxh])*)$/);
                return url.replace(/ /g, '%20') + descriptor.replace(/ +/g, ' ');
            }).join(', ');
    }

    // ==============================================
    // SHARED DOCUMENT KEYDOWN + BREAKPOINT
    // ==============================================
    // One document listener and one breakpoint subscription serve every initialized
    // swiper. Without these, N swipers attach N keydown listeners and N resize
    // callbacks — wasted work on every keystroke and every resize tick.
    const activeSwipers = new Set();
    let sharedKeydownAttached = false;

    function ensureSharedKeydown() {
        if (sharedKeydownAttached) return;
        sharedKeydownAttached = true;
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab' && !e.defaultPrevented && !e.ctrlKey && !e.metaKey) activeSwipers.forEach(swiper => swiper._skipUnseen());
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' &&
                e.key !== 'Home' && e.key !== 'End') return;
            // Alt+Left is the browser's Back, Ctrl+Home the page's top.
            if (e.altKey || e.ctrlKey || e.metaKey) return;
            // A field in a slide owns its caret keys.
            if (e.defaultPrevented || e.target.matches?.('input, textarea, select') || e.target.isContentEditable) return;
            // Home and End scroll the page unless the focus is in a swiper: a resting pointer is no reason to take them.
            const instance = findOwner(document.activeElement, e.key === 'ArrowLeft' || e.key === 'ArrowRight');
            if (instance) instance._handleKeydown(e);
        });
    }

    // The INNERMOST swiper wins. A container contains a nested swiper's focused
    // slide, and :hover matches every ancestor too, so taking the first Set hit
    // (= document order) would always hand the event to the outer deck. Same
    // ownership question the constructor answers.
    function findOwner(active, takesHover) {
        for (let el = active && active.closest('.nds-swiper'); el;
             el = el.parentElement && el.parentElement.closest('.nds-swiper')) {
            if (activeSwipers.has(el.ndsSwiper)) return el.ndsSwiper;
        }
        // Nothing focused inside a swiper — fall back to the innermost hovered one,
        // but only when nothing else holds focus: a field elsewhere owns its arrows.
        if (!takesHover || (active && active !== document.body && active !== document.documentElement)) return null;
        let best = null;
        for (const swiper of activeSwipers) {
            if (swiper._container.matches(':hover') && (!best || best._container.contains(swiper._container))) best = swiper;
        }
        return best;
    }

    // slidesPerView only changes when the viewport crosses one of
    // NDS.breakpoints.{tablet,desktop} — MediaQueryList `change` fires only on
    // those transitions, skipping the resize bus's every-tick fan-out entirely.
    // Separate set from activeSwipers: single-slide swipers skip keyboard/nav
    // setup but still need --slides re-derived on breakpoint crossings.
    const resizeSwipers = new Set();
    const mediaQueryDesktop = window.matchMedia(NDS.breakpoints.desktop);
    const mediaQueryTablet = window.matchMedia(NDS.breakpoints.tablet);
    let resizeAttached = false;

    function ensureSharedResize() {
        if (resizeAttached) return;
        resizeAttached = true;
        const trigger = () => resizeSwipers.forEach(instance => instance._handleResize());
        mediaQueryDesktop.addEventListener('change', trigger);
        mediaQueryTablet.addEventListener('change', trigger);
        // A direction change flips the sign of scrollLeft, and Safari does not move the row for it.
        NDS.onAttributeChange('html', ['dir'], () => resizeSwipers.forEach(instance => instance.goToFull(instance.currentIndex, { instant: true })));
    }

    // ==============================================
    // MAIN CLASS
    // ==============================================

    class NdsSwiper {
        constructor(container) {
            this._container = container;
            this.wrapper = container.querySelector('.nds-swiper-wrapper');
            // A slide holds arbitrary consumer content, so a swiper may nest inside
            // one — and its parts sit EARLIER in document order than ours, because
            // nav and pagination follow the wrapper. An unguarded querySelector then
            // hands us the nested swiper's controls. Slides are direct wrapper
            // children by contract (flex row; _setupLoop inserts clones as siblings),
            // so :scope > is exact there; the rest are ownership-checked.
            const findOwnPart = (selector) => NDS.findOwnParts(container, selector, '.nds-swiper')[0] || null;
            this._slides = this.wrapper
                ? Array.from(this.wrapper.querySelectorAll(':scope > .nds-swiper-slide'))
                : [];
            this._pagination = findOwnPart('.nds-swiper-pagination');
            this._navigation = findOwnPart('.nds-swiper-navigation');
            this._prevButton = findOwnPart('.nds-prev');
            this._nextButton = findOwnPart('.nds-next');
            this._pauseButton = findOwnPart('.nds-pause');

            this._isHero = container.classList.contains('nds-hero');
            this._spotlight = container.classList.contains('nds-spotlight');
            this._cachedGap = null;
            this.currentIndex = 0;
            // Snapshots — destroy() restores the as-served nav state.
            this._navHadHidden = !!(this._navigation && this._navigation.hasAttribute('hidden'));
            this._prevHadDisabled = !!this._prevButton?.disabled;
            this._nextHadDisabled = !!this._nextButton?.disabled;
            this._pauseHadHidden = !!this._pauseButton?.hidden;

            if (!this.wrapper || this._slides.length === 0) {
                console.warn('NDS Swiper: No wrapper or slides found');
                return;
            }

            this._realCount = this._slides.length; // real slides; clones extend this._slides at both ends
            this._headCount = 0;                  // clones before the first real slide

            this._valid = true;
            // Below the fold, setup waits for the section to draw: its knob read would style the whole skipped section.
            const offDrawn = NDS.whenDrawn(container, () => this.init());
            if (!this.abortController) this._offDrawn = offDrawn;
        }

        // A method called before the section draws sets the swiper up now.
        _ensureInit() {
            if (this._offDrawn) { this._offDrawn(); this.init(); }
        }

        // Static knobs — read once, reused on every breakpoint change. The loop and its
        // clones are decided from them before the section's first paint.
        _readKnobs() {
            const container = this._container;
            // Inline first: computed covers a strict-CSP page that sets them in a class, and a var() value.
            const computedStyle = getComputedStyle(container);
            const readKnob = property => {
                const inline = parseInt(container.style.getPropertyValue(property));
                return (Number.isNaN(inline) ? parseInt(computedStyle.getPropertyValue(property)) : inline) || 0;
            };
            this._slidesMax = readKnob('--max-slides') || 1;
            this._slidesMid = readKnob('--mid-slides') || 1;
            this._slidesMin = readKnob('--min-slides') || 1;
            if (this._spotlight) this._slidesMax = this._slidesMid = this._slidesMin = 1;
            this._peek = readKnob('--peek');

            // Loop needs more slides than the largest page, or a page would show a
            // slide twice. Decided once, against the largest tier.
            // ponytail: per-tier loop (on at mobile, off at desktop) when a real deck asks.
            // A spotlight always loops; its peeks show one more slide at each end, so
            // it needs one more.
            this._loop = (NDS.readFlag(container, 'data-swiper-loop') || this._spotlight) &&
                this._slides.length > Math.max(this._slidesMax, this._slidesMid, this._slidesMin) + (this._spotlight ? 1 : 0);
        }

        // ==============================================
        // BREAKPOINT CALCULATION
        // ==============================================

        _calculateSlidesPerView() {
            if (mediaQueryDesktop.matches) return this._slidesMax;
            if (mediaQueryTablet.matches) return this._slidesMid;
            return this._slidesMin;
        }

        _getGap() {
            if (this._cachedGap === null) {
                this._cachedGap = parseInt(getComputedStyle(this._container).getPropertyValue('--swiper-gap')) || 0;
            }
            return this._cachedGap;
        }

        get _maxIndex() {
            return Math.max(0, this._slides.length - this.slidesPerView);
        }

        // Real-slide index of a full-list position — a rest on a clone maps to its
        // twin. One source for every site that must agree on it: where the loop jumps,
        // which bullet reads active, where destroy() lands the
        // row. goToFull needs it for a target index, not the current one, hence the
        // parameter.
        toRealIndex(index) {
            const realCount = this._realCount;
            return (((index - this._headCount) % realCount) + realCount) % realCount;
        }

        get realIndex() { return this.toRealIndex(this.currentIndex); }

        // Pages at the current slidesPerView. Decides nav visibility in
        // _syncSlidesPerView and pagination + button visibility in _setupPagination —
        // two halves of the same chrome, so they read one value.
        get _pageCount() {
            return Math.ceil(this._realCount / this.slidesPerView);
        }

        // Where page p starts, in real slides. The last page end-aligns so it stays
        // inside the deck; a loop has no end, so its pages run on into the clones.
        _getPageStart(page) {
            const start = page * this.slidesPerView;
            return this._loop ? start : Math.min(start, this._realCount - this.slidesPerView);
        }

        init() {
            this._offDrawn = null;
            this.abortController = new AbortController();
            this._readKnobs();
            this._isAutoplay = this._loop && NDS.readFlag(this._container, 'data-swiper-autoplay');
            if (this._pauseButton) this._pauseButton.toggleAttribute('hidden', !this._isAutoplay);
            // An unencoded space in a srcset URL breaks the candidate. Before _setupLoop,
            // so the clones copy the repaired value.
            this._container.querySelectorAll('img[srcset], source[srcset]').forEach(el => {
                const srcset = el.getAttribute('srcset');
                const fixed = fixSrcsetSpaces(srcset);
                if (fixed !== srcset) el.setAttribute('srcset', fixed);
            });
            this._container.style.setProperty('--total', this._realCount);
            this._syncSlidesPerView();

            // Single-slide swipers can never navigate: no nav/scroll/keyboard setup.
            // They still join the shared breakpoint subscription — --slides
            // must keep tracking --max/mid/min-slides or the lone card holds its
            // init-time width across resizes.
            if (this._slides.length === 1) {
                resizeSwipers.add(this);
                ensureSharedResize();
            } else {
                // Clones first: the lazy-load and hero-reveal gates below walk this._slides.
                if (this._loop) this._setupLoop();

                this._setupNavigation();
                this._setupScrollSync();
                this._setupKeyboard();
                this._setupResize();
            }

            // Gate observers — only register when they have work to do.
            const lazySlides = this._slides.filter(slide =>
                slide.querySelector('img[data-src], img[data-srcset], source[data-srcset]')
            );
            if (lazySlides.length) this._setupLazyLoading(lazySlides);
            // _setupVisibilityObserver only does meaningful work for heroes that have
            // [hidden] slides to reveal on visibility (the WebKit RTL fix). Non-hero
            // peek/state was set synchronously above — no late update needed.
            if (this._isHero && this._slides.some(slide => slide.hasAttribute('hidden'))) {
                this._setupVisibilityObserver();
            }

            // Initial state. _setupPagination (called inside _syncSlidesPerView) already
            // set the active bullet; only buttons + boundary classes remain.
            this._syncButtons();
            this._syncBoundaryClasses();
            this._syncSpotlight();
            this.lastIndex = this.currentIndex;

            if (this._isAutoplay) this._setupAutoplay();

            this._container.setAttribute('data-nds-swiper-initialized', 'true');
        }

        _setupVisibilityObserver() {
            // One-shot: fires once when the hero becomes visible, reveals [hidden]
            // slides, then unsubscribes. Only registered when the hero actually has
            // [hidden] slides (gated at init).
            const { signal } = this.abortController;
            this._offVisibility = NDS.onIntersect(this._container, (entry) => {
                if (!entry.isIntersecting) return;
                this._offVisibility();
                this._offVisibility = null;

                // rAF so the forced reflow below lands on the next paint frame,
                // not on the IO callback's task.
                requestAnimationFrame(() => {
                    if (signal.aborted) return;
                    // One reveal, two scroll contexts — a later addition to it must
                    // reach both directions, not just the RTL default.
                    const reveal = () => this._slides.forEach(slide => slide.removeAttribute('hidden'));
                    if (NDS.isRtl) {
                        // WebKit RTL: keep scroll-behavior: auto through the entire
                        // update so Safari/WebKit doesn't jump scroll on reflow.
                        this._runInstant(() => {
                            reveal();
                            this.wrapper.scrollLeft = 0;
                            void this.wrapper.offsetHeight;
                            this.wrapper.scrollLeft = 0;
                            void this.wrapper.offsetHeight;
                        });
                    } else {
                        reveal();
                    }

                    // Revealing slides changes slide spacing but not the wrapper's box,
                    // so the ResizeObserver never re-fires. Without this, the step cached
                    // at init off a display:none slide (= wrapper padding, truthy, so the
                    // offsetWidth fallback never runs) sticks and clamps currentIndex to
                    // _maxIndex on the first scroll.
                    this._measuredStep = null;
                    // The loop's start position was measured off hidden clones too.
                    // This IS the landing when the reveal beats the resize callback to
                    // it, so clear the flag here as well.
                    if (this._loop) {
                        this._loopPending = false;
                        this._jumpTo(this.currentIndex);
                    }
                    if (this._loop || this._landsOnShow) this._detectCurrentSlide();
                });
            }, { threshold: 0.01 });
        }

        // ==============================================
        // RESPONSIVE SLIDES PER VIEW
        // ==============================================

        _syncSlidesPerView() {
            const newSlidesPerView = this._calculateSlidesPerView();

            if (newSlidesPerView !== this.slidesPerView) {
                this.slidesPerView = newSlidesPerView;
                this._container.style.setProperty('--slides', this.slidesPerView);
            }

            const pageCount = this._pageCount;

            // Nav visibility rides the served [hidden] FOUC guard, re-decided on
            // every breakpoint pass. Inline display can't do this job — the
            // universal [hidden]{display:none!important} rule outranks it, which
            // left the nav stuck hidden when init landed on a one-page breakpoint.
            if (this._navigation) this._navigation.toggleAttribute('hidden', pageCount <= 1);

            // CSS adds the gap to --peek; this flag only says whether there is a
            // next page to peek at.
            this._container.toggleAttribute('data-swiper-peek', this._peek > 0 && pageCount > 1);

            if (this._pagination) this._setupPagination();
        }

        _setupResize() {
            // Breakpoint-driven slidesPerView: shared via ensureSharedResize; instance
            // is invoked through resizeSwipers membership.
            resizeSwipers.add(this);
            ensureSharedResize();

            // Pixel-geometry caches (_measuredStep, _cachedGap) go stale on ANY size
            // change, not just breakpoint crosses: a same-band window resize, or the
            // hero settling to full width after first paint, both change slide spacing
            // without firing a matchMedia change. A stale step makes _detectCurrentSlide's
            // round(scrollPos/step) overcount, which corrupts currentIndex → wrong nav
            // disable state, wrong active bullet, and no-op prev/next. Invalidate + re-sync
            // on every wrapper resize. Shared ResizeObserver via NDS.onElementResize; its
            // initial callback also covers the cold-init measurement (no forced layout at init).
            const remeasure = () => {
                this._cachedGap = null;
                this._measuredStep = null;
                // Loop: land on the first real slide here, not at init — this initial
                // callback runs after layout and before the first paint after init, so
                // the head clones never show and init stays free of layout reads.
                // _detectCurrentSlide first, because it is what measures the step, and
                // the landing needs that measurement: _jumpTo takes its offset from
                // offsetLeft, so a callback that fires before the slides have width
                // computes a zero offset, scrolls nowhere, and still spends the
                // landing. Wait for a real step.
                const isFirst = !this._stepSize;
                this._detectCurrentSlide();
                // A hero's [hidden] slides collapse the offsets until its reveal, which does the landing.
                if (this._loopPending && this._measuredStep && !this._slides.some(slide => slide.hidden)) {
                    this._loopPending = false;
                    this._jumpTo(this.currentIndex);
                    this._detectCurrentSlide();
                }
                this._syncPagination();
                this._syncButtons();
                this._syncBoundaryClasses();
                this._syncSpotlight();
                // The first measure is no move. A later one can change the slide: fewer pages, or a move landed at once.
                if (isFirst) this.lastIndex = this.currentIndex; else this.syncState();
            };
            this._offResize = NDS.onElementResize(this.wrapper, remeasure);
            // A spotlight's content sets its slide's width, which can change while
            // the row's does not (a late image, a font, a live style edit).
            if (this._spotlight) this._offSlideResize = NDS.onElementResize(this._slides[this._headCount], remeasure);
        }

        _handleResize() {
            this._cachedGap = null;
            this._measuredStep = null;
            const oldSlidesPerView = this.slidesPerView;
            this._syncSlidesPerView();

            if (oldSlidesPerView !== this.slidesPerView) {
                // The slides change width here, the wrapper maybe not again: no resize callback would land the row.
                this._detectCurrentSlide();
                this._syncPagination();
                this._syncButtons();
                this._syncBoundaryClasses();
                this.syncState();
            }
        }

        // ==============================================
        // ACTIVATION HELPER (nav buttons + bullets)
        // ==============================================
        // A mouse acts on pointerdown; preventDefault keeps focus off the button
        // (preserves keyboard nav). Touch and pen act on the tap's click: a page
        // scroll that starts on the button fires pointerdown too, but never a click.
        // `action` receives the triggering event so delegated callers (the
        // pagination container) can resolve e.target; direct callers ignore it.
        _addActivationListeners(btn, action) {
            const { signal } = this.abortController;
            let isMousePress = false;
            btn.addEventListener('pointerdown', (e) => {
                isMousePress = e.pointerType === 'mouse';
                if (!isMousePress || e.button !== 0) return;
                e.preventDefault();
                action(e);
            }, { signal });
            // A tap, or a click with no pointer behind it (detail 0): Enter, Space, .click(), voice control, a screen reader.
            btn.addEventListener('click', (e) => { if (e.detail === 0 || !isMousePress) action(e); }, { signal });
        }

        // ==============================================
        // NAVIGATION
        // ==============================================

        _setupNavigation() {
            if (this._prevButton) this._addActivationListeners(this._prevButton, () => this.prev());
            if (this._nextButton) this._addActivationListeners(this._nextButton, () => this.next());
            const { signal } = this.abortController;
            [this._prevButton, this._nextButton].forEach(btn => btn?.addEventListener('blur', () => this._syncButtons(), { signal }));
        }

        // Always a full view. A loop whose count is not a multiple of the slides
        // per view drifts off the page grid by the remainder on every wrap; the
        // bullets absorb that (_syncPagination), the movement never does.
        // From the slide a move under way goes to, so quick clicks add up.
        prev() { this._ensureInit(); this.goToFull((this._aimIndex ?? this.currentIndex) - this.slidesPerView); }
        next() { this._ensureInit(); this.goToFull((this._aimIndex ?? this.currentIndex) + this.slidesPerView); }

        // Full-list index of a real slide, in the cycle the row sits in NOW. Between
        // a rapid click and the settle jump the row rests on a clone, and _headCount +
        // real would then animate a whole cycle the wrong way to reach the twin.
        _getFullIndex(real) {
            return this.currentIndex + (real - this.realIndex);
        }

        // scrollTo/scrollBy's 'auto' keyword — and passing no keyword at all — defers
        // to the element's computed scroll-behavior, which _swiper.scss sets to smooth
        // on the wrapper. Toggling it inline is the only way to force a real instant
        // scroll, and that holds on every engine, not just old Safari. Every instant
        // path here routes through this.
        _runInstant(scroll) {
            const prevBehavior = this.wrapper.style.scrollBehavior;
            const prevSnap = this.wrapper.style.scrollSnapType;
            this.wrapper.style.scrollBehavior = 'auto';
            // Mandatory snap re-snaps the row after ANY programmatic write, so a cycle
            // shift issued mid-animation loses its fraction and lands on a slot instead
            // (measured 3.57 → 2.00) — the visible cut on rapid arrow clicks. Every
            // caller here targets a position it computed itself; none wants re-snapping.
            this.wrapper.style.scrollSnapType = 'none';
            scroll();
            this._carryVideos();
            this._instantLeft = this.wrapper.scrollLeft;
            this.wrapper.style.scrollSnapType = prevSnap;
            this.wrapper.style.scrollBehavior = prevBehavior;
        }

        goToFull(index, { instant = NDS.prefersReducedMotion } = {}) {
            this._ensureInit();
            // Hidden: nothing scrolls, so take the slide now and land on it when the row shows.
            if (!this.wrapper.clientWidth) {
                const target = this._loop ? this._headCount + this.toRealIndex(index) : Math.max(0, Math.min(index, this._maxIndex));
                if (!this._slides[target]) return;
                this._clearAim();
                this._landsOnShow = true;
                this.currentIndex = target;
                this.syncState();
                return;
            }
            // Shown or resized since: land first, or that landing would undo this move.
            if (this._isLandingDue) this._detectCurrentSlide();
            // A move before the first resize callback lands the loop now; landing after
            // would cancel the move and strand _aim. No layout yet = leave it to remeasure.
            if (this._loopPending && this._slides[1].offsetLeft !== this._slides[0].offsetLeft) {
                this._loopPending = false;
                this._jumpTo(this.currentIndex);
                this._detectCurrentSlide();
            }
            if (this._loop) {
                // Keep the animation inside the clone budget and off the end-aligned
                // last page (a loop has no end, so that alignment would shift at the
                // settle jump): a target past the start or on the last page first
                // shifts one real cycle the other way, silently.
                const realCount = this._realCount;
                // A quick click finds the row short of its target, with no room to shift: finish that move first.
                const shift = dir => this._shiftCycle(dir) || (this._aimIndex != null && (this._jumpTo(this._aimIndex), this._shiftCycle(dir)));
                if (index < 0) { if (shift(1)) { this.currentIndex += realCount; index += realCount; } }
                else if (index >= this._maxIndex) { if (shift(-1)) { this.currentIndex -= realCount; index -= realCount; } }
            }
            const clampedIndex = Math.max(0, Math.min(index, this._maxIndex));
            const targetSlide = this._slides[clampedIndex];
            if (!targetSlide) return;

            // offsetLeft difference from first slide — static DOM property,
            // unaffected by scroll animation, accounts for wrapper padding.
            // Last page: end-align instead — the start-aligned offset overshoots
            // max-scroll by the peek reserve (no next page left to peek), and
            // mandatory snap re-pulls the row short, clipping the last slide.
            const offset = clampedIndex >= this._maxIndex && !this._spotlight
                ? this.wrapper.scrollWidth - this.wrapper.clientWidth
                : this._getOffset(targetSlide);

            const left = NDS.isRtl ? -offset : offset;
            // Where a smooth move rests; the settle waits for it (_setupScrollSync).
            // Already there = no scroll and no scrollend to clear it.
            this._aim = instant || Math.abs(Math.abs(this.wrapper.scrollLeft) - offset) <= 2 ? null : offset;
            this._aimIndex = this._aim === null ? null : clampedIndex;
            // The spotlight opens the target at the click, not as the row crosses halfway.
            this._aimReal = this.toRealIndex(clampedIndex);
            this._syncSpotlight();
            // No keyword: the wrapper's own scroll-behavior decides (smooth by
            // default), so a consumer can set it to auto and get an instant switch.
            if (instant) this._runInstant(() => this.wrapper.scrollTo({ left }));
            else this.wrapper.scrollTo({ left });
        }

        // ==============================================
        // LOOP — clones at both ends, silent jump at rest
        // ==============================================

        _setupLoop() {
            // One page of clones on each side: the mid-swipe re-anchor below keeps a run of
            // flicks off the edge. A row shorter than a page repeats its own cycle; the clone index wraps.
            const realCount = this._realCount;
            const count = Math.max(this._slidesMax, this._slidesMid, this._slidesMin);
            const clone = (i) => {
                const clone = this._slides[i].cloneNode(true);
                clone.classList.add('nds-swiper-clone');
                clone.setAttribute('data-swiper-clone', i);   // its real twin, for consumers that sync content
                clone.setAttribute('aria-hidden', 'true');
                // aria-hidden keeps the duplicate out of the a11y tree, but inert also
                // killed clicks — and a row showing more than one slide rests with
                // clones on screen, so those were dead. Drop them from the tab order
                // instead: pointer works, Tab still lands on the real twin only.
                clone.querySelectorAll(NDS.focusableSel).forEach(el => el.setAttribute('tabindex', '-1'));
                // A duplicated id would steal anchors and label-for from the real slide.
                clone.removeAttribute('id');
                clone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
                // A copied field would send its value again and take the choice of its radio group.
                clone.querySelectorAll('input:not([type="submit"], [type="image"]), select, textarea').forEach(field => {
                    field.removeAttribute('name');
                    field.setAttribute('form', '');
                });
                // A copied video would load and play twice; the one video moves between twins (_carryVideos).
                clone.querySelectorAll('video').forEach(video => video.remove());
                return clone;
            };
            // Each video's place in its slide: the parent's child-index path and its own index.
            const placeOf = (video, slide) => {
                const path = [];
                for (let el = video.parentElement; el !== slide; el = el.parentElement) path.unshift([...el.parentElement.children].indexOf(el));
                return { video, real: this._slides.indexOf(slide), path, at: [...video.parentElement.children].indexOf(video) };
            };
            this._loopVideos = this._slides.flatMap(slide => [...slide.querySelectorAll('video')].map(video => placeOf(video, slide)));
            const head = [], tail = [];
            for (let j = 0; j < count; j++) {
                head.push(clone((((j - count) % realCount) + realCount) % realCount));
                tail.push(clone(j % realCount));
            }
            this._slides[0].before(...head);
            this._slides[realCount - 1].after(...tail);
            this._headCount = count;
            this._slides = [...head, ...this._slides, ...tail];
            this.currentIndex = count;
            this._loopPending = true; // the ResizeObserver's first callback lands the jump

            const { signal } = this.abortController;
            let hasShifted = false;

            // A run of swipes never rests (a real phone passed seven before one scrollend),
            // so the row re-anchors mid-swipe: on its first scroll once the browser has taken
            // the touch as a pan (pointercancel). A shift at the touch itself lost to the pan,
            // which put the row back — three jumps in 50 ms, and a dead stop on the edge.
            // Touch only: a mouse press is a click, and an arrow move it lands on keeps its target.
            this.wrapper.addEventListener('pointerdown', (e) => {
                if (e.pointerType === 'mouse') return;
                this._isPanning = false; hasShifted = false;
            }, { passive: true, signal });
            // A mouse or pen cancel (a native drag) has no touchend to clear the flag.
            this.wrapper.addEventListener('pointercancel', (e) => { if (e.pointerType === 'touch') this._isPanning = true; }, { signal });
            ['touchend', 'touchcancel'].forEach(type => this.wrapper.addEventListener(type, () => { this._isPanning = false; }, { passive: true, signal }));
            this.wrapper.addEventListener('scroll', NDS.throttleToFrame(() => {
                if (signal.aborted || !this._isPanning || hasShifted || this._loopPending || !this._measuredStep) return;
                hasShifted = true;
                // The slide the settle would read: an unrounded edge position shifted onto the other zone.
                this._detectCurrentSlide();
                const i = this.currentIndex;
                const dir = i < this._headCount ? 1 : i >= this._headCount + this._realCount ? -1 : 0;
                if (dir) this._shiftCycle(dir);
            }), { passive: true, signal });
        }

        _settleLoop() {
            this._detectCurrentSlide();
            const realCount = this._realCount, headCount = this._headCount, i = this.currentIndex;
            if (i >= headCount && i < headCount + realCount) return;
            this._jumpTo(headCount + this.realIndex);
            this._detectCurrentSlide();
            this.syncState();
        }

        // Shift the row by whole real cycles from where it ACTUALLY is. _jumpTo
        // assumes the row rests on currentIndex's slot; a rapid arrow click lands
        // mid-animation, where currentIndex is a rounded read of a moving position,
        // and the snap-to-slot is the visible cut. One cycle either way is identical
        // content, so a relative shift is invisible at rest and mid-flight alike.
        // Refused when the row has no room for it: the browser clamps at the edge, and a
        // clamped shift is a short one, which does show. Skipping costs nothing — the
        // settle re-anchors at the next rest.
        _shiftCycle(dir) {
            const realCount = this._realCount;
            const landing = this._getPosition() + dir * realCount;
            if (landing < -0.01 || landing > this._maxIndex + 0.01) return false; // a rest is a fraction of a pixel off its slot
            const cycle = Math.abs(this._slides[this._headCount + realCount].offsetLeft - this._slides[this._headCount].offsetLeft);
            this._runInstant(() => { this.wrapper.scrollLeft += NDS.isRtl ? -dir * cycle : dir * cycle; });
            return true;
        }

        // The one video sits in whichever twin is on screen: at a silent jump (in the same frame, so
        // no cut) and on every scroll frame. home: back to the real slide (destroy drops the clones).
        _carryVideos(home = false) {
            if (!this._loopVideos?.length) return;
            const view = this.wrapper.getBoundingClientRect();
            const shown = (el) => { const r = el.getBoundingClientRect(); return Math.min(r.right, view.right) - Math.max(r.left, view.left); };
            this._loopVideos.forEach(({ video, real, path, at }) => {
                // The twin on screen; none on screen = the real slide, where a smooth move finds it.
                let twin = this._slides[this._headCount + real], best = 0;
                if (!home) this._slides.forEach((slide, i) => { if (this.toRealIndex(i) === real && shown(slide) > best) { best = shown(slide); twin = slide; } });
                if (twin.contains(video)) return;
                const parent = path.reduce((el, i) => el.children[i], twin);
                parent.insertBefore(video, parent.children[at] || null); // a move in one task keeps it playing
            });
        }

        // Instant reposition to a full-list index.
        _jumpTo(index) {
            const target = this._slides[index];
            if (!target) return;
            const offset = this._getOffset(target);
            this._runInstant(() => { this.wrapper.scrollLeft = NDS.isRtl ? -offset : offset; });
        }

        // Scroll distance from the start that rests this slide. A spotlight centres
        // the slide where it really is: content can grow it past its planned width.
        _getOffset(el) {
            if (!this._spotlight) return Math.abs(el.offsetLeft - this._slides[0].offsetLeft);
            const rect = el.getBoundingClientRect(), wrapperRect = this.wrapper.getBoundingClientRect();
            return Math.abs(this.wrapper.scrollLeft + (rect.left + rect.right - wrapperRect.left - wrapperRect.right) / 2);
        }

        // ==============================================
        // SCROLL SYNC
        // ==============================================

        _setupScrollSync() {
            const { signal } = this.abortController;
            const wrapper = this.wrapper;
            wrapper.addEventListener('scroll', NDS.throttleToFrame(() => {
                if (signal.aborted) return; // a frame queued before destroy()
                this._carryVideos(); // a move or a swipe can bring in a copy of a video's slide
                this._detectCurrentSlide();
                this.syncState();
            }), { passive: true, signal });

            // The instant cycle shift mid-move fires its own scrollend while the smooth
            // move still runs — and a real window can hold that move still for two frames
            // before it starts, so "stopped moving" is no test. Settle only once the row
            // reaches the move's own target; the move's end fires another scrollend.
            this._addRestListener(() => {
                // Under a finger nothing rests: this is the pan's re-anchor firing its own scrollend.
                if (this._isPanning) return;
                if (this._loop && this._aim != null && Math.abs(Math.abs(wrapper.scrollLeft) - this._aim) > 2) return;
                this._clearAim();
                // A rest inside a clone zone jumps to the real twin — same content, so nothing visibly moves.
                if (this._loop) this._settleLoop();
            });
            // A wheel or a touch cancels the move, so its target no longer holds the settle.
            wrapper.addEventListener('wheel', () => this._clearAim(), { passive: true, signal });
            wrapper.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') this._clearAim(); }, { passive: true, signal });
            // So does Tab, which scrolls to the focused slide. A mouse press scrolls nothing: the move goes on.
            wrapper.addEventListener('focusin', (e) => {
                if (!e.target.matches(':focus-visible')) return;
                const from = this._aim ?? Math.abs(wrapper.scrollLeft);
                this._clearAim();
                // A frame later: Safari scrolls to the control after this event, over any move made here.
                requestAnimationFrame(() => {
                    if (!signal.aborted && this._aim === null) this._showWhole(this._slides.findIndex(slide => slide.contains(e.target)), from);
                });
            }, { signal });

            // The gutter mask cuts cards short of the screen edge; CSS lifts it while the row moves.
            if (this._isHero || this._spotlight || !this._container.closest(':where(.nds-content-wrapper, .nds-hero-section, .nds-content-section) > .nds-breakout')) return;
            const clearMoving = () => wrapper.removeAttribute('data-swiper-moving');
            // Not for a jump's own event (scroll anchoring as the loop adds clones, an instant landing): nothing passes the edge.
            wrapper.addEventListener('scroll', () => {
                if (!wrapper.hasAttribute('data-swiper-moving') && !this._loopPending && wrapper.scrollLeft !== this._instantLeft) wrapper.setAttribute('data-swiper-moving', '');
            }, { passive: true, signal });
            this._addRestListener(clearMoving);
        }

        // scrollend where it exists; elsewhere a rest is 150 ms without a scroll event.
        _addRestListener(fn) {
            const { signal } = this.abortController;
            if ('onscrollend' in this.wrapper) this.wrapper.addEventListener('scrollend', fn, { signal });
            // The debounced call can land after destroy().
            else this.wrapper.addEventListener('scroll', NDS.debounce(() => { if (!signal.aborted) fn(); }, 150), { passive: true, signal });
        }

        _clearAim() { this._aim = this._aimIndex = null; }

        // The browser stops at a focused control's first pixels, so a peeking slide would stay cut: bring in
        // all of it by the shortest move. from = where the row rests, or is on its way to.
        _showWhole(index, from) {
            if (index < 0 || this._spotlight) return;
            const first = this._slides[1] ? Math.round(from / this._getOffset(this._slides[1])) : 0;
            const target = index < first ? index : Math.max(first, index - this.slidesPerView + 1);
            const offset = Math.min(this._getOffset(this._slides[target]), this.wrapper.scrollWidth - this.wrapper.clientWidth);
            if (Math.abs(Math.abs(this.wrapper.scrollLeft) - offset) <= 2) return;
            this._aim = offset;
            this._aimIndex = target;
            this.wrapper.scrollTo({ left: NDS.isRtl ? -offset : offset });
        }

        get _sizeKey() { return `${this.wrapper.clientWidth}/${this.slidesPerView}`; }

        // The row must go to currentIndex before its position means anything: moved while hidden, or a new size.
        get _isLandingDue() { return !!this._landsOnShow || (!!this._stepSize && this._stepSize !== this._sizeKey); }

        _detectCurrentSlide() {
            // Measure actual step from DOM once (accounts for fractional widths + gap).
            // Again at a new width: a resize's own scrollend can beat the ResizeObserver that clears it.
            const width = this.wrapper.clientWidth;
            if (!width) { this._clearAim(); return; } // hidden: keep the slide
            const isLandingDue = this._isLandingDue, sizeKey = this._sizeKey;
            if (this._slides.length > 1 && (!this._measuredStep || this._stepSize !== sizeKey)) {
                this._measuredStep = Math.abs(this._slides[1].offsetLeft - this._slides[0].offsetLeft);
                this._stepSize = sizeKey;
            }
            // Until the loop lands, the row sits on the first slide: scroll anchoring moves it as the clones go in.
            if (this._loopPending) return;
            // Safari keeps the pixels, not the slide, at a new width: land on the slide again.
            if (isLandingDue) {
                // A hero's hidden slides have no offsets yet: its reveal lands the row.
                if (this._slides.some(slide => slide.hidden)) return;
                this._landsOnShow = false;
                const index = Math.min(this._aimIndex ?? this.currentIndex, this._maxIndex);
                this._clearAim();
                this.currentIndex = index;
                this._jumpTo(index);
                return;
            }

            this.currentIndex = Math.max(0, Math.min(Math.round(this._getPosition()), this._maxIndex));
        }

        // Where the row is, in slides. A spotlight counts the slide nearest the
        // middle instead: content can make one slide wider, and then no step fits.
        _getPosition() {
            if (this._spotlight) {
                const wrapperRect = this.wrapper.getBoundingClientRect(), mid = wrapperRect.left + wrapperRect.right;
                let position = 0, best = Infinity;
                this._slides.forEach((slide, j) => {
                    const rect = slide.getBoundingClientRect(), distance = Math.abs(rect.left + rect.right - mid);
                    if (distance < best) { best = distance; position = j; }
                });
                return position;
            }
            const step = this._measuredStep || (this._slides[0].offsetWidth + this._getGap()) || 1;
            return (NDS.isRtl ? -this.wrapper.scrollLeft : this.wrapper.scrollLeft) / step;
        }

        // ==============================================
        // PAGINATION
        // ==============================================

        _setupPagination() {
            const pageCount = this._pageCount;

            const hidden = pageCount <= 1;
            const display = hidden ? 'none' : '';
            this._keepFocus(this._pagination);
            this._pagination.style.display = display;
            this._pagination.replaceChildren();
            if (this._prevButton) this._prevButton.style.display = display;
            if (this._nextButton) this._nextButton.style.display = display;
            this.wrapper.style.overflow = hidden ? 'unset' : '';
            if (hidden) return;

            // Delegated activation — one listener on the container, attached once.
            // Bullets are rebuilt on every breakpoint change (_setupPagination re-runs
            // via _syncSlidesPerView); binding per-bullet would stack listeners on the
            // instance signal until destroy.
            if (!this._paginationBound) {
                this._paginationBound = true;
                this._addActivationListeners(this._pagination, (e) => {
                    const bullet = e.target.closest('.nds-bullet');
                    if (bullet && this._pagination.contains(bullet)) {
                        this.goTo(this._getPageStart(Number(bullet.dataset.page)));
                    }
                });
            }

            for (let i = 0; i < pageCount; i++) {
                const bullet = document.createElement('button');
                bullet.className = 'nds-bullet';
                bullet.type = 'button';
                bullet.dataset.page = i;
                strings.set(bullet, 'aria-label', 'go_to_page', { n: i + 1 });
                this._pagination.appendChild(bullet);
            }

            this._syncPagination();
        }

        // The page whose start is at or before the lead slide. A drifted loop
        // then skips at most the last bullet on a wrap; the nearest start would
        // also leap two bullets mid-cycle.
        _getPage(real) {
            let page = 0;
            for (let i = 1; i < this._pageCount; i++) {
                if (this._getPageStart(i) <= real) page = i;
            }
            return page;
        }

        _syncPagination() {
            if (!this._pagination) return;

            const currentPage = this._getPage(this.realIndex);
            this._pagination.querySelectorAll('.nds-bullet').forEach((bullet, i) => {
                const isActive = i === currentPage;
                if (isActive) NDS.state.add(bullet, 'active');
                else NDS.state.remove(bullet, 'active');
                NDS.aria.current(bullet, isActive ? 'true' : null);
                bullet.tabIndex = isActive ? 0 : -1; // one Tab stop for all the bullets; the arrow keys move between them
            });
        }

        // ==============================================
        // KEYBOARD
        // ==============================================

        _setupKeyboard() {
            // Only own the tabindex we add — destroy() must leave an author's alone.
            this._ownsTabindex = !this._container.hasAttribute('tabindex');
            if (this._ownsTabindex) this._container.setAttribute('tabindex', '0');

            activeSwipers.add(this);
            ensureSharedKeydown();
        }

        // An arrow key calls the move itself; a button's disabled state stays the boundary guard, and goToFull clamps a row with no buttons.
        _moveByArrow(dir) {
            const btn = dir === 'next' ? this._nextButton : this._prevButton;
            if (!btn?.disabled) this[dir]();
        }

        // A media player seeks and a box that scrolls sideways scrolls with these keys.
        _ownsArrows(target) {
            if (target.closest('video, audio')) return true;
            for (let el = target; el && el !== this.wrapper && el !== this._container; el = el.parentElement) {
                if (el.scrollWidth > el.clientWidth && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true;
            }
            return false;
        }

        _handleKeydown(e) {
            if (this._container.contains(e.target) && this._ownsArrows(e.target)) return;
            const rtl = NDS.isRtl;
            if (this._aim == null) this._aimReal = this.realIndex; // no move from this key: _followMove reads where the row is
            switch (e.key) {
                case 'ArrowLeft':
                    e.preventDefault();
                    this._moveByArrow(rtl ? 'next' : 'prev');
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this._moveByArrow(rtl ? 'prev' : 'next');
                    break;
                case 'Home':
                    e.preventDefault();
                    this.goTo(0);
                    break;
                case 'End':
                    e.preventDefault();
                    this.goTo(this._getPageStart(this._pageCount - 1));
                    break;
            }
            this._followMove();
        }

        // After a key's move: focus on a bullet goes to the new page's bullet, and focus in a slide that
        // left the view goes to the swiper, so the next Tab starts at the slides on screen.
        _followMove() {
            const active = document.activeElement, first = this._aimReal;
            if (this._pagination?.contains(active)) {
                this._pagination.querySelectorAll('.nds-bullet')[this._getPage(first)]?.focus({ preventScroll: true });
                return;
            }
            const index = this._slides.findIndex(slide => slide.contains(active));
            if (index < 0) return;
            const real = this.toRealIndex(index);
            if (real < first || real >= first + this.slidesPerView) this._container.focus({ preventScroll: true });
        }

        // Tab stops only in the slides on screen. The others are inert just while the browser picks the next
        // stop: always inert, they would be missing from a screen reader's list and from find in page.
        _skipUnseen() {
            const active = document.activeElement;
            // From outside, Tab enters by the swiper or its buttons; only a row with none is entered by its last slide.
            if (!this._container.contains(active) && this._navigation) return;
            // A loop's move may end on a copy, which has no Tab stops: land on its real slide first.
            if (this._loop && this._aimIndex != null) { this._jumpTo(this._aimIndex); this._clearAim(); this._settleLoop(); }
            const first = this._aimIndex ?? this.currentIndex;
            const unseen = this._slides.filter((slide, j) => (j < first || j >= first + this.slidesPerView)
                && !slide.inert && !slide.contains(active) && !slide.classList.contains('nds-swiper-clone'));
            unseen.forEach(slide => { slide.inert = true; });
            setTimeout(() => unseen.forEach(slide => { slide.inert = false; }));
        }

        // ==============================================
        // AUTOPLAY
        // ==============================================

        _setupAutoplay() {
            const { signal } = this.abortController, container = this._container;
            this._autoplayDelay = parseInt(container.getAttribute('data-swiper-autoplay')) || 5000;
            this._autoplayRemaining = this._getSlideWait();
            this._autoplayIndex = this.realIndex;
            // A video's length comes after the page has loaded: its slide's wait starts again with it.
            this._loopVideos?.forEach(({ video, real }) => {
                video.addEventListener('loadedmetadata', () => {
                    if (real === this.realIndex) this._resetAutoplayWait();
                }, { signal });
                video.addEventListener('playing', () => { if (real === this.realIndex) this._followVideo(); }, { signal });
                // 'pause' too: a file that failed ends as a pause (nds-hero.js), and the wait it stalled goes on.
                ['waiting', 'pause'].forEach(type => video.addEventListener(type, () => { if (real === this.realIndex) this._syncAutoplay(); }, { signal }));
            });
            this._autoplayHolds = new Set();
            const addHoldListeners = (reason, onTypes, offTypes) => {
                onTypes.forEach(type => container.addEventListener(type, () => this._setAutoplayHold(reason, true), { passive: true, signal }));
                offTypes.forEach(type => container.addEventListener(type, () => this._setAutoplayHold(reason, false), { passive: true, signal }));
            };
            addHoldListeners('hover', ['pointerenter'], ['pointerleave']);
            // A pan cancels the pointer while the finger stays down.
            addHoldListeners('touch', ['touchstart'], ['touchend', 'touchcancel']);
            // Keyboard focus only: a mouse click on a slide would stop the row until the next click elsewhere.
            // A focused slide must not move away; the row's own buttons never move, so a video's slide goes on there.
            container.addEventListener('focusin', (e) => {
                if (!e.target.matches(':focus-visible')) return;
                const reason = container.contains(e.target.closest('.nds-swiper-slide')) ? 'focus' : 'controls';
                this._autoplayHolds.delete(reason === 'focus' ? 'controls' : 'focus');
                this._setAutoplayHold(reason, true);
            }, { signal });
            container.addEventListener('focusout', (e) => {
                if (container.contains(e.relatedTarget)) return;
                this._autoplayHolds.delete('controls');
                this._setAutoplayHold('focus', false);
            }, { signal });
            document.addEventListener('visibilitychange', () => this._setAutoplayHold('tab', document.hidden), { signal });
            this._offAutoplayView = NDS.onIntersect(container, (entry) => {
                // Out of sight a playing video starts over (nds-hero.js), so its slide's wait does too.
                if (entry.isIntersecting && this._autoplayHolds.has('view') && !this._autoplayHolds.has('pause') && this._isVideoSlide()) {
                    this._autoplayRemaining = this._getSlideWait();
                    this._setRingTime(0);
                }
                this._setAutoplayHold('view', !entry.isIntersecting);
            });
            if (this._pauseButton) this._addActivationListeners(this._pauseButton, () => {
                if (!this._autoplayHolds.has('pause')) { this.pause(); return; }
                // A press on Play means play now: the pointer or the focus still on the button must not
                // hold the row, or Play looks broken. The next enter or focus holds it again.
                ['hover', 'controls'].forEach(reason => this._autoplayHolds.delete(reason));
                this.play();
            });
            this._syncPauseButton();
            // visibilitychange only reports a change, so a page opened in a background tab starts held.
            if (document.hidden) this._autoplayHolds.add('tab');
            // Reduced motion turned on while the row plays. Only the change: a play() after it is the user's or the site's choice.
            signal.addEventListener('abort', NDS.onReducedMotion(() => this.pause()));
            if (NDS.prefersReducedMotion) this.pause(); else this._syncAutoplay();
        }

        _setAutoplayHold(reason, isHeld) {
            if (isHeld) this._autoplayHolds.add(reason); else this._autoplayHolds.delete(reason);
            this._syncAutoplay();
        }

        // The ring is a few CSS animations on one clock (_swiper.scss): move them together.
        _setRingTime(time) {
            this._pauseButton?.querySelector('.nds-progress-circle')?.getAnimations({ subtree: true })
                .forEach(animation => { animation.currentTime = time; });
        }

        // CSS holds the ring, not animation.play(): that would rewind the parts that already ended.
        _setRingHeld(isHeld) {
            this._pauseButton?.style.setProperty('--_ring-play', isHeld ? 'paused' : 'running');
        }

        // A hold stops the wait where it is, so the timer and the ring stay together.
        _syncAutoplay() {
            // A video plays on under the pointer and on the row's buttons, so its slide's wait does too.
            // A touch still holds: a timed move would fight the swipe.
            // A video's slide waits on its clip, not the landing: its wait follows the video (_followVideo).
            const video = this._getSlideVideo();
            // Stalled: told to play, no frames yet. A video paused on purpose (data saver, a refused play) holds nothing.
            const isStalled = !!video && !video.paused && video.readyState < 3;
            if (isStalled || [...this._autoplayHolds].some(reason => !video || (reason !== 'hover' && reason !== 'controls' && reason !== 'settle'))) {
                if (this._autoplayTimer) {
                    clearTimeout(this._autoplayTimer);
                    this._autoplayTimer = null;
                    this._autoplayRemaining -= Date.now() - this._autoplayStart;
                }
                this._setRingHeld(true);
                return;
            }
            this._setRingHeld(false);
            if (this._autoplayTimer) return;
            this._autoplayStart = Date.now();
            this._autoplayTimer = setTimeout(() => {
                this._autoplayTimer = null;
                // The move's own change restarts the wait, as any other move's does.
                this._autoplayRemaining = this._getSlideWait();
                this.next();
            }, this._autoplayRemaining);
        }

        _getSlideVideo() {
            return this._loopVideos?.find(({ real }) => real === this.realIndex)?.video;
        }

        // The clip's length in ms: 0 before it is known, and for a live stream, which has none.
        _getClipLength() {
            const duration = this._getSlideVideo()?.duration;
            return Number.isFinite(duration) ? Math.round(duration * 1000) : 0;
        }

        _isVideoSlide() {
            return !!this._getSlideVideo();
        }

        // Where a video's slide is in its wait: its clip's time. A clip shorter than the row's wait loops
        // inside it, so that wait stays on the clock (null).
        _getVideoTime(wait) {
            return this._getClipLength() >= wait ? this._getSlideVideo().currentTime * 1000 : null;
        }

        // The wait restarts from where the clip is, so a late or stalled video keeps the ring on its timeline.
        _followVideo() {
            const wait = this._getSlideWait();
            const at = this._getVideoTime(wait);
            if (at === null) { this._syncAutoplay(); return; }
            const done = wait - this._autoplayRemaining + (this._autoplayTimer ? Date.now() - this._autoplayStart : 0);
            // A loop plays again (a new 'playing') before the timer runs out: the clip is over, so is the wait.
            const isLooped = done - at > 1000;
            clearTimeout(this._autoplayTimer);
            this._autoplayTimer = null;
            this._autoplayRemaining = isLooped ? 0 : wait - at;
            if (!isLooped) this._setRingTime(at);
            this._syncAutoplay();
        }

        // A video's slide waits for its whole clip, never less than the row's wait. Sets the ring's time too.
        _getSlideWait() {
            const wait = Math.max(this._autoplayDelay, this._getClipLength());
            this._pauseButton?.style.setProperty('--progress-duration', `${wait}ms`);
            return wait;
        }

        _resetAutoplayWait() {
            clearTimeout(this._autoplayTimer);
            this._autoplayTimer = null;
            const wait = this._getSlideWait();
            // A video's slide starts where its video is: a paused one kept its frame, a playing one rewound.
            const at = this._getVideoTime(wait) || 0;
            this._autoplayRemaining = wait - at;
            this._setRingTime(at);
            // The slide lands before its wait starts.
            clearTimeout(this._autoplaySettle);
            this._autoplaySettle = setTimeout(() => this._setAutoplayHold('settle', false), 500);
            this._setAutoplayHold('settle', true);
        }

        _syncPauseButton() {
            if (!this._pauseButton) return;
            NDS.aria.pressed(this._pauseButton, this._autoplayHolds.has('pause'));
        }

        play() {
            this._ensureInit();
            if (!this._autoplayHolds) return;
            const wasPaused = this._autoplayHolds.has('pause');
            // Play goes on to the next slide at once, and that one gets the full wait.
            // A video's slide stays and its wait goes on: Play is for its video.
            if (wasPaused && !this._isVideoSlide()) {
                this.next();
                this._resetAutoplayWait();
            }
            this._setAutoplayHold('pause', false);
            this._syncPauseButton();
            if (wasPaused) this._container.dispatchEvent(new CustomEvent('nds:swiper:play', { bubbles: true, detail: {} }));
        }

        pause() {
            this._ensureInit();
            if (!this._autoplayHolds) return;
            const wasPaused = this._autoplayHolds.has('pause');
            this._setAutoplayHold('pause', true);
            // Play moves on at once, so the wait so far is dropped. A video's slide keeps it, as its video does.
            if (!this._isVideoSlide()) {
                this._autoplayRemaining = this._getSlideWait();
                this._setRingTime(0);
            }
            this._syncPauseButton();
            if (!wasPaused) this._container.dispatchEvent(new CustomEvent('nds:swiper:pause', { bubbles: true, detail: {} }));
        }

        // ==============================================
        // LAZY LOADING
        // ==============================================

        _setupLazyLoading(lazySlides) {
            const pending = new Set(lazySlides), offs = [];
            const load = (slide, ahead) => {
                if (!pending.delete(slide)) return;
                // Activate <source> elements inside <picture> first.
                this._findLazyElements(slide, 'source[data-srcset]').forEach(source => {
                    source.srcset = fixSrcsetSpaces(source.dataset.srcset);
                    delete source.dataset.srcset;
                });
                this._findLazyElements(slide, 'img[data-src], img[data-srcset]').forEach(img => {
                    // Loaded ahead: yield the network to the slide on screen (and the LCP).
                    if (ahead && !img.hasAttribute('fetchpriority')) img.fetchPriority = 'low';
                    if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; }
                    if (img.dataset.srcset) { img.srcset = fixSrcsetSpaces(img.dataset.srcset); delete img.dataset.srcset; }
                });
            };
            const loadReal = (realIndex) => this._slides.forEach((slide, j) => { if (this.toRealIndex(j) === realIndex) load(slide, true); });
            // Ahead loads wait until every image on screen has finished (or failed): low
            // priority alone still starts them at once, sharing a slow link with the view.
            // ponytail: a request that never settles holds them; they then load on arrival.
            const { signal } = this.abortController;
            const busy = new Set();
            let queued = [];
            const flush = () => {
                if (busy.size) return;
                const pending = queued;
                queued = [];
                pending.forEach(fn => fn());
            };
            const track = (img) => {
                if (img.complete) return;
                busy.add(img);
                const handleSettled = () => { busy.delete(img); flush(); };
                img.addEventListener('load', handleSettled, { once: true, signal });
                img.addEventListener('error', handleSettled, { once: true, signal });
            };
            // The row clips its sides, so rootMargin never reaches the slide beside the view:
            // it would load only as it slides in. A slide that shows also loads a page either
            // side of it, loop twins included, so the next slide and the loop's silent jump
            // land loaded. Every slide is watched, so a plain-src one triggers it too; a
            // spotlight's or peek's side slides show, so they reach one further.
            this._slides.forEach((slide, j) => {
                const off = NDS.onIntersect(slide, (entry) => {
                    if (!entry.isIntersecting) return;
                    off();
                    load(slide, false);
                    slide.querySelectorAll('img').forEach(track);
                    queued.push(() => {
                        const realCount = this._realCount, realIndex = this.toRealIndex(j);
                        for (let offset = realIndex - this.slidesPerView; offset <= realIndex + this.slidesPerView; offset++) {
                            if (this._loop) loadReal((offset % realCount + realCount) % realCount);
                            else if (offset >= 0 && offset < realCount) loadReal(offset);
                        }
                    });
                    // After the batch, so every slide on screen is tracked first.
                    queueMicrotask(flush);
                }, { rootMargin: '200px' });
                offs.push(off);
            });
            this._offLazyLoad = offs;
        }

        // A nested swiper that lazy-loads its own slides keeps its images; one that
        // doesn't (a loop clone's dead copy) leaves them to us. So does a single slide: we load it
        // ahead, where its own observer sees it only as it slides in.
        _findLazyElements(slide, selector) {
            return Array.from(slide.querySelectorAll(selector)).filter(el => {
                const owner = el.closest('.nds-swiper');
                return !owner || owner === this._container || !owner.ndsSwiper?._offLazyLoad || owner.ndsSwiper._realCount === 1;
            });
        }

        // ==============================================
        // STATE UPDATE
        // ==============================================

        syncState() {
            this._ensureInit();
            if (this.lastIndex === this.currentIndex) return;
            this.lastIndex = this.currentIndex;

            this._syncPagination();
            this._syncButtons();
            this._syncBoundaryClasses();
            this._syncSpotlight();
            // Each slide gets the full wait, whoever moved it. Keyed on the slide: the loop's silent jump repeats it.
            if (this._autoplayHolds && this.realIndex !== this._autoplayIndex) {
                this._autoplayIndex = this.realIndex;
                this._resetAutoplayWait();
            }
            this._container.dispatchEvent(new CustomEvent('nds:swiper:change', {
                bubbles: true, detail: { index: this.realIndex }
            }));
        }

        // The slide in the middle is the open one. Every twin of it (real or clone)
        // is marked, so the loop's silent jump onto a twin changes nothing visible.
        _syncSpotlight() {
            if (!this._spotlight) return;
            // While a move is under way the target stays open, so a jump over several
            // slides does not open each one it crosses (the loop clears _aim on arrival).
            const open = this._loop && this._aim != null ? this._aimReal : this.realIndex;
            // Runs on every scroll frame; the marks change only when the open slide does.
            if (open === this._open) return;
            this._open = open;
            const realCount = this._realCount;
            this._slides.forEach((slide, j) => {
                // Side of the nearest twin of the open slide, so every twin has the
                // same neighbours. Without a loop the row does not wrap.
                let distance = this._loop ? (((this.toRealIndex(j) - open) % realCount) + realCount) % realCount : j - open;
                if (this._loop && distance > realCount / 2) distance -= realCount;
                NDS.state.remove(slide, 'active', 'after');
                if (distance === 0) NDS.state.add(slide, 'active');
                else if (distance > 0) NDS.state.add(slide, 'after');
            });
        }

        _syncButtons() {
            const setDisabled = (btn, isDisabled) => {
                if (!btn) return;
                // A focused button cannot take disabled: focus would drop, and Tab would walk the slides again. Blur sets it.
                const isHeld = isDisabled && btn === document.activeElement;
                if (isHeld) btn.setAttribute('aria-disabled', 'true');
                else btn.removeAttribute('aria-disabled');
                btn.disabled = isDisabled && !isHeld;
            };
            setDisabled(this._prevButton, !this._loop && this.currentIndex <= 0);
            setDisabled(this._nextButton, !this._loop && this.currentIndex >= this._maxIndex);
        }

        // A part about to go away hands its focus to the swiper, where the arrow keys work on.
        _keepFocus(part) {
            if (part.contains(document.activeElement)) this._container.focus({ preventScroll: true });
        }

        _syncBoundaryClasses() {
            // A loop has no ends.
            const sync = (token, isOn) => NDS.state[isOn ? 'add' : 'remove'](this._container, token);
            sync('at-start', !this._loop && this.currentIndex <= 0);
            sync('at-end', !this._loop && this.currentIndex >= this._maxIndex);
        }

        // ==============================================
        // PUBLIC API
        // ==============================================

        goTo(index, { instant = false } = {}) {
            this._ensureInit();
            // Real index in, clamped to the last real page. A loop has no last page, so
            // any slide goes — the index nds:swiper:change reports must restore.
            index = Math.max(0, Math.min(index, this._realCount - (this._loop ? 1 : this.slidesPerView)));
            this.goToFull(this._getFullIndex(index), { instant: instant || NDS.prefersReducedMotion });
        }

        // ==============================================
        // CLEANUP
        // ==============================================

        // Instance becomes unusable after destroy(): this.abortController is nulled, so any
        // subsequent call to a setup method that reads `this.abortController.signal` will
        // throw. Re-initialize via `NDS.Swiper.create(el)` (constructs a fresh instance).
        destroy() {
            if (this._container.ndsSwiper !== this) return; // a second call must not strip a newer instance
            if (this._offDrawn) { this._offDrawn(); this._offDrawn = null; }
            this._container.removeAttribute('data-nds-swiper-initialized');
            if (this._ownsTabindex) this._container.removeAttribute('tabindex');

            // Drop the clones and land on the real twin of the current slide.
            if (this._headCount) {
                const real = this.realIndex;
                this._carryVideos(true);
                this._slides = this._slides.filter(slide => !slide.classList.contains('nds-swiper-clone') || (slide.remove(), false));
                this._headCount = 0;
                this._jumpTo(real);
            }

            // Reverse the state init/_setupPagination wrote, so destroy() restores
            // the pre-init DOM for consumers that tear down without re-creating.
            this._container.removeAttribute('data-swiper-peek');
            this._container.removeAttribute('data-swiper-preset');
            this._container.removeAttribute('data-swiper-single');
            NDS.state.remove(this._container, 'at-start', 'at-end'); // a documented consumer hook
            ['--total', '--slides'].forEach(property => this._container.style.removeProperty(property));
            if (this._spotlight) this._slides.forEach(slide => NDS.state.remove(slide, 'active', 'after'));
            this.wrapper.style.removeProperty('overflow');
            this.wrapper.removeAttribute('data-swiper-moving');
            if (this._pagination) { this._pagination.style.removeProperty('display'); this._pagination.replaceChildren(); }
            if (this._navigation) this._navigation.toggleAttribute('hidden', this._navHadHidden);
            [this._prevButton, this._nextButton].forEach(btn => btn?.removeAttribute('aria-disabled'));
            if (this._prevButton) { this._prevButton.style.removeProperty('display'); this._prevButton.disabled = this._prevHadDisabled; }
            if (this._nextButton) { this._nextButton.style.removeProperty('display'); this._nextButton.disabled = this._nextHadDisabled; }
            if (this._pauseButton) {
                this._pauseButton.toggleAttribute('hidden', this._pauseHadHidden);
                this._pauseButton.removeAttribute('aria-pressed');
                this._pauseButton.style.removeProperty('--progress-duration');
                this._pauseButton.style.removeProperty('--_ring-play');
            }
            if (this._autoplayHolds) {
                clearTimeout(this._autoplayTimer);
                clearTimeout(this._autoplaySettle);
                if (this._offAutoplayView) this._offAutoplayView();
                this._autoplayHolds = null;
            }
            activeSwipers.delete(this);
            resizeSwipers.delete(this);
            if (this._offResize) { this._offResize(); this._offResize = null; }
            if (this._offSlideResize) { this._offSlideResize(); this._offSlideResize = null; }
            if (this._offVisibility) { this._offVisibility(); this._offVisibility = null; }
            if (this._offLazyLoad) { this._offLazyLoad.forEach(off => off()); this._offLazyLoad = null; }
            if (this.abortController) { this.abortController.abort(); this.abortController = null; }

            delete this._container.ndsSwiper;
        }
    }

    // ==============================================
    // GLOBAL API
    // ==============================================

    function setupSwipers() {
        const swipers = document.querySelectorAll('.nds-swiper');
        swipers.forEach(swiper => {
            // A loop clone's nested swiper is a dead copy — init must not wire it.
            if (swiper.closest('code, .nds-swiper-clone')) return;
            // A swiper waiting for its section to draw has its instance but no stamp yet.
            if (swiper.hasAttribute('data-nds-swiper-initialized') || swiper.ndsSwiper) return;
            const instance = new NdsSwiper(swiper);
            // Expando only on successful construction — retries must not inherit
            // a half-built instance.
            if (instance._valid) swiper.ndsSwiper = instance;
        });
    }

    NDS.Swiper = {
        init: setupSwipers,
        create: (element) => {
            element = NDS.resolveElement(element);
            if (!element) return null;
            if (element.ndsSwiper) return element.ndsSwiper;
            const instance = new NdsSwiper(element);
            if (!instance._valid) return null;
            element.ndsSwiper = instance;
            return instance;
        },
        destroy: (element) => {
            const instance = NDS.resolveElement(element)?.ndsSwiper;
            if (!instance) return;
            instance.destroy();
        }
    };

})();
