/* NDS.Countdown — public surface
 * Rides: (none — base component)
 * Methods:
 *   NDS.Countdown.init()                wire every .nds-countdown not yet wired
 *   NDS.Countdown.setTarget(el, target)  a new target: ISO text, a Date, or seconds from now (number)
 *   NDS.Countdown.destroy(el)           stop one; init() or NDS.init.mount() starts it again from its markup
 * Events:
 *   nds:countdown:tick   detail {remaining} — every second, from the element
 *   nds:countdown:warn   detail {remaining} — once, when remaining reaches data-countdown-warn; not at zero
 *   nds:countdown:end    detail {}          — once, at zero
 * Hooks:
 *   data-countdown          the target: YYYY-MM-DD[THH:mm[:ss]][offset]. No offset = the site timezone.
 *                           A date alone is 00:00, the start of that day
 *                           Empty: shows its placeholders and waits for setTarget(), with no timer and no events
 *   data-countdown-seconds  a duration from wire time instead of a target
 *   data-countdown-warn     seconds; at or under it the root carries data-state="warning"
 *   data-countdown-now      the server's current time (ISO), on the root or any ancestor (<html> for the page),
 *                           so a visitor clock that is wrong at load cannot move a deadline. The time on <html>
 *                           counts from the page's response, any other from when it is first read
 *   [data-unit="d|h|m|s"]   a unit: the script writes its .nds-countdown-value, or the unit itself when it has none.
 *                           The units written are the units shown; words and separators are the author's markup.
 *                           An empty .nds-countdown-label inside a unit gets the unit word in the element's language,
 *                           and data-countdown-sizes with every form of it, so the CSS reserves the widest
 *                           A <span> root is inline text; any other root is one row of units (CSS, .nds-lg/.nds-sm),
 *                           a centered .nds-card (.nds-center) per unit bringing every card variant and knob,
 *                           or plain units (number over word), as in a row card's banner
 *   [data-countdown-hide-zero]  on a unit: hidden while its value is 0 (the default markup's days)
 *   data-countdown-hide     ids, spaces or commas: those elements get hidden at zero (an action that ends with the
 *                           deadline), anywhere on the page. setTarget() shows them again
 *   data-countdown-show     ids, spaces or commas: hidden until zero, then shown (a closed message outside the root)
 *   .nds-countdown-ended    at zero it becomes the root's only content, from any depth; setTarget() puts the rest back.
 *                           Without it the zeros stay
 *   no [data-unit] at all   the script writes the default: days with their word (hidden at 0), then hh:mm:ss
 * Gotchas:
 *   - One timer per page, aligned to the second. Each tick computes from the target, nothing is
 *     decremented, so a throttled or hidden tab never drifts: it renders once on return.
 *   - The largest unit written absorbs what is above it (h m shows 2 days as 48 h), and a skipped
 *     unit in the middle carries into the next one written.
 *   - A countdown off the page stops, and goes on when it is back (a kept view, a moved node).
 *   - data-countdown-seconds counts from wire time, so a reload restarts it. For a resumed timer
 *     the server renders the remainder, or the page calls setTarget(el, seconds).
 *   - With no dir of its own, the root gets dir="auto": digits and separators alone (05:12:09) read
 *     left to right in every language, and Arabic unit words make it right to left. The ended
 *     message gets dir="auto" too, so its words never turn the numbers around.
 */

