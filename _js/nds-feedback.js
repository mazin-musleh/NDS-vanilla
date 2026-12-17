/* NDS.Feedback — public surface
 * Rides: (none — base component)
 * Methods:
 *   NDS.Feedback.create(options)       build and insert one message — returns the element.
 *                                      options {message, status, target, position, size,
 *                                      style, showIcon, id, className, ariaLive, permanent,
 *                                      onDismiss, onCreate}
 *   NDS.Feedback.dismiss(elOrSel)      remove one message — true when it existed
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
 *   - position is 'before' | 'after' | 'prepend' | 'append' (default 'append'); the first
 *     two insert as siblings of the target, the last two inside it.
 *   - role and aria-live are derived from status — error and warning are role="alert"; only error is assertive.
 *   - A message has a .nds-feedback-message or a role; dismissAll() and a new message leave a bare
 *     status icon (an upload row's) alone.
 */
/**
 * NDS Feedback Component
 * Programmatic feedback message creation API
 *
 * Status variants: error, success, warning, info, neutral
 *
 * Usage:
 * NDS.Feedback.create({
 *     message: 'This field is required',
 *     status: 'error',
 *     target: '#email',
 *     position: 'after',
 *     style: 'outline'
 * });
 *
 * // Icon-only feedback
 * NDS.Feedback.create({
 *     status: 'error',
 *     target: '#field',
 *     size: 'md',
 *     style: 'outline'
 * });
 *
 * // Permanent feedback (tips/hints that persist)
 * NDS.Feedback.create({
 *     message: 'This is a tip',
 *     status: 'neutral',
 *     target: '#container',
 *     permanent: true
 * });
 *
 * // When new non-permanent feedback is created, permanent feedback is hidden (not dismissed)
 * // When non-permanent feedback is dismissed, permanent feedback is restored automatically
 * // When new permanent feedback is created, it replaces the existing permanent feedback
 */

