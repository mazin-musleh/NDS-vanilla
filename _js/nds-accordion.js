/* NDS.Accordion — public surface
 * Rides: (none — base component)
 * Requires:
 *   .nds-accordion needs one .nds-accordion-collapse per .nds-accordion-btn — one button without its collapse makes every later button open the wrong item
 * Methods:
 *   NDS.Accordion.init()              scan .nds-accordion; a live root adopts new items
 *   NDS.Accordion.create(container)    instance one accordion — returns the live controller
 *                                      when there already is one, null when it has no buttons
 *   NDS.Accordion.destroy(container)   undo create()
 *   instance.openItem(i) / .closeItem(i) / .toggleItem(i)
 *   instance.openAll() / .closeAll()   openAll opens every item, in a one-open accordion too
 *   instance.getOpenItems()            [{index, button, collapse, isOpen}]
 *   instance.refresh()                 adopt items added to this root since construction
 *   instance.destroy()                 the same, on the controller create() returned; open items stay open
 * Events (bubble from the .nds-accordion, AFTER the animation):
 *   nds:accordion:opened   detail {index, button, collapse, accordion}
 *   nds:accordion:closed   detail {index, button, collapse, accordion}
 * Hooks:
 *   (none — the structure is markup: .nds-accordion-btn and .nds-accordion-collapse pairs
 *    matched BY POSITION; aria-expanded on the button says which item is open)
 * Gotchas:
 *   - An item that starts open needs BOTH aria-expanded="true" on the button and
 *     data-state="open" on the button and the collapse. This component ships in a
 *     deferred bundle, so CSS has to paint the open item before the JS runs.
 *   - data-state="always-open" on the container lets several items stay open at once.
 *     Without it, opening one closes the rest.
 *   - The instance lives on the root as el.ndsAccordion.
 *   - An opened item whose heading ends above the sticky nav scrolls back below it
 *     (--accordion-scroll-offset on the root, 120px default).
 *   - A closed collapse is hidden="until-found" where supported: find-in-page opens its item,
 *     with no slide. collapse.hidden then reads "until-found", not true.
 */

