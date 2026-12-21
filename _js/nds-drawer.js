/* NDS.Drawer — public surface
 * Rides: (none — base component)
 * Requires:
 *   .nds-drawer-list li:has(> ul) needs :scope > .nds-btn — the item never opens
 * Methods:
 *   NDS.Drawer.init()              scan + initialize .nds-drawer
 *   NDS.Drawer.create(drawer)       initialize one drawer
 *   NDS.Drawer.destroy(drawer)      detach its listeners and clear the init stamp
 *   NDS.Drawer.toggle(button)       open or close the submenu that BUTTON owns
 * Events (bubble from the .nds-drawer):
 *   nds:drawer:shown    detail {item, drawer} — after the expand transition
 *   nds:drawer:hidden   detail {item, drawer} — after the collapse transition
 * Hooks:
 *   data-state="always-open"   on the drawer: submenus open and close on their own
 *   data-state="open"          on an <li> and its <ul> (+ aria-expanded="true" on the
 *                              button): the submenu starts open, painted by CSS
 *   data-search                on the drawer: a search box above the list, as Dropmenu's;
 *                              data-search="20" adds it only at 20 items or more
 *   data-search-empty="…"      on the drawer: the no-match text (default "No results")
 *   data-search-style="…"      on the drawer: the box's field style, outline · lighter ·
 *                              darker (default), as the Forms classes
 *   data-search-value="…"      on an <li>: more words the item is found by
 * Gotchas:
 *   - A search opens every branch with a match; clearing it restores the branches open
 *     before it, so a branch the user toggled mid-search goes back too. The branch of an
 *     active mark that moved mid-search opens as well.
 *   - Opening a submenu closes its siblings — one open branch per level — unless always-open.
 *   - toggle() takes the BUTTON, not the <li>.
 *   - An <li> marked data-state="active" opens every ancestor branch at init; moving the
 *     mark later (a client-side route) marks its button and opens its branch too. A closed
 *     branch that holds the mark keeps data-state="active" on its button.
 */