(function() {
    'use strict';

    // A field owns the messages inside it, except those of a field nested in it.
    const FIELD = '.nds-form-container, .nds-form-group';
    // A message has its words or a role (create() always sets one); a bare status icon in a component's
    // own markup, such as an upload row's check mark, is not one and stays.
    const isMessage = (feedback) => feedback.hasAttribute('role') || !!feedback.querySelector(':scope > .nds-feedback-message');

    // Private per-message state, set at different times, so one map each.
    const dismissCallbacks = new WeakMap();
    const hiddenPermanents = new WeakMap();
    const hiddenTargetFeedbacks = new WeakSet();

    const api = {
        /**
         * Create and insert a feedback element
         * @param {Object} options
         * @param {string} options.message - Feedback message text (optional, can be icon-only)
         * @param {string} options.status - 'error', 'success', 'warning', 'info', 'neutral' (default: 'neutral')
         * @param {string|Element} options.target - Target selector or element
         * @param {string} options.position - 'before', 'after', 'prepend', 'append' (default: 'append')
         * @param {string} options.size - 'sm', 'md', 'lg' (default: 'sm')
         * @param {string} options.style - '', 'ring', 'outline' (default: 'outline')
         * @param {boolean} options.showIcon - Show/hide icon (default: true)
         * @param {string} options.id - Custom ID (optional)
         * @param {string} options.className - Additional CSS classes (optional)
         * @param {string} options.ariaLive - 'polite' or 'assertive' (default: 'assertive' for error, else 'polite')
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
            const role = (status === 'error' || status === 'warning') ? 'alert' : 'status';
            const live = ariaLive || (status === 'error' ? 'assertive' : 'polite');
            feedback.setAttribute('role', role);
            feedback.setAttribute('aria-live', live);

            // Store onDismiss callback if provided
            if (onDismiss) {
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
            if (onCreate && typeof onCreate === 'function') {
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
            if (!el) return false;

            // Store target element before removal
            const targetWasHidden = hiddenTargetFeedbacks.has(el);
            const parent = el.parentNode;

            // Dispatch dismiss event
            const event = new CustomEvent('nds:feedback:dismiss', {
                detail: { feedback: el },
                bubbles: true
            });
            document.dispatchEvent(event);

            // Call onDismiss callback if stored
            const dismissCallback = dismissCallbacks.get(el);
            if (typeof dismissCallback === 'function') {
                dismissCallback.call(el);
            }

            // Restore hidden permanent feedback elements
            const hiddenPermanent = hiddenPermanents.get(el);
            if (hiddenPermanent && hiddenPermanent.length > 0) {
                hiddenPermanent.forEach(permanentFeedback => {
                    if (permanentFeedback && permanentFeedback.parentNode) {
                        permanentFeedback.removeAttribute('hidden');
                    }
                });
            }

            // Remove from DOM
            el.remove();

            // If target was hidden and there are no more non-permanent feedback elements, hide target again
            if (targetWasHidden && parent) {
                const remainingFeedback = parent.querySelectorAll('.nds-feedback:not([data-permanent])');
                if (remainingFeedback.length === 0) {
                    parent.setAttribute('hidden', '');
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

            el.querySelectorAll('.nds-feedback').forEach(feedback => {
                if (feedback.closest('code') || !isMessage(feedback)) return;
                if (own && feedback.parentElement.closest(FIELD) !== owner) return;
                if (feedback.hasAttribute('data-permanent')) {
                    feedback.removeAttribute('hidden');
                    return;
                }
                this.dismiss(feedback);
            });
        },

        /**
         * Internal: insert feedback into the target element
         * @private
         */
        _insertIntoTarget(feedback, target, position) {
            const targetEl = NDS.resolveElement(target);
            if (!targetEl) {
                console.warn('NDS Feedback: target element not found', target);
                return false;
            }

            const hiddenPermanent = [];
            const newIsPermanent = feedback.hasAttribute('data-permanent');

            // A message already there makes way: a permanent one hides under a transient
            // newcomer, anything else leaves.
            const makeWay = (existing) => {
                if (existing.hasAttribute('data-permanent') && !newIsPermanent) {
                    existing.setAttribute('hidden', '');
                    hiddenPermanent.push(existing);
                    return;
                }
                hiddenPermanents.delete(existing);
                this.dismiss(existing);
            };

            // Handle existing feedback from target area before adding new one
            if (position === 'prepend' || position === 'append') {
                // A group's message leaves the messages of the fields inside it.
                const owner = targetEl.closest(FIELD);
                targetEl.querySelectorAll('.nds-feedback').forEach(existingFeedback => {
                    if (!existingFeedback.closest('code') && isMessage(existingFeedback) && existingFeedback.parentElement.closest(FIELD) === owner) makeWay(existingFeedback);
                });
            } else {
                const parent = targetEl.parentNode;
                parent?.querySelectorAll('.nds-feedback').forEach(existingFeedback => {
                    if (!existingFeedback.closest('code') && isMessage(existingFeedback) && existingFeedback.parentNode === parent) makeWay(existingFeedback);
                });
            }

            // Store references to hidden permanent feedback on the new feedback element
            if (hiddenPermanent.length > 0) {
                hiddenPermanents.set(feedback, hiddenPermanent);
            }

            // Remove hidden attribute from target if it exists (for progressive enhancement)
            // Store if target was hidden so we can restore it later
            if (targetEl.hasAttribute('hidden')) {
                hiddenTargetFeedbacks.add(feedback);
                targetEl.removeAttribute('hidden');
            }

            switch(position) {
                case 'before':
                    targetEl.parentNode.insertBefore(feedback, targetEl);
                    break;
                case 'after':
                    targetEl.parentNode.insertBefore(feedback, targetEl.nextSibling);
                    break;
                case 'prepend':
                    targetEl.insertBefore(feedback, targetEl.firstChild);
                    break;
                case 'append':
                default:
                    targetEl.appendChild(feedback);
                    break;
            }

            return true;
        }
    };

    // Export to window
    NDS.Feedback = api;
})();