(function() {
    'use strict';

    // Own parts only. A .nds-accordion-collapse holds arbitrary consumer content,
    // so a nested .nds-accordion is legal — and its buttons/collapses match the
    // same selectors. An unguarded walk claims them: the outer controller wires
    // and index-pairs nodes the nested controller already drives.
    const findOwnParts = (container, selector) => NDS.findOwnParts(container, selector, '.nds-accordion');

    // collapse → cancel of its running transition end. Module-wide: a controller
    // rebuilt on the same root mid-slide must cancel the destroyed one's end.
    const pendingEnds = new WeakMap();

    // A closed collapse is hidden="until-found" so find-in-page opens it. Without support it gets
    // nothing: data-state already closes it, and plain hidden would cut the opening slide.
    const FINDABLE = 'onbeforematch' in HTMLElement.prototype;
    const setFindable = (collapse, closed) => {
        if (!FINDABLE) return;
        if (closed) collapse.setAttribute('hidden', 'until-found');
        else if (collapse.getAttribute('hidden') === 'until-found') collapse.removeAttribute('hidden');
    };

    // The attribute, not button.ariaExpanded: Firefox has that property only from 119.
    const isOpen = (button) => button?.getAttribute('aria-expanded') === 'true';

    class NdsAccordion {
        constructor(accordionContainer) {
            this._accordionContainer = accordionContainer;
            this._buttons = findOwnParts(accordionContainer, '.nds-accordion-btn');
            this._collapses = findOwnParts(accordionContainer, '.nds-accordion-collapse');
            this._isAnimating = false;

            if (this._buttons.length === 0) {
                console.warn('NDS Accordion: No accordion buttons found');
                return;
            }

            this.abortController = new AbortController();
            this._wiredButtons = new WeakSet();
            this._valid = true;
            this.init();
        }

        init() {
            this._buttons.forEach(button => this._addButtonListeners(button));
            this._setupInitialState();
            this._setupKeyboardNavigation();
        }

        get _isAlwaysOpen() {
            return NDS.state.has(this._accordionContainer, 'always-open');
        }

        _setupInitialState() {
            // The init-time 0fr → 1fr transition is suppressed by a CSS
            // gate keyed on `:not([data-nds-accordion-initialized])` on the
            // container. activate() defers the marker stamp by one
            // rAF so the browser commits the state change in a paint where
            // the rule still applies; the marker then lands in the next
            // paint and future user clicks animate normally.
            this._buttons.forEach((button, index) => this._syncItem(button, this._collapses[index]));
        }

        // Put one item's collapse + button state in sync with its aria-expanded.
        // Shared by init and refresh so an item added later lands in the same
        // state an initial one would.
        _syncItem(button, collapse) {
            if (!collapse) return;

            if (isOpen(button)) {
                NDS.state.set(collapse, 'open');
                NDS.state.set(button, 'open');
                setFindable(collapse, false);
            } else {
                NDS.state.clear(collapse);
                NDS.state.clear(button);
                NDS.aria.expanded(button, false);
                setFindable(collapse, true);
            }
        }

        // The index is resolved at click time rather than captured at bind time:
        // refresh() can adopt an item inserted anywhere in the root, which would
        // leave every earlier closure pointing at the wrong panel.
        //
        // The guard is per instance, not on the button: destroy() aborts this
        // instance's listeners, so a later controller on the same DOM must be
        // free to re-bind — a mark on the button would leave it click-dead.
        _addButtonListeners(button) {
            if (this._wiredButtons.has(button)) return;
            this._wiredButtons.add(button);
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this._toggle(this._buttons.indexOf(button));
            }, { signal: this.abortController.signal });
        }

        // Adopt items added to this root after construction — a filter building
        // its groups across two passes, a consumer injecting an item. Only
        // unbound buttons are wired and only they are state-synced: re-syncing
        // the whole set would collapse panels the user has already opened.
        refresh() {
            this._buttons = findOwnParts(this._accordionContainer, '.nds-accordion-btn');
            this._collapses = findOwnParts(this._accordionContainer, '.nds-accordion-collapse');
            this._buttons.forEach((button, index) => {
                if (this._wiredButtons.has(button)) return;
                this._syncItem(button, this._collapses[index]);
                this._addButtonListeners(button);
            });
        }

        _setupKeyboardNavigation() {
            this._accordionContainer.addEventListener('keydown', (e) => {
                this._handleKeyDown(e);
            }, { signal: this.abortController.signal });
            // Find-in-page matched text in a closed item. Capture: one listener sees every collapse,
            // a nested accordion's included, and the index is read now so refresh() needs nothing.
            this._accordionContainer.addEventListener('beforematch', (e) => {
                const index = this._collapses.indexOf(e.target);
                if (index !== -1 && !isOpen(this._buttons[index])) this._show(index, false, true);
            }, { capture: true, signal: this.abortController.signal });
        }

        _handleKeyDown(e) {
            const currentButton = e.target;
            // A nested accordion's keys bubble here; they are not this accordion's.
            if (!this._buttons.includes(currentButton)) return;
            // Browser shortcuts: Ctrl+End, Cmd+ArrowDown, Alt+Home.
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            // A disabled button, or one in an item a filter or a page hides, takes no focus.
            const buttons = this._buttons.filter(button => !button.disabled && button.getClientRects().length);
            const currentIndex = buttons.indexOf(currentButton);
            let targetIndex;

            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    targetIndex = currentIndex < buttons.length - 1 ? currentIndex + 1 : 0;
                    break;

                case 'ArrowUp':
                    e.preventDefault();
                    targetIndex = currentIndex > 0 ? currentIndex - 1 : buttons.length - 1;
                    break;

                case 'Home':
                    e.preventDefault();
                    targetIndex = 0;
                    break;

                case 'End':
                    e.preventDefault();
                    targetIndex = buttons.length - 1;
                    break;

                case 'Enter':
                case ' ':
                    // A real button clicks by itself; a held Enter would click it again and again.
                    if (currentButton.tagName === 'BUTTON') {
                        if (e.key === 'Enter' && e.repeat) e.preventDefault();
                        return;
                    }
                    e.preventDefault();
                    if (!e.repeat) currentButton.click();
                    return;

                default:
                    return;
            }

            buttons[targetIndex]?.focus();
        }

        _toggle(index) {
            const button = this._buttons[index];
            const collapse = this._collapses[index];
            
            if (!button || !collapse) return;
            
            if (this._isAnimating) return;

            if (isOpen(button)) {
                this._hide(index);
            } else {
                this._show(index);
            }
        }

        // instant: a find-in-page open. No slide and no scroll, so the page stays on the match.
        _show(index, keepOthers = false, instant = false) {
            const button = this._buttons[index];
            const collapse = this._collapses[index];

            if (!button || !collapse) return;

            if (!keepOthers && !this._isAlwaysOpen) {
                this._hideAll(index, instant);
            }
            if (isOpen(button)) return;

            if (!instant) this._lock();

            NDS.aria.expanded(button, true);
            NDS.state.set(button, 'open');
            setFindable(collapse, false);

            NDS.state.set(collapse, instant ? 'open' : 'opening');

            this._animate(collapse, () => {
                NDS.state.set(collapse, 'open');
                // A long item closing above this one pulls its heading up past the nav. openAll() closes nothing.
                if (!instant && !keepOthers) NDS.scrollBelowNav(button, {
                    offsetVar: '--accordion-scroll-offset',
                    offsetEl: this._accordionContainer,
                });
                this._dispatchToggleEvent(index, button, collapse, true);
            }, instant);
        }

        _hide(index, instant = false) {
            const button = this._buttons[index];
            const collapse = this._collapses[index];

            if (!button || !collapse || !isOpen(button)) return;

            if (!instant) this._lock();

            NDS.aria.expanded(button, false);
            NDS.state.clear(button);

            if (!instant) NDS.state.set(collapse, 'closing');

            this._animate(collapse, () => {
                NDS.state.clear(collapse);
                // destroy() mid-slide: with no beforematch listener left, the item must not be findable.
                if (!this.abortController.signal.aborted) setFindable(collapse, true);
                this._dispatchToggleEvent(index, button, collapse, false);
            }, instant);
        }

        // Clicks wait out the slide. One timer: a script's openItem()/closeItem() mid-slide re-arms it, so an older one can't free the lock early.
        _lock() {
            clearTimeout(this._lockTimer);
            this._isAnimating = !NDS.prefersReducedMotion;
            if (this._isAnimating) this._lockTimer = setTimeout(() => { this._isAnimating = false; }, NDS.transitionSpeed() + 50);
        }

        _hideAll(excludeIndex = -1, instant = false) {
            this._buttons.forEach((button, index) => {
                if (index !== excludeIndex && isOpen(button)) {
                    this._hide(index, instant);
                }
            });
        }

        _animate(collapse, callback, instant = false) {
            // openItem() then closeItem() mid-transition: only the last one's end runs.
            pendingEnds.get(collapse)?.();
            if (instant || NDS.prefersReducedMotion) { callback(); return; }
            pendingEnds.set(collapse, NDS.onTransitionEnd(collapse, callback));
        }

        _dispatchToggleEvent(index, button, collapse, isShown) {
            const eventType = isShown ? 'nds:accordion:opened' : 'nds:accordion:closed';
            const event = new CustomEvent(eventType, {
                detail: {
                    index: index,
                    button: button,
                    collapse: collapse,
                    accordion: this._accordionContainer
                },
                bubbles: true
            });

            this._accordionContainer.dispatchEvent(event);
        }

        openItem(index) {
            if (index >= 0 && index < this._buttons.length) {
                this._show(index);
            }
        }

        closeItem(index) {
            if (index >= 0 && index < this._buttons.length) {
                this._hide(index);
            }
        }

        toggleItem(index) {
            if (index >= 0 && index < this._buttons.length) {
                this._toggle(index);
            }
        }

        openAll() {
            this._buttons.forEach((button, index) => {
                if (!isOpen(button)) this._show(index, true);
            });
        }

        closeAll() {
            this._hideAll();
        }

        getOpenItems() {
            return this._buttons
                .map((button, index) => ({
                    index,
                    button,
                    collapse: this._collapses[index],
                    isOpen: isOpen(button)
                }))
                .filter(item => item.isOpen);
        }

        destroy() {
            if (this.abortController) this.abortController.abort();
            // With no beforematch listener, find-in-page would open an item without its button state.
            this._collapses.forEach(collapse => setFindable(collapse, false));
            // Release the backref so create()/init() can rebuild — without this, create()
            // returns the dead controller and init() calls refresh() on it. Identity-guard
            // the delete: a later controller may already own the root. The init stamp
            // stays: it is the CSS skeleton gate, and the markup stays as it is.
            if (this._accordionContainer.ndsAccordion === this) {
                delete this._accordionContainer.ndsAccordion;
            }
        }
    }

    function setupAccordions() {
        const accordionContainers = document.querySelectorAll('.nds-accordion');
        
        accordionContainers.forEach(container => {
            if (container.closest('code')) {
                return;
            }
            
            // Already live: adopt any items added since construction rather
            // than skipping the root. Buttons are snapshotted at construction,
            // so without this a group built in a later pass — into a root an
            // earlier group already initialized — never wires.
            if (container.ndsAccordion) {
                container.ndsAccordion.refresh();
                return;
            }

            // Live is the backref above, never the stamp: the stamp lands a rAF late, and
            // it outlives destroy(), which leaves the markup (and the skeleton gate) as it is.
            activate(container, new NdsAccordion(container));
        });
    }

    // Register a freshly constructed instance on its root. Stamps only successful
    // constructions — buttons that render late stay eligible for the next
    // init(). The backref lands synchronously so an init in the same tick sees
    // it; the marker is deferred by one rAF so the browser commits
    // _setupInitialState's state change in a paint where the CSS gate
    // (.nds-accordion:not([data-nds-accordion-initialized])) still applies,
    // suppressing the init-time animation. The timer races the rAF: a hidden
    // tab runs no rAF, and the stamp also releases the skeleton.
    function activate(container, instance) {
        if (!instance._valid) return;
        container.ndsAccordion = instance;
        let stamped = false;
        const stamp = () => {
            // A destroy() in between owns the root now.
            if (stamped || container.ndsAccordion !== instance) return;
            stamped = true;
            container.setAttribute('data-nds-accordion-initialized', 'true');
        };
        requestAnimationFrame(stamp);
        // Hidden only: on a busy visible page the timer could beat the first paint.
        if (document.hidden) setTimeout(stamp, 100);
    }

    // Assigned at module eval so the loader's lazy stub resolves.
    NDS.Accordion = {
        init: setupAccordions,
        // Reuse a live controller rather than building a second one on the same
        // root: both would bind a click listener to every button, so one click
        // toggles twice — open then straight back closed. Registering here also
        // lets a later init() find the instance instead of duplicating it.
        create: (container) => {
            container = NDS.resolveElement(container);
            if (!container) return null;
            if (container.ndsAccordion) return container.ndsAccordion;
            const instance = new NdsAccordion(container);
            activate(container, instance);
            return instance._valid ? instance : null;
        },
        destroy: (container) => NDS.resolveElement(container)?.ndsAccordion?.destroy(),
    };
})();

