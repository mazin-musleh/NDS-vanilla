/* NDS.ScrollMore — public surface
 * Rides: (none — base component)
 * Requires:
 *   .nds-scroll-more needs .nds-scroll-more-content — no overflow state
 * Methods:
 *   NDS.ScrollMore.init()                 scan + initialize .nds-scroll-more
 *   NDS.ScrollMore.create(wrapper)         initialize one wrapper
 *   NDS.ScrollMore.refresh(wrapper)        re-measure it now
 *   NDS.ScrollMore.destroy(wrapper)        detach and un-stamp
 * Events:
 *   (none — read the state the component writes, below)
 * Hooks:
 *   (none to author — markup only: .nds-scroll-more wrapping .nds-scroll-more-content,
 *    plus an optional .nds-show-more button)
 *   written by the component, on the WRAPPER: data-axis="vertical|horizontal" and
 *   data-state tokens has-more · at-start · at-end
 * Gotchas:
 *   - The axis is detected from the overflow; when both axes overflow, vertical wins.
 *   - A .nds-divider is injected before the button, so .nds-divided works without you
 *     authoring one.
 *   - One click scrolls about one viewport minus one item; a click at the end loops back
 *     to the start.
 *   - --mask-fade-distance on the content sets the edge fade the step allows for.
 *   - Content that scrolls with nothing focusable inside gets tabindex="0", so the keyboard
 *     can scroll it; an authored tabindex is left alone.
 *   - Content that changes measures again: nodes added or removed, new text, a hidden or open
 *     that flips, an image that loads, a size transition that ends. A class that changes a size
 *     with no transition needs refresh().
 */
/**
 * NDS Scroll More Component
 * General-purpose wrapper: when content overflows (vertical or horizontal),
 * applies an edge mask-fade and shows a sticky button that scrolls ~80% of
 * the visible length per click (loops to start once at end).
 * Axis is auto-detected from overflow; no axis attribute required.
 */

