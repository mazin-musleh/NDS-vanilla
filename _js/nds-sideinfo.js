/* NDS.Sideinfo — public surface
 * Rides: (none — base component)
 * Methods:
 *   NDS.Sideinfo.init()              scan + initialize .nds-sideinfo
 *   NDS.Sideinfo.create(el)           instance one card
 *   NDS.Sideinfo.destroy(el)          tear one down — the NDS.init.destroy entry point
 *   instance.destroy()
 * Events:
 *   (none)
 * Hooks:
 *   (none — class-driven: .nds-sideinfo on the card, plus .nds-sticky / .nds-sticky-sm / .nds-sticky-md to opt into sticky.
 *    The component writes --nds-sideinfo-top on the card for the hero alignment)
 * Gotchas:
 *   - Alignment to the hero only runs when the page has a .nds-hero-section.nds-aside and
 *     the viewport is desktop-width. Otherwise the card just follows content start.
 *     A hero swapped or added later is followed.
 *   - The sticky classes are REMOVED automatically while the card is taller than the viewport,
 *     and restored when it fits again — do not treat the class as fixed. Classes the page writes later count.
 *   - Beside a side menu it stacks when its section is under 900px, at any screen width (a container query).
 *   - The instance lives on the element as el.ndsSideinfo.
 */

