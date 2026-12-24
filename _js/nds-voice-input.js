/* NDS.VoiceInput — public surface
 * Rides: nds-forms (the `listening` state on the field container; soft — a bare input just
 *        gets its value set)
 * Requires:
 *   .nds-voice-input:not([data-voice-target]) sits in .nds-form-control — there is no input to fill
 * Methods:
 *   NDS.VoiceInput.init()              install the delegated click handler (idempotent)
 *   NDS.VoiceInput.isSupported()        Web Speech API available? — gate your own UI on it
 * Events:
 *   (none — the transcript lands in the input, then `input` and `change` are dispatched)
 * Hooks:
 *   data-voice-target   id, name, or data-name of the input or textarea to dictate into; a name
 *                       in the button's own form comes first. Without the attribute, the
 *                       button's own .nds-form-control input.
 * Gotchas:
 *   - The button is never hidden on an unsupported browser; a click shows a message under
 *     the field instead. Gate on isSupported() if you want it gone.
 *   - Listening stops 30 seconds after the mic opens, when focus leaves the field and its button,
 *     when the form is sent, and when the page is hidden.
 *   - A read-only or disabled field takes no dictation.
 *   - Words go in at the caret, or over the selection, and keep the text around them; a field
 *     the user was not in, or one with no caret (email), takes them at the end.
 *   - Interim words are written into the input as they arrive, each with `input`; the final
 *     result, or a stop before it, adds `change`.
 *   - Text typed around the dictated words is kept; an edit to the words themselves stops the mic.
 *   - Messages (no speech, permission, timeout) are a neutral field message for 4 seconds,
 *     through NDS.Form.setStatus, so they sit where the field's validation message does;
 *     a message they cover comes back after.
 */
