/* NDS.Numbers — public surface
 * Rides: (none — base component)
 * Methods:
 *   NDS.Numbers.init()                   format every number and arm every counter
 *   NDS.Numbers.format(el)                format one .nds-number-format element
 *   NDS.Numbers.formatAll()               format all of them
 *   NDS.Numbers.initCounters()            re-arm the counters only
 * Events:
 *   (none)
 * Hooks:
 *   .nds-number-format   class on any element holding a number — its text gets the page
 *                        lang's separators, in Latin digits (NDS.formatNumber), with the
 *                        decimals as written ("1250.50" → "1,250.50")
 *   data-counter         on a counting element: the end value; a prefix or suffix in it is kept
 *                        ("$75,000", "98.6%"). Empty: the number written in the element.
 *                        The counter formats its own output, so it needs no .nds-number-format
 *   data-counter-start   the start value, default 0
 *   data-counter-duration  milliseconds, default 1000
 *   written by the component: data-animated once a counter has finished
 * Gotchas:
 *   - format() is idempotent — it remembers the text it wrote and re-reads the source,
 *     so a caller like the slider can run it after every value write, in any locale.
 *   - It rewrites the TEXT NODE holding the number, so icons and other children survive.
 *   - format() skips a counter: the counter owns its text.
 *   - A counter runs when it scrolls into view, once. Reduced motion jumps to the target.
 *     To run it again, remove data-animated and call init().
 *   - Printing jumps every waiting or running counter to its target. A language switch writes
 *     the numbers again, except where the page wrote its own text over them.
 */