(function () {
    'use strict';

    // ==============================================
    // MAIN CLASS
    // ==============================================

    const STICKY_CLASSES = Object.freeze(['nds-sticky', 'nds-sticky-sm', 'nds-sticky-md']);
    const HERO_SELECTOR = '.nds-hero-section.nds-aside';

    class NdsSideinfo {
        constructor(element) {
            this._sideInfo = element;
            this.abortController = new AbortController();
            this._stickyClasses = [];       // the ones the page wrote
            this._isUnpinned = false;       // true while the script holds them off
            this._offsAbove = new Map();    // the hero and what sits above the row → its unsubscribe

            // A sideinfo without a hero is a valid plain sticky-aside config. Only the parent is required.
            if (!element.parentElement) {
                console.warn('NDS Sideinfo: parent element not found');
                return;
            }

            this._valid = true;
            this.init();
        }

        init() {
            // The first measurement runs from the ResizeObserver first deliveries, after layout:
            // here it would force a reflow during the component-init burst.
            this._watchAbove();
            this._setupResize();
            this._setupPageChanges();
            this._setupLateRecompute();
            this._sideInfo.setAttribute('data-nds-sideinfo-initialized', 'true');
        }

        _sync() {
            if (this.abortController.signal.aborted) return;
            this._syncPosition();
            this._syncStickyState();
        }

        // Sticky breaks down when the side info is taller than the viewport
        // (the user can never scroll past it). Drop the modifier in that case
        // and let normal flow handle it; restore when it fits again.
        _syncStickyState() {
            const { classList } = this._sideInfo;
            const written = STICKY_CLASSES.filter(className => classList.contains(className));
            // While they are held off, a class on the element is one the page wrote again.
            if (!this._isUnpinned || written.length) this._stickyClasses = written;
            else classList.add(...this._stickyClasses); // the strip is shorter pinned than not: always measure it pinned

            if (this._stickyClasses.length) {
                const { position, top, transform } = getComputedStyle(this._sideInfo);
                // Beside the title pulls the card up with a transform: the pinned spot is top + that shift.
                const pinnedTop = (parseFloat(top) || 0) + (transform === 'none' ? 0 : new DOMMatrix(transform).m42);
                this._isUnpinned = position === 'sticky' && this._sideInfo.offsetHeight + pinnedTop > document.documentElement.clientHeight;
                if (this._isUnpinned) classList.remove(...this._stickyClasses);
            }
            this._syncedClassName = this._sideInfo.className;
        }

        // The hero the CSS pairs with this column; one elsewhere on the page only when that spot has none.
        _findHero() {
            const beside = this._sideInfo.closest('.nds-content-layout')?.previousElementSibling;
            return beside?.matches(HERO_SELECTOR) ? beside : document.querySelector(HERO_SELECTOR);
        }

        _syncPosition() {
            const { style, parentElement } = this._sideInfo;
            const hero = this._findHero();
            // Without a hero aside, or below desktop, CSS doesn't read the var.
            if (!hero || !window.matchMedia(NDS.breakpoints.desktop).matches) {
                style.removeProperty('--nds-sideinfo-top');
                return;
            }
            // A hidden box measures 0: keep the last offset, showing it runs this again.
            if (!parentElement?.getClientRects().length || !hero.getClientRects().length) return;

            const offset = `${hero.getBoundingClientRect().top - parentElement.getBoundingClientRect().top}px`;
            if (style.getPropertyValue('--nds-sideinfo-top') !== offset) style.setProperty('--nds-sideinfo-top', offset);
        }

        // The hero and every element between it and the row move the column when they resize.
        // Not the layout itself: the offset changes its height, which raises the ResizeObserver loop error.
        _watchAbove() {
            const hero = this._findHero();
            const above = new Set();
            if (hero) {
                above.add(hero);
                const layout = this._sideInfo.closest('.nds-content-layout');
                for (let el = this._sideInfo.parentElement; layout && el && el !== layout; el = el.parentElement) {
                    for (let sibling = el.previousElementSibling; sibling; sibling = sibling.previousElementSibling) above.add(sibling);
                }
            }
            this._offsAbove.forEach((off, el) => {
                if (above.has(el)) return;
                off();
                this._offsAbove.delete(el);
            });
            above.forEach(el => {
                if (!this._offsAbove.has(el)) this._offsAbove.set(el, NDS.onElementResize(el, () => this._sync()));
            });
        }

        _setupResize() {
            this._offResize = NDS.onResize(() => this._sync());
            // Its own size: content that grows, and a hidden column that shows.
            this._offContentResize = NDS.onElementResize(this._sideInfo, () => this._sync());
        }

        // A framework swaps the hero, adds a notice above the row, or writes the classes again.
        _setupPageChanges() {
            const refresh = NDS.throttleToFrame(() => {
                if (this.abortController.signal.aborted) return;
                this._watchAbove();
                this._sync();
            });
            this._offChildrenChange = NDS.onChildrenChange('*', parents => {
                if (parents.some(parent => parent !== this._sideInfo && parent.contains(this._sideInfo))) refresh();
            });
            this._offHeroClass = NDS.onAttributeChange('.nds-hero-section', ['class'], refresh);
            this._offClass = NDS.onAttributeChange('.nds-sideinfo', ['class'], () => {
                // The script's own writes land here too.
                if (this._sideInfo.className !== this._syncedClassName) refresh();
            });
        }

        // One-shot recomputes after font swap and image load finish,
        // covering CLS sources that don't change the hero's own box size.
        _setupLateRecompute() {
            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(() => this._sync());
            }
            if (document.readyState !== 'complete') {
                window.addEventListener('load', () => this._sync(), { once: true, signal: this.abortController.signal });
            }
        }

        // ==============================================
        // CLEANUP
        // ==============================================

        destroy() {
            this.abortController.abort();
            this._sideInfo.removeAttribute('data-nds-sideinfo-initialized');
            this._sideInfo.style.removeProperty('--nds-sideinfo-top');
            if (this._isUnpinned) this._sideInfo.classList.add(...this._stickyClasses);

            this._offsAbove.forEach(off => off());
            this._offsAbove.clear();
            this._offResize?.();
            this._offContentResize?.();
            this._offChildrenChange?.();
            this._offHeroClass?.();
            this._offClass?.();
            // A surviving backref hands the next create() a dead instance.
            if (this._sideInfo.ndsSideinfo === this) delete this._sideInfo.ndsSideinfo;
        }
    }

    // ==============================================
    // GLOBAL API
    // ==============================================

    function setupSideinfos() {
        const sideInfoElements = document.querySelectorAll('.nds-sideinfo');
        sideInfoElements.forEach(element => {
            if (element.closest('code')) return;
            if (!element.hasAttribute('data-nds-sideinfo-initialized')) {
                const instance = new NdsSideinfo(element);
                // Expando only on successful construction (sentinel is stamped post-guard by init()).
                if (instance._valid) element.ndsSideinfo = instance;
            }
        });
    }

    // Export to window
    NDS.Sideinfo = {
        init: setupSideinfos,
        create: (element) => {
            element = NDS.resolveElement(element);
            if (!element) return null;
            if (element.ndsSideinfo) return element.ndsSideinfo;
            const instance = new NdsSideinfo(element);
            if (!instance._valid) return null;
            element.ndsSideinfo = instance;
            return instance;
        },
        destroy: (element) => NDS.resolveElement(element)?.ndsSideinfo?.destroy()
    };

})();