// A delegated library, like NDS.Export: init() installs ONE document-level click listener, so a
// button added later works with no per-element sweep. The Web Speech engine lives here too: it has
// no other consumer.
(function() {
    'use strict';

    var VOICE_TIMEOUT = 30000; // auto-stop after 30s of listening

    // English defaults; the assets/i18n/{lang}.json pack overrides them.
    var strings = NDS.i18n.getStrings('voice-input', {
        start: 'Start voice input ({language})',
        stop: 'Stop voice input',
        language: 'English',
        'no-speech': 'No speech detected',
        'not-allowed': 'Microphone permission required',
        'audio-capture': 'Microphone access denied',
        network: 'Network error',
        aborted: 'Voice input cancelled',
        'language-not-supported': 'Language not supported',
        default: 'Voice input error',
        timeout: 'Voice input timed out',
        unsupported: 'Voice input is not supported in this browser',
    });

    // ── Web Speech engine (internal, lazy) ────────────────────────────
    // The AudioContext is created on the first tone and recognition on the
    // first start — nothing here runs until a voice button is clicked.
    var audioContext = null;

    function playTone(frequency, duration) {
        try {
            var context = audioContext = audioContext || new AudioContext();
            if (context.state === 'suspended') context.resume();
            var oscillator = context.createOscillator();
            var gain = context.createGain();
            var now = context.currentTime;
            oscillator.connect(gain).connect(context.destination);
            oscillator.frequency.setValueAtTime(frequency, now);
            oscillator.type = 'sine';
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + duration / 1000);
            oscillator.start(now);
            oscillator.stop(now + duration / 1000);
        } catch (e) {
            // Silent fail
        }
    }

    var tone = {
        start: function() { playTone(800, 200); },
        end: function() { playTone(400, 300); },
        error: function() { playTone(200, 400); }
    };

    function isSupported() {
        return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
    }

    function getLanguage() {
        return NDS.isArabic ? 'ar-SA' : (document.documentElement.lang || 'en-US');
    }

    // The pack's word. A page language with no pack gets the English label, so its name is English too.
    function getLanguageName() {
        var word = strings.text('language'), language = getLanguage();
        if (word !== strings.defaults.language || /^en\b/i.test(language)) return word;
        try { return new Intl.DisplayNames(['en'], { type: 'language' }).of(language); } catch (e) { return word; }
    }

    function createRecognition() {
        var recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = getLanguage();
        recognition.maxAlternatives = 1;
        return recognition;
    }

    function listen(recognition, callbacks) {
        var finalTranscript = '';

        recognition.onstart = function() {
            tone.start();
            callbacks.onStart();
        };
        recognition.onresult = function(event) {
            var interimTranscript = '';
            for (var i = event.resultIndex; i < event.results.length; i++) {
                var transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) finalTranscript += transcript;
                else interimTranscript += transcript;
            }
            callbacks.onResult({
                final: finalTranscript,
                interim: interimTranscript,
                isFinal: event.results[event.results.length - 1].isFinal
            });
        };
        recognition.onerror = function(event) {
            tone.error();
            callbacks.onError(event.error);
        };
        recognition.onend = callbacks.onEnd;
        recognition.start();
    }

    // ── Helpers ───────────────────────────────────────────────────────

    // Resolve the button's target input: explicit data attribute first (button
    // anywhere), then fall back to the surrounding form-control's primary input.
    // Fields only: a <meta name="description"> shares its name with a likely field. A custom
    // element with a text value (<ion-input>) is one.
    function isField(el) {
        return el.matches('input:not([type="hidden"]), textarea') || (el.localName.includes('-') && typeof el.value === 'string');
    }

    function resolveInput(button) {
        var target = button.getAttribute('data-voice-target');
        if (target) {
            var escaped = CSS.escape(target);
            var find = function(scope, match) { return scope && Array.from(scope.querySelectorAll(match)).find(isField); };
            var byName = '[name="' + escaped + '"]', byDataName = '[data-name="' + escaped + '"]';
            return find(document, '#' + escaped)
                || find(button.form, byName) || find(button.form, byDataName)
                || find(document, byName) || find(document, byDataName);
        }
        var formControl = button.closest('.nds-form-control');
        if (!formControl) return null;
        return formControl.querySelector(':scope > input[type="text"], :scope > input[type="email"], :scope > input[type="search"], :scope > textarea')
            || formControl.querySelector(':scope > input, :scope > textarea');
    }

    var shownMessages = new WeakMap(); // container → { prev, timer } of its showing message

    // A 4-second field message, placed like any field message (a placeholder hides once the
    // field has text). Neutral: a mic problem is not an invalid value. The message it covered
    // comes back.
    function showMessage(input, message) {
        if (!input) return;
        var container = input.closest('.nds-form-container');
        if (!container) {
            var el = NDS.Feedback.create({ message: message, status: 'neutral', target: input, position: 'after', style: 'outline' });
            setTimeout(function() { NDS.Feedback.dismiss(el); }, 4000);
            return;
        }
        // A second message within 4 s keeps the first one's prev: the field's own message comes back, not ours.
        var shown = shownMessages.get(container);
        if (shown) clearTimeout(shown.timer);
        // A message written in the markup has no data-message: read it from its element. Feedback brings
        // a permanent one back itself.
        var ownText = Array.from(container.querySelectorAll('.nds-feedback:not([data-permanent]):not([hidden]) .nds-feedback-message'))
            .find(function(el) { return el.closest('.nds-form-container') === container; });
        var prev = shown && container.getAttribute('data-message') === shown.message ? shown.prev : {
            status: NDS.status.get(container) || (ownText ? NDS.status.get(ownText.closest('.nds-feedback')) : ''),
            message: container.getAttribute('data-message') || (ownText ? ownText.textContent.trim() : '')
        };
        NDS.Form.setStatus(input, 'neutral', { message });
        shownMessages.set(container, { message: message, prev: prev, timer: setTimeout(function() {
            shownMessages.delete(container);
            if (container.getAttribute('data-message') !== message) return; // validation wrote since
            NDS.Form.clearStatus(input);
            if (prev.message) NDS.Form.setStatus(input, prev.status || 'neutral', { message: prev.message });
            else if (prev.status) NDS.Form.setStatus(input, prev.status);
        }, 4000) });
    }

    // The field that last lost focus: a click on the mic moves focus off it, and its caret
    // counts only if the user was in it. Buttons do not count: Tab passes Clear on the way to the mic.
    var lastBlurred = null;

    // ── Per-button session (lazy, kept in a WeakMap) ──────────────────
    var sessions = new WeakMap();

    function getSession(button) {
        var session = sessions.get(button);
        if (!session) { session = createSession(button); sessions.set(button, session); }
        return session;
    }

    function createSession(button) {
        var isListening = false;
        var recognition = null;
        var timeout = null;
        var input = null;
        var container = null;
        var watch = null;
        var before = '', spoken = '', after = '';
        var isWriting = false;   // our own write, not the user's
        var hasTyped = false;    // the user typed around the spoken words, so the caret is theirs
        var isPending = false;   // words in the field that no change event has reported
        var isOpen = false;      // the mic opened, so its closing is heard

        // Dictation goes in at the caret (or over the selection), like OS dictation;
        // a field the user was not in, or one with no caret (email), takes it at the end.
        function markInsertPoint() {
            var value = input.value, selectionStart = null, e = null;
            if (document.activeElement === input || lastBlurred === input) {
                try { selectionStart = input.selectionStart; e = input.selectionEnd; } catch (error) {}
            }
            if (selectionStart == null) selectionStart = e = value.length;
            before = value.slice(0, selectionStart);
            after = value.slice(e);
            spoken = '';
        }

        // Someone else changed the field while the mic is open: keep what they wrote around the
        // spoken words. An edit to the words themselves ends dictation, or the next result undoes it.
        function followEdit() {
            if (isWriting) return;
            var value = input.value;
            if (!spoken) return markInsertPoint();
            hasTyped = true;
            if (value.startsWith(before + spoken)) after = value.slice(before.length + spoken.length);
            else if (value.endsWith(spoken + after)) before = value.slice(0, value.length - spoken.length - after.length);
            else stop();
        }

        // Each partial result fires input, as typing does; the final one adds change.
        function write(text, done) {
            if (text && before && !/[\s(\[{«]$/.test(before)) text = ' ' + text;
            if (text && after && !/^[\s.,;:!?)\]}»…،؛؟]/.test(after)) text += ' ';
            // A script write skips maxlength, so trim to it here.
            if (input.maxLength >= 0) text = text.slice(0, Math.max(0, input.maxLength - before.length - after.length));
            var caret = before.length + text.length;
            if (hasTyped) {
                var at = input.selectionStart;
                caret = at <= before.length ? at : at + text.length - spoken.length;
            }
            var value = before + text + after;
            if (value === input.value && !isPending) return; // a full field takes nothing
            spoken = text;
            isPending = !done;
            isWriting = true;
            try { NDS.setValue(input, value, { change: !!done }); } finally { isWriting = false; }
            // The app may rewrite the case as it takes the value: compare the next edit with what it left.
            if (input.value.length === value.length) {
                before = input.value.slice(0, before.length);
                spoken = input.value.slice(before.length, before.length + text.length);
                after = input.value.slice(before.length + text.length);
            }
            try { input.setSelectionRange(caret, caret); } catch (error) {}
        }

        function syncLabel() {
            NDS.aria.label(button, isListening ? strings.text('stop') : strings.text('start', { language: getLanguageName() }));
        }

        function stop(reason) {
            isListening = false;
            if (isOpen && reason !== 'error') tone.end();
            isOpen = false;
            if (recognition) {
                // Detach handlers before aborting so the abort's own end/error
                // events don't re-enter — no spurious "cancelled" message after a
                // final result or an intentional stop, and no double-stop.
                recognition.onstart = recognition.onresult = recognition.onerror = recognition.onend = null;
                try { recognition.abort(); } catch (e) {}
                recognition = null;
            }
            if (timeout) { clearTimeout(timeout); timeout = null; }
            if (watch) { watch.abort(); watch = null; }

            if (container) NDS.state.remove(container, 'listening');
            NDS.aria.pressed(button, false);
            syncLabel();
            // Words that stay in the field are a change, final result or not.
            if (isPending) { isPending = false; input.dispatchEvent(new Event('change', { bubbles: true })); }
        }

        function armTimeout() {
            clearTimeout(timeout);
            timeout = setTimeout(function() {
                stop();
                showMessage(input, strings.text('timeout'));
            }, VOICE_TIMEOUT);
        }

        function start() {
            // Resolve at click time so the target can be anywhere and load order
            // doesn't matter — it only has to exist when the user clicks.
            input = resolveInput(button);
            if (!input || input.readOnly || input.matches(':disabled')) return;
            container = input.closest('.nds-form-container');

            recognition = createRecognition();
            isListening = true;
            hasTyped = false;
            if (container) NDS.state.add(container, 'listening');
            NDS.aria.pressed(button, true);
            syncLabel();
            markInsertPoint();
            input.focus();
            // Leaving the field and its mic, sending the form or hiding the page ends dictation. A press on
            // the mic toggles it itself: Safari does not focus a pressed button, so the press flag tells that blur apart.
            watch = new AbortController();
            var signal = watch.signal;
            var pressing = false;
            var isOurs = function (el) { return el === input || el === button; };
            // When only the window loses focus (another app, the permission prompt), activeElement stays.
            var handleBlur = function (e) {
                if (!pressing && document.activeElement !== e.target && !isOurs(e.relatedTarget)) stop();
            };
            // A press dragged off the mic sends no click, and Safari has sent the only blur already.
            var handleRelease = function (e) {
                if (!pressing || (e.type === 'pointerup' && button.contains(e.target))) return;
                pressing = false;
                if (!isOurs(document.activeElement)) stop();
            };
            button.addEventListener('pointerdown', function (e) { pressing = e.button === 0; }, { signal });
            document.addEventListener('click', function () { pressing = false; }, { capture: true, signal });
            document.addEventListener('pointerup', handleRelease, { signal });
            document.addEventListener('pointercancel', handleRelease, { signal });
            document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); }, { signal });
            input.addEventListener('blur', handleBlur, { signal });
            button.addEventListener('blur', handleBlur, { signal });
            input.addEventListener('input', followEdit, { signal });
            // Capture: the last change lands before the app's own submit handler reads the value.
            if (input.form) input.form.addEventListener('submit', stop, { capture: true, signal });

            // Armed twice: a permission prompt nobody answers ends too, and one answered late keeps the full time.
            armTimeout();

            listen(recognition, {
                onStart: function() { isOpen = true; armTimeout(); },
                onResult: function(result) {
                    write(result.isFinal ? result.final.trim() : (result.final + result.interim).trim(), result.isFinal);
                    if (result.isFinal) stop();
                },
                onError: function(error) {
                    stop('error');
                    showMessage(input, strings.text(strings.has(error) ? error : 'default'));
                },
                onEnd: stop
            });
        }

        return {
            toggle: function() { isListening ? stop() : start(); },
            stop: stop,
            syncLabel: syncLabel
        };
    }

    // ── Delegated click handler (the whole "init") ────────────────────
    var initDone = false;

    function handleVoiceClick(e) {
        var button = e.target.closest && e.target.closest('.nds-voice-input');
        if (!button) return;
        e.preventDefault(); // a button with no type would send the form
        if (!isSupported()) {
            // No hiding — tell the user in the field, leave the button alone.
            showMessage(resolveInput(button), strings.text('unsupported'));
            return;
        }
        getSession(button).toggle();
    }

    function init() {
        if (initDone) return;
        initDone = true;
        document.addEventListener('click', handleVoiceClick);
        document.addEventListener('focusout', function(e) { if (e.target.matches('input, textarea')) lastBlurred = e.target; });
        // Core leaves a label a script wrote, so a button that has been used writes its own again.
        document.addEventListener('nds:language:change', function() {
            document.querySelectorAll('.nds-voice-input').forEach(function(btn) {
                var session = sessions.get(btn);
                if (session) session.syncLabel();
            });
        });
        // If a button is removed mid-listening, stop its session so the mic
        // doesn't stay open until the 30s timeout. Pooled observer, fires only
        // on real removals (reparents are filtered out by the bus).
        NDS.onDomRemove('.nds-voice-input', function(buttons) {
            buttons.forEach(function(btn) {
                var session = sessions.get(btn);
                if (session) session.stop();
            });
        });
    }

    NDS.VoiceInput = {
        init: init,
        isSupported: isSupported
    };

})();
