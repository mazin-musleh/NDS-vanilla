/* NDS.Tabs — public surface
 * Rides: nds-scroll-more (overflow detection, edge mask and the show-more button on the
 *        tab list) · nds-expandable (heights are rechecked when a panel becomes visible)
 * Requires:
 *   .nds-tabs needs one .nds-tab-panel per .nds-tab:not(.nds-show-more) — a tab without its panel switches nothing
 * Methods:
 *   NDS.Tabs.init()                 scan + initialize .nds-tabs
 *   NDS.Tabs.create(container)       instance one tab set
 *   NDS.Tabs.destroy(container)      undo create()
 *   instance.goTo(index)             activate a tab by index
 *   instance.getActiveTabIndex()     the active index
 *   instance.getActiveTab()          the active .nds-tab
 *   instance.getActivePanel()        the active .nds-tab-panel
 *   instance.destroy()
 * Events (bubble from the .nds-tabs):
 *   nds:tabs:change   detail {tabIndex, tab, panel, previousTab, previousPanel}
 * Hooks:
 *   (none — the structure is markup: .nds-tab items in a .nds-tab-list, .nds-tab-panel
 *    items in a .nds-tab-content, matched BY POSITION)
 * Gotchas:
 *   - Tab N drives panel N by ORDER, not by an id. Keep the two lists in the same order
 *     and the same length.
 *   - The active tab at init is the one with aria-selected="true", else the first.
 *   - .nds-vertical on the root switches the arrow keys and turns off drag scrolling.
 *   - The instance lives on the root as el.ndsTabs.
 *   - A closed panel is hidden="until-found" where supported: find-in-page opens its tab.
 *     panel.hidden then reads "until-found", not true (test with checkVisibility()), and a
 *     gap on .nds-tab-content adds space for each closed panel.
 */
/**
 * NDS Tabs Component
 * Accessible tab navigation with horizontal and vertical layouts
 * Based on WAI-ARIA Authoring Practices Guide
 *
 * Structure:
 *   .nds-tabs
 *     .nds-tab-list-container.nds-scroll-more         (co-classed on one element)
 *       .nds-tab-list.nds-scroll-more-content           (co-classed on the nav)
 *         .nds-tab[role="tab"]
 *       .nds-show-more
 *     .nds-tab-content
 *       .nds-tab-panel[role="tabpanel"]
 *
 * The co-classed wrapper has two roles:
 *   - .nds-tab-list-container supplies `isolation: isolate` so the .nds-divided
 *     3px rail (rendered via ::after with z-index: -1) stays behind the tabs.
 *   - .nds-scroll-more supplies overflow detection, edge mask, show-more button,
 *     and writes has-more / at-start / at-end state to the wrapper itself.
 *
 * This module reads has-more from the wrapper when deciding whether to
 * drag / wheel-convert / auto-scroll. Overflow mechanics are not re-implemented here.
 */