(function () {
    'use strict';

    // English defaults; the assets/i18n/{lang}.json pack overrides them.
    const strings = NDS.i18n.getStrings('drawer', {
        search: 'Search the menu',
        search_placeholder: 'Search…',
        clear_search: 'Clear search',
        no_results: 'No results',
    });


    // ==============================================
    // STATE MANAGEMENT
    // ==============================================

    const { add: addState, remove: removeState, has: hasState, clear: clearState } = NDS.state;

    // Transition states that are mutually exclusive
    const transitionStates = ['open', 'opening', 'closing'];

    // An empty state clears the transition states only: an <li>'s `active` is the author's current-page mark.
    function setState(element, state) {
        removeState(element, ...transitionStates);
        if (state) addState(element, state);
    }

    const holdsCurrent = (listItem) => hasState(listItem, 'active') || !!listItem.querySelector(':scope > ul li[data-state~="active"]');

    // An open toggle is marked; `current` says it is on the current page's path, which colors the mark.
    function markButton(listItem, button) {
        setState(button, 'active');
        if (holdsCurrent(listItem)) addState(button, 'current'); else removeState(button, 'current');
    }

    // A closed toggle keeps its mark while its <li> is the current page, or holds it.
    function clearButton(listItem, button) {
        if (holdsCurrent(listItem)) markButton(listItem, button);
        else clearState(button);
    }

    function isOpen(listItem) {
        return hasState(listItem, 'open') || hasState(listItem, 'opening');
    }

    // ==============================================
    // EXPAND/COLLAPSE FUNCTIONALITY
    // ==============================================

    function toggle(button) {
        button = NDS.resolveElement(button);
        const listItem = button?.closest('li');
        if (!listItem) return;

        const submenu = listItem.querySelector(':scope > ul');
        if (!submenu) return;

        if (isOpen(listItem)) {
            hideSubmenu(listItem, button, submenu);
        } else {
            // Accordion: close siblings
            const parentList = listItem.parentElement;
            if (parentList && !hasState(button.closest('.nds-drawer'), 'always-open')) {
                parentList.querySelectorAll(':scope > li').forEach(sibling => {
                    if (sibling === listItem) return;
                    if (!isOpen(sibling)) return;
                    const btn = sibling.querySelector(':scope > .nds-btn');
                    const sub = sibling.querySelector(':scope > ul');
                    if (btn && sub) hideSubmenu(sibling, btn, sub);
                });
            }
            showSubmenu(listItem, button, submenu);
        }
    }

    // The end-of-animation step a submenu is waiting on. A reversal cancels it: two queued
    // ends would both run, and the open one would leave the <li> marked open.
    const pendingEnd = new WeakMap();
    const togglesAbortControllers = new WeakMap();
    const searchTeardowns = new WeakMap();
    const searching = new WeakSet(); // drawers with a query in the box
    function cancelPending(submenu) {
        pendingEnd.get(submenu)?.();
        pendingEnd.delete(submenu);
    }

    // The submenu's own duration: a --drawer-transition longer than the global speed would end on the default fallback mid-slide.
    function getEndFallback(submenu) {
        const style = getComputedStyle(submenu);
        return ((parseFloat(style.transitionDuration) || 0) + (parseFloat(style.transitionDelay) || 0)) * 1000 + 50;
    }

    function showSubmenu(listItem, button, submenu) {
        cancelPending(submenu);
        setState(submenu, 'opening');
        setState(listItem, 'opening');
        NDS.aria.expanded(button, true);
        markButton(listItem, button);
        const height = submenu.scrollHeight;
        const fallbackMs = getEndFallback(submenu);
        submenu.style.height = height + 'px';

        pendingEnd.set(submenu, NDS.onTransitionEnd(submenu, () => {
            pendingEnd.delete(submenu);
            setState(submenu, 'open');
            setState(listItem, 'open');
            submenu.style.height = '';
            dispatchDrawerEvent(listItem, 'shown');
        }, { fallbackMs }));
    }

    function hideSubmenu(listItem, button, submenu) {
        cancelPending(submenu);
        submenu.style.height = submenu.scrollHeight + 'px';
        submenu.offsetHeight; // Force reflow
        const fallbackMs = getEndFallback(submenu);
        setState(submenu, 'closing');
        submenu.style.height = '0px';
        setState(listItem, '');
        NDS.aria.expanded(button, false);
        clearButton(listItem, button);

        pendingEnd.set(submenu, NDS.onTransitionEnd(submenu, () => {
            pendingEnd.delete(submenu);
            setState(submenu, '');
            submenu.style.height = '';
            dispatchDrawerEvent(listItem, 'hidden');
        }, { fallbackMs }));
    }

    // Opens or closes a branch at once, with no animation; drops one in flight, or its end would undo this.
    function setBranch(listItem, open) {
        const button = listItem.querySelector(':scope > .nds-btn');
        const submenu = listItem.querySelector(':scope > ul');
        setState(listItem, open ? 'open' : '');
        if (submenu) {
            cancelPending(submenu);
            submenu.style.height = '';
            setState(submenu, open ? 'open' : '');
        }
        if (button) {
            NDS.aria.expanded(button, open);
            if (open) markButton(listItem, button); else clearButton(listItem, button);
        }
    }

    function dispatchDrawerEvent(listItem, eventType) {
        const drawer = listItem.closest('.nds-drawer');
        drawer?.dispatchEvent(new CustomEvent(`nds:drawer:${eventType}`, {
            detail: { item: listItem, drawer },
            bubbles: true
        }));
    }

    // ==============================================
    // INITIAL STATE
    // ==============================================

    function setupOpenState(drawer) {
        drawer.querySelectorAll('.nds-drawer-list li').forEach(item => {
            if (!item.querySelector(':scope > ul') || !item.querySelector(':scope > .nds-btn')) return;
            // Open where the markup says so, or a slide in flight when destroy() + create() re-run this
            setBranch(item, isOpen(item));
        });
    }

    function setupToggles(drawer) {
        togglesAbortControllers.get(drawer)?.abort();
        const togglesAbortController = new AbortController();
        togglesAbortControllers.set(drawer, togglesAbortController);
        const { signal } = togglesAbortController;

        drawer.querySelectorAll('.nds-drawer-list li').forEach(listItem => {
            const submenu = listItem.querySelector(':scope > ul');
            if (!submenu) return;

            const button = listItem.querySelector(':scope > .nds-btn');
            if (!button) return;

            button.classList.add('nds-menu-btn');

            button.addEventListener('click', (e) => {
                if (button.tagName === 'BUTTON' || button.getAttribute('href') === '#') {
                    e.preventDefault();
                    toggle(button);
                }
            }, { signal });
        });
    }

    // ==============================================
    // ACTIVE STATE MANAGEMENT
    // ==============================================

    // Marks the item's button and opens its closed ancestors: painted at once at init,
    // through toggle() later, so a moved mark animates and closes sibling branches.
    function activateItem(drawer, activeItem, animate) {
        const activeBtn = activeItem.querySelector(':scope > .nds-btn');
        // A group that is a page itself is on the current path: marked as at load.
        if (activeBtn) activeItem.querySelector(':scope > ul') ? markButton(activeItem, activeBtn) : setState(activeBtn, 'active');

        const closed = [];
        let parent = activeItem.closest('ul')?.closest('li');
        while (parent && drawer.contains(parent)) {
            if (!isOpen(parent)) closed.unshift(parent);
            parent = parent.closest('ul')?.closest('li');
        }
        const sliding = [];
        closed.forEach(item => {
            const btn = item.querySelector(':scope > .nds-btn');
            const submenu = item.querySelector(':scope > ul');
            if (!animate) return setBranch(item, true);
            if (!btn || !submenu) return;
            // During a search the branches beside it hold matches: they stay open.
            searching.has(drawer) ? showSubmenu(item, btn, submenu) : toggle(btn);
            sliding.push(submenu);
        });
        // Each level measured the ones below it still shut: grow it by them, or the inner slide is cut and pops in at the end.
        for (let i = sliding.length - 1; i > 0; i--) {
            const outer = sliding[i - 1];
            // It measured the sibling this move closes at full height too.
            const closing = [...outer.querySelectorAll('ul[data-state~="closing"]')].filter(submenu => !sliding[i].contains(submenu)).reduce((sum, submenu) => sum + submenu.scrollHeight, 0);
            outer.style.height = (parseFloat(outer.style.height) + parseFloat(sliding[i].style.height) - closing) + 'px';
        }
    }

    // The marked page link tells a screen reader too. A TOC's mark is its scroll-spy, not a page: Toc owns
    // its aria. Clear only a value this wrote, never one the author set.
    const wroteCurrent = new WeakSet();
    function markCurrent(drawer, item, on) {
        const link = item.querySelector(':scope > a');
        // A TOC wraps its drawer (nav.nds-toc > .nds-drawer); a href="#" link is a branch toggle, not a page.
        if (!link || link.getAttribute('href') === '#' || drawer?.closest('.nds-toc')) return;
        if (on && !link.hasAttribute('aria-current')) { NDS.aria.current(link, 'page'); wroteCurrent.add(link); }
        else if (!on && wroteCurrent.delete(link)) NDS.aria.current(link, null);
    }

    function setupActiveStates(drawer) {
        drawer.querySelectorAll('li[data-state~="active"]').forEach(item => {
            activateItem(drawer, item, false);
            markCurrent(drawer, item, true);
        });
    }

    // A page that routes on the client moves the <li>'s active mark after init; the
    // button and the branch follow. Idempotent, so the drawer's own open/close writes pass.
    let watchingActive = false;
    function watchActive() {
        if (watchingActive) return;
        watchingActive = true;
        NDS.onAttributeChange('.nds-drawer[data-nds-drawer-initialized] li', ['data-state'], items => items.forEach(item => {
            const drawer = item.closest('.nds-drawer');
            markCurrent(drawer, item, hasState(item, 'active'));
            // The groups above follow the mark: a closed one keeps its mark only while it holds it.
            for (let parent = item.parentElement.closest('li'); parent && drawer.contains(parent); parent = parent.parentElement.closest('li')) {
                const parentBtn = parent.querySelector(':scope > .nds-btn');
                if (parentBtn) isOpen(parent) ? markButton(parent, parentBtn) : clearButton(parent, parentBtn);
            }
            const btn = item.querySelector(':scope > .nds-btn');
            if (!btn) return;
            if (hasState(item, 'active')) {
                // An open group's button is active before the mark comes: `current` tells. A TOC marks its own links.
                const token = item.querySelector(':scope > ul') && !drawer.closest('.nds-toc') ? 'current' : 'active';
                if (!hasState(btn, token)) activateItem(drawer, item, true);
            } else if (isOpen(item)) {
                if (hasState(btn, 'current') && !holdsCurrent(item)) markButton(item, btn);
            } else if (hasState(btn, 'active') || hasState(btn, 'current')) {
                clearButton(item, btn);
            }
        }));
    }

    // ==============================================
    // SEARCH (opt-in: data-search, same API as Dropmenu's)
    // ==============================================

    // Case and accents ignored, as Dropmenu's search: "مطار" finds "المَطار".
    const normalizeText = (text) => (text || '').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

    function setupSearch(drawer) {
        const attribute = drawer.getAttribute('data-search');
        const list = drawer.querySelector('.nds-drawer-list');
        if (attribute === null || !list) return;
        const getLeaves = () => [...list.querySelectorAll('li')].filter(listItem => !listItem.querySelector(':scope > ul'));
        const threshold = parseInt(attribute, 10) || 0;
        if (threshold && getLeaves().length < threshold) return;

        // The field styles Forms names: outline (none), lighter, darker (the default).
        const style = { outline: '', lighter: ' nds-lighter' }[drawer.getAttribute('data-search-style')] ?? ' nds-darker';
        // Right above the list, so a part written before it (the rail's menu button) stays on top.
        const listTop = [...drawer.children].find(child => child.contains(list));
        listTop.insertAdjacentHTML('beforebegin', NDS.toTrustedHtml(`<div class="nds-form-container${style} nds-drawer-search">
                <div class="nds-form-control">
                    <i class="nds-icon nds-hgi-search-01" aria-hidden="true"></i>
                    <input type="text" class="nds-search-input">
                    <div class="nds-form-action">
                        <button type="button" class="nds-btn nds-subtle nds-clear nds-icon-only" hidden>
                            <i class="nds-icon nds-hgi-cancel-01" aria-hidden="true"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div class="nds-empty-placeholder" data-nds-empty-placeholder hidden aria-live="polite">
                <i class="nds-icon nds-hgi-search-01" aria-hidden="true"></i>
                <span class="nds-empty-message"></span>
            </div>`));
        const empty = listTop.previousElementSibling;
        const box = empty.previousElementSibling;
        const input = box.querySelector('.nds-search-input');
        strings.set(input, 'aria-label', 'search');
        strings.set(input, 'placeholder', 'search_placeholder');
        strings.set(box.querySelector('.nds-clear'), 'aria-label', 'clear_search');
        const message = empty.querySelector('.nds-empty-message');
        const customEmpty = drawer.getAttribute('data-search-empty');
        if (customEmpty) message.textContent = customEmpty; else strings.set(message, 'text', 'no_results');
        // Forms init ran before this injection: wire its clear button.
        NDS.Form.create(box);

        const setOpen = (listItem, open) => {
            if (!listItem.querySelector(':scope > .nds-btn') || !listItem.querySelector(':scope > ul') || isOpen(listItem) === open) return;
            setBranch(listItem, open);
        };
        // The items this search hid: one the page hid itself stays hidden, and out of the matches.
        const hiddenBySearch = new WeakSet();
        // A label match shows the item and everything under it; a group stays, and opens, while anything inside matches.
        const visit = (listItem, query, shown) => {
            if (listItem.hidden && !hiddenBySearch.has(listItem)) return 0;
            const sub = listItem.querySelector(':scope > ul');
            const own = listItem.querySelector(':scope > :is(.nds-btn, a)');
            // The label only: a group button's count tag must not match a digit.
            const text = own ? (own.querySelector('.nds-label') || own).textContent : sub ? '' : listItem.textContent;
            const match = shown || normalizeText(text + ' ' + (listItem.getAttribute('data-search-value') || '')).includes(query);
            let found = sub ? 0 : +match;
            if (sub) for (const child of sub.children) found += visit(child, query, match);
            listItem.hidden = !match && !found;
            listItem.hidden ? hiddenBySearch.add(listItem) : hiddenBySearch.delete(listItem);
            if (sub && query && found) setOpen(listItem, true);
            return found;
        };
        // The branches open before the first query, so clearing the box puts the menu back as it was.
        let before = null;
        let activeBefore = null;
        const getActive = () => list.querySelector('li[data-state~="active"]');
        const filter = () => {
            const query = normalizeText(input.value.trim());
            const getGroups = () => [...list.querySelectorAll('li')].filter(listItem => listItem.querySelector(':scope > ul'));
            if (query && !before) {
                before = getGroups().filter(isOpen);
                activeBefore = getActive();
                searching.add(drawer);
            }
            let found = 0;
            for (const listItem of list.children) found += visit(listItem, query, !query);
            if (!query && before) {
                getGroups().forEach(listItem => setOpen(listItem, before.includes(listItem)));
                before = null;
                searching.delete(drawer);
                // A page opened during the search keeps the way to it open.
                const active = getActive();
                if (active && active !== activeBefore) activateItem(drawer, active, false);
                activeBefore = null;
            }
            empty.hidden = !query || found > 0;
        };

        const controller = new AbortController();
        const filterSoon = NDS.debounce(filter, 120);
        input.addEventListener('input', filterSoon, { signal: controller.signal });
        input.addEventListener('keydown', (e) => {
            // First Escape clears the query; the next one goes to the page.
            if (e.key !== 'Escape' || !input.value) return;
            e.stopPropagation();
            input.value = '';
            input.dispatchEvent(new Event('input', { bubbles: true }));
            filter();
            filterSoon.cancel();
        }, { signal: controller.signal });

        searchTeardowns.set(drawer, () => {
            controller.abort();
            filterSoon.cancel();
            input.value = '';
            filter();
            box.remove();
            empty.remove();
            searchTeardowns.delete(drawer);
        });
    }

    // ==============================================
    // INITIALIZATION
    // ==============================================

    function setupDrawer(drawer) {
        drawer = NDS.resolveElement(drawer);
        if (!drawer || drawer.hasAttribute('data-nds-drawer-initialized')) return;

        setupOpenState(drawer);
        setupToggles(drawer);
        setupActiveStates(drawer);
        setupSearch(drawer);
        watchActive();

        drawer.setAttribute('data-nds-drawer-initialized', 'true');
    }

    function setupAllDrawers() {
        document.querySelectorAll('.nds-drawer').forEach(drawer => {
            if (drawer.closest('code')) return;
            setupDrawer(drawer);
        });
    }

    function destroyDrawer(drawer) {
        drawer = NDS.resolveElement(drawer);
        if (!drawer) return;
        togglesAbortControllers.get(drawer)?.abort();
        togglesAbortControllers.delete(drawer);
        searchTeardowns.get(drawer)?.();
        drawer.querySelectorAll('li > a[aria-current]').forEach(link => { if (wroteCurrent.delete(link)) NDS.aria.current(link, null); });

        drawer.removeAttribute('data-nds-drawer-initialized');
    }

    // ==============================================
    // PUBLIC API
    // ==============================================

    NDS.Drawer = {
        init: setupAllDrawers,
        create: setupDrawer,
        destroy: destroyDrawer,
        toggle: toggle
    };

})();
