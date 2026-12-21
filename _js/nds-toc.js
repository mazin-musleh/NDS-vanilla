/* NDS.Toc — public surface
 * Rides: nds-drawer (the list itself is a .nds-drawer, so expand/collapse and the
 *        responsive open rules come from there)
 * Requires:
 *   .nds-toc:not([data-toc-source]) needs li a[href^="#"] — the TOC has no entries
 *   .nds-toc[data-toc-source] needs .nds-drawer-list — the list is not built
 * Methods:
 *   NDS.Toc.init()              scan + initialize .nds-toc
 *   NDS.Toc.create(el)           instance one table of contents — null when no link has a
 *                                target; the live one if started
 *   NDS.Toc.destroy(el)          tear one down — the NDS.init.destroy entry point
 *   instance.refresh()           re-pick the active entry now
 *   instance.destroy()
 * Events:
 *   (none)
 * Hooks:
 *   data-toc-source   selector of the container to read headings from. Set it and the
 *                     list is BUILT from those headings
 *   data-toc-levels   which levels to include, default "h2,h3,h4"
 * Gotchas:
 *   - With data-toc-source the authored list is REPLACED, and a heading with no id gets
 *     a slug written onto it so the anchor resolves.
 *   - The scrollspy owns the active state: any data-state="active" you author is cleared
 *     at init.
 *   - A link click scrolls manually so the heading lands below the sticky nav, and
 *     replaces the URL hash without a history entry.
 *   - Headings inside a scrolling box (a panel or modal body) track and scroll that box,
 *     with the box's top in place of the nav.
 *   - The instance lives on the element as el.ndsToc.
 */

