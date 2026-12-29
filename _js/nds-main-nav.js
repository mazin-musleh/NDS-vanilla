/* NDS.MainNav — public surface
 * Rides: nds-backdrop (dims the page behind an open drawer or dropdown)
 * Requires:
 *   .nds-main-nav needs #nds-nav-collapse — the nav does nothing
 *   .nds-main-nav needs .nds-nav-toggler — the menu cannot open on small screens
 *   .nds-main-nav needs .nds-nav-primary — links that overflow never move to More
 *   .nds-has-menu needs :scope > .nds-nav-link — the menu has no trigger
 *   .nds-has-menu needs .nds-nav-menu — the trigger opens nothing
 * Methods:
 *   NDS.MainNav.init()              wire the one nav on the page. A nav that mounted after the
 *                                    bundle ran, or was replaced by a route change, is wired
 *                                    again; a live one is left as is. NDS.init.refresh() calls it
 *   NDS.MainNav.destroy()            release every listener, observer and the backdrop; the
 *                                    markup stays, and init() wires it again.
 *                                    NDS.init.destroy(view) calls it when the nav is inside view
 *   NDS.MainNav.open() / close()     open or close the drawer (toggle() flips it)
 *   NDS.MainNav.openMenu(trigger)    open the menu of the .nds-has-menu that holds trigger; one
 *                                    inside a closed phone drawer stays closed
 *   NDS.MainNav.closeMenus()         close every open menu
 * Events:
 *   nds:main-nav:opened   on #nds-nav-collapse or an li.nds-has-menu, as it starts to open; bubbles
 *   nds:main-nav:closed   on the same element, once it has closed
 * Hooks:
 *   (none — the nav is class-driven markup: .nds-main-nav holds .nds-nav-primary and
 *    .nds-nav-actions, .nds-nav-toggler opens #nds-nav-collapse, and a
 *    .nds-nav-item.nds-pinned stays reachable in minimal mode)
 * Gotchas:
 *   - One nav per page. dom references resolve when the file loads; a nav that mounts LATER
 *     (a framework rendering the chrome after the deferred bundle) or is swapped in by a
 *     route change needs init() (NDS.init.refresh() calls it) — until then CSS paints the nav and nothing works.
 *   - Minimal (mobile) mode starts under --nds-minimal-nav-bp, default 960px. Set that
 *     custom property on :root to move it.
 *   - A .nds-pinned item is MOVED into the minimal bar and moved back — do not reparent one
 *     yourself at runtime.
 *   - Minimal mode is the nds-minimal class on the nav itself.
 *   - A menu trigger writes data-state="open" while its menu is open.
 *   - A menu whose .nds-nav-menu-item has data-state="current" gets "current" on its trigger.
 *   - data-theme~="over-hero" on the header: see-through over the first .nds-hero-section at the page top, with or without a top bar, dark if written with dark; data-over-hero-solid (and no dark) once the page scrolls or a menu or expander opens.
 */