(function() {
    'use strict';

    // Own parts only. A .nds-tab-panel holds arbitrary consumer content, so a
    // nested .nds-tabs is legal — and its tabs/panels match the same selectors.
    // The two lists would then interleave differently (all outer tabs sit in the
    // tablist; nested panels sit INSIDE an outer panel), desynchronizing the
    // tabs[i] ↔ panels[i] pairing every method here depends on.
    const getOwnParts = (container, selector) => NDS.findOwnParts(container, selector, '.nds-tabs');
    // Find-in-page reaches a closed panel where the browser supports it; elsewhere plain hidden.
    const HIDDEN_VALUE = 'onbeforematch' in HTMLElement.prototype ? 'until-found' : '';

    class NdsTabs {
        constructor(tabsContainer) {
            this._tabsContainer = tabsContainer;
            this._tabList = tabsContainer.querySelector('.nds-tab-list');
            // The strip's own wrapper: a bare strip has none, and one inside a panel is not it.
            const wrapper = this._tabList?.closest('.nds-scroll-more');
            this._scrollMore = tabsContainer.contains(wrapper) ? wrapper : null;
            this._tabs = getOwnParts(tabsContainer, '.nds-tab:not(.nds-show-more)');
            this._panels = getOwnParts(tabsContainer, '.nds-tab-panel');

            if (!this._tabList || this._tabs.length === 0 || this._panels.length === 0) {
                console.warn('NDS Tabs: Invalid tab structure found');
                return;
            }

            this.abortController = new AbortController();
            this._currentTabIndex = this._findActiveTabIndex();
            // Registered here, not in the sweep, so every construction path —
            // sweep, init() and programmatic create() — publishes el.ndsTabs, which
            // stops a second sweep, and the stamp that ends the skeleton.
            tabsContainer.ndsTabs = this;
            this.init();
            tabsContainer.setAttribute('data-nds-tabs-initialized', 'true');
        }

        get _isVertical() {
            return this._tabsContainer.classList.contains('nds-vertical');
        }

        init() {
            this._addEventListeners();
            this._setupInitialState();
            this._setupWheelAndDrag();
        }

        _findActiveTabIndex() {
            // The attribute, not tab.ariaSelected: Firefox has that property only from 119.
            return Math.max(0, this._tabs.findIndex((tab, index) => tab.getAttribute('aria-selected') === 'true' && this._panels[index]));
        }

        _setupInitialState() {
            this._tabs.forEach((tab, index) => {
                if (index === this._currentTabIndex) {
                    this._activateTab(tab, index);
                } else {
                    this._deactivateTab(tab, index);
                }
            });
        }

        // ==============================================
        // SCROLL BEHAVIOR
        // nds-scroll-more owns overflow detection, mask, show-more button, and
        // has-more/at-start/at-end state writing. This module only adds tabs-
        // specific UX on top: the opened tab scrolls into view (_openTab),
        // wheel→horizontal conversion, and drag-to-scroll (both below).
        // ==============================================

        _isScrollable() {
            return !!this._scrollMore && NDS.state.has(this._scrollMore, 'has-more');
        }

        // Moves the strip only: scrollIntoView() would also scroll the page to it on a goTo().
        _scrollToTab(index) {
            const tab = this._tabs[index];
            if (!tab || !this._scrollMore || this._isVertical) return;
            const tabBox = tab.getBoundingClientRect(), listBox = this._tabList.getBoundingClientRect();
            // 'auto' defers to the list's CSS scroll-behavior, which _tabs.scss drops
            // to auto under reduced motion — so this is a real instant scroll there.
            this._tabList.scrollBy({
                left: (tabBox.left + tabBox.right - listBox.left - listBox.right) / 2,
                behavior: NDS.prefersReducedMotion ? 'auto' : 'smooth',
            });
        }

        _setupWheelAndDrag() {
            if (this._isVertical) return;

            NDS.dragScroll(this._tabList, { canScroll: () => this._isScrollable(), signal: this.abortController.signal });
        }

        // ==============================================
        // TAB SWITCHING & KEYBOARD
        // ==============================================

        _addEventListeners() {
            this._tabs.forEach((tab, index) => {
                tab.addEventListener('click', (e) => {
                    if (tab.tagName.toLowerCase() === 'a' && tab.getAttribute('href')) {
                        e.preventDefault();
                    }
                    this._openTab(index);
                }, { signal: this.abortController.signal });
                tab.addEventListener('focus', () => this._handleTabFocus(index), { signal: this.abortController.signal });
            });

            this._tabList.addEventListener('keydown', (e) => this._handleKeyDown(e), { signal: this.abortController.signal });
            // Find-in-page matched text in a closed panel: open its tab.
            this._panels.forEach((panel, index) => {
                panel.addEventListener('beforematch', () => this._openTab(index), { signal: this.abortController.signal });
            });
        }

        _handleKeyDown(e) {
            const currentTab = e.target;
            if (!currentTab.classList.contains('nds-tab')) return;

            // Browser shortcuts: Alt+ArrowLeft goes Back, Ctrl+End goes to the end of the page.
            if (e.altKey || e.ctrlKey || e.metaKey) return;

            // A disabled or hidden tab takes no focus.
            const tabs = this._tabs.filter(tab => !tab.disabled && tab.getClientRects().length);
            const currentIndex = tabs.indexOf(currentTab);
            const lastIndex = tabs.length - 1;
            const isRtl = NDS.isRtl;
            const prev = () => currentIndex > 0 ? currentIndex - 1 : lastIndex;
            const next = () => currentIndex < lastIndex ? currentIndex + 1 : 0;
            let targetIndex;

            switch (e.key) {
                case 'ArrowLeft':
                    if (this._isVertical) return;
                    targetIndex = isRtl ? next() : prev();
                    break;

                case 'ArrowRight':
                    if (this._isVertical) return;
                    targetIndex = isRtl ? prev() : next();
                    break;

                case 'ArrowUp':
                    targetIndex = prev();
                    break;

                case 'ArrowDown':
                    targetIndex = next();
                    break;

                // First and last in reading order, in RTL too (WAI-ARIA tabs pattern).
                case 'Home':
                    targetIndex = 0;
                    break;

                case 'End':
                    targetIndex = lastIndex;
                    break;

                case 'Enter':
                case ' ':
                    // A real button clicks by itself.
                    if (currentTab.tagName === 'BUTTON') return;
                    e.preventDefault();
                    currentTab.click();
                    return;

                default:
                    return;
            }

            e.preventDefault();
            tabs[targetIndex]?.focus();
        }

        _handleTabFocus(index) {
            this._tabs.forEach((tab, i) => {
                tab.setAttribute('tabindex', i === index ? '0' : '-1');
            });
        }

        _openTab(index) {
            this._switchToTab(index);
            this._scrollToTab(index);
        }

        _switchToTab(index) {
            if (index === this._currentTabIndex || !this._tabs[index] || !this._panels[index]) return;

            const previousTab = this._tabs[this._currentTabIndex];
            const newTab = this._tabs[index];

            this._deactivateTab(previousTab, this._currentTabIndex);
            this._activateTab(newTab, index);
            this._handleTabFocus(index); // the arrows may have left the tab stop on a third tab
            this._currentTabIndex = index;
            this._dispatchTabChangeEvent(index, previousTab, newTab);
        }

        _activateTab(tab, index) {
            const panel = this._panels[index];
            if (!panel) return;

            NDS.aria.selected(tab, true);
            tab.setAttribute('tabindex', '0');

            NDS.aria.hidden(panel, null);
            panel.removeAttribute('hidden');
            panel.setAttribute('tabindex', '0');
        }

        _deactivateTab(tab, index) {
            const panel = this._panels[index];
            NDS.aria.selected(tab, false);
            tab.setAttribute('tabindex', '-1');
            if (!panel) return;

            NDS.aria.hidden(panel, true);
            panel.setAttribute('hidden', HIDDEN_VALUE);
            panel.setAttribute('tabindex', '-1');
        }

        _dispatchTabChangeEvent(index, previousTab, newTab) {
            this._tabsContainer.dispatchEvent(new CustomEvent('nds:tabs:change', {
                detail: {
                    tabIndex: index,
                    tab: newTab,
                    panel: this._panels[index],
                    previousTab,
                    previousPanel: this._panels[this._tabs.indexOf(previousTab)]
                },
                bubbles: true
            }));
        }

        // ==============================================
        // PUBLIC API
        // ==============================================

        getActiveTabIndex() { return this._currentTabIndex; }
        getActiveTab() { return this._tabs[this._currentTabIndex]; }
        getActivePanel() { return this._panels[this._currentTabIndex]; }
        goTo(index) { this._openTab(index); }

        destroy() {
            if (this._tabsContainer.ndsTabs !== this) return; // a later instance owns the root
            this.abortController.abort();
            // With no beforematch listener, find-in-page would open a panel without its tab.
            this._panels.forEach(panel => { if (panel.getAttribute('hidden') === 'until-found') panel.setAttribute('hidden', ''); });
            // The init stamp stays: it is the CSS skeleton gate, and the markup stays as it is.
            delete this._tabsContainer.ndsTabs;
        }
    }

    // ==============================================
    // INITIALIZATION
    // ==============================================

    function setupTabs() {
        document.querySelectorAll('.nds-tabs').forEach(container => {
            if (container.closest('code')) return;
            // Live is the backref, never the stamp: the stamp outlives destroy().
            if (container.ndsTabs) return;
            // Only a valid construction sets it, so late-filled markup stays eligible.
            new NdsTabs(container);
        });
    }

    NDS.Tabs = {
        init: setupTabs,
        // The constructor publishes el.ndsTabs only on success → null on a bail.
        create: (container) => {
            container = NDS.resolveElement(container);
            if (!container) return null;
            if (!container.ndsTabs) new NdsTabs(container);
            return container.ndsTabs || null;
        },
        destroy: (container) => NDS.resolveElement(container)?.ndsTabs?.destroy(),
    };
})();
