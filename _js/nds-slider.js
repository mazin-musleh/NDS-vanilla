/* NDS.Slider — public surface
 * Rides: nds-numbers (locale, thousand separators and the currency mark on the value output) · nds-field
 *        (disabled, readonly and error states) · nds-form (a move clears the error)
 * Requires:
 *   .nds-slider-container:not(.nds-slider-range) needs .nds-slider-track — the fill never paints
 *   .nds-slider-container.nds-slider-range needs .nds-slider-min — the thumbs are not clamped and the fill never paints
 *   .nds-slider-container.nds-slider-range needs .nds-slider-max — the thumbs are not clamped and the fill never paints
 * Methods:
 *   NDS.Slider.init()              wire the delegated input listener; initialize every
 *                              .nds-slider-container
 *   NDS.Slider.refresh(el)     measure one container again, or all of them with no argument,
 *                              after its min or max changed; a null does nothing
 *   NDS.Slider.create(el)      initialize one container and return it; null on a missed ref. Here, in refresh()
 *                              and in destroy(), el is the container or anything in it
 *   NDS.Slider.destroy(el)     release one container, or all of them with no argument; a null does nothing.
 *                              A released slider still on the page shows its skeleton until create()
 *   NDS.Slider.getValue(el)    a single slider's number; el is its container or an input in it; '' on a missed ref or a range
 *   NDS.Slider.setValue(el, n) move a single slider like a user; false (nothing written) when n is not a finite
 *                              number or lies outside the input's min..max; the browser rounds n to a step
 *   NDS.Slider.getValues(el)   a range slider's [min, max]; [] on a missed ref or a single slider
 *   NDS.Slider.setValues(el, [min, max])   move both thumbs; false (nothing written) on a bad number or min above max
 *   NDS.Slider.clear(el)       back to the input's min (a range: its whole span)
 * Events:
 *   (none — the native `input` event on the range input IS the signal; listen for that)
 * Hooks:
 *   (none to author — markup only: .nds-slider-container holding .nds-slider (or
 *    .nds-slider-min and .nds-slider-max in range mode), a .nds-slider-track, and
 *    .nds-slider-value (or -value-min / -value-max))
 * Gotchas:
 *   - The native <input type="range"> owns drag, keyboard, touch and screen-reader
 *     behaviour. There is no custom event: listen for `input`, read it with getValue()/getValues().
 *   - A readonly input ignores the step keys (browsers ignore readonly on a range input);
 *     data-state="readonly" on the container sets it through the forms script.
 *   - Range mode is the .nds-slider-range class on the container. The two thumbs are
 *     clamped so they can never cross, before any input listener reads them.
 *   - One disabled or readonly thumb locks both: the state is the field's.
 *   - Add .nds-number-format to the value element to opt into number formatting.
 *   - The value's width is reserved for the widest possible value so the bar does not
 *     jitter; .nds-stacked drops that reservation.
 */
/**
 * NDS Slider
 * Single or dual <input type="range"> with gradient fill + live value output.
 * Native input owns drag/keyboard/touch/SR — JS only paints the track fill
 * (--slider-fill-end for single, --slider-fill-start/end for range) and clamps
 * the two sibling inputs in range mode so they never invert.
 */

