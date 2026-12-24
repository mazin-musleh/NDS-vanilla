/* NDS.UserFeedback — public surface
 * Rides: nds-feedback (renders the success / error message) · nds-form (validate when the widget
 *        sits in a form, clear the errors on Close)
 * Requires:
 *   .nds-user-feedback needs .nds-user-feedback-answer-btn .nds-btn[data-answer] — the details step never opens
 *   .nds-user-feedback needs .nds-user-feedback-submit-btn — nothing is sent
 * Methods:
 *   NDS.UserFeedback.init()              scan + initialize .nds-user-feedback
 *   NDS.UserFeedback.create(el)           initialize one widget (idempotent)
 *   NDS.UserFeedback.destroy(el)          release one widget's listeners + init marker
 *   NDS.UserFeedback.setStatus(el, status)  end a send a submit listener took over:
 *                                         'success' (default) or 'error'
 * Events:
 *   nds:user-feedback:submit  on the root, bubbles, cancelable — detail { form, data, answer }
 *                             (data is a FormData of the <form> around the widget, or of the
 *                             widget's own fields with no <form>; answer is the picked button's
 *                             data-answer). Fires after validation.
 *                             Cancel it to send the data yourself, then call setStatus().
 * Hooks:
 *   action · method (the form's)                Submit sends the FormData there with
 *                                               NDS.request and shows success or error; a get puts
 *                                               it in the address. No action, or an empty one:
 *                                               success at once, nothing sent
 *   data-success-message · data-error-message   override the built-in localized text
 *   data-no-persist                             skip the cookie: never restore, never save
 *   data-answer                                 on each answer button, its value; Yes and No are
 *                                               copied to the root as yes and no
 *   name (on the answer buttons)                sends the answer under that name
 * Gotchas:
 *   - A page whose cookie says "submitted" renders straight to the success state and
 *     wires no handlers at all. Use data-no-persist in demos.
 *   - The cookie is essential/functional (`nds-feedback_<page path>`, 365 days) and needs
 *     no consent. It is saved for the page the visitor sent from.
 *   - The reasons for the other answer (.nds-why-yes / .nds-why-no) are not sent.
 *   - Submit validates the surrounding form first and stops when it fails.
 *   - An error keeps the form open with the message, so the visitor can send again.
 *     Only success is saved in the cookie.
 *   - Close during a send: a late error is dropped, a late success is saved and leaves a form
 *     opened again alone.
 */

