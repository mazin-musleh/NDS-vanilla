/* NDS.Tooltip — public surface
 * Rides: nds-popup (where it fits beside the trigger, and putting it there)
 * Methods:
 *   NDS.Tooltip.init()              scan + initialize .nds-tooltip
 *   NDS.Tooltip.create(el)           instance one tooltip
 *   NDS.Tooltip.destroy(el)          undo create(): the markup it built and the attributes it wrote go
 *   instance.open() / .close()       show or hide the balloon
 *   instance.balloon                 the balloon element, read-only
 *   instance.destroy()               detach and un-stamp
 * Events (bubble from the .nds-tooltip):
 *   nds:tooltip:opened   detail {tooltip, trigger, balloon, isOpen}
 *   nds:tooltip:closed   detail {tooltip, trigger, balloon, isOpen}
 * Hooks:
 *   data-tooltip-title · data-tooltip-message   build the balloon from attributes
 *   title                                       fallback message when data-tooltip-message
 *                                               is absent; stripped at init, balloon built
 *                                               on first open when it only repeats the name
 *   data-tooltip-status                         chip status; none = the help look (CSS)
 *   data-position="start|end"                   the balloon beside the trigger, on that
 *                                               inline side; the other side when it does not fit
 *   data-tooltip-hover                          opt in to hover; the value is the open
 *                                               delay in ms (bare attribute = 120). On a text
 *                                               term a click opens at once and a tap toggles;
 *                                               on a link/button both run the action and
 *                                               close the balloon, or cancel the wait
 *   written by the component: data-position-vertical="top" on the root and the balloon
 *                             when the balloon flips above the trigger;
 *                             data-position-horizontal="left|right" with data-position
 * Gotchas:
 *   - Two ways to author it: write .nds-tooltip-trigger + .nds-tooltip-balloon yourself,
 *     or give the root data-tooltip-title / data-tooltip-message and let the component
 *     build the missing parts. Markup you wrote always wins.
 *   - Only ONE tooltip is open at a time; opening one closes the other.
 *   - While open the balloon is a [popover] in the top layer: nothing clips it, and it
 *     stays inside the tooltip root in the DOM.
 *   - The instance lives on the root as el.ndsTooltip.
 *   - A title-sourced balloon that only repeats the name does not exist until the first open — query
 *     .nds-tooltip-balloon after nds:tooltip:opened, not at init.
 */
/**
 * NDS Tooltip Component
 * Viewport-aware tooltip in the top layer. Click the trigger to toggle;
 * click outside or Escape to dismiss. Where CSS anchors work it stays on its trigger through
 * a scroll and closes when the trigger leaves view; elsewhere a scroll dismisses it.
 *
 * Markup modes:
 *   - Explicit: author writes out `.nds-tooltip-trigger` + `.nds-tooltip-balloon`.
 *   - Declarative: author adds `data-tooltip-title` and/or `data-tooltip-message`
 *     to `.nds-tooltip`; JS generates the trigger chip and balloon contents.
 *     Optional `data-tooltip-status` sets the chip status; none = the help look.
 *     Any existing `.nds-tooltip-trigger` or `.nds-tooltip-balloon` child is
 *     kept as-is; only missing parts are generated.
 */

