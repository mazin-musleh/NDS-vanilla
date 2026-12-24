/* NDS.Feedback — public surface
 * Rides: (none — base component)
 * Methods:
 *   NDS.Feedback.create(options)       build and insert one message — returns the element.
 *                                      options {message, status, target, position, size,
 *                                      style, showIcon, id, className, ariaLive, permanent,
 *                                      onDismiss, onCreate}
 *   NDS.Feedback.dismiss(elOrSel)      remove one message — true when it was on the page
 *   NDS.Feedback.dismissAll(container, opts) clear a container (a permanent one is only unhidden);
 *                                      {own: true} leaves the messages of fields nested in it
 * Events (dispatched ON `document`, not on the message — listen there):
 *   nds:feedback:created   detail {feedback, options} — after the message is in place
 *   nds:feedback:dismiss   detail {feedback} — before the message is removed
 * Hooks:
 *   data-permanent   a message that survives the next one: it hides instead of being
 *                    removed, and comes back when that newer message is dismissed
 * Gotchas:
 *   - There is no init(): this is a programmatic API, nothing scans for markup.
 *   - Creating a message REPLACES the existing feedback in the same target, except a nested field's.
 *     A `hidden` target that holds the message shows with it, and hides again after it.
 *   - position is 'before' | 'after' | 'prepend' | 'append' (default 'append'); the first
 *     two insert as siblings of the target, the last two inside it.
 *   - role and aria-live are derived from status — error, critical and warning are role="alert"; only error
 *     and critical are assertive.
 *   - A message has a .nds-feedback-message or a role; dismissAll() and a new message leave a bare
 *     status icon (an upload row's) alone.
 */