(function () {
    'use strict';

    var SENTINEL = 'data-nds-slider-initialized';
    var STEP_KEYS = /^(Arrow(Up|Down|Left|Right)|Home|End|Page(Up|Down))$/;
    var offResizes = new WeakMap();
    var nativeValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

    function getBounds(input) {
        var min = parseFloat(input.min);
        var max = parseFloat(input.max);
        return { min: isNaN(min) ? 0 : min, max: isNaN(max) ? 100 : max };
    }

    function getPercent(input) {
        var bounds = getBounds(input);
        if (bounds.max === bounds.min) return 0;
        return ((parseFloat(input.value) - bounds.min) / (bounds.max - bounds.min)) * 100;
    }

    // The container of a ref to it or to anything in it.
    function findContainer(el) {
        el = NDS.resolveElement(el);
        return el && el.closest ? el.closest('.nds-slider-container') : null;
    }

    // The inputs of a container, an input or a part in it: {one} for a single slider, {min, max} for a range; {} on a missed ref.
    function getInputs(el) {
        var container = findContainer(el);
        if (!container) return {};
        if (container.classList.contains('nds-slider-range')) {
            return { min: container.querySelector('.nds-slider-min'), max: container.querySelector('.nds-slider-max') };
        }
        return { one: container.querySelector('.nds-slider') };
    }

    // A number, or a numeric string, inside the input's min..max; null otherwise.
    function toNumber(input, value) {
        var n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
        var bounds = getBounds(input);
        return Number.isFinite(n) && n >= bounds.min && n <= bounds.max ? n : null;
    }

    function writeOne(input, value) {
        var n = input ? toNumber(input, value) : null;
        if (n === null) return false;
        NDS.setValue(input, String(n));
        return true;
    }

    function writePair(minInput, maxInput, values) {
        if (!minInput || !maxInput || !Array.isArray(values) || values.length !== 2) return false;
        var start = toNumber(minInput, values[0]);
        var end = toNumber(maxInput, values[1]);
        if (start === null || end === null || start > end) return false;
        // Write the thumb that moves away from the other first, so syncRange never sees them cross.
        var first = start > parseFloat(maxInput.value) ? [maxInput, end] : [minInput, start];
        var second = first[0] === maxInput ? [minInput, start] : [maxInput, end];
        NDS.setValue(first[0], String(first[1]));
        NDS.setValue(second[0], String(second[1]));
        return true;
    }

    function formatOutput(el) {
        if (el.classList.contains('nds-number-format')) NDS.Numbers.format(el);
    }

    // Re-format on every update: NDS.Numbers also paints the [data-currency]::after
    // icon, so the symbol stays put across drags. Slider itself knows nothing about
    // thousand-separators or locales; .nds-number-format on the output opts in.
    function writeValue(output, raw) {
        if (!output) return;
        // On an Arabic page a bare minus moves to the right of its number: a left-to-right mark holds it.
        output.textContent = raw.charAt(0) === '-' ? '\u200E' + raw : raw;
        formatOutput(output);
    }

    // toFixed() takes 100 at most.
    function countDecimals(text) { return Math.min((text.split('.')[1] || '').length, 100); }

    // Reserve the output's width for the widest value the input can produce so
    // the inline (beside-bar) layout doesn't jitter as the value changes — the
    // bar's flex slot stays put. Measure off-DOM via a formatted clone (catches
    // currency / thousand-separator width). Harmless under .nds-stacked.
    function reserveWidth(input, output) {
        if (!input || !output) return;
        var maxN = parseFloat(input.max);
        var minN = parseFloat(input.min);
        if (isNaN(maxN) && isNaN(minN)) return;
        // With the decimals a step can add: 0.55 is wider than the 1 it stops at.
        var decimals = Math.max(countDecimals(input.step), countDecimals(input.min));
        var maxText = isNaN(maxN) ? '' : maxN.toFixed(decimals);
        var minText = isNaN(minN) ? '' : minN.toFixed(decimals);
        var widestRaw = maxText.length >= minText.length ? maxText : minText;
        var clone = output.cloneNode(false);
        clone.textContent = widestRaw;
        clone.removeAttribute('id');
        clone.style.cssText = 'position:absolute;visibility:hidden;width:auto;min-width:0;pointer-events:none;';
        output.parentNode.appendChild(clone);
        formatOutput(clone);
        var width = clone.getBoundingClientRect().width;
        output.parentNode.removeChild(clone);
        if (width > 0) output.style.width = width + 'px';
    }

    function syncSingle(container) {
        var input = container.querySelector('.nds-slider');
        var track = container.querySelector('.nds-slider-track');
        if (!input || !track) return;
        // Single fills 0→value: set only the end stop; start defaults to 0%.
        track.style.setProperty('--slider-fill-end', getPercent(input) + '%');
        writeValue(container.querySelector('.nds-slider-value'), input.value);
    }

    var isCrossed = function (inputs) { return !!inputs.min && !!inputs.max && parseFloat(inputs.min.value) > parseFloat(inputs.max.value); };

    // Never let the thumbs cross: put the moved one at the other's value, or at its own nearest step before it.
    // Fires nothing: the moved thumb's own input event is still on its way. True when the value changed.
    function clampThumb(moved, inputs) {
        if (!isCrossed(inputs)) return false;
        var before = moved.value;
        nativeValue.set.call(moved, (moved === inputs.min ? inputs.max : inputs.min).value);
        // The two steps can differ, so the browser may round to the far side. step="any" never rounds, and throws here.
        if (isCrossed(inputs) && moved.step !== 'any') moved === inputs.min ? moved.stepDown() : moved.stepUp();
        return moved.value !== before;
    }

    // Start values, or values a reset brings back, that cross: no event is on its way, so this one fires them.
    function settleThumbs(container) {
        var inputs = getInputs(container);
        // The focused one moved, perhaps before this script came; with none, the highest gives way.
        var moved = document.activeElement === inputs.min ? inputs.min : inputs.max;
        if (moved && clampThumb(moved, inputs)) NDS.setValue(moved, moved.value);
    }

    function syncRange(container) {
        var minInput = container.querySelector('.nds-slider-min');
        var maxInput = container.querySelector('.nds-slider-max');
        if (!minInput || !maxInput) return;
        // Where the thumbs meet, the one on top must have room to move: past the middle that is the lowest.
        minInput.style.zIndex = getPercent(minInput) > 50 ? '2' : '';

        var track = container.querySelector('.nds-slider-track');
        if (track) {
            track.style.setProperty('--slider-fill-start', getPercent(minInput) + '%');
            track.style.setProperty('--slider-fill-end',   getPercent(maxInput) + '%');
        }
        writeValue(container.querySelector('.nds-slider-value-min'), minInput.value);
        writeValue(container.querySelector('.nds-slider-value-max'), maxInput.value);
    }

    function syncSlider(container) {
        if (container.classList.contains('nds-slider-range')) {
            syncRange(container);
        } else {
            syncSingle(container);
        }
    }

    function reserveAll(container) {
        if (container.classList.contains('nds-slider-range')) {
            reserveWidth(container.querySelector('.nds-slider-min'), container.querySelector('.nds-slider-value-min'));
            reserveWidth(container.querySelector('.nds-slider-max'), container.querySelector('.nds-slider-value-max'));
        } else {
            reserveWidth(container.querySelector('.nds-slider'), container.querySelector('.nds-slider-value'));
        }
    }

    // Reserve the widest-value width in inline mode (keeps the bar from jittering),
    // or clear it under .nds-stacked (full-width bar — no reservation needed).
    function syncReservation(container) {
        if (container.classList.contains('nds-stacked')) {
            container.querySelectorAll('.nds-slider-value').forEach(function (output) { output.style.width = ''; });
        } else {
            reserveAll(container);
        }
    }

    function setupContainer(container) {
        if (container.getAttribute(SENTINEL) === 'true') return;
        // A framework can add the container first: its inputs bring it back here.
        var inputs = getInputs(container);
        if (!inputs.one && !(inputs.min && inputs.max)) return;
        container.setAttribute(SENTINEL, 'true');
        settleThumbs(container);
        syncSlider(container);
        // Cold-init: the pooled observer's initial callback applies the reservation
        // off the sync path and re-runs it when the container's size changes. .nds-stacked
        // toggles are handled by the onAttributeChange watcher in addDocumentListeners.
        if (offResizes.has(container)) offResizes.get(container)();
        offResizes.set(container, NDS.onElementResize(container, function () { syncReservation(container); }));
    }

    var clampedInput = null; // the thumb a drag pushed against the other, until its change event
    var bound = false;
    function addDocumentListeners() {
        if (bound) return;
        bound = true;
        // In capture: no listener, yours or a framework's, reads thumbs that cross. The event's target is the
        // thumb that moved; the focused one is not, since Safari does not focus a dragged thumb.
        document.addEventListener('input', function (e) {
            var target = e.target;
            if (!target.matches || !target.matches('.nds-slider')) return;
            if (clampThumb(target, getInputs(target)) && e.isTrusted) clampedInput = target;
            // The input sits in the track, so the forms script never sees its edits: the status clears here, before
            // your listener sets one of its own.
            var container = findContainer(target);
            var group = target.closest('.nds-form-group');
            if (container && NDS.status.get(container)) NDS.Form.clearStatus(container);
            if (group && NDS.status.get(group)) NDS.field.refresh(target, { validate: true });
        }, true);
        // Safari sends no change at the end of a drag whose value a script wrote: send it then. Others send their own first.
        document.addEventListener('change', function (e) { if (e.target === clampedInput) clampedInput = null; }, true);
        ['pointerup', 'pointercancel'].forEach(function (type) {
            document.addEventListener(type, function (e) {
                if (!clampedInput || !e.isPrimary) return; // a second finger lifting is not the end of the drag
                // The timeout outlasts the browser's own change, which comes on the mouseup after this event.
                setTimeout(function () {
                    var input = clampedInput;
                    clampedInput = null;
                    if (input && input.isConnected) input.dispatchEvent(new Event('change', { bubbles: true }));
                });
            }, true);
        });
        document.addEventListener('input', function (e) {
            var target = e.target;
            if (!target || !target.matches || !target.matches('.nds-slider')) return;
            var container = target.closest('.nds-slider-container');
            if (container) syncSlider(container);
        });
        // A form reset moves the thumb back without an input event, also on an input that names the form (form="id").
        NDS.field.onReset(document, function (form) {
            document.querySelectorAll('.nds-slider-container').forEach(function (container) {
                var inputs = getInputs(container);
                if (![inputs.one, inputs.min, inputs.max].some(function (input) { return input && input.form === form; })) return;
                settleThumbs(container);
                syncSlider(container);
            });
        });
        // disabled or readonly written on an input after load: its field takes the state, so the bar dims and the mouse stops.
        NDS.onAttributeChange('.nds-slider', ['disabled', 'readonly'], function (inputs) { inputs.forEach(function (input) { NDS.field.refresh(input); }); });
        // Browsers ignore readonly on a range input, so the keys would still move it, with Alt, Ctrl or Meta too.
        document.addEventListener('keydown', function (e) {
            var target = e.target;
            if (target && target.readOnly && target.matches && target.matches('.nds-slider') && STEP_KEYS.test(e.key)) e.preventDefault();
        });
        // Toggling .nds-stacked (a class change) neither re-runs init nor fires a
        // resize — re-apply the reservation when a container's class changes.
        // onAttributeChange hands the callback a nodes array.
        NDS.onAttributeChange('.nds-slider-container', ['class'], function (containers) {
            containers.forEach(function (container) { if (container.hasAttribute(SENTINEL)) syncReservation(container); });
        });
        // onDomAdd hands the callback a nodes array, not one element.
        NDS.onDomAdd('.nds-slider-container, .nds-slider', function (nodes) {
            new Set(nodes.map(findContainer)).forEach(function (container) {
                if (!container) return;
                // The forms script starts a field when its control is added: an input put in the control later needs it too.
                NDS.field.create(container);
                if (!container.hasAttribute(SENTINEL)) return setupContainer(container);
                settleThumbs(container);
                syncSlider(container);
            });
        });
    }

    function init() {
        addDocumentListeners();
        document.querySelectorAll('.nds-slider-container').forEach(setupContainer);
    }

    function refresh(el) {
        if (arguments.length && !(el = findContainer(el))) return; // a missed ref, or an emptied framework ref, is not "every slider"
        addDocumentListeners();
        var list = el ? [el] : document.querySelectorAll('.nds-slider-container');
        list.forEach(function (container) {
            container.removeAttribute(SENTINEL);
            setupContainer(container);
        });
    }

    NDS.Slider = {
        init: init,
        refresh: refresh,
        destroy: function (el) {
            if (arguments.length && !(el = findContainer(el))) return; // as in refresh()
            var list = el ? [el] : document.querySelectorAll('[' + SENTINEL + ']');
            list.forEach(function (container) {
                container.removeAttribute(SENTINEL);
                if (offResizes.has(container)) { offResizes.get(container)(); offResizes.delete(container); }
            });
            // ponytail: delegated input listener stays bound for the page lifetime —
            // refresh re-uses it. Upgrade to AbortController if a future variant
            // needs per-instance teardown (e.g. native vertical orientation).
        },
        // A page with no slider at load never runs init(), so create() binds the delegates too.
        create: function (el) {
            el = findContainer(el);
            if (!el) return null;
            addDocumentListeners(); setupContainer(el); return el;
        },
        getValue: function (el) {
            var inputs = getInputs(el);
            return inputs.one ? Number(inputs.one.value) : '';
        },
        setValue: function (el, value) { return writeOne(getInputs(el).one, value); },
        getValues: function (el) {
            var inputs = getInputs(el);
            return inputs.min && inputs.max ? [Number(inputs.min.value), Number(inputs.max.value)] : [];
        },
        setValues: function (el, values) {
            var inputs = getInputs(el);
            return writePair(inputs.min, inputs.max, values);
        },
        clear: function (el) {
            var inputs = getInputs(el);
            if (inputs.one) return writeOne(inputs.one, getBounds(inputs.one).min);
            return inputs.min && inputs.max ? writePair(inputs.min, inputs.max, [getBounds(inputs.min).min, getBounds(inputs.max).max]) : false;
        }
    };
})();
