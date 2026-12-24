/* NDS.Fab — public surface
 * Rides: nds-panels (an `auto` FAB docks at its toggled panel's edge, and a thumb slides
 *        aside while that panel is open; soft — a FAB with no panel just docks)
 * Methods:
 *   NDS.Fab.init()                     route every .nds-fab into its dock
 *   NDS.Fab.register(fab, override)     route one FAB now — for a FAB another component
 *                                       injected, or an id; override forces an edge, kept
 *                                       through a direction change
 *   NDS.Fab.destroy(fabOrContainer)     un-route a FAB back to where it was authored, or
 *                                       every FAB authored inside a container. A FAB that a
 *                                       script made leaves the page. Returns the count. NDS.init.destroy(view) calls the second form
 *   NDS.Fab.getDock(pos)                the dock element at that edge, created if missing
 *   NDS.Fab.resolvePosition(fab, override)   which edge this FAB resolves to
 * Events:
 *   (none)
 * Hooks:
 *   data-fab-side       left | right | bottom (physical) · start | end (logical, flips with
 *                       the page direction) · auto or absent (follow the toggled panel)
 *   data-fab-order      stacking order inside a dock, default 0
 *   data-fab-dock-side  on a .nds-fab-dock you author yourself
 *   written by the component: data-fab-riding on a thumb that moved aside for its panel,
 *                             data-fab-tucked on <html> near the page bottom, and while a
 *                             .nds-hero-section reaches into the viewport's bottom 15%.
 *                             Never when scrolling cannot bring the FAB back
 * Gotchas:
 *   - Ship a FAB with the `hidden` attribute. The router strips it once the FAB is docked,
 *     so it never flashes at the spot you authored it.
 *   - The OUTERMOST .nds-fab wins — a nested one is skipped, so a group is never emptied.
 *   - The FAB carries the position; the docks are static edge slots. FABs resolving to the
 *     same edge stack together.
 *   - Routing MOVES the FAB to a dock on <body>, so it leaves the view that authored it.
 *     A view removed without NDS.Fab.destroy() (or NDS.init.destroy) leaves its FAB behind,
 *     pinned over the next screen — the destroy call is what puts it back first.
 */