(function() {
    'use strict';

    // A field owns the messages inside it, except those of a field nested in it.
    const FIELD = '.nds-form-container, .nds-form-group';
    // A message has its words or a role (create() always sets one); a bare status icon in a component's
    // own markup, such as an upload row's check mark, is not one and stays.
    const isMessage = (feedback) => !feedback.closest('code') && (feedback.hasAttribute('role') || !!feedback.querySelector(':scope > .nds-feedback-message'));

    // Private state, set at different times, so one map each.
    const dismissCallbacks = new WeakMap();   // message → onDismiss
    const dismissing = new WeakSet();         // messages whose dismiss is running
    const hiddenBy = new WeakMap();           // permanent message → the newer one that hid it
    const placedAt = new WeakMap();           // message create() placed → its target
    const openedTargets = new WeakMap();      // target create() showed → true when a permanent message did it

    const isPermanent = (message) => message.hasAttribute('data-permanent');

    // Show again the hints a message hid.
    const showHints = (message, root) => root.querySelectorAll('.nds-feedback[data-permanent]').forEach(hint => {
        if (hiddenBy.get(hint) !== message) return;
        hint.removeAttribute('hidden');
        hiddenBy.delete(hint);
    });

    const api = {
        /**
         * Create and insert a feedback element
         * @param {Object} options
         * @param {string} options.message - Feedback message text (optional, can be icon-only)
         * @param {string} options.status - any data-status value (default: 'neutral')
         * @param {string|Element} options.target - Target selector or element
         * @param {string} options.position - 'before', 'after', 'prepend', 'append' (default: 'append')
         * @param {string} options.size - 'sm', 'md', 'lg' (default: none, the parent's size)
         * @param {string} options.style - '', 'ring', 'outline' (default: 'outline')
         * @param {boolean} options.showIcon - Show/hide icon (default: true)
         * @param {string} options.id - Custom ID (optional)
         * @param {string} options.className - Additional CSS classes (optional)
         * @param {string} options.ariaLive - 'polite' or 'assertive' (default: 'assertive' for error and critical, else 'polite')
         * @param {boolean} options.permanent - Persist across status changes (default: false)
         * @param {Function} options.onDismiss - Callback when dismissed (optional)
         * @param {Function} options.onCreate - Callback after creation (optional)
         * @returns {HTMLElement}
         */
        create(options = {}) {
            const {
                message = '',
                status = 'neutral',
                target = null,
                position = 'append',
                size = '',
                style = 'outline',
                showIcon = true,
                id = null,
                className = '',
                ariaLive = null,
                permanent = false,
                onDismiss = null,
                onCreate = null
            } = options;

            // No size: no class, so the message takes its parent's size (SM by default)
            const sizeClass = size ? `nds-${size}` : '';
            const styleClass = style ? `nds-${style}` : '';

            // Create feedback element with size and style classes on parent
            const feedback = document.createElement('span');
            const feedbackClasses = ['nds-feedback', sizeClass, styleClass, className].filter(token => token).join(' ');
            feedback.className = feedbackClasses;
            if (id) feedback.id = id;
            NDS.status.set(feedback, status);
            if (permanent) feedback.setAttribute('data-permanent', '');

            // Set ARIA attributes
            const isError = status === 'error' || status === 'critical';
            const role = isError || status === 'warning' ? 'alert' : 'status';
            const live = ariaLive || (isError ? 'assertive' : 'polite');
            feedback.setAttribute('role', role);
            feedback.setAttribute('aria-live', live);

            // Store onDismiss callback if provided
            if (typeof onDismiss === 'function') {
                dismissCallbacks.set(feedback, onDismiss);
            }

            // Build HTML structure
            let html = '';

            // Icon (only has nds-feedback-icon class, size/style are on parent)
            if (showIcon) {
                html += `
                    <span class="nds-feedback-icon">
                        <i class="nds-icon" aria-hidden="true"></i>
                    </span>
                `;
            }

            // Message (optional - can be icon-only)
            if (message) {
                html += `<span class="nds-feedback-message">${NDS.escapeHtml(message)}</span>`;
            }

            feedback.innerHTML = NDS.toTrustedHtml(html);

            // Attach to target
            if (target) {
                this._insertIntoTarget(feedback, target, position);
            }

            // Dispatch create event
            const event = new CustomEvent('nds:feedback:created', {
                detail: { feedback, options },
                bubbles: true
            });
            document.dispatchEvent(event);

            // Call onCreate callback
            if (typeof onCreate === 'function') {
                onCreate(feedback);
            }

            return feedback;
        },

        /**
         * Dismiss a feedback element
         * @param {string|HTMLElement} feedback - Feedback selector or element
         * @returns {boolean} Success
         */
        dismiss(feedback) {
            const el = NDS.resolveElement(feedback);
            // Gone already (a late timer), or its own onDismiss asks again.
            if (!el || dismissing.has(el)) return false;
            const parent = el.parentNode;
            if (!parent) { showHints(el, document); return false; }   // a framework may have removed it itself

            dismissing.add(el);
            try {
                document.dispatchEvent(new CustomEvent('nds:feedback:dismiss', {
                    detail: { feedback: el },
                    bubbles: true
                }));
                dismissCallbacks.get(el)?.call(el);
            } finally {
                dismissing.delete(el);
                el.remove();
                showHints(el, parent);
                // A target create() showed hides after its last message. A hint keeps it open only when it opened it.
                if (openedTargets.has(parent)) {
                    const isLeft = (message) => isMessage(message) && (openedTargets.get(parent) || !isPermanent(message));
                    if (![...parent.querySelectorAll('.nds-feedback')].some(isLeft)) {
                        parent.setAttribute('hidden', '');
                        openedTargets.delete(parent);
                    }
                }
            }
            return true;
        },

        /**
         * Dismiss all feedback elements in a container
         * @param {string|HTMLElement} container - Container selector or element
         */
        dismissAll(container, { own = false } = {}) {
            const el = NDS.resolveElement(container);
            if (!el) return;
            // own: a field's status clear must not take a nested field's message and leave its error outline.
            const owner = own && el.closest(FIELD);

            // Listed first: an onDismiss may remove a later one.
            const messages = [...el.querySelectorAll('.nds-feedback')].filter(feedback => isMessage(feedback) && !(own && feedback.parentElement.closest(FIELD) !== owner));
            messages.forEach(feedback => {
                if (isPermanent(feedback)) feedback.removeAttribute('hidden');
                else this.dismiss(feedback);
            });
        },

        /**
         * Internal: insert feedback into the target element
         * @private
         */
        _insertIntoTarget(feedback, target, position) {
            const targetEl = NDS.resolveElement(target);
            const isBeside = position === 'before' || position === 'after';
            const place = isBeside ? targetEl?.parentNode : targetEl;
            if (!place) {
                console.warn('NDS Feedback: target element not found', target);
                return;
            }

            // The messages in the same place: a group's message leaves those of the fields inside it,
            // and one beside an element leaves those beside another.
            const owner = targetEl.closest(FIELD);
            const getExisting = () => [...place.querySelectorAll('.nds-feedback')].filter(message => {
                if (!isMessage(message)) return false;
                if (!isBeside) return message.parentElement.closest(FIELD) === owner;
                const other = placedAt.get(message);
                return message.parentNode === place && !(other && other !== targetEl && other.parentNode === place);
            });

            // They make way: a permanent one hides under a transient newcomer, anything else leaves.
            // A hint the page hid itself stays the page's, unless it is hidden for a message written in the markup.
            const makeWay = (message, index, existing) => {
                if (!isPermanent(message) || isPermanent(feedback)) this.dismiss(message);
                else if (!message.hasAttribute('hidden') || hiddenBy.has(message) || existing.some(other => !isPermanent(other) && !placedAt.has(other))) {
                    message.setAttribute('hidden', '');
                    hiddenBy.set(message, feedback);
                }
            };
            getExisting().forEach(makeWay);
            getExisting().forEach(makeWay);   // again: an onDismiss may have placed another

            placedAt.set(feedback, targetEl);
            if (isBeside) {
                place.insertBefore(feedback, position === 'before' ? targetEl : targetEl.nextSibling);
                return;
            }
            if (targetEl.hasAttribute('hidden')) {
                openedTargets.set(targetEl, isPermanent(feedback));
                targetEl.removeAttribute('hidden');
            }
            targetEl.insertBefore(feedback, position === 'prepend' ? targetEl.firstChild : null);
        }
    };

    // Export to window
    NDS.Feedback = api;
})();