(function() {
    'use strict';

    // English defaults; the assets/i18n/{lang}.json pack overrides them.
    const strings = NDS.i18n.getStrings('tooltip', {
        more_info: 'More info',
    });

    const { add: addState, remove: removeState } = NDS.state;

    // Only one tooltip is open at a time — track it module-locally so open()
    // doesn't need to sweep the DOM by attribute selector.
    let openTooltip = null;

    // Leading icon chip, shared by the auto trigger and a titled balloon.
    function buildChip(status) {
        const wrap = document.createElement('span');
        wrap.className = 'nds-feedback nds-sm';
        if (status) NDS.status.set(wrap, status);
        const icon = document.createElement('span');
        icon.className = 'nds-feedback-icon';
        const i = document.createElement('i');
        i.className = 'nds-icon';
        NDS.aria.hidden(i, true);
        icon.appendChild(i);
        wrap.appendChild(icon);
        return wrap;
    }

    class NdsTooltip {
        constructor(root) {
            this._root = root;
            if (root.hasAttribute('data-nds-tooltip-initialized')) return;

            // What this writes on the author's markup, taken back in reverse by destroy().
            this._undo = [];
            this._setupMarkup();

            this._trigger = root.querySelector('.nds-tooltip-trigger') || root;
            this.balloon = root.querySelector('.nds-tooltip-balloon');

            if (!this.balloon && !this._lazyBalloon) {
                console.warn('NDS Tooltip: no .nds-tooltip-balloon and no data-tooltip-title/message to build one');
                this._unstamp();
                return;
            }

            this._isOpen = false;
            this._offScroll = null;
            // Two lifetimes: abortController holds the trigger listeners until destroy();
            // openAbortController holds the document and window listeners of one open, aborted by close().
            this.abortController = new AbortController();
            this.openAbortController = null;

            this.init();
        }

        /** Build trigger chip and/or balloon from `data-tooltip-*` attrs
         *  when they're missing in source. Existing markup wins.
         *
         *  When the root has its own content (e.g. `<span class="nds-tooltip">
         *  National ID</span>`), that content IS the trigger — no chip is
         *  inserted. Only an empty root gets the auto-generated chip button.
         *
         *  A balloon whose `title` only repeats the name is built on first open: the
         *  control names itself, so a row of icon buttons would otherwise hold
         *  a hidden balloon each from init. Authored data-tooltip-* text builds
         *  now — assistive tech reads the hidden balloon as the trigger's
         *  description before it ever opens.
         */
        _setupMarkup() {
            // `title` opt-in: with no data-tooltip-message the native title is
            // the message. Stripped so it can't double up with the balloon
            // (native covers the pre-init gap).
            const nativeTitle = this._root.getAttribute('title');
            const fromTitle = !!nativeTitle && !this._root.dataset.tooltipMessage;
            if (fromTitle) {
                this._root.dataset.tooltipMessage = nativeTitle;
                this._root.removeAttribute('title');
                this._undo.push(() => { this._root.setAttribute('title', nativeTitle); delete this._root.dataset.tooltipMessage; });
                // A marked title may still be English (pack past its cap): its marker follows the words.
                this._messageRef = this._root.getAttribute('data-i18n-title');
                // The title was the control's only name — keep it as one.
                if (!this._root.hasAttribute('aria-label') && !this._root.hasAttribute('aria-labelledby')
                    && !this._root.textContent.trim()) {
                    NDS.aria.label(this._root, nativeTitle);
                    if (this._messageRef) this._root.setAttribute('data-i18n-aria-label', this._messageRef);
                    this._undo.push(() => { this._root.removeAttribute('aria-label'); this._root.removeAttribute('data-i18n-aria-label'); });
                }
            }

            const { tooltipTitle: title, tooltipMessage: message } = this._root.dataset;
            if (!title && !message) return;

            const hasTrigger = this._root.querySelector('.nds-tooltip-trigger');
            const hasBalloon = this._root.querySelector('.nds-tooltip-balloon');

            // Any non-whitespace child (text or element, excluding the balloon
            // we may be about to skip) means the root itself is the trigger.
            const hasOwnContent = Array.from(this._root.childNodes).some(node => {
                if (node.nodeType === Node.TEXT_NODE) return node.nodeValue.trim().length > 0;
                if (node.nodeType === Node.ELEMENT_NODE) return !node.matches('.nds-tooltip-balloon');
                return false;
            });

            // Only generate a chip trigger when root is empty AND has no
            // explicit `.nds-tooltip-trigger` already.
            if (!hasTrigger && !hasOwnContent) {
                const trigger = document.createElement('button');
                trigger.type = 'button';
                trigger.className = 'nds-tooltip-trigger';
                if (title) NDS.aria.label(trigger, title); else strings.set(trigger, 'aria-label', 'more_info');
                trigger.appendChild(buildChip(this._root.dataset.tooltipStatus));
                this._root.prepend(trigger);
                this._undo.push(() => trigger.remove());
            }

            if (hasBalloon) return;
            // A title that says more than the name is a description, so it is built now, for a screen reader.
            if (fromTitle && this._isHelpTheName(this._root)) this._lazyBalloon = true;
            else this._root.appendChild(this._buildBalloon());
        }

        _buildBalloon() {
            const { tooltipTitle: title, tooltipMessage: message, tooltipStatus } = this._root.dataset;
            const balloon = document.createElement('div');
            balloon.className = 'nds-tooltip-balloon';
            balloon.hidden = true;
            this._undo.push(() => balloon.remove());

            // Leading icon chip only when there's also a title — a pure
            // message-only tooltip stays clean (just the text).
            if (title) balloon.appendChild(buildChip(tooltipStatus));

            const body = document.createElement('span');
            body.className = 'nds-tooltip-body';
            if (title) {
                const titleEl = document.createElement('span');
                titleEl.className = 'nds-tooltip-title';
                titleEl.textContent = title;
                body.appendChild(titleEl);
            }
            if (message) {
                const messageEl = document.createElement('p');
                messageEl.className = 'nds-tooltip-message';
                messageEl.textContent = message;
                if (this._messageRef) messageEl.setAttribute('data-i18n', this._messageRef);
                body.appendChild(messageEl);
            }
            balloon.appendChild(body);
            return balloon;
        }

        // ARIA and, in hover mode, the grace listeners that keep the balloon
        // open while the pointer crosses into it. Runs at init for an existing
        // balloon and on first open for a lazy one.
        _adoptBalloon(balloon) {
            this.balloon = balloon;
            // An authored balloon gets its own attributes back; a built one leaves whole.
            const had = ['role', 'popover', 'id', 'aria-hidden'].filter((attribute) => balloon.hasAttribute(attribute));
            const style = balloon.getAttribute('style');   // open() places it inline
            this._undo.push(() => {
                ['role', 'popover', 'id', 'aria-hidden'].forEach((attribute) => { if (!had.includes(attribute)) balloon.removeAttribute(attribute); });
                if (style === null) balloon.removeAttribute('style'); else balloon.setAttribute('style', style);
            });
            balloon.setAttribute('role', 'tooltip');
            balloon.setAttribute('popover', 'manual');
            balloon.id = this._balloonId;
            // Inside its own trigger the open balloon would join the trigger's name and be read twice. Hidden,
            // it is still the description.
            if (this._trigger === this._root && !balloon.querySelector(NDS.focusableSel)) NDS.aria.hidden(balloon, true);
            const { signal } = this.abortController;
            // Something else hid the balloon (a closing modal): close with it, so the state follows.
            balloon.addEventListener('toggle', (e) => { if (e.newState === 'closed' && this._isOpen) this.close(); }, { signal });
            if (!this._hoverMode) return;
            balloon.addEventListener('pointerenter', (e) => {
                if (e.pointerType === 'mouse') clearTimeout(this._hoverTimer);
            }, { signal });
            balloon.addEventListener('pointerleave', this._hoverClose, { signal });
        }

        init() {
            // Hover mode is OPT-IN via data-tooltip-hover on the root; the
            // value is the open delay in ms (bare attr = 120) — a pointer-
            // intent filter only; keyboard focus and touch tap always open
            // immediately. Default stays click-toggle.
            this._hoverMode = this._root.hasAttribute('data-tooltip-hover');
            // Reserved now so aria-describedby holds whether the balloon
            // exists yet or is built on first open.
            const id = this._balloonId = (this.balloon && this.balloon.id) || NDS.getUniqueId('nds-tooltip-');

            this._isTextTrigger = !this._trigger.matches('a, button, input, select, textarea');
            // Help that is the name is not the description too: it would be read twice.
            const isNamedByHelp = this._isTextTrigger ? this._nameByHelp() : this._isHelpTheName(this._trigger);
            const existing = this._trigger.getAttribute('aria-describedby');
            if (!isNamedByHelp && (!existing || !existing.split(/\s+/).includes(id))) {
                this._trigger.setAttribute('aria-describedby',
                    existing ? `${existing} ${id}` : id);
                this._undo.push(() => {
                    const rest = (this._trigger.getAttribute('aria-describedby') || '').split(/\s+/).filter((token) => token && token !== id);
                    rest.length ? this._trigger.setAttribute('aria-describedby', rest.join(' ')) : this._trigger.removeAttribute('aria-describedby');
                });
            }

            // A text trigger (span root) has no native activation — Enter/Space
            // are handled in _addEventListeners().
            if (this._isTextTrigger && !this._trigger.hasAttribute('tabindex')) {
                this._trigger.setAttribute('tabindex', '0');
                this._undo.push(() => this._trigger.removeAttribute('tabindex'));
            }
            // A hover tooltip around a control of its own (a wrapped button) is no button itself.
            if (this._isTextTrigger && !this._trigger.hasAttribute('role') && !(this._hoverMode && this._hasOwnControl())) {
                this._trigger.setAttribute('role', 'button');
                this._undo.push(() => this._trigger.removeAttribute('role'));
            }
            // A link/button root owns its data-state (a nav toggle's open look),
            // so the balloon's open stamp stays off it there.
            this._rootIsControl = this._trigger === this._root && !this._isTextTrigger;

            this._addEventListeners();
            if (this.balloon) this._adoptBalloon(this.balloon);

            this._root.ndsTooltip = this;
            this._root.setAttribute('data-nds-tooltip-initialized', 'true');
        }

        // An icon button's tooltip often shows its name and nothing more.
        _isHelpTheName(trigger) {
            const { tooltipTitle: title, tooltipMessage: message } = this._root.dataset;
            const clean = (text) => (text || '').replace(/\s+/g, ' ').trim();
            // ponytail: a name from aria-labelledby is not read, so its help may repeat it.
            return !title && !trigger.hasAttribute('aria-labelledby') && clean(message) !== ''
                && clean(message) === clean(trigger.getAttribute('aria-label') || trigger.textContent.replace(this.balloon?.textContent || '', ''));
        }

        // A trigger with nothing to read (a color dot, an icon) takes the help as its name.
        _nameByHelp() {
            const trigger = this._trigger, { tooltipTitle: title, tooltipMessage: message } = this._root.dataset;
            const isNamed = trigger.matches('[aria-label], [aria-labelledby]') || trigger.querySelector('img[alt]:not([alt=""]), [aria-label]')
                || trigger.textContent.replace(trigger.contains(this.balloon) ? this.balloon.textContent : '', '').trim();
            const help = [title, message].filter(Boolean).join('. ');
            if (isNamed || !help) return false;
            NDS.aria.label(trigger, help);
            this._undo.push(() => trigger.removeAttribute('aria-label'));
            return true;
        }

        _hasOwnControl() {
            return Array.from(this._trigger.querySelectorAll(NDS.focusableSel)).some((el) => !this.balloon?.contains(el));
        }

        // Asked for by a press, not by hover or focus: a screen reader hears the text, as nothing else changes for it.
        _openByPress() {
            this.open();
            NDS.announce(this.balloon.innerText.replace(/\s+/g, ' ').trim());
        }

        // A trigger that also opens a menu: the balloon would cover the open menu's first item.
        _hasOpenMenu() {
            const menu = this._trigger.closest('.nds-dropmenu')?.ndsDropmenu;
            return !!menu && menu.isOpen && menu.trigger === this._trigger;
        }

        _addEventListeners() {
            const { signal } = this.abortController;

            if (this._hoverMode) {
                // Mouse: hover owns the balloon. The grace timer lets the pointer
                // travel from trigger into the adjacent balloon.
                // One timer serves both directions — a pending delayed open and a
                // pending grace close are mutually exclusive.
                const openUnlessMenu = () => { if (!this._hasOpenMenu()) this.open(); };
                const hoverOpen = (e) => {
                    if (e.pointerType !== 'mouse') return;
                    clearTimeout(this._hoverTimer);
                    if (this._isOpen) return;
                    // Read per hover, so a script may change the delay.
                    const delay = parseInt(this._root.dataset.tooltipHover, 10);
                    const wait = Number.isNaN(delay) ? 120 : delay;
                    if (wait) this._hoverTimer = setTimeout(openUnlessMenu, wait);
                    else openUnlessMenu();
                };
                this._hoverClose = (e) => {
                    if (e.pointerType !== 'mouse') return;
                    // Always clears first — this also cancels a still-pending
                    // delayed open when the pointer leaves during the wait.
                    clearTimeout(this._hoverTimer);
                    if (!this._isOpen) return;
                    this._hoverTimer = setTimeout(() => this.close(), 120);
                };
                this._trigger.addEventListener('pointerenter', hoverOpen, { signal });
                this._trigger.addEventListener('pointerleave', this._hoverClose, { signal });

                this._trigger.addEventListener('click', (e) => {
                    // Any click ends a wait still pending. On a link/button the action
                    // proceeds and the balloon gets out of its way. A text term has no
                    // action: a click shows the balloon at once and never closes it (hover
                    // may have opened it a moment ago); only a touch tap toggles.
                    clearTimeout(this._hoverTimer);
                    if (!this._isTextTrigger) { this.close(); return; }
                    if (e.pointerType !== 'touch') { this._openByPress(); return; }
                    e.preventDefault();
                    this._isOpen ? this.close() : this._openByPress();
                }, { signal });

                // Sighted keyboard users: show on visible focus, drop on blur.
                this._trigger.addEventListener('focus', () => {
                    if (this._trigger.matches(':focus-visible')) openUnlessMenu();
                }, { signal });
                this._trigger.addEventListener('blur', () => this.close(), { signal });
            } else {
                // Default: click-toggle for every input type.
                this._trigger.addEventListener('click', (e) => {
                    e.preventDefault();
                    this._isOpen ? this.close() : this._openByPress();
                }, { signal });
            }

            this._trigger.addEventListener('keydown', (e) => {
                if (!this._isTextTrigger || e.target !== this._trigger || (e.key !== 'Enter' && e.key !== ' ')) return;
                e.preventDefault();
                // Focus has opened a hover balloon already: a press closing it would take away what it asks for.
                if (this._isOpen && !this._hoverMode) this.close(); else this._openByPress();
            }, { signal });
        }

        open() {
            if (this._isOpen) return;
            if (!this.balloon) this._adoptBalloon(this._root.appendChild(this._buildBalloon()));
            // A script that wrote the trigger's text took the balloon out with it.
            else if (!this._root.contains(this.balloon)) this._root.appendChild(this.balloon);
            this._isOpen = true;

            // Only one tooltip open at a time
            if (openTooltip && openTooltip !== this) openTooltip.close();
            openTooltip = this;

            if (!this._rootIsControl) addState(this._root, 'open');
            this.balloon.hidden = false;
            // Top layer before measuring: nothing around the trigger clips or traps it there.
            NDS.setTopLayer(this.balloon, true);
            this._syncPosition();

            // The balloon is inside the root, so one containment check covers both. At CAPTURE: a menu's trigger
            // stops its click at bubble, and the click of a button whose script calls open() must not close it.
            this.openAbortController = new AbortController();
            const { signal } = this.openAbortController;
            document.addEventListener('click', (e) => {
                if (this._root.contains(e.target)) return;
                this.close();
            }, { capture: true, signal });
            // Escape closes the balloon wherever focus is (WCAG 1.4.13), and only the balloon: on window at
            // capture, before the menu, modal or panel around it reads the key as its own close.
            window.addEventListener('keydown', (e) => {
                if (e.key !== 'Escape' || NDS.isComposing(e)) return;
                // A modal that opened over the balloon keeps the key: it is what the visitor sees.
                const modal = NDS.dialog.getTop();
                if (modal && !modal.contains(this._root)) return this.close();
                e.stopPropagation();
                e.preventDefault();
                this.close();
                if (this._trigger.contains(e.target)) this._trigger.focus();
            }, { capture: true, signal });

            // Anchored, the balloon rides with its trigger through any scroll and closes once the trigger
            // leaves view (the first report is the state at open). Otherwise a scroll would leave it
            // detached, so a scroll that moves the trigger closes it; a slider that plays elsewhere does not.
            let shown = false;
            this._offScroll = this._anchored
                ? NDS.onIntersect(this._trigger, (e) => { if (e.isIntersecting) shown = true; else if (shown) this.close(); })
                : NDS.onOutsideScroll(this.balloon, (e) => { if (e.target.contains(this._trigger)) this.close(); });

            this._dispatchEvent('nds:tooltip:opened');
        }

        close() {
            if (!this._isOpen) return;
            this._isOpen = false;
            if (openTooltip === this) openTooltip = null;

            if (!this._rootIsControl) removeState(this._root, 'open');
            this.balloon.hidden = true;
            for (const el of [this._root, this.balloon]) {
                el.removeAttribute('data-position-vertical');
                el.removeAttribute('data-position-horizontal');
            }

            this.openAbortController?.abort();
            this.openAbortController = null;
            if (this._offScroll) { this._offScroll(); this._offScroll = null; }
            if (this._anchored) NDS.popup.clearPosition(this.balloon, this._trigger);
            this._anchored = false;

            NDS.setTopLayer(this.balloon, false);

            this._dispatchEvent('nds:tooltip:closed');
        }

        _syncPosition() {
            const gap = 8, pad = 8, edge = NDS.getViewportPadding(this.balloon);

            // Reset inline placement so the balloon's natural size can be
            // measured before re-placing.
            this.balloon.style.top = '';
            this.balloon.style.left = '';

            // NDS.popup.getSpace returns raw space values + topEdge using the
            // sticky mainnav as the top boundary. Clamp topEdge to the visible
            // box's top + `pad` for pages without the nav, and subtract our own
            // gap/pad from the raw space values. Recompute spaceAbove from
            // triggerRect: p.spaceAbove uses the unclamped p.topEdge.
            const placement = NDS.popup.getSpace(this._trigger, this.balloon);
            const topEdge = Math.max(placement.box.top + pad, placement.topEdge);
            const bW = placement.popupRect.width, bH = placement.popupRect.height;
            if (/^(start|end)$/.test(this._root.dataset.position)) return this._syncSidePosition(placement, gap, pad, edge, topEdge);
            const spaceBelow = placement.spaceBelow - gap - pad;
            const spaceAbove = placement.triggerRect.top - gap - topEdge;
            const flipUp = spaceBelow < bH && spaceAbove > spaceBelow;

            if (flipUp) {
                this._root.setAttribute('data-position-vertical', 'top');
                this.balloon.setAttribute('data-position-vertical', 'top');
            } else {
                this._root.removeAttribute('data-position-vertical');
                this.balloon.removeAttribute('data-position-vertical');
            }

            let top = flipUp ? placement.triggerRect.top - bH - gap : placement.triggerRect.bottom + gap;
            top = Math.max(topEdge, Math.min(top, placement.box.bottom - bH - pad));

            let left = placement.triggerRect.left + (placement.triggerRect.width / 2) - (bW / 2);
            left = Math.max(placement.box.left + edge, Math.min(left, placement.box.right - bW - edge));

            this._anchored = NDS.popup.setPosition(this.balloon, top, left, this._trigger);

            // Arrow points at the trigger center, clamped inside balloon edges
            const triggerCenterX = placement.triggerRect.left + placement.triggerRect.width / 2;
            const arrowHalf = 5;
            const arrowInlineStart = Math.max(
                12,
                Math.min(triggerCenterX - left - arrowHalf, bW - 12 - arrowHalf * 2)
            );
            this.balloon.style.setProperty('--_arrow-inline-start', `${arrowInlineStart}px`);
        }

        // Beside the trigger, vertically centred on it.
        _syncSidePosition(placement, gap, pad, edge, topEdge) {
            const { triggerRect: rect, box } = placement;
            const { width: bW, height: bH } = placement.popupRect;
            const spaceRight = box.right - edge - rect.right - gap;
            const spaceLeft = rect.left - gap - box.left - edge;
            const isRtl = getComputedStyle(this._trigger).direction === 'rtl';
            let isRight = (this._root.dataset.position === 'end') !== isRtl;
            const [want, other] = isRight ? [spaceRight, spaceLeft] : [spaceLeft, spaceRight];
            if (want < bW && other > want) isRight = !isRight;
            for (const el of [this._root, this.balloon]) el.setAttribute('data-position-horizontal', isRight ? 'right' : 'left');

            let left = isRight ? rect.right + gap : rect.left - gap - bW;
            left = Math.max(box.left + edge, Math.min(left, box.right - bW - edge));
            let top = rect.top + rect.height / 2 - bH / 2;
            top = Math.max(topEdge, Math.min(top, box.bottom - bH - pad));
            this._anchored = NDS.popup.setPosition(this.balloon, top, left, this._trigger);

            const arrowHalf = 5;
            const arrowBlockStart = Math.max(8, Math.min(rect.top + rect.height / 2 - top - arrowHalf, bH - 8 - arrowHalf * 2));
            this.balloon.style.setProperty('--_arrow-block-start', `${arrowBlockStart}px`);
        }

        _dispatchEvent(name) {
            this._root.dispatchEvent(new CustomEvent(name, {
                detail: {
                    tooltip: this._root,
                    trigger: this._trigger,
                    balloon: this.balloon,
                    isOpen: this._isOpen
                },
                bubbles: true
            }));
        }

        // Drain open-lifecycle subscriptions before tearing the instance
        // down. close() aborts openAbortController (document click, window keydown)
        // and releases this._offScroll (NDS.onOutsideScroll) and takes the balloon
        // out of the top layer. Without the close() drain, destroy-while-open would
        // strand those listeners and the pooled scroll subscriber for
        // the page lifetime.
        destroy() {
            clearTimeout(this._hoverTimer);
            if (this._isOpen) this.close();
            if (this.abortController) { this.abortController.abort(); this.abortController = null; }
            this._unstamp();
            this._root.removeAttribute('data-nds-tooltip-initialized');
            delete this._root.ndsTooltip;
        }

        _unstamp() {
            this._undo.reverse().forEach((fn) => fn());
            this._undo = [];
        }
    }

    function setupTooltips() {
        document.querySelectorAll('.nds-tooltip').forEach(el => {
            if (el.closest('code')) return;
            if (el.hasAttribute('data-nds-tooltip-initialized')) return;
            new NdsTooltip(el);
        });
    }

    NDS.Tooltip = {
        init: setupTooltips,
        // The constructor publishes el.ndsTooltip only on success → null on a bail.
        create: (el) => {
            el = NDS.resolveElement(el);
            if (!el) return null;
            if (!el.ndsTooltip) new NdsTooltip(el);
            return el.ndsTooltip || null;
        },
        destroy: (el) => NDS.resolveElement(el)?.ndsTooltip?.destroy(),
    };
})();