(function () {
    'use strict';

    const INIT_ATTRIBUTE = 'data-nds-fab-initialized';
    const DEFAULT_POSITION = 'right';   // physical default edge
    const TUCK_DISTANCE = 120;   // px from the page end where the docks slide out
    const RULER_STEPS = Object.freeze(Array.from({ length: 1001 }, (_, i) => i / 1000));   // 4 screens in 1000: a report every 3px or so
    const forcedEdges = new WeakMap();   // FAB → the edge register() was given
    const riddenPanels = new WeakMap();   // thumb → the open panel it moved aside for
    const createdDocks = new WeakSet();   // docks we built; an authored one is not ours to remove

    const order = (el) => parseInt(el.dataset.fabOrder, 10) || 0;
    // Measured px, trimmed to 2dp: a hundredth of a pixel is far under a device
    // pixel, and it keeps an inspected --_fab-ride readable vs a 16-digit float.
    const toPixels = (value) => Math.round(value * 100) / 100 + 'px';
    // A JS-made dock always stamps its position (below), but an authored bare
    // <div class="nds-fab-dock"> may omit it — treat that as 'right' so both
    // resolve to the same edge.
    const getDockPosition = (el) => el.dataset.fabDockSide || DEFAULT_POSITION;

    // Map a side to one of the PHYSICAL docks: they stay put, the FAB moves. Physical left/right/bottom pass
    // through unchanged; logical start/end resolve by direction (so `end` lands
    // in the left dock on an RTL page, the right dock on LTR). That's what lets
    // a FAB move between edges while the docks themselves stay static.
    function toEdge(side) {
        if (side === 'left' || side === 'right' || side === 'bottom') return side;
        if (side === 'start') return NDS.isRtl ? 'right' : 'left';
        return NDS.isRtl ? 'left' : 'right';   // 'end' (default), a top sheet, or unknown
    }

    // Resolve a FAB's target dock. Any explicit position resolves directly;
    // only 'auto' (or absent) follows the toggled panel's side, falling back to
    // the reading-end edge when there's no panel.
    function resolvePosition(fab, override) {
        const side = override || forcedEdges.get(fab) || fab.dataset.fabSide || 'auto';
        if (side !== 'auto') return toEdge(side);
        const btn = getToggles(fab)[0];
        const panel = getPanel(btn);
        // A panel built on first press (accessibility) is absent at dock time and takes
        // its side from the toggle, so read the same value there.
        return toEdge((panel || btn)?.getAttribute('data-panel-side') || 'end');
    }

    // The toggle is the FAB itself, or — on a group — one of its buttons, so
    // `auto` has to descend to find it. ridePanel climbs the same boundary
    // from the other side (btn.closest('.nds-fab')); both must agree or a
    // grouped FAB docks at one edge while its panel opens from another.
    const getToggles = (fab) => [fab, ...fab.querySelectorAll('[data-panel-toggle]')].filter(el => el.dataset.panelToggle);
    const getPanel = (btn) => document.getElementById(btn?.dataset.panelToggle);

    // Find the static slot at `pos`, creating it lazily if absent.
    function getDock(position) {
        const want = position || DEFAULT_POSITION;
        let el = [...document.querySelectorAll('.nds-fab-dock')].find(candidate => getDockPosition(candidate) === want);
        if (!el) {
            el = document.createElement('div');
            el.className = 'nds-fab-dock';
            el.dataset.fabDockSide = want;   // always stamp (incl. 'right') so the DOM is unambiguous
            createdDocks.add(el);           // ours to remove once it empties
            document.body.appendChild(el);
        }
        return el;
    }

    // Move a FAB into its resolved slot, keeping the slot ordered by
    // data-fab-order (default 0) so cross-source stacking is deterministic.
    // `override` forces a position, ignoring the FAB's own data-fab-side.
    function register(fab, override) {
        fab = NDS.resolveElement(fab);
        if (!fab) return null;
        if (override) forcedEdges.set(fab, override);
        else forcedEdges.delete(fab);
        // Before the dock exists: its first style must already carry the tuck, or it slides out.
        setupRuntime();
        // Mark where the FAB was authored before the first move, so destroy() can put it back
        // and a framework holding it still finds its spot. A re-register (a direction flip
        // re-routes every FAB) keeps the first mark. One a script made has no home, and a dock
        // we moved it to is not one.
        if (!(fab.hasAttribute(INIT_ATTRIBUTE) && fab.parentElement?.matches('.nds-fab-dock'))) NDS.markHome(fab);
        const slot = getDock(resolvePosition(fab));
        // Only this FAB moves, and only when it must: a moved node loses focus.
        const { previousElementSibling: before, nextElementSibling: after } = fab;
        const isPlaced = fab.parentElement === slot && !(before && order(before) > order(fab)) && !(after && order(after) < order(fab));
        // The prototype's own: a FAB authored in this dock has markHome's stand-in on the dock's methods.
        if (!isPlaced) Node.prototype.insertBefore.call(slot, fab, [...slot.children].find(child => child !== fab && order(child) > order(fab)) || null);
        fab.removeAttribute('hidden');   // reveal now that it's docked (it ships `hidden` to avoid a pre-route flash)
        fab.setAttribute(INIT_ATTRIBUTE, 'true');
        // Its panel may be open already.
        getToggles(fab).map(getPanel).forEach(panel => { if (panel) ridePanel(panel); });
        return slot;
    }

    // Ride the panel: a thumb sits ON the edge its panel slides from, so an open
    // panel would bury it. Shift it aside by the panel's width and the two read
    // as one attached control (the .nds-sidemenu-toggle behaviour, but the
    // distance is a knob on the panel, so CSS alone can't reach it).
    //
    // Only the FAB that owns the toggle moves — or the group holding it, since a
    // grouped toggle's .nds-fab is the group — and only a thumb, the shape that
    // reads as attached.
    //
    // A bottom sheet is the bottom dock's counterpart: that thumb is flush to the
    // floor, so the sheet rises through it and the ride runs on the block axis
    // instead. A top sheet never reaches a bottom dock, so it's skipped.
    // Note this is the thumb's OWN edge only — a full-width sheet also covers the
    // side docks, but those thumbs aren't attached to the floor, so they hold.
    function ridePanel(panel) {
        if (!panel.id) return;
        const side = panel.getAttribute('data-panel-side') || 'end';
        if (side === 'top') return;

        // Reads the START of the slide, not its end: data-state gains `open` up
        // front and `closing` before the return trip, where nds:panel:opened
        // only lands after the transition — too late to travel together.
        const riding = panel.isConnected && NDS.state.has(panel, 'open') && !NDS.state.has(panel, 'closing');
        const sheet = side === 'bottom';
        const edge = toEdge(side);

        // The slide is a pure translate: it leaves the rect's own width and height
        // untouched, so they can be read mid-slide. Measured on the first
        // thumb that rides and reused for the rest — a panel with no thumb never
        // measures, and no thumb's style write forces a reflow for the next's read.
        // getBoundingClientRect, NOT offsetWidth/offsetHeight: those round to whole
        // pixels, and a sheet capped at 60svh minus the live header offset is almost
        // never an integer — rounding up sends the thumb a pixel past the edge.
        // The whole function goes in the var so one CSS rule carries either axis.
        let ride;

        document.querySelectorAll('[data-panel-toggle="' + panel.id + '"]').forEach(btn => {
            const fab = btn.closest('.nds-fab');
            if (!fab?.hasAttribute(INIT_ATTRIBUTE) || !fab.classList.contains('nds-fab-thumb')) return;

            // On another edge there is nothing to ride.
            if (!riding || getDockPosition(fab.parentElement) !== edge) {
                // Another panel of its group, or a new one with this id, may hold it.
                if (riddenPanels.get(fab) === panel) { fab.removeAttribute('data-fab-riding'); riddenPanels.delete(fab); }
                return;
            }
            if (ride === undefined) {
                const rect = panel.getBoundingClientRect();
                ride = sheet
                    ? 'translateY(-' + toPixels(rect.height) + ')'
                    : 'translateX(' + (edge === 'left' ? '' : '-') + toPixels(rect.width) + ')';
            }
            fab.style.setProperty('--_fab-ride', ride);
            fab.setAttribute('data-fab-riding', '');
            riddenPanels.set(fab, panel);
        });

        // An open panel can change size: its own resize control, a rotated phone.
        if (ride === undefined) { panelResizeOffs.get(panel)?.(); panelResizeOffs.delete(panel); }
        else if (!panelResizeOffs.has(panel)) panelResizeOffs.set(panel, NDS.onElementResize(panel, () => ridePanel(panel)));
    }

    // One-time page-level setup, wired on the first routed FAB. The subscriptions are
    // shared by every FAB on the page, so they are released only when the last one goes
    // (cleanupRuntime) — never on an individual destroy().
    let runtimeOffs = [];
    const panelResizeOffs = new Map();   // panel a thumb rides → off()
    let runtimeSentinel = null;
    function setupRuntime() {
        if (runtimeSentinel?.isConnected) return;
        if (runtimeSentinel) cleanupRuntime();   // its <body> was swapped out

        // Tuck the docks out to their edge as the page bottom nears, so a fixed
        // dock never covers page-end content. Footer-independent: a zero-height
        // sentinel at the end of <body> marks the bottom. Two rulers inside it rise 4
        // screens, one from the page end and one from the page top: a scroll or a new
        // height moves at least one, its visible share changes, and a pooled observer
        // reports it. At the end of a page that gets short, only the top one moves.
        // data-fab-tucked on <html> is the result; CSS slides the docks out.
        // Not a ResizeObserver on <body>: every other callback that changes a height
        // then raises the "ResizeObserver loop" error.
        const sentinel = document.createElement('div');
        sentinel.className = 'nds-fab-sentinel';
        NDS.aria.hidden(sentinel, true);
        const [endRuler, topRuler] = [1, 2].map(() => sentinel.appendChild(document.createElement('div')));
        document.body.appendChild(sentinel);
        runtimeSentinel = sentinel;
        // Two reasons to tuck, one attribute: the page bottom nearing, or a hero
        // reaching into the bottom band the docks occupy (a tall stacked hero on
        // a phone). Either alone keeps the docks out, but only while scrolling can
        // undo it: on a short page the FAB would be hidden for good.
        // Seeded from rects: the observers report a frame late, and the FAB
        // is revealed this task, so it would paint, then slide out.
        const heroOffs = new Map();
        const heroesUnder = new Set();
        const syncTucked = () => {
            const vh = window.innerHeight, end = sentinel.getBoundingClientRect().top;
            // From the body, not scrollY: an open modal's scroll lock sets that to 0.
            const pageTop = document.body.getBoundingClientRect().top;
            const bottomNear = end <= vh + TUCK_DISTANCE;
            const isScrollable = end - pageTop - vh > TUCK_DISTANCE;
            const canLeave = (hero) => {
                const { top, bottom } = hero.getBoundingClientRect();
                return top - pageTop >= vh || bottom - Math.max(end - vh, 0) < vh * 0.85;   // by scrolling up, or down
            };
            document.documentElement.toggleAttribute('data-fab-tucked', (bottomNear && isScrollable) || [...heroesUnder].some(canLeave));
        };
        const watchHero = (hero) => {
            if (heroOffs.has(hero)) return;
            const rect = hero.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > window.innerHeight * 0.85) heroesUnder.add(hero);
            // Root shrunk to the viewport's bottom 15%: the hero counts only while it
            // actually sits under the docks, not merely while it is on screen.
            heroOffs.set(hero, NDS.onIntersect(hero, (entry) => {
                heroesUnder[entry.isIntersecting ? 'add' : 'delete'](hero);
                syncTucked();
            }, { rootMargin: '-85% 0px 0px 0px' }));
        };
        document.querySelectorAll('.nds-hero-section').forEach(watchHero);
        syncTucked();
        runtimeOffs.push(
            NDS.onIntersect(endRuler, syncTucked, { rootMargin: '0px 0px 300% 0px', threshold: RULER_STEPS }),
            NDS.onIntersect(topRuler, syncTucked, { rootMargin: '400% 0px 0px 0px', threshold: RULER_STEPS }),
            NDS.onDomAdd('.nds-hero-section', (heroes) => heroes.forEach(watchHero)),
            NDS.onDomRemove('.nds-hero-section', (heroes) => {
                heroes.forEach(hero => { heroOffs.get(hero)?.(); heroOffs.delete(hero); heroesUnder.delete(hero); });
                syncTucked();
            }),
            () => heroOffs.forEach(off => off()),
            NDS.onResize(syncTucked),
            NDS.onDomRemove('.nds-panel', (panels) => panels.forEach(ridePanel)),
        );

        // One pooled observer for every panel on the page.
        runtimeOffs.push(NDS.onAttributeChange('.nds-panel', ['data-state'], (panels) => panels.forEach(ridePanel)));

        // Re-route on a runtime direction flip: a logical start/end (or auto)
        // FAB resolves to the opposite edge, so it must move to stay with its
        // panel (which flips via CSS). Physical FABs and the docks don't move.
        runtimeOffs.push(NDS.onAttributeChange('html', ['dir'], () => {
            document.querySelectorAll('.nds-fab[' + INIT_ATTRIBUTE + ']').forEach(fab => {
                const { hidden } = fab;   // the app may have hidden it since
                register(fab, forcedEdges.get(fab));
                fab.hidden = hidden;
            });
        }));
    }

    // Released only when the page holds no routed FAB. setupRuntime() can wire it again
    // from scratch, so a FAB added after a full teardown still tucks and rides.
    function cleanupRuntime() {
        runtimeOffs.forEach(off => off());
        runtimeOffs = [];
        panelResizeOffs.forEach(off => off());
        panelResizeOffs.clear();
        runtimeSentinel?.remove();
        runtimeSentinel = null;
        document.documentElement.removeAttribute('data-fab-tucked');
    }

    // Un-route one FAB, or every FAB authored inside a container.
    //
    // The container form is what NDS.init.destroy needs, and it cannot be a plain scan:
    // register() MOVED the button to a dock on <body>, so a docked FAB is no longer inside
    // the view that authored it and no querySelectorAll on that view will ever find it.
    // The marker register() left (NDS.getHome) is the only link back, so the match is on
    // where the FAB CAME FROM, not on where it sits now.
    //
    // Putting it back matters beyond tidiness: a framework unmounts the view by removing
    // its own subtree, and a FAB left in the dock is not in that subtree, so it survives as
    // an orphan pinned over the next screen. Restored to its origin, it leaves with the
    // view. The `hidden` attribute goes back on too — it is how the FAB shipped, so a later
    // register() reveals it exactly as it did the first time.
    function destroy(elOrRoot) {
        elOrRoot = NDS.resolveElement(elOrRoot);
        if (!elOrRoot) return 0;

        if (elOrRoot.classList?.contains('nds-fab')) {
            const fab = elOrRoot;
            if (!fab.hasAttribute(INIT_ATTRIBUTE)) return 0;   // never routed — nothing was taken
            // Back to its marker: with a view the app already removed, it leaves with that view.
            // One a script made has no home: it leaves the page.
            if (NDS.sendHome(fab)) fab.setAttribute('hidden', '');
            else fab.remove();
            forcedEdges.delete(fab);
            fab.removeAttribute(INIT_ATTRIBUTE);
            fab.removeAttribute('data-fab-riding');
            fab.style.removeProperty('--_fab-ride');

            // Drop the empty slots we created; an authored dock stays, it is the app's.
            document.querySelectorAll('.nds-fab-dock').forEach(slot => {
                if (createdDocks.has(slot) &&!slot.children.length) slot.remove();
            });
            if (!document.querySelector('.nds-fab[' + INIT_ATTRIBUTE + ']')) cleanupRuntime();
            return 1;
        }

        let count = 0;
        document.querySelectorAll('.nds-fab[' + INIT_ATTRIBUTE + ']').forEach(fab => {
            const parent = NDS.getHome(fab);
            if (elOrRoot === document || (parent && (parent === elOrRoot || elOrRoot.contains?.(parent)))) {
                count += destroy(fab);
            }
        });
        return count;
    }

    // Route every .nds-fab. Idempotent: a FAB stamped on a prior pass (or by an
    // explicit register call) is skipped, so a button placed by hand inside an
    // authored dock (not marked .nds-fab) is never touched, and init only
    // picks up newcomers.
    //
    // A nested .nds-fab is skipped so the OUTERMOST one wins. Without this the
    // scan docks the group, then docks each marked child in turn — appending
    // moves them out, leaving the group empty. The guard is here rather than in
    // register() because an explicit register(child) call is deliberate.
    function init() {
        document.querySelectorAll('.nds-fab').forEach(fab => {
            if (fab.hasAttribute(INIT_ATTRIBUTE)) return;
            if (fab.closest('code')) return;
            if (fab.parentElement?.closest('.nds-fab')) return;
            register(fab);
        });
    }

    NDS.Fab = {
        init,
        register,
        destroy,
        getDock,
        resolvePosition,
    };
})();