(() => {
    'use strict';

    const SELECTOR = '.nds-countdown';
    const WIRED_ATTRIBUTE = 'data-nds-countdown-initialized';
    const unitSeconds = { d: 86400, h: 3600, m: 60, s: 1 };
    const unitNames = { d: 'day', h: 'hour', m: 'minute', s: 'second' };
    const DEFAULT_MARKUP = '<span data-unit="d" data-countdown-hide-zero><span class="nds-countdown-value">--</span> <span class="nds-countdown-label"></span> </span>'
        + '<span class="nds-countdown-value" data-unit="h">--</span>:<span class="nds-countdown-value" data-unit="m">--</span>:<span class="nds-countdown-value" data-unit="s">--</span>';

    // Per-element runtime: { target (ms), offset, warn, warned, ended, lang, order, units: [{ unit, box, value, label, hideZero }] }
    const items = new Map();       // the ones that tick
    const states = new WeakMap();  // every started one, also ended or off the page. Not the stamp: cloneNode copies that
    // Server now − visitor now, by the server time as written: a value read again later is as old as its first read.
    const offsets = new Map();
    const pageNow = document.documentElement.getAttribute('data-countdown-now'); // as served: a later one is read when it is used
    // When the page's response came, by the visitor's clock. Not timeOrigin: it can disagree with Date.now() after a sleep.
    const pageResponse = Date.now() - performance.now() + (performance.getEntriesByType('navigation')[0]?.responseStart || 0);
    const endedSwap = new WeakMap(); // the content an ended message replaced, for setTarget() to put back
    let timer = null;
    let documentBound = false;
    const zoneFormats = new Map();
    const unitFormats = new Map();

    const pad = (number) => String(number).padStart(2, '0');

    // The elements the root names by id: data-countdown-hide ones go at zero, data-countdown-show ones come.
    function toggleLinked(el, ended) {
        if (el.closest('.nds-swiper-clone')) return; // a loop's copy: the real slide's countdown decides
        for (const [attribute, hide] of [['data-countdown-hide', ended], ['data-countdown-show', !ended]]) {
            for (const id of NDS.splitList(el.getAttribute(attribute))) {
                if (!id) continue;
                const linked = document.getElementById(id);
                if (linked) linked.hidden = hide;
                else console.warn(`NDS Countdown: ${attribute} names no element with id "${id}"`, el);
            }
        }
    }

    // Only a change: a rewrite of the same text drops the visitor's selection.
    const setText = (el, text) => { if (el.textContent !== String(text)) el.textContent = text; };

    // The server clock an element counts by, from the nearest data-countdown-now.
    function getOffset(el) {
        const src = el.closest('[data-countdown-now]');
        if (!src) return 0;
        const text = src.getAttribute('data-countdown-now');
        if (!offsets.has(text)) {
            const serverNow = parseIso(text);
            if (!Number.isFinite(serverNow)) console.warn('NDS Countdown: data-countdown-now is not a date', src);
            // The page's own time was written for its response, not for this moment.
            offsets.set(text, Number.isFinite(serverNow) ? serverNow - (text === pageNow ? pageResponse : Date.now()) : 0);
        }
        return offsets.get(text);
    }

    // The wall clock of `epoch` in `timeZone`, as if it were UTC.
    function getWallTime(epoch, timeZone) {
        let formatter = zoneFormats.get(timeZone);
        if (!formatter) {
            formatter = new Intl.DateTimeFormat('en', { timeZone: timeZone, hourCycle: 'h23', numberingSystem: 'latn',
                year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
            zoneFormats.set(timeZone, formatter);
        }
        const parts = {};
        for (const { type, value } of formatter.formatToParts(epoch)) parts[type] = +value;
        return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    }

    // ISO text → epoch ms, or NaN. An offset is read as written; without one it is a wall
    // time in the site timezone (the visitor's when <html data-timezone> is unset).
    // ponytail: lives here until a second component reads a wall time in the site timezone, then it moves to NDS.Date.
    function parseIso(text) {
        const trimmed = String(text ?? '').trim();
        const match = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?(Z|([+-])(\d{2}):?(\d{2}))?$/.exec(trimmed);
        if (!match) return NaN;
        const [y, month, day] = [+match[1], +match[2], +match[3]];
        const [hour, minute, second] = [+match[4] || 0, +match[5] || 0, +match[6] || 0];
        const wall = Date.UTC(y, month - 1, day, hour, minute, second);
        // Date.UTC rolls 31 February over to March. 24:00 is ISO for the end of the day.
        const date = new Date(Date.UTC(y, month - 1, day));
        const isTime = minute < 60 && second < 60 && (hour < 24 || (hour === 24 && !minute && !second));
        if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day || !isTime) return NaN;
        // Not Date.parse: it rejects a date-only offset (Chrome) and +0300 (Safari).
        if (match[7]) return match[7] === 'Z' ? wall : wall - (match[8] === '-' ? -1 : 1) * (match[9] * 60 + +match[10]) * 6e4;
        const timeZone = NDS.Date.site.timeZone;
        if (!timeZone) return new Date(y, month - 1, day, hour, minute, second).getTime();
        // Shift by the zone's offset at the guess, then once more in case the guess sat across a DST edge.
        let epoch = wall;
        for (let i = 0; i < 2; i++) epoch = wall - (getWallTime(epoch, timeZone) - epoch);
        return epoch;
    }

    // The unit word for `value` in `lang`, with the language's own plural ("3 أيام", "11 يومًا").
    function getUnitWord(lang, unit, value) {
        const key = lang + unit;
        let formatter = unitFormats.get(key);
        if (!formatter) {
            formatter = new Intl.NumberFormat(lang, { style: 'unit', unit: unitNames[unit], unitDisplay: 'long' });
            unitFormats.set(key, formatter);
        }
        return formatter.formatToParts(value).find((part) => part.type === 'unit')?.value ?? '';
    }

    // Every form the unit word takes, one per line: the CSS reserves the widest, so a label never
    // resizes its box ("seconds" → "second"). One number per plural category: 0 1 2 3 11 100.
    const getWordForms = (lang, unit) => [...new Set([0, 1, 2, 3, 11, 100].map((number) => getUnitWord(lang, unit, number)))].join('\n');

    function fire(el, type, detail) {
        el.dispatchEvent(new CustomEvent(type, { bubbles: true, detail: detail || {} }));
    }

    const getRemaining = (it) => Math.max(0, Math.round((it.target - Date.now() - it.offset) / 1000));

    function render(el, it) {
        const rem = getRemaining(it);
        writeUnits(it, rem);
        fire(el, 'nds:countdown:tick', { remaining: rem });
        // A listener's setTarget() replaced this run and rendered itself: this one stops.
        if (items.get(el) !== it) return;
        if (it.warn && !it.warned && rem > 0 && rem <= it.warn) {
            it.warned = true;
            NDS.state.add(el, 'warning');
            fire(el, 'nds:countdown:warn', { remaining: rem });
            if (items.get(el) !== it) return;
        }
        if (rem === 0) {
            items.delete(el);
            it.ended = true;
            NDS.state.remove(el, 'warning');
            NDS.state.add(el, 'ended');
            // The ended message becomes the only content: units, words and separators all go at once.
            const done = el.querySelector('.nds-countdown-ended');
            if (done) {
                endedSwap.set(el, { nodes: Array.from(el.childNodes), done, parent: done.parentNode, next: done.nextSibling });
                el.replaceChildren(done);
            }
            toggleLinked(el, true);
            fire(el, 'nds:countdown:end');
        }
    }

    function writeUnits(it, rem) {
        // The largest written unit takes everything above it; a skipped unit carries down.
        const values = {};
        let left = rem;
        for (const unit of it.order) {
            values[unit] = Math.floor(left / unitSeconds[unit]);
            left -= values[unit] * unitSeconds[unit];
        }
        for (const x of it.units) {
            const value = values[x.unit];
            setText(x.value, x.unit === 'd' ? value : pad(value));
            if (x.label) setText(x.label, getUnitWord(it.lang, x.unit, value));
            if (x.hideZero) x.box.hidden = value === 0;
        }
    }

    function tick() {
        timer = null;
        // A copy: an entry a listener's setTarget() replaces or re-adds would be visited again in this loop.
        for (const [el, it] of [...items]) {
            if (items.get(el) !== it) continue;
            if (!el.isConnected) { items.delete(el); continue; }
            render(el, it);
        }
        if (items.size) schedule();
    }

    // One timeout for every countdown, aligned to the next second.
    function schedule() {
        if (timer || document.hidden) return;
        timer = setTimeout(tick, 1000 - Date.now() % 1000);
    }

    function stopTimer() {
        if (!timer) return;
        clearTimeout(timer);
        timer = null;
    }

    // Puts back what the ended message replaced.
    function restoreContent(el) {
        const swap = endedSwap.get(el);
        if (!swap) return;
        el.replaceChildren(...swap.nodes);
        swap.parent.insertBefore(swap.done, swap.next);
        endedSwap.delete(el);
    }

    function track(el, target) {
        const offset = getOffset(el);
        let epoch = typeof target === 'number' ? Date.now() + offset + target * 1000
            : target instanceof Date ? target.getTime() : parseIso(target);
        if (!Number.isFinite(epoch)) {
            console.warn('NDS Countdown: target is not a date or a number of seconds', el);
            return;
        }
        // On a whole visitor second, like the timer: a late tick then never flips the rounding (15, 15).
        epoch = Math.round((epoch - offset) / 1000) * 1000 + offset;
        restoreContent(el);
        // Here, so a setTarget() before init() holds: init() would start again from the markup.
        el.setAttribute(WIRED_ATTRIBUTE, '');
        const lang = readLang(el);
        const units = [];
        el.querySelectorAll('[data-unit]').forEach((box) => {
            const unit = box.getAttribute('data-unit');
            if (!(unit in unitSeconds)) return;
            const label = box.querySelector('.nds-countdown-label');
            // A written label stays as the author wrote it. An empty one is ours: the sizes stamp marks it after the fill.
            const auto = label && (!label.textContent.trim() || label.hasAttribute('data-countdown-sizes'));
            if (auto) label.setAttribute('data-countdown-sizes', getWordForms(lang, unit));
            units.push({ unit, box, value: box.querySelector('.nds-countdown-value') || box,
                label: auto ? label : null, hideZero: box.hasAttribute('data-countdown-hide-zero') });
        });
        const order = Object.keys(unitSeconds).filter((unit) => units.some((x) => x.unit === unit));
        const it = { target: epoch, offset, warn: parseInt(el.getAttribute('data-countdown-warn'), 10) || 0, warned: false, ended: false,
            lang, order, units };
        // Only the largest unit can lose a digit (10 → 9 days): its value holds the width of its start.
        const top = order[0];
        if (top) {
            const value = Math.floor(getRemaining(it) / unitSeconds[top]);
            units.forEach((x) => { if (x.unit === top) x.value.setAttribute('data-countdown-sizes', top === 'd' ? String(value) : pad(value)); });
        }
        NDS.state.remove(el, 'ended', 'warning');
        toggleLinked(el, false);
        states.set(el, it);
        items.set(el, it);
        render(el, it);
        if (items.has(el)) schedule();
    }

    function readLang(el) {
        const lang = el.closest('[lang]')?.lang || 'en';
        // Intl throws on a malformed tag (ar_SA), which would stop every countdown after this one.
        try { Intl.getCanonicalLocales(lang); return lang; } catch {
            console.warn(`NDS Countdown: lang "${lang}" is not a language tag; using en`, el);
            return 'en';
        }
    }

    // What a countdown needs before its first run, from init() or from a setTarget() that came first:
    // the default units and the direction. Each step runs once.
    function prepare(el) {
        if (!el.querySelector('[data-unit]')) el.insertAdjacentHTML('afterbegin', NDS.toTrustedHtml(DEFAULT_MARKUP));
        // A time is left to right in every script. Without this, the sized largest unit (an inline box,
        // which bidi treats as a neutral) flips "02:03" to "03:02" on an Arabic page.
        if (!el.hasAttribute('dir')) el.dir = 'auto';
        el.querySelectorAll('.nds-countdown-ended:not([dir])').forEach((message) => { message.dir = 'auto'; });
    }

    // A swiper loop copies a slide as it is: the copy counts to the live target of the real one, not to the markup's.
    function getTwinState(el) {
        const copy = el.closest('.nds-swiper-clone');
        if (!copy) return null;
        const real = copy.parentNode.querySelectorAll(':scope > .nds-swiper-slide:not(.nds-swiper-clone)')[copy.dataset.swiperClone];
        return states.get(real?.querySelectorAll(SELECTOR)[[...copy.querySelectorAll(SELECTOR)].indexOf(el)]);
    }

    function setupCountdown(el) {
        const it = states.get(el);
        if (it) {
            // Back on the page after a tick dropped it. The language may have changed meanwhile.
            if (items.has(el)) return;
            syncLang(el, it);
            if (it.ended) { writeUnits(it, 0); return; }
            items.set(el, it);
            render(el, it);
            if (items.size) schedule();
            return;
        }
        if (el.closest('code')) return;
        prepare(el);
        const twin = getTwinState(el);
        if (twin) { track(el, new Date(twin.target)); return; }
        const seconds = el.getAttribute('data-countdown-seconds');
        if (seconds === null && el.getAttribute('data-countdown') === '') return; // waits for setTarget()
        // Started only on success, so init() retries a target filled in later.
        track(el, seconds !== null ? parseInt(seconds, 10) : el.getAttribute('data-countdown'));
    }

    // A page with no countdown at load never runs init(), so setTarget() binds this too.
    function addDocumentListeners() {
        if (documentBound) return;
        documentBound = true;
        document.addEventListener('visibilitychange', () => { document.hidden ? stopTimer() : tick(); });
        // A language change: each unit word in the new language, and the widths its forms reserve.
        document.addEventListener('nds:language:change', () => document.querySelectorAll(SELECTOR).forEach((el) => {
            const it = states.get(el);
            if (!it) return;
            syncLang(el, it);
            if (items.has(el)) render(el, it); else writeUnits(it, getRemaining(it));
        }));
        // One added later starts, and one that comes back goes on. One with no target yet may still be filling.
        NDS.onDomAdd(SELECTOR, (elements) => elements.forEach((el) => {
            if (states.has(el) || el.matches('[data-countdown], [data-countdown-seconds]')) setupCountdown(el);
        }));
    }

    function syncLang(el, it) {
        it.lang = readLang(el);
        it.units.forEach((x) => { if (x.label) x.label.setAttribute('data-countdown-sizes', getWordForms(it.lang, x.unit)); });
    }

    function destroy(el) {
        el = NDS.resolveElement(el);
        if (!states.has(el)) return;
        items.delete(el);
        states.delete(el);
        restoreContent(el);
        NDS.state.remove(el, 'ended', 'warning');
        el.removeAttribute(WIRED_ATTRIBUTE);
    }

    function init() {
        document.querySelectorAll(SELECTOR).forEach(setupCountdown);
        addDocumentListeners();
    }

    NDS.Countdown = {
        init,
        destroy,
        setTarget(el, target) { el = NDS.resolveElement(el); if (el) { addDocumentListeners(); prepare(el); track(el, target); } }
    };
})();