// NDS Navigation Controller
//
// Mainnav inits in the critical pass, so its toggle and menus answer from the reveal.
// init-time work (dom refs, mode-class sync, PAB placement, toggler
// visibility, the overflow/show-more measurement + drawer reveal, event wiring)
// is cold — no forced layout reads. The dropdown/navbar animation + interaction
// cluster only runs once the user opens something; its functions are defined
// here but invoked on interaction, so they add no init cost.
(() => {
    'use strict';

    // Fallback values used only if corresponding CSS custom properties are undefined at runtime.
    // These should match the CSS defaults; any mismatch indicates a token-source drift.
    const MINIMAL_NAV_BREAKPOINT_FALLBACK = 960;
    // A phone's fling can settle back and forth near the top: an over-hero header turns solid past this many
    // px and see-through again only under 1px, so a bounce near 0 does not switch it again.
    const OVER_HERO_SOLID_AT = 8;

    // ==============================================
    // dom REFERENCES
    // ==============================================
    const dom = {
        nav: null, collapse: null, collapseContent: null,
        primary: null, secondary: null, toggler: null, minimal: null,
    };

    // Re-resolvable rather than captured once: the module runs when the bundle does, and a
    // framework consumer may not have rendered the chrome yet. Capturing null there left
    // the whole nav inert for the session with no warning — CSS painted it, nothing worked.
    // Fields are reassigned in place so the `dom.collapse` reads elsewhere keep working.
    function captureDom() {
        const nav = document.querySelector('.nds-main-nav');
        dom.nav = nav;
        dom.collapse = nav?.querySelector('#nds-nav-collapse') || null;
        dom.collapseContent = nav?.querySelector('.nds-nav-collapse-content') || null;
        dom.primary = nav?.querySelector('.nds-nav-primary') || null;
        dom.secondary = nav?.querySelector('.nds-nav-actions') || null;
        dom.toggler = nav?.querySelector('.nds-nav-toggler') || null;
        dom.minimal = nav?.querySelector('.nds-nav-minimal') || null;
        return !!dom.collapse;
    }
    captureDom();

    // State helpers — delegated to NDS.state (nds-core.js)
    const { add: addState, remove: removeState, has: hasState } = NDS.state;
    const lastSizes = new WeakMap();

    // Minimal-mode breakpoint. Reads the canonical `--nds-minimal-nav-bp`
    // CSS var once at module load, then drives mode detection via
    // matchMedia so the flip fires as an event rather than being polled
    // inside scheduleUpdate. Consumers that override `--nds-minimal-nav-bp`
    // still get honored (the override is what we read here). The
    // matchMedia change listener is attached at the bottom of the file.
    const minimalBreakpoint = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--nds-minimal-nav-bp')) || MINIMAL_NAV_BREAKPOINT_FALLBACK;
    // Exclusive edge, as tablet(max) in CSS: at exactly the breakpoint the nav is the desktop one.
    const minimalMediaQuery = window.matchMedia(`(max-width: ${minimalBreakpoint - 0.02}px)`);

    // Scroll behavior for every JS-driven nav scroll. 'auto' defers to the element's
    // scroll-behavior: the bar carries this value inline (set at setup, re-read before each
    // show-more scroll), and the document sets none, so 'auto' is a real instant scroll.
    const getScrollBehavior = () => NDS.prefersReducedMotion ? 'auto' : 'smooth';

    // Mode class at eval, ahead of the loader's reveal stamp, so it rides the
    // reveal's own recalc: written from init it lands a frame later (the loader
    // yields every 5 ms) and restyles again. On the nav, not <body>: only the
    // nav's rules read it, so a flip restyles the nav alone. init's
    // syncMode then finds both in sync and takes its no-change PAB path.
    // Auto-init off (the loader reads the same switch): nothing changes before
    // initialize(), so a framework hydrates the markup it rendered.
    const autoInit = (window.NDS_INIT_CONFIG || {}).autoInitialize
        ?? !NDS.readFlag(document.documentElement, 'data-no-auto-init');
    if (autoInit && dom.nav && dom.collapse) {
        dom.nav.classList.toggle('nds-minimal', minimalMediaQuery.matches);
        dom.minimal?.toggleAttribute('hidden', !minimalMediaQuery.matches);
    }

    // ==============================================
    // STATE MANAGEMENT
    // ==============================================
    const state = {
        get isAnimating() { return animate._activeCount > 0; },
        pendingAction: null,
        pendingOverflowCheck: null,
        // Flipped true by the navChanged dom-mutation debounce; consumed in
        // scheduleUpdate to gate the toggler-visibility recompute. Reset there.
        _navChanged: false,

        get isMinimal() { return minimalMediaQuery.matches; },

        _durations: new WeakMap(),
        getDuration(el) {
            if (!el || NDS.prefersReducedMotion) return 0;
            let cached = this._durations.get(el);
            if (cached === undefined) {
                cached = parseFloat(getComputedStyle(el).transitionDuration) || 0;
                this._durations.set(el, cached);
            }
            return cached > 0 ? NDS.transitionSpeed() : 0;
        },
    };

    // Cache of getComputedStyle(dom.primary).maxHeight (parsed). The CSS
    // max-height uses `svh` units which vary with viewport height, so the
    // cache is reset wherever a resize may have invalidated it (mode flip,
    // orientationchange, primary RO callback, window resize bus).
    let primaryMaxHeightCached = null;
    function getPrimaryMaxHeight() {
        if (primaryMaxHeightCached === null) {
            primaryMaxHeightCached = parseFloat(getComputedStyle(dom.primary).maxHeight);
        }
        return primaryMaxHeightCached;
    }

    // ==============================================
    // UTILITY HELPERS
    // ==============================================
    const runAfterDelay = (duration, callback) => {
        duration === 0 ? callback() : setTimeout(callback, duration);
    };

    // Tracked delayed action for toggle functions — prevents stale callbacks.
    let toggleTimer = null;
    const scheduleToggleAction = (duration, callback) => {
        clearTimeout(toggleTimer);
        toggleTimer = null;
        duration === 0 ? callback() : (toggleTimer = setTimeout(() => { toggleTimer = null; callback(); }, duration));
    };
    const cancelToggleAction = () => {
        if (!toggleTimer) return;
        clearTimeout(toggleTimer);
        toggleTimer = null;
        syncOverHero(); // the over-hero header held solid for this open
    };

    // A drawer told to close first waits for the menus inside it: the timer of that wait.
    let drawerCloseTimer = null;
    // A closing drawer keeps 'open' until its slide ends.
    const isDrawerOpen = () => hasState(dom.collapse, 'open') && !hasState(dom.collapse, 'closing') && !drawerCloseTimer;
    // The element the drawer slides on: it keys the slide's duration.
    const drawerPanel = () => dom.collapseContent || dom.collapse;

    // Where the last call leaves each one, counting what is queued: a toggle flips this. The drawer also
    // counts its wait: one under the drawer's own backdrop is a pinned menu handing off to the drawer.
    const isDrawerWanted = () => state.pendingAction?.type === 'navbar' ? state.pendingAction.open
        : isDrawerOpen() || (!!toggleTimer && navBackdropOwner === 'navbar');
    const isMenuWanted = (dropdownItem) => state.pendingAction?.type === 'dropdown'
        ? state.pendingAction.target === dropdownItem && state.pendingAction.open
        : openDropdowns.has(dropdownItem);

    // Resolve the animation target for a dropdown element. animTarget
    // derives from state.isMinimal, which changes at runtime.
    const getDropdownAnimationTarget = (dropdownItem) => {
        const menu = dropdownItem.querySelector('.nds-nav-menu');
        const content = menu?.querySelector('.nds-nav-menu-content');
        const isInMinimal = dropdownItem.closest('.nds-nav-minimal');
        const isInPrimary = dropdownItem.closest('.nds-nav-primary');
        const needsHeight = state.isMinimal && isInPrimary && !isInMinimal;
        return { menu, isInMinimal, isInPrimary, animTarget: needsHeight ? menu : (content || menu) };
    };

    // Nav backdrop ownership — prevents flicker during navbar↔dropdown transitions
    let navBackdropOwner = null;
    let navBackdropHandle = null; // our turn on the shared stack: a Side Menu may sit above it

    const showNavBackdrop = (owner) => {
        if (navBackdropOwner === owner) return;
        const replace = navBackdropOwner !== null && navBackdropHandle;
        navBackdropOwner = owner;
        // `replace` swaps our own turn atomically — no tear-down/re-init flicker
        // between sibling flyouts.
        navBackdropHandle = NDS.Backdrop.show({ zIndex: 999, onClick: closeWithFocusBack, replace });
    };

    const showMenuBackdrop = () => showNavBackdrop('dropdown');
    const showDrawerBackdrop = () => showNavBackdrop('navbar');

    // Closes what is open and drops what waits to open. Closing the drawer closes the menus inside it.
    const closeOpen = () => {
        if (isDrawerOpen()) { setDrawer(false); return; }
        state.pendingAction = null; // a queued open would land after the close
        dropdown.closeAll();
    };

    // Escape from inside a menu or the drawer hands focus back to its button, not <body>.
    // An outside click moved focus off the nav first, so it keeps where it landed.
    // The owner is read here: a hand-off can rename it after the backdrop went up.
    const closeWithFocusBack = () => {
        const from = document.activeElement;
        const btn = !dom.nav?.contains(from) ? null
            : navBackdropOwner === 'navbar' ? dom.toggler?.querySelector('button[aria-controls="nds-nav-collapse"]')
            : from.closest('.nds-has-menu')?.querySelector('.nds-nav-link');
        closeOpen();
        btn?.focus({ preventScroll: true });
    };

    const hideNavBackdrop = (owner) => {
        if (navBackdropOwner !== owner) return;
        navBackdropOwner = null;
        NDS.Backdrop.hide(navBackdropHandle);
    };

    // ==============================================
    // DROPDOWN OPEN SET
    // ==============================================
    // Set of open or opening dropdown elements; a menu leaves it when its close
    // starts. Maintained inside dropdown.toggle when state actually flips, and read by
    // scheduleUpdate's mode-flip cleanup + the same-page anchor handler as the
    // "is anything open" signal (`.size` / iteration). Not the same as
    // data-state~="open", which a closing menu keeps until its slide ends.
    const openDropdowns = new Set();

    // ==============================================
    // OVERFLOW DETECTION
    // ==============================================
    // Stays eager: the overflow affordance (has-more edge-mask + sticky show-more
    // button) settles on the first init pass — deferring it would pop the
    // affordance in after the reveal (CLS).
    const overflow = {
        schedule(priority = 'normal') {
            if (state.pendingOverflowCheck) clearTimeout(state.pendingOverflowCheck);

            if (priority === 'immediate') {
                state.pendingOverflowCheck = null;
                requestAnimationFrame(() => this.check());
                return;
            }

            const ms = priority === 'high' ? 10 : priority === 'low' ? 100 : 50;
            state.pendingOverflowCheck = setTimeout(() => {
                state.pendingOverflowCheck = null;
                this.check();
            }, NDS.prefersReducedMotion ? 0 : ms);
        },

        check() {
            if (!dom.primary) return;

            if (state.isMinimal && !hasState(dom.collapse, 'open')) {
                removeState(dom.primary, 'has-more', 'at-start', 'at-end');
                return;
            }
            // Destroyed, removed or hidden by the page: nothing to measure, and the 0 retry below would never end.
            // The resize watcher on primary schedules a check once it is drawn again.
            if (!initDone || !dom.primary.getClientRects().length) return;

            const wasOverflowing = hasState(dom.primary, 'has-more');
            let hasOverflow = false;

            if (state.isMinimal) {
                const maxH = getPrimaryMaxHeight();
                const scrollHeight = dom.primary.scrollHeight;
                // 0 means "not laid out yet", so retry. But a CHILDLESS primary measures 0
                // forever and the retry never ends — ~9 wake-ups a second for as long as the
                // drawer stays open. Falling through is also the right answer for it: an
                // empty list cannot overflow.
                if (scrollHeight === 0 && dom.primary.firstElementChild) { this.schedule('low'); return; }
                if (isFinite(maxH) && maxH > 0) hasOverflow = scrollHeight > maxH + 2;
            } else {
                const { scrollWidth, clientWidth } = dom.primary;
                // Same guard as the minimal branch above: only retry when there is content
                // whose layout could still arrive.
                if (scrollWidth === 0 && clientWidth === 0 && dom.primary.firstElementChild) { this.schedule('low'); return; }
                // The show-more gives its room back once it goes: without it, a bar that grew to fit again
                // kept its button. 1px less, so rounding cannot flip it back and forth.
                const showMore = wasOverflowing && dom.primary.parentElement.querySelector(':scope > .nds-show-more');
                const spare = showMore ? Math.max(Math.floor(showMore.getBoundingClientRect().width) - 1, 0) : 0;
                hasOverflow = scrollWidth > clientWidth + spare;
            }

            // Overflow state stable — the nav layout is already final.
            if (hasOverflow === wasOverflowing) return;

            if (hasOverflow) addState(dom.primary, 'has-more'); else removeState(dom.primary, 'has-more');

            // CSS flex (`.nds-nav-primary { flex: 1 1 0; min-width: 0 }`) re-lays
            // out automatically when the show-more sibling flips between
            // display:none and display:flex on the has-more state change above.
            // No JS width recompute needed here.

            if (!hasOverflow) {
                removeState(dom.primary, 'at-start', 'at-end');
            } else {
                requestAnimationFrame(() => this.checkEnd());
            }
        },

        checkEnd() {
            if (!hasState(dom.primary, 'has-more')) return;

            let atStart, atEnd;
            if (state.isMinimal) {
                const { scrollTop, scrollHeight, clientHeight } = dom.primary;
                // 2px, as the bar below: scrollHeight and clientHeight round, so a fractional-DPR
                // phone can stop over 1px short of the end.
                atStart = scrollTop <= 2;
                atEnd = scrollTop + clientHeight >= scrollHeight - 2;
            } else {
                const { scrollLeft, scrollWidth, clientWidth } = dom.primary;
                const max = scrollWidth - clientWidth;
                atStart = Math.abs(scrollLeft) <= 2;
                atEnd = max <= 1 || Math.abs(scrollLeft) >= max - 2;
            }
            if (atStart) addState(dom.primary, 'at-start'); else removeState(dom.primary, 'at-start');
            if (atEnd) addState(dom.primary, 'at-end'); else removeState(dom.primary, 'at-end');
        }
    };

    // ==============================================
    // LAYOUT UPDATES
    // ==============================================
    function syncMode() {
        const should = state.isMinimal;
        const isNavMin = dom.nav.classList.contains('nds-minimal');
        const wantsHidden = !should;
        // Markup ships the nav without `nds-minimal` (desktop-first default;
        // .nds-nav-minimal is gated by [hidden] in markup so no FOUC). On
        // init the nav class state can already match `should` while
        // .nds-nav-minimal[hidden] hasn't been toggled yet. Compare both
        // states so the first sync still fires when only the hidden attr
        // is out of step.
        const isHidden = dom.minimal ? dom.minimal.hasAttribute('hidden') : wantsHidden;
        if (should !== isNavMin || wantsHidden !== isHidden) {
            dom.nav.classList.toggle('nds-minimal', should);
            if (dom.minimal) dom.minimal.toggleAttribute('hidden', wantsHidden);
            primaryMaxHeightCached = null;
            managePinnedItemPlacement();
            return true;
        }
        return false;
    }

    // One pass, two readers: the toggler hides when neither container has items,
    // and .nds-nav-actions drops out of layout when it has none of its own.
    function checkNavComposition() {
        // Pure markup check — no layout reads, no style recalcs.
        // The mainnav SCSS doesn't conditionally hide individual .nds-nav-item
        // via media queries; PABs are MOVED between containers by
        // managePinnedItemPlacement (not CSS-hidden), and only the .nds-label inside
        // .nds-nav-link is hidden in icon-only mode (the item itself stays).
        // So "are there items the toggler would expose" reduces to
        // "is the parent not [hidden] and does it have at least one
        // child other than the show-more" (a moved PAB leaves only a comment).
        const hasItems = (parent) => {
            if (!parent || parent.hasAttribute('hidden')) return false;
            for (const child of parent.children) {
                if (child.classList.contains('nds-show-more')) continue;
                return true;
            }
            return false;
        };

        const primaryHas = hasItems(dom.primary);
        const secondaryHas = hasItems(dom.secondary);

        if (dom.secondary) dom.secondary.toggleAttribute('data-nav-empty', !secondaryHas);
        // No actions row under the drawer's show-more: it drops to the bottom edge.
        dom.collapseContent?.toggleAttribute('data-nav-actions-empty', !secondaryHas);
        if (!dom.toggler) return;
        dom.toggler.hidden = !(primaryHas || secondaryHas);
    }

    // ==============================================
    // PAB (Persistent Action Buttons) MANAGEMENT
    // ==============================================
    // A pinned item leaves a marker in its place (NDS.markHome), so a framework holding it still finds its spot.
    function managePinnedItemPlacement() {
        const pinnedItems = dom.nav ? dom.nav.querySelectorAll('.nds-nav-item.nds-pinned') : [];
        if (!pinnedItems.length || !dom.minimal) return;

        if (state.isMinimal) {
            pinnedItems.forEach(item => NDS.markHome(item));
            // Calls to action first, then the rest, each in written order.
            const all = Array.from(pinnedItems);
            const cta = all.filter(item => item.classList.contains('nds-nav-cta'));
            const rest = all.filter(item => !item.classList.contains('nds-nav-cta'));
            dom.minimal.prepend(...cta, ...rest);
        } else {
            pinnedItems.forEach(item => NDS.sendHome(item));
        }
    }

    // True when a dropdown or the drawer is open, or waits to open.
    const isAnyOpen = () => openDropdowns.size > 0 || hasState(dom.collapse, 'open') || !!toggleTimer || !!state.pendingAction;

    // Flags the CSS reads in place of :has(): something is open (the nav drops its
    // overflow clip), and an action's menu is open (the drawer squares off).
    function syncOpenFlags() {
        const openIn = (root) => !!root?.querySelector('.nds-has-menu[data-state~="open"]');
        dom.nav?.toggleAttribute('data-nav-open', hasState(dom.collapse, 'open') || openIn(dom.nav));
        dom.collapseContent?.toggleAttribute('data-nav-actions-open', openIn(dom.secondary));
        syncOverHero();
    }
    // The drawer or a menu (its li): opened as it starts to open, closed once it has closed.
    const dispatchNavEvent = (el, name) => el.dispatchEvent(new CustomEvent(`nds:main-nav:${name}`, { bubbles: true }));

    // ==============================================
    // ANIMATION SYSTEM
    // ==============================================
    let lastOpenAt = 0; // when a menu or the drawer last started to open
    const animate = {
        _activeCount: 0,

        run(element, open, config = {}) {
            const { onStart, onComplete, getMenu } = config;
            if (open && state.isAnimating) return;

            const duration = state.getDuration(getMenu?.() || element);
            if (open) lastOpenAt = performance.now();

            this._activeCount++;

            const finish = () => {
                this._activeCount--;
                if (this._activeCount <= 0) {
                    this._activeCount = 0;
                    this.processPending();
                }
                onComplete?.();
                settle();
            };

            const finishClose = () => { syncOpenFlags(); dispatchNavEvent(element, 'closed'); };
            if (duration === 0) {
                // Reduced motion: skip intermediate states, go straight to final state
                if (open) {
                    addState(element, 'open', 'opened');
                    removeState(element, 'closing', 'opening');
                    syncOpenFlags();
                    dispatchNavEvent(element, 'opened');
                    onStart?.();
                } else {
                    removeState(element, 'open', 'opened', 'opening', 'closing');
                    onStart?.();
                    finishClose();
                }
                finish();
            } else if (open) {
                addState(element, 'open', 'opening');
                removeState(element, 'closing', 'opened');
                syncOpenFlags();
                dispatchNavEvent(element, 'opened');
                onStart?.();
                // The slide starts when 'opening' drops, not at the tap: timed from the tap, a slow first
                // frame ends the open mid-slide and a queued switch cuts it short.
                NDS.onNextPaint(() => {
                    removeState(element, 'opening');
                    // A close may start mid-open (Escape, outside click): an 'opened' stamped then outlives it.
                    runAfterDelay(duration, () => {
                        if (hasState(element, 'open') && !hasState(element, 'closing')) addState(element, 'opened');
                        finish();
                    });
                });
            } else {
                addState(element, 'closing');
                removeState(element, 'opened');
                onStart?.();
                runAfterDelay(duration, () => { removeState(element, 'open', 'opening', 'closing'); finishClose(); finish(); });
            }
        },

        processPending() {
            if (!state.pendingAction) return;
            const action = state.pendingAction;
            state.pendingAction = null;
            if (action.type === 'dropdown') setMenu(action.target, action.open);
            else setDrawer(action.open);
        },

        // The wanted state, not a flip: the last call wins whatever ran in between.
        queue(type, open, target = null) {
            state.pendingAction = { type, open, target };
        }
    };

    // One call held until nothing moves. A fixed delay is too short for a drawer with an open menu (two
    // slides), and the scroll unlock at the end puts the old scroll position back.
    let afterClose = null;
    const isMoving = () => state.isAnimating || !!drawerCloseTimer || !!toggleTimer;
    // Runs after every slide, and after a call that only cancelled a wait. A microtask: with reduced motion
    // a hand-off closes and opens in one go, and the gap between the two is not a settled nav.
    const settle = () => queueMicrotask(() => {
        if (isMoving()) return;
        const isClosed = !isDrawerOpen() && !openDropdowns.size;
        // A cancelled hand-off leaves the backdrop with an owner that never opened.
        if (isClosed && navBackdropOwner) hideNavBackdrop(navBackdropOwner);
        const callback = afterClose;
        afterClose = null;
        // Opened again meanwhile: the person moved on.
        if (isClosed) callback?.();
    });

    // Center .nds-fit dropdown menus on their trigger and clamp into the viewport.
    // SCSS centers via `left: 50%` + `transform: translateX(-50%)`; this helper
    // overrides the transform inline only when the centered rect would clip
    // either edge. Bails on mobile (mobile uses `position: fixed; inset-inline: 0`).
    // Edge buffer for the .nds-fit dropdown shift. Keeps the menu this many
    // pixels from the inner viewport edge (i.e. the edge of the visible content
    // area, not the scrollbar area).
    const FIT_SHIFT_PAD = 16;
    function setFitShift(dropdownItem) {
        const menu = dropdownItem.querySelector('.nds-nav-menu.nds-fit');
        if (!menu) return;
        // Clear any leftover inline transform BEFORE the minimal-mode bail. Minimal
        // mode uses `position: fixed; inset-inline: 0` and a stale shift from a
        // prior desktop open would push the fixed full-width menu off-screen.
        menu.style.removeProperty('transform');
        if (state.isMinimal) return;
        requestAnimationFrame(() => {
            const rect = menu.getBoundingClientRect();

            // Use the inner viewport (excludes the vertical scrollbar) for bounds.
            // window.innerWidth includes the scrollbar; landing the menu's edge at
            // `innerWidth - PAD` puts it behind the scrollbar — flush with the
            // visible edge with no real gap. The scrollbar lives on the right in
            // LTR, on the left in RTL.
            const innerW = window.innerWidth;
            const scrollbarWidth = innerW - document.documentElement.clientWidth;
            const left = NDS.isRtl ? scrollbarWidth : 0;
            const right = NDS.isRtl ? innerW : innerW - scrollbarWidth;

            let shift = 0;
            if (rect.left < left + FIT_SHIFT_PAD) shift = (left + FIT_SHIFT_PAD) - rect.left;
            else if (rect.right > right - FIT_SHIFT_PAD) shift = (right - FIT_SHIFT_PAD) - rect.right;
            if (shift) menu.style.transform = `translateX(calc(-50% + ${shift}px))`;
        });
    }

    // ==============================================
    // DROPDOWN MANAGEMENT
    // ==============================================
    const dropdown = {
        closeAll(except = null) {
            // The next menu of a switch is queued, or waits on toggleTimer: a close-all cancels both.
            if (!except && state.pendingAction?.type === 'dropdown') state.pendingAction = null;
            if (!except && toggleTimer) {
                cancelToggleAction();
                // The phone path handed the drawer's backdrop to the menu: the drawer's slide-out takes it back.
                if (hasState(dom.collapse, 'open')) { if (navBackdropOwner === 'dropdown') navBackdropOwner = 'navbar'; }
                else settle();
            }
            let maxDuration = 0;
            openDropdowns.forEach(dropdownItem => {
                if (dropdownItem !== except) {
                    this.toggle(dropdownItem, false);
                    maxDuration = Math.max(maxDuration, state.getDuration(getDropdownAnimationTarget(dropdownItem).animTarget));
                }
            });
            if (maxDuration > 0) overflow.schedule('high');
            return maxDuration;
        },

        toggle(el, open) {
            const { animTarget: animationTarget, isInMinimal, menu } = getDropdownAnimationTarget(el);
            const navLink = el.querySelector('.nds-nav-link');

            // Maintain the open set when toggle actually flips state.
            const wasOpen = hasState(el, 'open');
            if (open !== wasOpen) {
                if (open) openDropdowns.add(el);
                else openDropdowns.delete(el);
            }

            if (open) addState(navLink, 'open');
            else removeState(navLink, 'open');
            // The link's own open signal — AT reads it, and _buttons.scss rotates the
            // arrow off it, because a parent-state tail would put .nds-btn in the
            // shared data-state set (PERF-06).
            NDS.aria.expanded(navLink, open);

            const collapseHandlesBackdrop = !isInMinimal && hasState(dom.collapse, 'open');
            if (open && !collapseHandlesBackdrop) showMenuBackdrop();

            animate.run(el, open, {
                getMenu: () => animationTarget,
                onStart: () => {
                    overflow.schedule('high');
                    if (open) {
                        // Drop intrinsic [hidden] before the open transition so
                        // display:none doesn't kill the animation.
                        menu?.removeAttribute('hidden');
                        setFitShift(el);
                    }
                },
                onComplete: () => {
                    if (!isInMinimal) syncDrawerOverflow();
                    overflow.schedule('low');

                    if (!open) {
                        // Restore [hidden] after the close transition ends — but
                        // only if a queued re-open hasn't already re-opened this
                        // dropdown. finish() runs processPending() (which can start
                        // that re-open: dropping [hidden] and re-stamping 'open')
                        // BEFORE this onComplete, so without the guard a superseded
                        // close re-hides the freshly-opened menu, leaving the
                        // trigger 'open' with an invisible menu.
                        if (!hasState(el, 'open')) menu?.setAttribute('hidden', '');
                        if (!collapseHandlesBackdrop &&
                            openDropdowns.size === 0 &&
                            !hasState(dom.collapse, 'open') &&
                            !toggleTimer) {
                            hideNavBackdrop('dropdown');
                        }
                    }
                }
            });
        }
    };

    // ==============================================
    // NAVBAR MANAGEMENT
    // ==============================================
    function markToggler(open) {
        if (open) addState(dom.toggler, 'open');
        else removeState(dom.toggler, 'open');
        NDS.aria.expanded(dom.toggler?.querySelector('button[aria-controls="nds-nav-collapse"]'), open);
    }

    const navbar = {
        toggle(open) {
            if (!dom.collapse) return;

            const getMenu = () => state.isMinimal ? drawerPanel() : null;
            markToggler(open);

            if (open) {
                if (state.isMinimal) showDrawerBackdrop();

                animate.run(dom.collapse, true, {
                    getMenu,
                    onStart: () => { if (state.isMinimal) overflow.schedule('high'); },
                    onComplete: () => { syncDrawerOverflow(); overflow.schedule('low'); }
                });
            } else {
                const closeDelay = dropdown.closeAll();

                const slideOut = () => {
                    drawerCloseTimer = null;
                    if (isDrawerOpen()) animate.run(dom.collapse, false, {
                        getMenu,
                        // Defer hideNavBackdrop until the drawer finishes closing —
                        // Backdrop.hide()'s synchronous scrollLock.unlock() reflow would
                        // otherwise land in the toggle click frame and inflate INP.
                        // A queued open has run by now: the backdrop is that drawer's.
                        onComplete: () => { if (!isDrawerOpen()) hideNavBackdrop('navbar'); syncDrawerOverflow(); overflow.schedule('low'); }
                    });
                };
                if (closeDelay) drawerCloseTimer = setTimeout(slideOut, closeDelay);
                else slideOut();
            }
        }
    };

    // ==============================================
    // LAYOUT UPDATES (open-only)
    // ==============================================
    // The drawer's links may overflow once it settles: re-check then (minimal only).
    function syncDrawerOverflow() {
        if (!state.isMinimal || !isDrawerOpen()) return;
        runAfterDelay(state.getDuration(drawerPanel()) + 50, () => overflow.schedule());
    }

    // ==============================================
    // PUBLIC TOGGLE FUNCTIONS
    // ==============================================
    // Routes an open-dropdown action to one of two modes:
    //   1. minimal+isInMinimal+drawer-open: close the drawer first, then open
    //   2. default:                         schedule open after the closeAll settles
    function scheduleDropdownOpen(isInMinimal, closeDelay, open) {
        let delay = closeDelay;
        if (isInMinimal && state.isMinimal && hasState(dom.collapse, 'open')) {
            showMenuBackdrop();
            // setMenu already closed every other menu, so only the drawer's slide is left to wait on.
            delay = state.getDuration(drawerPanel()) * 1.2;
            navbar.toggle(false);
        }
        scheduleToggleAction(delay, open);
    }

    function setMenu(dropdownItem, open) {
        const { animTarget: animationTarget, isInMinimal, isInPrimary } = getDropdownAnimationTarget(dropdownItem);
        const duration = state.getDuration(animationTarget);

        if (state.isAnimating) { animate.queue('dropdown', open, dropdownItem); return; }
        // A menu inside a drawer that is closed, or about to be, would open unseen and dim the page.
        if (open && state.isMinimal && dom.collapse?.contains(dropdownItem) && !isDrawerOpen()) { settle(); return; }
        cancelToggleAction();
        if (open === openDropdowns.has(dropdownItem)) { settle(); return; }

        if (!open) {
            dropdown.toggle(dropdownItem, false);
            return;
        }

        const closeDelay = dropdown.closeAll(dropdownItem);

        scheduleDropdownOpen(isInMinimal, closeDelay, () => {
            dropdown.toggle(dropdownItem, true);
            if (isInPrimary && hasState(dom.collapse, 'open')) runAfterDelay(duration * 0.1, syncDrawerOverflow);
        });
    }
    const toggleMenu = (dropdownItem) => setMenu(dropdownItem, !isMenuWanted(dropdownItem));

    function setDrawer(open) {
        if (state.isAnimating) { animate.queue('navbar', open); return; }
        cancelToggleAction();

        if (open && drawerCloseTimer) {
            // Its menus have closed but it has not moved: call the close off.
            clearTimeout(drawerCloseTimer);
            drawerCloseTimer = null;
            afterClose = null;
            markToggler(true);
            return;
        }
        if (open === isDrawerOpen()) { settle(); return; }

        if (open) {
            const minimalDropdowns = [...openDropdowns].filter(dropdownItem => dropdownItem.closest('.nds-nav-minimal'));
            if (minimalDropdowns.length) {
                const duration = state.getDuration(drawerPanel());

                showDrawerBackdrop();

                minimalDropdowns.forEach(dropdownItem => dropdown.toggle(dropdownItem, false));
                scheduleToggleAction(duration, () => navbar.toggle(true));
                return;
            }
        }

        navbar.toggle(open);
    }
    const toggleNavbar = () => setDrawer(!isDrawerWanted());

    // ==============================================
    // EVENT HANDLERS (open-only)
    // ==============================================
    function handleDocumentClick(event) {
        // The click whose own handler called open() or openMenu() is not an outside click.
        if (state.isAnimating || event.timeStamp <= lastOpenAt) return;

        // Fast-bail: if nothing is open, the document click can't be an
        // outside-close. Saves a full dom scan + per-dropdown closest()
        // checks on the overwhelming majority of page clicks.
        const collapseOpen = dom.toggler && hasState(dom.collapse, 'open');
        if (!collapseOpen && openDropdowns.size === 0) return;

        const target = event.target;

        // Close navbar if click outside
        if (collapseOpen) {
            if (!dom.collapse.contains(target) && !dom.toggler.contains(target)) setDrawer(false);
        }

        // Close dropdowns if click outside
        openDropdowns.forEach(dropdownItem => {
            if (!dropdownItem.contains(target)) dropdown.toggle(dropdownItem, false);
        });
    }

    // ==============================================
    // INTERACTIONS SETUP (binders run on init; handlers fire on interaction)
    // ==============================================
    function addShowMoreListeners(signal) {
        const clickTarget = dom.collapseContent || dom.primary;
        clickTarget.addEventListener('click', (e) => {
            const showMore = e.target.closest('.nds-nav-item.nds-show-more');
            if (!showMore) return;
            e.preventDefault();
            e.stopPropagation();

            const atEnd = hasState(dom.primary, 'at-end');
            const amount = (state.isMinimal ? dom.primary.clientHeight : dom.primary.clientWidth) * 0.8;
            // Inline, so it outranks any stylesheet; read per scroll, so a preference changed since load holds.
            dom.primary.style.scrollBehavior = getScrollBehavior();

            if (state.isMinimal) {
                openDropdowns.forEach(dropdownItem => {
                    if (dropdownItem.closest('.nds-nav-actions')) dropdown.toggle(dropdownItem, false);
                });
                dom.primary.scrollTo({ top: atEnd ? 0 : dom.primary.scrollTop + amount, behavior: getScrollBehavior() });
            } else {
                const dir = NDS.isRtl ? -1 : 1;
                dom.primary.scrollTo({ left: atEnd ? 0 : dom.primary.scrollLeft + amount * dir, behavior: getScrollBehavior() });
            }
            // Fallback for browsers without `scrollend` (the listener below
            // covers modern browsers). The smooth-scroll duration is
            // browser-controlled, so a fixed 300 ms is a worst-case settle
            // estimate — not derived from --nds-transition-speed.
            if (!('onscrollend' in dom.primary)) {
                setTimeout(() => overflow.checkEnd(), 300);
            }
        }, { signal });
    }

    function addScrollTrackingListeners(signal) {
        const onScroll = NDS.throttleToFrame(() => {
            if (state.isMinimal && !hasState(dom.collapse, 'open')) return;
            overflow.checkEnd();
        });
        dom.primary.addEventListener('scroll', onScroll, { passive: true, signal });

        if ('onscrollend' in dom.primary) {
            dom.primary.addEventListener('scrollend', () => {
                if (state.isMinimal && !hasState(dom.collapse, 'open')) return;
                requestAnimationFrame(() => overflow.checkEnd());
            }, { signal });
        }
    }

    let interactionsAbortController = null;
    function setupInteractions() {
        if (!dom.primary) return;

        // One controller per run, aborted on the next: an init on a kept root
        // would otherwise stack every interaction listener (wheel scroll doubles).
        if (interactionsAbortController) interactionsAbortController.abort();
        interactionsAbortController = new AbortController();
        const { signal } = interactionsAbortController;

        addShowMoreListeners(signal);
        addScrollTrackingListeners(signal);
        // The bar's other scrolls (focus, a drag's settle) follow the mode at setup; show-more re-reads it.
        dom.primary.style.scrollBehavior = getScrollBehavior();
        // Not in minimal mode, only while the bar overflows, never from inside a dropdown menu.
        NDS.dragScroll(dom.primary, {
            canScroll: (e) => !state.isMinimal && hasState(dom.primary, 'has-more') && !e.target.closest('.nds-nav-menu'),
            signal,
        });
    }

    // ==============================================
    // EVENT HANDLERS
    // ==============================================
    const scheduleUpdate = NDS.throttleToFrame(() => {
        // A debounce or the rotate timer can land after destroy(): a dead nav takes no update.
        if (!initDone) return;
        const modeChanged = syncMode();

        // Pure markup check (no layout reads) — re-run on composition changes
        // (PAB placement / mode flip / dom mutations), not on every resize.
        // Order matters: syncMode() above moved the PABs, so the
        // data-nav-empty stamp reads the settled dom in the same frame.
        if (modeChanged || state._navChanged) {
            state._navChanged = false;
            // Only with one out of place: placing moves every pinned item, and a moved one loses focus.
            if (state.isMinimal && dom.nav.querySelector('.nds-nav-item.nds-pinned:not(.nds-nav-minimal *)')) managePinnedItemPlacement();
            checkNavComposition();
        }

        // A mode flip with something open: close the menus and the drawer, and drop
        // a stale backdrop.
        if (modeChanged && isAnyOpen()) {
            state.pendingAction = null;
            dropdown.closeAll();

            if (isDrawerOpen()) {
                if (navBackdropOwner) navBackdropOwner = 'navbar';
                setDrawer(false);
                return;
            }

            if (navBackdropOwner) hideNavBackdrop(navBackdropOwner);
        }

        if (isDrawerOpen()) {
            syncDrawerOverflow();
        }
    });

    // ==============================================
    // EVENT LISTENERS
    // ==============================================
    // Three teardown channels, each re-armed by init() so a re-run never stacks listeners:
    // eventsAbortController (setupEventListeners), interactionsAbortController
    // (setupInteractions), and the pooled handles offResize / offElementResizes /
    // offDomWatches, which can't take a signal.
    let eventsAbortController = null;
    let offResize = null;
    const offElementResizes = [];
    const offDomWatches = [];
    let overHeroHost = null;
    let isDarkHeader = false;
    let hasHero = false;
    let isScrolled = false;
    let initDone = false;

    // A locked page is pinned and reads scrollY 0: the last answer holds until it unlocks.
    function readScrolled() {
        if (document.body.hasAttribute('data-nds-scroll-lock')) return isScrolled;
        return isScrolled ? window.scrollY >= 1 : window.scrollY > OVER_HERO_SOLID_AT;
    }

    // Over-hero header: see-through at the page top. Solid (data-over-hero-solid) once the page scrolls or a
    // nav menu, the drawer or a top bar expander opens. A header written dark is dark only while see-through;
    // solid, it takes the page's own look. No hero: solid from the start.
    function syncOverHero() {
        if (!overHeroHost) return;
        // A queued open (toggleTimer) counts: a menu switch would go see-through between the close and the open.
        const isOpen = dom.nav.hasAttribute('data-nav-open') || !!toggleTimer
            || !!overHeroHost.querySelector('.nds-topbar-expander:not([hidden])');
        // Why it is solid: the top bar fades for a scroll, not for an opening expander.
        isScrolled = readScrolled();
        const solid = isOpen ? 'open' : !hasHero || isScrolled ? 'scroll' : null;
        if (!solid) overHeroHost.removeAttribute('data-over-hero-solid');
        else if (overHeroHost.getAttribute('data-over-hero-solid') !== solid) overHeroHost.setAttribute('data-over-hero-solid', solid);
        if (isDarkHeader) setHeaderDark(!solid);
    }

    function setHeaderDark(isDark) {
        const words = new Set(overHeroHost.dataset.theme.split(/\s+/));
        if (words.has('dark') === isDark) return;
        if (isDark) words.add('dark');
        else words.delete('dark');
        overHeroHost.dataset.theme = [...words].join(' ');
    }

    function setupOverHero() {
        overHeroHost = dom.nav.closest('[data-theme~="over-hero"]');
        if (!overHeroHost) return;
        // A light hero's header is written without dark, and stays light.
        isDarkHeader = overHeroHost.matches('[data-theme~="dark"]');
        hasHero = !!document.querySelector('.nds-hero-section');
        isScrolled = false;
        const { signal } = eventsAbortController;
        document.addEventListener('nds:topbar:opened', syncOverHero, { signal });
        document.addEventListener('nds:topbar:closed', syncOverHero, { signal });
        // No hero: the look never follows the scroll. With one, only crossing the line changes it; opens sync themselves.
        if (hasHero) window.addEventListener('scroll', NDS.throttleToFrame(() => {
            if (isScrolled !== readScrolled()) syncOverHero();
        }), { passive: true, signal });
        // The first read waits a frame (scrollY at init would force a layout); the markup's look holds till then.
        // No fade until that first look has painted.
        NDS.onNextPaint(() => {
            syncOverHero();
            NDS.onNextPaint(() => overHeroHost?.setAttribute('data-over-hero-ready', ''));
        });
    }

    function cleanupOverHero() {
        if (overHeroHost && isDarkHeader) setHeaderDark(true);
        overHeroHost?.removeAttribute('data-over-hero-solid');
        overHeroHost?.removeAttribute('data-over-hero-ready');
        overHeroHost = null;
    }

    // As in the Drawer, a menu that holds the current page marks its trigger. Undo only what this wrote.
    // ponytail: runs at init and when nav items are added or removed; a current item changed in place
    // waits for the next of those.
    const wroteCurrent = new Set();
    function clearCurrentTriggers() {
        wroteCurrent.forEach(trigger => removeState(trigger, 'current'));
        wroteCurrent.clear();
    }
    function syncCurrentTriggers() {
        clearCurrentTriggers();
        dom.nav.querySelectorAll('.nds-nav-menu-item[data-state~="current"]').forEach(item => {
            const trigger = item.closest('.nds-has-menu')?.querySelector(':scope > .nds-nav-link');
            if (!trigger || hasState(trigger, 'current')) return;
            addState(trigger, 'current');
            wroteCurrent.add(trigger);
        });
    }

    function addGlobalListeners(signal) {
        window.addEventListener('orientationchange', () => {
            primaryMaxHeightCached = null;
            setTimeout(scheduleUpdate, 150);
        }, { passive: true, signal });

        document.addEventListener('click', (e) => {
            const trigger = e.target.closest('.nds-has-menu > .nds-nav-link');
            if (trigger) { e.preventDefault(); toggleMenu(trigger.parentElement); }
            if (e.target.closest('.nds-nav-toggler')) { e.preventDefault(); toggleNavbar(); }
        }, { signal });

        // The page is dimmed while the drawer or a menu is open: Tab stays in the nav, not under the dim layer.
        document.addEventListener('keydown', NDS.trapFocus(() => navBackdropOwner ? dom.nav : null), { signal });
        // Safari's Tab skips links, so it can leave from a button before the end: focus goes back to it.
        document.addEventListener('focusin', ({ target, relatedTarget }) => {
            if (navBackdropOwner && dom.nav?.contains(relatedTarget) && !dom.nav.contains(target) && target.matches(':focus-visible')) relatedTarget.focus();
        }, { signal });

        // When a modal or a panel opens, dismiss any open nav drawer/dropdowns so it
        // sits on a clean overlay (a menu item that opens a panel left the menu over it).
        document.addEventListener('nds:modal:opened', closeOpen, { signal });
        // A static panel that took no focus (the cookie notice) was opened by the page, not the visitor: the menu stays.
        document.addEventListener('nds:panel:opened', ({ detail: { panel } }) => {
            if (!panel.hasAttribute('data-panel-static') || panel.contains(document.activeElement)) closeOpen();
        }, { signal });

        // Same-page anchor navigation — close nav and scroll to target
        dom.nav?.addEventListener('click', (e) => {
            const anchor = e.target.closest('a[href*="#"]');
            if (!anchor || anchor.closest('.nds-has-menu')) return;
            // A new tab, a new window or a download: the browser's click.
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;

            // Resolved against the page, not a <base href>: absolute, relative and encoded links count too.
            let url, hash;
            try {
                url = new URL(anchor.getAttribute('href'), location.href);
                hash = decodeURIComponent(url.hash.slice(1));
            } catch { return; }
            if (!hash) return;

            const trim = path => path.replace(/\/$/, '');
            const isSamePage = url.origin === location.origin && trim(url.pathname) === trim(location.pathname) && url.search === location.search;
            if (!isSamePage) return;

            const target = document.getElementById(hash);
            if (!target) return;

            e.preventDefault();

            closeOpen();

            const pageUrl = location.href;
            afterClose = () => {
                if (location.href !== pageUrl) return; // a route change came first
                target.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
                // A router keeps its state. A srcdoc frame has no address: the browser throws on the write.
                // The page's own path: a <base href> would resolve a bare #id against the site root.
                if (location.protocol !== 'about:') history.replaceState(history.state, '', location.pathname + location.search + url.hash);
            };
            settle();
        }, { signal });
    }

    function addMutationAndResizeListeners() {
        // Captured: init() re-runs this, and an uncaptured pooled
        // subscriber would stack one closure per re-run for the page lifetime.
        offDomWatches.splice(0).forEach(off => off());
        // Added or removed links change the overflow, and primary's own size may not
        // (flex holds its width), so its resize watcher stays silent: check it here.
        const navChanged = NDS.debounce(() => { state._navChanged = true; syncCurrentTriggers(); scheduleUpdate(); overflow.schedule(); }, 100);
        offDomWatches.push(
            NDS.onDomAdd('.nds-nav-item, .nds-has-menu', navChanged),
            NDS.onDomRemove('.nds-nav-item, .nds-has-menu', navChanged),
            navChanged.cancel,
        );

        // Steady-state resize: coalesce storms before the recompute.
        // CSS flex owns the width budget, but JS still owns the has-more
        // overflow flag — `.nds-nav-primary`'s clientWidth changes whenever
        // the container shrinks, and only `overflow.check()` flips has-more
        // (which un-hides `.nds-show-more` via the has-more sibling selector
        // in _main-nav.scss). Without this call, resizing past the items'
        // intrinsic width leaves the nav scroll-only with no show-more.
        const onNavResize = NDS.debounce(() => {
            primaryMaxHeightCached = null;
            scheduleUpdate();
            overflow.schedule('immediate');
        }, 100);

        // Routes primary's ResizeObserver entries to onNavResize when primary
        // changes size meaningfully (≥ 5px on either axis to drop spurious
        // sub-pixel deliveries). CSS flex sizing owns primary's width budget;
        // this handler only triggers downstream JS work (mode-flip check,
        // toggler visibility, overflow recheck) via scheduleUpdate. NDS.onResize covers
        // window-level size changes, so observing primary alone is enough.
        const handleNavResize = (entry) => {
            const { width, height } = entry.contentRect;
            const last = lastSizes.get(entry.target);
            if (last && Math.abs(width - last.w) <= 5 && Math.abs(height - last.h) <= 5) return;
            lastSizes.set(entry.target, { w: width, h: height });
            onNavResize();
        };

        offElementResizes.push(onNavResize.cancel);
        if (dom.primary) {
            offElementResizes.push(NDS.onElementResize(dom.primary, handleNavResize));
        }
    }

    function setupEventListeners() {
        // Abort prior subscriptions so a re-run doesn't stack listeners.
        if (eventsAbortController) eventsAbortController.abort();
        eventsAbortController = new AbortController();
        const { signal } = eventsAbortController;

        if (offResize) { offResize(); offResize = null; }
        offResize = NDS.onResize(() => { primaryMaxHeightCached = null; scheduleUpdate(); });

        offElementResizes.splice(0).forEach(off => off());

        addGlobalListeners(signal);

        // With no popover (Safari 16) a tooltip is not in the top layer, and the bar's clip cuts it: lifted while one is open.
        if (!dom.nav.showPopover) ['opened', 'closed'].forEach(name => dom.nav.addEventListener('nds:tooltip:' + name, () => {
            dom.nav.toggleAttribute('data-nav-tooltip-open', name === 'opened');
        }, { signal }));
        addMutationAndResizeListeners();
    }

    // ==============================================
    // INITIALIZATION
    // ==============================================
    // Re-resolve the markup and wire it, whether or not a prior pass found anything.
    //
    // Two cases reach here, and both are the same fix. A nav that did not exist when the
    // bundle ran (a framework consumer whose chrome mounts after the deferred script — the
    // cold-load case, where every dom ref captured null and the nav was inert for the whole
    // session), and a nav REPLACED at runtime by a route change, where the refs point at
    // detached nodes. CSS paints the chrome either way, so it looks correct and no
    // click does anything.
    //
    // Only a CHANGE OF NODE counts — or, under a kept root, a swapped-out collapse or a
    // reverted [hidden] on it, which is how a diffing framework re-renders the nav (the
    // markup ships [hidden]; init strips it and nothing puts it back). This is the
    // NDS.init.refresh hook, so it fires on every
    // refresh call a page makes — most about a table or a card grid, nothing to do with the
    // nav — and re-wiring on each one would re-attach every listener and reset an open
    // drawer for nothing. Items added or removed INSIDE a live nav need no call at all: the
    // onDomAdd/onDomRemove watchers already pick those up.
    //
    // Safe to call repeatedly. setupEventListeners aborts the previous batch, and the
    // pooled onResize / onElementResize / onDomAdd handles are all released before re-registering.
    function init() {
        // Entry guard: a repeat init() on the nav it wired is a no-op. A different nav, or a kept
        // root whose collapse was swapped out or re-hidden, re-resolves dom and wires again.
        const live = document.querySelector('.nds-main-nav');
        // No nav in the page: never re-wire the one a destroy() left detached.
        if (!live) return;
        // [hidden] counts only after a first init: the markup ships the collapse hidden.
        if (dom.nav !== live || !dom.collapse?.isConnected
            || (initDone && dom.collapse.hasAttribute('hidden'))) {
            if (dom.nav !== live || !dom.collapse?.isConnected) { clearTimeout(drawerCloseTimer); drawerCloseTimer = null; }
            destroy(); // the nav it wired: an open one holds the backdrop and the scroll lock
            if (!captureDom()) return;
        }
        if (initDone || !dom.collapse) return;
        initDone = true;
        // NDS.init.destroy(view) finds instances through an nds* backref on the element.
        dom.nav.ndsMainNav = { destroy };

        // syncMode calls managePinnedItemPlacement when the state transitions;
        // only run the explicit pass when it didn't, otherwise PAB placement
        // walks every .nds-pinned twice and re-prepends nodes already in place.
        const modeSynced = syncMode();

        // Strip [hidden] from #nds-nav-collapse so the universal
        // `[hidden]{display:none!important}` rule no longer blocks the
        // hamburger open transition. Markup ships with [hidden] to skip
        // layout pre-init; placed after syncMode so the nav's
        // minimal mode is set first, then the collapse becomes visible in
        // its correct breakpoint layout (display:none mobile /
        // display:flex desktop). Hamburger click can now animate freely.
        dom.collapse.removeAttribute('hidden');
        // Closed is the start state, and dropdown.toggle only writes on a flip.
        // Ours ships the attribute; stamp it for consumer markup that doesn't.
        dom.nav.querySelectorAll('.nds-has-menu > .nds-nav-link:not([aria-expanded])')
            .forEach(link => NDS.aria.expanded(link, false));
        syncCurrentTriggers();
        setupEventListeners();
        // handleDocumentClick shares the setupEventListeners AbortController so
        // both document-click listeners detach atomically on teardown. It
        // fast-bails when nothing is open, so it's cheap on the common click.
        document.addEventListener('click', (e) => handleDocumentClick(e), { signal: eventsAbortController.signal });
        if (!modeSynced) managePinnedItemPlacement();
        // Read the nav composition now that PABs (if any) have been placed.
        // scheduleUpdate's only call site for this fires on width/mode/nav
        // changes — none of which trigger on first load — so without this,
        // a page that loads in minimal with an empty collapse panel (e.g.
        // primary empty, secondary all PABs) would leave the toggler
        // CSS-visible with nothing to expose, and .nds-nav-actions unstamped.
        checkNavComposition();

        // destroy() leaves the markup as it is: what is still open gets its close paths back.
        dom.nav.querySelectorAll('.nds-has-menu').forEach(dropdownItem => {
            if (hasState(dropdownItem, 'open') && !hasState(dropdownItem, 'closing')) openDropdowns.add(dropdownItem);
        });
        if (state.isMinimal && isDrawerOpen()) showDrawerBackdrop();
        else if (openDropdowns.size && !isDrawerOpen()) showMenuBackdrop();

        if (hasState(dom.collapse, 'open')) syncDrawerOverflow();
        setupInteractions();
        setupOverHero();

        // Initial overflow check on the next paint. The ResizeObserver
        // first-delivery path is debounced 100ms, which would otherwise
        // leave the nav unflagged for ~100ms after init at desktop widths
        // where items overflow (e.g. 1040px on a dense nav). Running it
        // here lets has-more (and the show-more button) settle in the
        // first rendered frame instead.
        overflow.schedule('immediate');
    }

    // Mode-flip listener: fires only when the viewport crosses
    // `--nds-minimal-nav-bp`. scheduleUpdate's syncMode call then
    // sees the mismatch between .nds-main-nav.nds-minimal and the new state.isMinimal
    // and runs the mode-transition logic (close dropdowns, drawer cleanup,
    // PAB placement).
    minimalMediaQuery.addEventListener('change', () => {
        if (!initDone) return;
        primaryMaxHeightCached = null;
        scheduleUpdate();
    });

    // Release every listener and observer, and the backdrop. The markup stays; init() wires it again.
    function destroy() {
        if (!initDone) return;
        initDone = false;
        delete dom.nav.ndsMainNav;
        cancelToggleAction();
        afterClose = null;
        clearTimeout(state.pendingOverflowCheck);
        state.pendingOverflowCheck = null;
        state.pendingAction = null; // a queued second tap would re-dim the page on a dead nav
        eventsAbortController?.abort();
        eventsAbortController = null;
        interactionsAbortController?.abort();
        interactionsAbortController = null;
        if (offResize) { offResize(); offResize = null; }
        offElementResizes.splice(0).forEach(off => off());
        offDomWatches.splice(0).forEach(off => off());
        cleanupOverHero();
        dom.nav.removeAttribute('data-nav-tooltip-open');
        openDropdowns.clear();
        clearCurrentTriggers();
        if (navBackdropOwner) hideNavBackdrop(navBackdropOwner);
    }

    NDS.MainNav = {
        init,
        destroy,
        open: () => { if (!isDrawerWanted()) setDrawer(true); },
        close: () => { if (isDrawerWanted()) setDrawer(false); },
        toggle: () => toggleNavbar(),
        openMenu: (trigger) => {
            const dropdownItem = trigger?.closest('.nds-has-menu');
            if (dropdownItem && !isMenuWanted(dropdownItem)) setMenu(dropdownItem, true);
        },
        closeMenus: () => { dropdown.closeAll(); },
    };
})();
