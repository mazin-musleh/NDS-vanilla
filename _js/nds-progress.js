/* NDS.Progress — public surface
 * Rides: (none — base component)
 * Methods:
 *   NDS.Progress.init()                    wire every indicator and watch its attributes
 *   NDS.Progress.setValue(el, value)       set the percentage (0–100)
 *   NDS.Progress.setOutOf(el, num, max)    set the "out of" display and the matching value
 *   NDS.Progress.create(el)                paint one element from its attributes right now
 *   NDS.Progress.destroy(el)               release a reveal still waiting to scroll into view
 * Events:
 *   (none)
 * Hooks:
 *   data-value           the percentage, 0–100
 *   data-num · data-max  the "out of" display (circle only) — both are needed
 *   .nds-progress-steps  shows the same pair as "2 / 4", the stepper's ring style
 * Gotchas:
 *   - The attributes ARE the API. setValue() and setOutOf() only write them; an observer
 *     repaints. Writing the attribute yourself works just as well.
 *   - data-num + data-max win over data-value.
 *   - The value is applied when the indicator scrolls into view, so the fill animates where
 *     it is seen. Reduced motion and a print apply it immediately.
 *   - Markup: .nds-progress-circle or .nds-progress-bar.
 *   - Writes role="progressbar" (if absent) and aria-valuemin/max/now at once; the name is
 *     the markup's (aria-labelledby on the label or text).
 */
(() => {
    'use strict';

    const SELECTOR = '.nds-progress-circle, .nds-progress-bar';
    const attributes = ['data-value', 'data-num', 'data-max', 'data-status'];

    // The indicators whose aria-valuenow is ours, not the markup's.
    const ownNow = new WeakSet();

    // The value a screen reader hears; set at once, the fill waits for scroll.
    function syncAria(el) {
        const current = parseFloat(el.dataset.num);
        const max = parseFloat(el.dataset.max);
        const outOf = !isNaN(current) && !isNaN(max) && max >= 0;
        const top = outOf ? max : 100;
        const now = NDS.status.get(el) === 'success' ? top
            : Math.max(0, outOf ? Math.min(current, max) : Math.min(parseFloat(el.dataset.value), 100));
        if (isNaN(now)) { if (ownNow.delete(el)) el.removeAttribute('aria-valuenow'); return; }
        ownNow.add(el);
        if (!el.hasAttribute('role')) el.setAttribute('role', 'progressbar');
        el.setAttribute('aria-valuemin', 0);
        el.setAttribute('aria-valuemax', top);
        el.setAttribute('aria-valuenow', now);
    }

    const toPercent = (value) => Math.max(0, Math.min(value, 100));

    function syncFromData(el) {
        if (el.closest('code')) return;
        syncAria(el);
        const current = parseFloat(el.dataset.num);
        const max = parseFloat(el.dataset.max);
        const value = parseFloat(el.dataset.value);

        // Out-of mode: data-num + data-max (circle only)
        if (!isNaN(current) && !isNaN(max) && max >= 0) {
            el.style.setProperty('--progress-num', current);
            el.style.setProperty('--progress-max', max);
            el.style.setProperty('--progress-value', toPercent(max ? (current / max) * 100 : 0));   // 0 of 0 is an empty ring

            const numberEl = el.querySelector('.nds-progress-out-of .nds-progress-number');
            const ofEl = el.querySelector('.nds-progress-out-of .nds-progress-of');
            if (numberEl) numberEl.textContent = current;
            if (ofEl) ofEl.textContent = '/' + max;
            const stepsEl = el.querySelector('.nds-progress-steps');
            if (stepsEl) stepsEl.textContent = `${current} / ${max}`;
        }
        // Percentage mode: data-value
        else if (!isNaN(value)) {
            el.style.setProperty('--progress-value', toPercent(value));
        }
    }

    let offAttributeChange;
    // A page with no indicator at load never runs init(), so the public writers wire this too.
    function watch() {
        if (offAttributeChange) return;
        offAttributeChange = NDS.onAttributeChange(SELECTOR, attributes, elements => elements.forEach(syncFromData));
    }

    // An indicator nobody scrolled to would print empty.
    addEventListener('beforeprint', () => document.querySelectorAll(SELECTOR).forEach(el => {
        if (!el.ndsProgress) return;
        el.ndsProgress.destroy();
        syncFromData(el);
    }));

    // Public API
    function setValue(el, value) { el = NDS.resolveElement(el); if (!el) return; watch(); el.dataset.value = value; }
    function setOutOf(el, current, max) { el = NDS.resolveElement(el); if (!el) return; watch(); el.dataset.num = current; el.dataset.max = max; }

    function init() {
        const reduced = NDS.prefersReducedMotion;
        const canObserve = typeof IntersectionObserver !== 'undefined';

        document.querySelectorAll(SELECTOR).forEach(el => {
            if (el.dataset.value == null && el.dataset.num == null) return;
            if (el.closest('code')) return;

            // Reduced motion (or no observer support): show the value at once.
            if (reduced || !canObserve) { syncFromData(el); return; }
            syncAria(el);

            // Otherwise leave it empty and let the fill sweep when the indicator
            // scrolls into view — setting the value triggers the CSS transition.
            // The pending reveal sits on an nds* backref so NDS.init.destroy(view) can release it.
            el.ndsProgress?.destroy();
            const off = NDS.onIntersect(el, entry => {
                if (!entry.isIntersecting) return;
                reveal.destroy();
                syncFromData(el);
            }, { threshold: 0.5 });
            const reveal = { destroy() { off(); if (el.ndsProgress === reveal) delete el.ndsProgress; } };
            el.ndsProgress = reveal;
        });

        watch();
    }

    NDS.Progress = { init, create: el => { el = NDS.resolveElement(el); if (!el) return; watch(); syncFromData(el); }, destroy: el => NDS.resolveElement(el)?.ndsProgress?.destroy(), setValue, setOutOf };
})();