(() => {
    'use strict';

    // prefix · sign · digits (commas allowed) · suffix
    const NUMBER = /^(.*?)([-+]?)((?:\d[\d,]*)?\.?\d+)(.*)$/s;
    const COUNTER = '[data-counter]';
    const getCounterAttribute = (el, name) => el.getAttribute('data-counter-' + name);

    // text node → [text we wrote, the text it came from]: a re-run reads the source, never
    // our own output, which other locales group with "." ("3.240.000").
    const written = new WeakMap();

    // Counter mid-animation → its finish(); an init() leaves it alone, a print ends it.
    const running = new Map();
    // Finished counter → writes its end value again, in the page's language.
    const finished = new WeakMap();

    function getSourceText(node) {
        const record = written.get(node);
        return record && record[0] === node.textContent ? record[1] : node.textContent;
    }

    // The space around the number stays: it parts "50" from an inline "users" after it.
    function write(node, text) {
        const source = getSourceText(node);
        const spaced = source.match(/^\s*/)[0] + text + source.match(/\s*$/)[0];
        written.set(node, [spaced, source]);
        if (node.textContent !== spaced) node.textContent = spaced;
    }

    // The written decimals are kept: both min and max, so 1250.50 keeps its zero.
    const toFormatOptions = (parsed) => ({ minimumFractionDigits: parsed.decimals, maximumFractionDigits: parsed.decimals, signDisplay: parsed.hasPlus ? 'always' : 'auto' });

    function parse(text) {
        const match = text.trim().match(NUMBER);
        if (!match) return null;
        const digits = match[3].replace(/,/g, '');
        // The sign goes to NDS.formatNumber, which keeps it on the left in Arabic. After a word it is a hyphen (COVID-19).
        const isSign = match[2] && !/[\p{L}\p{N}]$/u.test(match[1]);
        return {
            prefix: match[1] + (isSign ? '' : match[2]),
            value: parseFloat(digits) * (isSign && match[2] === '-' ? -1 : 1),
            hasPlus: isSign && match[2] === '+',
            decimals: (digits.split('.')[1] || '').length,
            suffix: match[4]
        };
    }

    // The text node holding the number; icons and other children stay.
    function findNumberNode(el) {
        for (const node of el.childNodes) {
            if (node.nodeType === Node.TEXT_NODE && /[\d٠-٩۰-۹]/.test(node.textContent)) return node;
        }
        return null;
    }

    function format(el) {
        if (!el || el.closest('code') || el.matches(COUNTER)) return;
        const node = findNumberNode(el);
        const parsed = node && parse(getSourceText(node));
        if (parsed) write(node, parsed.prefix + NDS.formatNumber(parsed.value, toFormatOptions(parsed)) + parsed.suffix);
    }

    function formatAll() {
        document.querySelectorAll('.nds-number-format').forEach(format);
    }

    // A counter writes its own digits, so it reads Arabic ones with their separators: ٣٬٢٤٠٫٥ → 3,240.5.
    // format() leaves them as typed, on purpose.
    const toLatinNumber = (text) => NDS.toLatinDigits(text).replace(/(\d)٬(?=\d)/g, '$1,').replace(/(\d)٫(?=\d)/g, '$1.');

    function count(el, reduced) {
        const node = findNumberNode(el);
        const parsed = parse(toLatinNumber(el.getAttribute('data-counter') || (node ? getSourceText(node) : ''))) || { prefix: '', value: 0, decimals: 0, suffix: '' };
        const opts = toFormatOptions(parsed);
        const start = parse(toLatinNumber(getCounterAttribute(el, 'start')))?.value || 0;
        const ms = parseInt(getCounterAttribute(el, 'duration'), 10);
        const duration = reduced ? 0 : (isNaN(ms) ? 1000 : Math.max(0, ms));

        const show = (value) => {
            // Rounded first, || 0: a count through zero would show "-0".
            const text = parsed.prefix + NDS.formatNumber(+value.toFixed(parsed.decimals) || 0, opts) + parsed.suffix;
            write(findNumberNode(el) || el.appendChild(document.createTextNode('')), text);
        };
        const finish = () => {
            show(parsed.value);
            el.setAttribute('data-animated', 'true');
            running.delete(el);
            finished.set(el, () => show(parsed.value));
        };

        running.set(el, finish);
        if (!duration) return finish();
        const t0 = performance.now();
        const tick = (now) => {
            if (!running.has(el)) return;   // a print ended it
            const progress = Math.max(0, (now - t0) / duration);   // a frame can be older than t0
            if (progress >= 1) return finish();
            show(start + (parsed.value - start) * progress);
            requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }

    function initCounters() {
        document.querySelectorAll(COUNTER).forEach(el => {
            // init() re-arms: release a subscription that has not fired yet.
            el.ndsCounter?.destroy();
            if (el.closest('code') || el.hasAttribute('data-animated') || running.has(el)) return;
            // A backref, so NDS.init.destroy(view) releases a counter that never scrolled into view.
            const off = NDS.onIntersect(el, (entry) => {
                if (!entry.isIntersecting) return;
                el.ndsCounter.destroy();
                count(el, NDS.prefersReducedMotion);
            }, { threshold: 0.5 });
            el.ndsCounter = { destroy() { off(); delete el.ndsCounter; } };
        });
    }

    // A counter nobody scrolled to would print its start value.
    addEventListener('beforeprint', () => {
        document.querySelectorAll(COUNTER).forEach(el => {
            if (!el.ndsCounter) return;
            el.ndsCounter.destroy();
            count(el, true);
        });
        running.forEach(finish => finish());
    });

    document.addEventListener('nds:language:change', () => {
        document.querySelectorAll('.nds-number-format, ' + COUNTER).forEach(el => {
            const node = findNumberNode(el);
            // Only our own text: the page may have written its own since, in the old language's separators.
            if (!node || written.get(node)?.[0] !== node.textContent) return;
            if (!el.matches(COUNTER)) format(el);
            else if (el.hasAttribute('data-animated')) finished.get(el)?.();
        });
    });

    // Exposed at once: the loader's init system calls it.
    function init() {
        formatAll();
        initCounters();
    }

    NDS.Numbers = {
        format,
        formatAll: formatAll,
        initCounters,
        init
    };
})();