(function () {
    'use strict';

    const config = {
        selectors: {
            wrapper: '.nds-scroll-more',
            content: '.nds-scroll-more-content',
            btn: '.nds-show-more'
        },
        overflow: {
            hasMore: 'has-more',
            atStart: 'at-start',
            atEnd: 'at-end'
        },
        scrollThreshold: 2,
        scrollAmount: 0.8
    };

    const { add: addState, remove: removeState, has: hasState } = NDS.state;
    // Transitions that resize the content.
    const sizeProps = new Set(['height', 'max-height', 'block-size', 'grid-template-rows', 'width', 'max-width', 'inline-size']);

    // Per wrapper, set by setupElement and dropped by destroy: { content, builtDivider, abortController, offResize, isMeasured }.
    const wrapperSetups = new WeakMap();

    // Return 'vertical' | 'horizontal' | null.
    // If both axes overflow, prefer vertical (more common list case).
    function detectAxis(content, spare = { vertical: 0, horizontal: 0 }) {
        const vertical = content.scrollHeight > content.clientHeight + spare.vertical + config.scrollThreshold;
        const horizontal = content.scrollWidth > content.clientWidth + spare.horizontal + config.scrollThreshold;
        if (vertical) return 'vertical';
        if (horizontal) return 'horizontal';
        return null;
    }

    // Horizontal: scrollLeft can be negative in RTL; normalize.
    const getScrollPosition = (content, axis) => axis === 'vertical' ? content.scrollTop : Math.abs(content.scrollLeft);
    // Read max-scroll fresh each time — cached values go stale when the
    // content or viewport resizes between ResizeObserver ticks (e.g. sticky
    // nav collapse as hero leaves the viewport on sidemenu pages).
    const getMaxScroll = (content, axis) => axis === 'vertical'
        ? content.scrollHeight - content.clientHeight
        : content.scrollWidth - content.clientWidth;

    function syncEdges(wrapper, position, maxScroll) {
        const atStart = position <= config.scrollThreshold;
        const atEnd = maxScroll - position <= config.scrollThreshold;
        if (atStart) addState(wrapper, config.overflow.atStart); else removeState(wrapper, config.overflow.atStart);
        if (atEnd)   addState(wrapper, config.overflow.atEnd);   else removeState(wrapper, config.overflow.atEnd);
    }

    // A scroller with nothing focusable inside takes a tab stop (NDS.setScrollStop).
    function syncScrollStop(content, on) {
        NDS.setScrollStop(content, on && !content.querySelector(NDS.focusableSel));
    }

    // While overflowing, the button and the end padding take room the content gets back once
    // they go: without it, a wrapper that grew to fit again kept its button. None when the
    // content caps its own size, as it would not grow into the room. 100% is no cap: a tab list has it.
    const isCapped = (max) => max !== 'none' && max !== '100%';
    function getSpareRoom(wrapper, content) {
        const axis = wrapper.getAttribute('data-axis'), spare = { vertical: 0, horizontal: 0 };
        if (!axis) return spare;
        const box = getComputedStyle(wrapper), own = getComputedStyle(content);
        if (axis === 'vertical' && !isCapped(own.maxHeight)) {
            spare.vertical = wrapper.clientHeight - parseFloat(box.paddingTop) - parseFloat(box.paddingBottom) - content.offsetHeight + parseFloat(own.paddingBlockEnd);
        } else if (axis === 'horizontal' && !isCapped(own.maxWidth)) {
            spare.horizontal = wrapper.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight) - content.offsetWidth + parseFloat(own.paddingInlineEnd);
        }
        return spare;
    }

    // Reads only; returns the writes, so the pooled ResizeObserver runs every
    // wrapper's reads before any write (a write between reads forces a layout
    // per wrapper — 68ms@6.6x on a page with 34 of them).
    function measure(wrapper) {
        const content = wrapperSetups.get(wrapper)?.content || wrapper.querySelector(config.selectors.content);
        if (!content) return;
        const axis = detectAxis(content, getSpareRoom(wrapper, content));
        // resizes: the write shows or hides the button and the end padding.
        if (!axis) return wrapper.hasAttribute('data-axis') ? Object.assign(() => {
            wrapper.removeAttribute('data-axis');
            syncScrollStop(content, false);
            removeState(wrapper, config.overflow.hasMore, config.overflow.atStart, config.overflow.atEnd);
        }, { resizes: true }) : undefined;
        const position = getScrollPosition(content, axis), maxScroll = getMaxScroll(content, axis);
        return Object.assign(() => {
            wrapper.setAttribute('data-axis', axis);
            syncScrollStop(content, true);
            addState(wrapper, config.overflow.hasMore);
            syncEdges(wrapper, position, maxScroll);
        }, { resizes: wrapper.getAttribute('data-axis') !== axis });
    }

    function checkOverflow(wrapper) {
        const write = measure(wrapper);
        if (write) write();
    }

    function checkScrollPosition(wrapper) {
        const content = wrapperSetups.get(wrapper)?.content || wrapper.querySelector(config.selectors.content);
        const axis = wrapper.getAttribute('data-axis');
        if (!content || !axis) return;
        syncEdges(wrapper, getScrollPosition(content, axis), getMaxScroll(content, axis));
    }

    function scrollStep(wrapper) {
        const content = wrapperSetups.get(wrapper)?.content;
        if (!content) return;
        const axis = wrapper.getAttribute('data-axis');
        if (!axis) return;

        const atEnd = hasState(wrapper, config.overflow.atEnd);

        const isVertical = axis === 'vertical';
        const positionKey = isVertical ? 'top' : 'left';
        const position = isVertical ? content.scrollTop : content.scrollLeft;
        const size = isVertical ? content.clientHeight : content.clientWidth;
        const sign = !isVertical && NDS.isRtl ? -1 : 1;

        // Step = viewport minus one item AND the mask fade distance, so the anchor
        // item lands in the fully-opaque zone rather than under the fade.
        // Falls back to size * scrollAmount if no child or child is larger than viewport.
        const child = content.firstElementChild;
        const childSize = child
            ? (isVertical ? child.getBoundingClientRect().height : child.getBoundingClientRect().width)
            : 0;
        const fade = parseFloat(getComputedStyle(content).getPropertyValue('--mask-fade-distance')) || 0;
        const step = childSize > 0 && childSize < size
            ? Math.max(size - childSize - fade, childSize)
            : size * config.scrollAmount;

        // Clamp target to the absolute scroll bounds so the last click lands
        // exactly at the end (browsers never settle there via momentum alone).
        const maxScroll = getMaxScroll(content, axis);

        let target;
        if (atEnd) {
            target = 0;
        } else {
            target = position + step * sign;
            target = sign === 1
                ? Math.min(target, maxScroll)
                : Math.max(target, -maxScroll);
        }

        content.scrollTo({ [positionKey]: target, behavior: NDS.prefersReducedMotion ? 'auto' : 'smooth' });
    }

    function setupElement(wrapper) {
        wrapper = NDS.resolveElement(wrapper);
        if (!wrapper || wrapper.hasAttribute('data-nds-scroll-more-initialized')) return;
        const content = wrapper.querySelector(config.selectors.content);
        if (!content) return;

        const setup = { content };
        wrapperSetups.set(wrapper, setup);
        // The content can hold a nested scroll-more, whose button comes first in document order.
        const btn = [...wrapper.querySelectorAll(config.selectors.btn)].find(candidate => candidate.closest(config.selectors.wrapper) === wrapper);

        // Auto-inject a separator between the content and the show-more button
        // so authors opting in via .nds-divided don't have to. Always inject —
        // the CSS gates visibility on .nds-divided + has-more, so this stays
        // inert until the class is present (including when toggled at runtime).
        if (btn && !wrapper.querySelector(':scope > .nds-divider')) {
            const divider = document.createElement('div');
            divider.className = 'nds-divider';
            wrapper.insertBefore(divider, btn);
            setup.builtDivider = divider;
        }

        setup.abortController = new AbortController();
        const { signal } = setup.abortController;

        content.addEventListener('scroll', NDS.throttleToFrame(() => checkScrollPosition(wrapper)), { passive: true, signal });
        // A slide inside (a drawer group, an accordion) can grow the content after the wrapper hit its cap,
        // which the observer never sees: measure again when it ends.
        content.addEventListener('transitionend', (e) => { if (sizeProps.has(e.propertyName)) checkOverflow(wrapper); }, { signal });
        // Nor content that arrives late, such as a panel's data. Not before the first measure: a read in a skipped section styles it.
        const recheck = NDS.throttleToFrame(() => { if (setup.isMeasured && wrapperSetups.get(wrapper) === setup) checkOverflow(wrapper); });
        const contentObserver = new MutationObserver(recheck);
        signal.addEventListener('abort', () => contentObserver.disconnect(), { once: true });
        contentObserver.observe(content, { childList: true, subtree: true, characterData: true, attributeFilter: ['hidden', 'open'] });
        content.addEventListener('load', recheck, { capture: true, signal });

        if (btn) {
            btn.addEventListener('click', () => scrollStep(wrapper), { signal });
        }

        // Cold init: no synchronous checkOverflow() here — this observer's
        // initial callback runs the first measure, so init stays free of
        // forced layout and hidden (display:none) instances measure on reveal.
        // Watch the wrapper: the button and padding measure() stamps shrink the content, a self-resize (RO loop error).
        // They also resize a wrapper its content sizes, such as a panel's body: the write lands now, so the button is
        // never late, and the watch stops until the next frame, where it starts with a fresh measure.
        const watchSize = () => {
            setup.offResize = NDS.onElementResize(wrapper, () => {
                setup.isMeasured = true;
                const write = measure(wrapper);
                if (!write?.resizes) return write;
                return () => {
                    write();
                    setup.offResize();
                    requestAnimationFrame(() => { if (wrapperSetups.get(wrapper) === setup) watchSize(); });
                };
            });
        };
        watchSize();
        // NDS.init.destroy(view) finds instances through an nds* backref on the element.
        wrapper.ndsScrollMore = { destroy: () => destroy(wrapper) };
        wrapper.setAttribute('data-nds-scroll-more-initialized', 'true');
    }

    function setupAll() {
        document.querySelectorAll(config.selectors.wrapper).forEach(wrapper => {
            if (wrapper.closest('code')) return;
            setupElement(wrapper);
        });
    }

    function destroy(wrapper) {
        wrapper = NDS.resolveElement(wrapper);
        if (!wrapper) return;
        const setup = wrapperSetups.get(wrapper);
        wrapperSetups.delete(wrapper);
        setup?.abortController?.abort();
        setup?.offResize?.();
        if (setup?.content) syncScrollStop(setup.content, false);
        setup?.builtDivider?.remove();
        // What measure() wrote: a re-create measures again.
        wrapper.removeAttribute('data-axis');
        removeState(wrapper, config.overflow.hasMore, config.overflow.atStart, config.overflow.atEnd);
        delete wrapper.ndsScrollMore;
        wrapper.removeAttribute('data-nds-scroll-more-initialized');
    }

    NDS.ScrollMore = {
        init: setupAll,
        create: setupElement,
        refresh: (wrapper) => { wrapper = NDS.resolveElement(wrapper); if (wrapper) checkOverflow(wrapper); },
        destroy
    };

})();