(function () {
    'use strict';

    // checkVisibility sees content-visibility: hidden (until-found); a box count does not.
    const isShown = (el) => el.checkVisibility?.() ?? el.getClientRects().length > 0;

    class NdsToc {
        constructor(toc) {
            this._toc = toc;
            this._renderList();
            this._links = Array.from(toc.querySelectorAll('a[href^="#"]'));
            this._entries = this._links
                .map(link => {
                    const id = link.getAttribute('href').slice(1);
                    const target = id ? this._findTarget(id) : null;
                    const item = link.closest('li');
                    return target && item ? { link, li: item, target } : null;
                })
                .filter(Boolean);

            // Stamp even with no entries — the pre-init skeleton (_toc.scss)
            // keys on the stamp and must release either way.
            if (!this._entries.length) {
                toc.setAttribute('data-nds-toc-initialized', 'true');
                return;
            }

            this._active = null;
            this._box = null;
            this._valid = true;
            this.init();
        }

        // As written first, so an id with a % in it works; then decoded, as a CMS writes an Arabic id.
        _findTarget(id) {
            const target = document.getElementById(id);
            if (target) return target;
            try { return document.getElementById(decodeURIComponent(id)); } catch { return null; }
        }

        // Auto-populate the drawer list from headings in a source container
        // when `data-toc-source` is set. `data-toc-levels` (default "h2,h3,h4")
        // chooses which heading levels to include; missing IDs are slugified
        // from the heading's text so anchors resolve.
        _renderList() {
            const sourceSelector = this._toc.dataset.tocSource;
            if (!sourceSelector) return;

            const source = document.querySelector(sourceSelector);
            const list = this._toc.querySelector('.nds-drawer-list');
            if (!source || !list) return;

            const levels = (this._toc.dataset.tocLevels || 'h2,h3,h4')
                .split(',').map(level => level.trim()).filter(Boolean);
            const headings = Array.from(source.querySelectorAll(levels.join(',')));
            // Before the return: a rebuild for an article with no headings must not keep the last one's links.
            list.replaceChildren();
            if (!headings.length) return;

            // Smallest level, not the first heading's: a shallower heading later would go negative and drop the rest.
            const minLevel = Math.min(...headings.map(heading => parseInt(heading.tagName[1], 10)));
            // Stack indexed by depth — stack[0] is the root <ul>, stack[1] is
            // the <ul> nested in the most recent top-level <li>, and so on.
            const stack = [list];

            for (const heading of headings) {
                if (!heading.id) {
                    // Two headings with one text need two ids, or both links go to the first.
                    const base = this._slugify(heading.textContent);
                    let id = base;
                    for (let suffix = 2; document.getElementById(id); suffix++) id = base + '-' + suffix;
                    heading.id = id;
                }

                let depth = parseInt(heading.tagName[1], 10) - minLevel;
                stack.length = depth + 1;
                // A skipped level (h2 then h4, or an h3 before any h2) nests under the nearest heading above.
                while (!stack[depth] && !stack[depth - 1]?.lastElementChild) depth--;
                stack.length = depth + 1;

                if (!stack[depth]) {
                    const ul = document.createElement('ul');
                    stack[depth - 1].lastElementChild.appendChild(ul);
                    stack[depth] = ul;
                }

                stack[depth].appendChild(this._buildItem(heading));
            }
        }

        _buildItem(heading) {
            const item = document.createElement('li');
            const link = document.createElement('a');
            link.href = `#${heading.id}`;
            link.className = 'nds-btn nds-subtle nds-indicator';
            const label = document.createElement('span');
            label.className = 'nds-label nds-truncate';
            label.textContent = heading.textContent.trim();
            link.appendChild(label);
            item.appendChild(link);
            return item;
        }

        // Keep Arabic/Latin letters and digits, collapse everything else to '-'.
        _slugify(text) {
            return text.trim().toLowerCase()
                .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
                .replace(/^-+|-+$/g, '') || 'section';
        }

        init() {
            this._handleClick = this._handleClick.bind(this);
            this.refresh = this.refresh.bind(this);
            this.abortController = new AbortController();
            const { signal } = this.abortController;

            // Drop any static active state so the scrollspy is the single source of truth.
            this._entries.forEach(e => {
                NDS.state.remove(e.li, 'active');
                NDS.state.remove(e.link, 'active');
            });

            this._links.forEach(link => link.addEventListener('click', this._handleClick, { signal }));

            // Scroll + resize both change which section is at the top;
            // throttleToFrame keeps the scroll handler off the layout thread.
            // Capture sees element scrolls too: the headings may scroll in a panel or a modal, not the page.
            const onScroll = NDS.throttleToFrame(this.refresh);
            document.addEventListener('scroll', (e) => {
                // The page counts even with the first heading gone from it: the others still track.
                if (e.target === document || e.target.contains(this._entries[0].target)) onScroll();
            }, { capture: true, passive: true, signal });
            // Pooled handle takes no signal — bridge it onto the same teardown.
            const offResize = NDS.onResize(this.refresh);
            signal.addEventListener('abort', offResize);

            // The first highlight pass measures heading positions
            // (getBoundingClientRect + nav.offsetHeight). Deferring it to an
            // idle slot keeps that read out of the component-init burst, where
            // the DOM is dirty and the read would force a synchronous reflow.
            // The scrollspy itself is already live via the scroll listener.
            NDS.onIdle(() => {
                if (this.abortController.signal.aborted) return; // destroyed while waiting: no marks on a dead instance
                this.refresh();
            }, 2000);
            this._toc.setAttribute('data-nds-toc-initialized', 'true');
        }

        // Top of the scroll area (the live nav height, or the scrolling box's top) + breathing
        // room, in viewport px. Scrollspy threshold and click scroll-to share this offset so
        // clicking a link lands on the exact line where the section becomes "active".
        _getNavOffset() {
            if (this._box) return this._box.getBoundingClientRect().top + 40;
            const nav = document.querySelector('.nds-main-nav');
            return (nav ? nav.offsetHeight : 0) + 40;
        }

        // Nearest ancestor that scrolls the headings, or null for the page. Looked up on each read, not
        // taken from the scroll event: the page, or an outer box, can scroll around it.
        _findBox() {
            for (let el = this._entries[0].target.parentElement; el && el !== document.body; el = el.parentElement) {
                const overflow = getComputedStyle(el).overflowY;
                if ((overflow === 'auto' || overflow === 'scroll') && el.scrollHeight > el.clientHeight) return el;
            }
            return null;
        }

        // Pick the last entry whose section top has crossed the nav band.
        // 1px tolerance absorbs sub-pixel rounding from smooth scroll so a
        // just-landed heading still counts as "reached". Null until the first
        // heading is actually reached — on mobile the TOC sits ABOVE the content,
        // so defaulting to entry[0] highlighted a section still off-screen.
        _findActive() {
            const threshold = this._getNavOffset() + 1;
            let active = null;
            for (const e of this._entries) {
                // A heading in a closed tab reads a false top: hidden has no box, until-found a 0-height one.
                if (!isShown(e.target)) continue;
                if (e.target.getBoundingClientRect().top <= threshold) {
                    active = e;
                } else {
                    break;
                }
            }
            return active;
        }

        _setActive(entry) {
            if (this._active === entry) return;
            if (this._active) {
                NDS.state.remove(this._active.li, 'active');
                NDS.state.remove(this._active.link, 'active');
                NDS.aria.current(this._active.link, null);
            }
            this._active = entry;
            if (entry) {
                NDS.state.add(entry.li, 'active');
                NDS.state.add(entry.link, 'active');
                // The section in view, not a page: "true", not "page".
                NDS.aria.current(entry.link, 'true');
            }
        }

        refresh() {
            this._box = this._findBox();
            this._setActive(this._findActive());
        }

        // Click sets the active state immediately, then manually scrolls so
        // the target lands at _getNavOffset below the viewport top.
        _handleClick(e) {
            // A new tab, a new window or a download: the browser's click.
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
            const link = e.currentTarget;
            const entry = this._entries.find(x => x.link === link);
            // Closed tab: the default jump opens an until-found panel (beforematch).
            if (!entry || !isShown(entry.target)) return;

            e.preventDefault();
            this._setActive(entry);

            this._box = this._findBox();
            const top = entry.target.getBoundingClientRect().top - this._getNavOffset();
            (this._box || window).scrollBy({ top, behavior: NDS.prefersReducedMotion ? 'auto' : 'smooth' });
            // A router keeps its state. A srcdoc frame has no address: the browser throws on the write.
            // The page's own path: a <base href> would resolve a bare #id against the site root.
            if (location.protocol !== 'about:') history.replaceState(history.state, '', location.pathname + location.search + link.hash);
        }

        destroy() {
            this.abortController?.abort();
            // The current-section mark is measured: a re-create marks it again.
            this._setActive(null);
            // The init stamp stays: without it the links paint as the loading skeleton.
            // A surviving backref would hand create() this dead instance.
            if (this._toc.ndsToc === this) delete this._toc.ndsToc;
        }
    }

    function setupComponents() {
        document.querySelectorAll('.nds-toc').forEach(toc => {
            if (toc.closest('code')) return;
            // The instance, not the stamp: an empty TOC is stamped to release its skeleton,
            // and builds on a later refresh once its headings arrive.
            if (toc.ndsToc) return;
            const instance = new NdsToc(toc);
            // Expando only on successful construction (sentinel is stamped post-guard by init()).
            if (instance._valid) toc.ndsToc = instance;
        });
    }

    NDS.Toc = {
        init: setupComponents,
        create: (el) => {
            el = NDS.resolveElement(el);
            if (!el) return null;
            if (el.ndsToc) return el.ndsToc;
            const instance = new NdsToc(el);
            if (!instance._valid) return null;
            el.ndsToc = instance;
            return instance;
        },
        destroy: (el) => NDS.resolveElement(el)?.ndsToc?.destroy()
    };

})();