NDS.UserFeedback = (() => {
    'use strict';

    // English defaults; the assets/i18n/{lang}.json pack overrides them.
    const strings = NDS.i18n.getStrings('user-feedback', {
        success: 'Your feedback is submitted!',
        error: 'An error occurred, please try again',
    });

    const finishers = new WeakMap();          // widget → finish(status), what setStatus() calls
    const abortControllers = new WeakMap();   // widget → AbortController of its listeners

    const startValues = new WeakMap();        // field → its value when the form opened, which Close puts back
    const pickedButtons = new WeakMap();      // widget → the answer button picked, kept over a destroy and create
    const shownFor = new WeakMap();           // widget → the cookie name its success message belongs to

    // A ; would end the cookie's name.
    const getCookieName = () => 'nds-feedback' + window.location.pathname.replace(/\//g, '_').replace(/\./g, '-').replace(/;/g, '-');

    const isBox = (field) => field.type === 'checkbox' || field.type === 'radio';
    // For a field, or a select's options, that came after the form opened.
    const getEmptyValue = (field) => {
        if (isBox(field)) return false;
        return field.tagName === 'SELECT' ? field.options[0]?.value ?? '' : field.defaultValue;
    };
    const getFieldValue = (field) => (isBox(field) ? field.checked : field.value);
    // ponytail: a <select multiple> goes back to its first option only; store its options if one shows up here.
    const findFields = (feedbackComponent) => feedbackComponent.querySelectorAll('input:not([type="hidden"], [type="submit"], [type="button"], [type="image"]), select, textarea');

    // What a <form> would send, for a widget with none around it.
    function buildFieldData(feedbackComponent) {
        const data = new FormData();
        feedbackComponent.querySelectorAll('input[name], select[name], textarea[name]').forEach(field => {
            if (field.matches(':disabled') || (isBox(field) && !field.checked) || ['submit', 'button', 'image', 'reset'].includes(field.type)) return;
            const values = field.type === 'file' ? field.files : field.tagName === 'SELECT' ? Array.from(field.selectedOptions, option => option.value) : [field.value];
            for (const value of values) data.append(field.name, value);
        });
        return data;
    }

    // Initialize a single .nds-user-feedback element. Idempotent — bails if
    // the element already carries the initialized marker.
    function create(feedbackComponent) {
        feedbackComponent = NDS.resolveElement(feedbackComponent);
        if (!feedbackComponent || feedbackComponent.hasAttribute('data-nds-user-feedback-initialized')) return;
        // NDS.init.destroy(view) finds instances through an nds* backref on the element.
        feedbackComponent.ndsUserFeedback = { destroy: () => destroy(feedbackComponent) };

        const answerButtons = Array.from(feedbackComponent.querySelectorAll('.nds-user-feedback-answer-btn .nds-btn'));
        const closeButton = feedbackComponent.querySelector('.nds-user-feedback-close');
        const submitButton = feedbackComponent.querySelector('.nds-user-feedback-submit-btn');
        const statusEl = feedbackComponent.querySelector('.nds-user-feedback-status');
        const detailsEl = feedbackComponent.querySelector('.nds-user-feedback-details');
        const submitEl = feedbackComponent.querySelector('.nds-user-feedback-submit');
        const formParts = [closeButton, detailsEl, submitEl].filter(Boolean);

        // Opt out of cookie persistence with data-no-persist: never restore a saved
        // submission and never write one (used for demos/previews).
        const persist = !feedbackComponent.hasAttribute('data-no-persist');

        const abortController = new AbortController();
        const feedbackSignal = abortController.signal;
        // The send that waits for its answer: the page it left from, and what happened since.
        let sentFrom = null, isClosed = false, hadFocus = false;

        feedbackComponent.setAttribute('data-nds-user-feedback-initialized', 'true');

        // A widget an app keeps across a route change: the message was for the other page.
        if (shownFor.has(feedbackComponent) && shownFor.get(feedbackComponent) !== getCookieName()) resetFeedback();

        if (persist && NDS.cookie.get(getCookieName()) === 'submitted') {
            showStatus('success', getCookieName());
            return; // Don't initialize interaction handlers
        }

        // A keyboard user whose control was just hidden or disabled goes to target, not to the top of the page.
        function restoreFocus(wasInside, target, options) {
            const active = document.activeElement;
            const isLost = !active || active === document.body
                || (feedbackComponent.contains(active) && (active.disabled || !active.getClientRects().length));
            if (wasInside && isLost && target) target.focus(options);
        }

        // Show details section based on answer
        function showDetails(button) {
            const wasInside = feedbackComponent.contains(document.activeElement);
            const answer = button.getAttribute('data-answer');
            pickedButtons.set(feedbackComponent, button);
            // As it opens, so what the page filled in after create() counts. Not defaultValue: React writes the live value there.
            if (!NDS.state.has(feedbackComponent, 'details')) findFields(feedbackComponent).forEach(field => {
                if (field.tagName !== 'SELECT' || field.options.length) startValues.set(field, getFieldValue(field));
            });
            NDS.state.set(feedbackComponent, 'details');

            if (answer === 'Yes' || answer === 'No') feedbackComponent.setAttribute('data-answer', answer.toLowerCase());
            else feedbackComponent.removeAttribute('data-answer');

            formParts.forEach(part => part.removeAttribute('hidden'));
            const controls = detailsEl ? Array.from(detailsEl.querySelectorAll(NDS.focusableSel)) : [];
            restoreFocus(wasInside, controls.find(control => control.getClientRects().length));
        }

        function clearMessage() {
            if (!statusEl) return;
            NDS.Feedback.dismissAll(statusEl);
            statusEl.setAttribute('hidden', '');
        }

        // Show status state with success/error using NDS.Feedback API
        function showStatus(status, cookieName) {
            const ok = status === 'success';
            // An error keeps the form open, so the visitor can send it again.
            if (ok) NDS.state.set(feedbackComponent, 'status');

            if (statusEl) {
                NDS.Feedback.dismissAll(statusEl);
                const key = ok ? 'success' : 'error';
                const custom = feedbackComponent.getAttribute(`data-${key}-message`);
                const messageEl = NDS.Feedback.create({
                    message: custom || strings.text(key),
                    status: status,
                    target: statusEl,
                    position: 'append',
                    size: 'md',
                    style: '',
                })?.querySelector('.nds-feedback-message');
                // The built-in words follow a live language change.
                if (!custom && messageEl) strings.set(messageEl, 'text', key);
                statusEl.removeAttribute('hidden');
            } else {
                // No .nds-user-feedback-status to show the message in: stamp the state only.
                console.warn('NDS UserFeedback: .nds-user-feedback-status element not found');
                NDS.status.set(feedbackComponent, status);
            }
            if (!ok) return;

            formParts.forEach(part => part.setAttribute('hidden', ''));
            // The cookie holds no score: on a return visit the recap would say (0.0).
            const score = feedbackComponent.querySelector('[data-rating-score]');
            const recap = score && score.closest('.nds-user-feedback-recap');
            if (recap) recap.hidden = !/[1-9١-٩]/.test(score.textContent);

            shownFor.set(feedbackComponent, cookieName);
            if (persist) NDS.cookie.set(cookieName, 'submitted', 365);
        }

        // The message the send ended with, then the widget back in view.
        function finish(status) {
            const cookieName = sentFrom || getCookieName();
            const wasInside = hadFocus || feedbackComponent.contains(document.activeElement);
            const isLate = isClosed || feedbackSignal.aborted;
            sentFrom = null;
            isClosed = hadFocus = false;
            // Closed or destroyed meanwhile: remember a success, but never touch a form opened again.
            if (isLate && (status !== 'success' || feedbackSignal.aborted || NDS.state.has(feedbackComponent, 'details'))) {
                if (status === 'success' && persist) NDS.cookie.set(cookieName, 'submitted', 365);
                return;
            }

            showStatus(status, cookieName);
            if (status !== 'success') restoreFocus(wasInside, submitButton);
            else if (statusEl) {
                statusEl.tabIndex = -1;
                restoreFocus(wasInside, statusEl, { preventScroll: true });
            }
            // Sticky-nav-aware scroll — no-op when the target is already
            // below the sticky nav, so short forms don't jump on submit.
            // Only the widget's own section: a tall one around it starts far above.
            NDS.scrollBelowNav(feedbackComponent.closest('.nds-user-feedback-section') || feedbackComponent, {
                offsetVar: '--userfeedback-scroll-offset',
                offsetEl: feedbackComponent,
            });
        }

        // Rating variant: carry the picked score to the form field and the recap.
        // The stars are not a form control, so the hidden input is what posts.
        function setRatingField(value) {
            const field = feedbackComponent.querySelector('[data-rating-value]');
            if (field && field.value !== String(value)) NDS.setValue(field, value);   // Rating wrote it already when they share a group

            const score = feedbackComponent.querySelector('[data-rating-score]');
            if (score) score.textContent = '(' + value.toFixed(1) + ')';
        }

        // Scoped away from .nds-user-feedback-score, which holds the average.
        function findPickedRating() { return feedbackComponent.querySelector('.nds-user-feedback-details .nds-rating'); }

        // Reset to initial state (overview)
        function resetFeedback() {
            if (sentFrom) isClosed = true;
            pickedButtons.delete(feedbackComponent);
            shownFor.delete(feedbackComponent);
            NDS.state.clear(feedbackComponent);
            NDS.status.clear(feedbackComponent);
            feedbackComponent.removeAttribute('data-answer');
            clearMessage();
            formParts.forEach(part => part.setAttribute('hidden', ''));

            findFields(feedbackComponent).forEach(field => {
                const start = startValues.has(field) ? startValues.get(field) : getEmptyValue(field);
                if (getFieldValue(field) !== start) NDS.setValue(field, start);
            });
            const picked = findPickedRating();
            if (picked && picked.ndsRating) picked.ndsRating.clear();
            setRatingField(0);

            // After the values: each change checks its field again. Errors only: a hint status is the author's.
            feedbackComponent.querySelectorAll(':is(.nds-form-container, .nds-form-group)[data-status~="error"]').forEach(field => NDS.Form.clearStatus(field));
        }

        // The reasons for the other answer sit out while the data is read, and keep their ticks for a switch back.
        function buildData(form) {
            const shown = 'nds-why-' + feedbackComponent.getAttribute('data-answer');
            const skipped = Array.from(feedbackComponent.querySelectorAll(':is(.nds-why-yes, .nds-why-no) :is(input, select, textarea)'))
                .filter(field => !field.disabled && !field.closest('.nds-why-yes, .nds-why-no').classList.contains(shown));
            skipped.forEach(field => { field.disabled = true; });
            const data = form ? new FormData(form) : buildFieldData(feedbackComponent);
            skipped.forEach(field => { field.disabled = false; });

            const pickedButton = pickedButtons.get(feedbackComponent);
            if (pickedButton && pickedButton.name && !data.has(pickedButton.name)) data.append(pickedButton.name, pickedButton.value || pickedButton.getAttribute('data-answer'));
            return data;
        }

        function sendData(action, method, data) {
            // Only the status counts, so no reply is too large. A get carries its data in the address, as a native form's does.
            if (method.toUpperCase() !== 'GET') return NDS.request(action, { method, body: data, json: false, maxBytes: Infinity });
            const url = new URL(action, document.baseURI);
            url.search = new URLSearchParams(Array.from(data, ([name, value]) => [name, typeof value === 'string' ? value : value.name]));
            return NDS.request(url.href, { json: false, maxBytes: Infinity });
        }

        function handleSubmit(e) {
            e.preventDefault();

            // .nds-form can be a <div> inside one page-wide <form>: it scopes the checks, the <form> holds the data.
            const form = feedbackComponent.closest('.nds-form') || feedbackComponent.closest('form');
            const nativeForm = feedbackComponent.closest('form');
            if (form && !NDS.Form.validate(form, { showMessages: true, focusFirst: true }).valid) return;

            const picked = findPickedRating();
            if (picked) setRatingField(picked.ndsRating ? picked.ndsRating.getValue() : Number(picked.dataset.rating) || 0);
            clearMessage();

            const data = buildData(nativeForm);
            sentFrom = getCookieName();
            isClosed = false;
            hadFocus = feedbackComponent.contains(document.activeElement);
            const pickedButton = pickedButtons.get(feedbackComponent);
            // A listener that cancels the event sends the data itself, then calls setStatus().
            const go = feedbackComponent.dispatchEvent(new CustomEvent('nds:user-feedback:submit', {
                bubbles: true, cancelable: true,
                detail: { form, data, answer: pickedButton ? pickedButton.getAttribute('data-answer') : feedbackComponent.getAttribute('data-answer') },
            }));
            if (!go) return;

            const target = [form, nativeForm].find(el => el && el.getAttribute('action'));
            if (!target) return finish('success');

            NDS.state.add(submitButton, 'loading');
            submitButton.disabled = true;
            sendData(target.getAttribute('action'), target.getAttribute('method') || 'POST', data)
                .then(() => 'success', () => 'error')
                .then(status => {
                    NDS.state.remove(submitButton, 'loading');
                    submitButton.disabled = false;
                    finish(status);
                });
        }

        abortControllers.set(feedbackComponent, abortController);
        finishers.set(feedbackComponent, finish);

        answerButtons.forEach(button => button.addEventListener('click', () => showDetails(button), { signal: feedbackSignal }));
        if (closeButton) {
            closeButton.addEventListener('click', () => {
                const wasInside = feedbackComponent.contains(document.activeElement);
                resetFeedback();
                restoreFocus(wasInside, answerButtons[0]);
            }, { signal: feedbackSignal });
        }
        if (submitButton) submitButton.addEventListener('click', handleSubmit, { signal: feedbackSignal });
    }

    function init() {
        document.querySelectorAll('.nds-user-feedback').forEach(create);
    }

    // Releases the listeners create() wired via abortControllers (a no-op when the
    // "already submitted" path never created one) and clears the init marker
    // so a later create() can re-wire the element.
    function destroy(feedbackComponent) {
        feedbackComponent = NDS.resolveElement(feedbackComponent);
        if (!feedbackComponent) return;
        abortControllers.get(feedbackComponent)?.abort();
        abortControllers.delete(feedbackComponent);
        finishers.delete(feedbackComponent);
        delete feedbackComponent.ndsUserFeedback;
        feedbackComponent.removeAttribute('data-nds-user-feedback-initialized');
    }

    // Ends a send that a nds:user-feedback:submit listener took over.
    function setStatus(feedbackComponent, status = 'success') {
        finishers.get(NDS.resolveElement(feedbackComponent))?.(status);
    }

    return { init, create, destroy, setStatus };
})();
