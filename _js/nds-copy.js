/* NDS.Copy — public surface
 * Rides: (none — base component)
 * Requires:
 *   .nds-copy:not([data-copy]):not([data-copy-target]) sits in .nds-code — with no text source it copies nothing
 * Methods:
 *   NDS.Copy.init()                     delegate clicks on .nds-copy
 *   NDS.Copy.addListeners(selector, opts)   delegate on your own selector; one listener per
 *                                       selector, so calling it again replaces the old one.
 *                                       opts {duration, onRestore}
 *   NDS.Copy.writeText(text)            → Promise<boolean>. Clipboard write only
 *   NDS.Copy.flash(button, opts)        the success state on its own.
 *                                       opts {duration, onRestore}
 *   NDS.Copy.copyFrom(button, opts)     resolve the button's text, write it, flash on
 *                                       success → Promise<boolean>
 * Events:
 *   (none)
 * Hooks (on the button):
 *   data-copy           the literal text to copy
 *   data-copy-target    a selector — copies that element's text instead; a form field gives what it holds
 *   data-copy-label     label swap during the flash (needs a .nds-label inside); empty = "Copied" in the page language
 *   data-copy-announce  what is announced; falls back to data-copy-label, then "Copied" / "تم النسخ"
 * Gotchas:
 *   - Text resolution stops at the first hit: data-copy, then data-copy-target, then the
 *     <code> inside a surrounding .nds-code block.
 *   - Outside a secure context it falls back to a hidden textarea and execCommand, so a
 *     plain-HTTP dev address still copies.
 *   - flash() holds data-status="success" and aria-disabled for 2 seconds by default, then
 *     restores the icon, the label and the page's own two attributes, and calls onRestore. A call
 *     during a flash is ignored.
 *   - A click on an aria-disabled button copies nothing; copyFrom() still does.
 */
(function () {
    'use strict';

    // English defaults; the assets/i18n/{lang}.json pack overrides them.
    const strings = NDS.i18n.getStrings('copy', {
        copied: 'Copied',
    });

    const DEFAULT_FLASH_MS = 2000;
    const CHECKMARK_CLASS = 'nds-hgi-checkmark-circle-01';

    async function writeText(text) {
        if (text == null || text === '') return false;

        if (navigator.clipboard && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(text);
                return true;
            } catch (_) {
                // Fall through to execCommand fallback
            }
        }

        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        textarea.style.top = '0';
        // select() takes focus: it goes back after, so a keyboard user keeps their place.
        const focused = document.activeElement;
        document.body.appendChild(textarea);
        try {
            textarea.select();
            return document.execCommand('copy');
        } catch (_) {
            return false;
        } finally {
            textarea.remove();
            if (focused && focused !== document.body) focused.focus({ preventScroll: true });
        }
    }

    function flash(button, options) {
        // A second flash would snapshot the checkmark as the original icon (Enter skips pointer-events: none)
        if (!button || NDS.status.get(button) === 'success') return;
        const opts = options || {};
        const duration = opts.duration || DEFAULT_FLASH_MS;

        // A bare data-copy-label swaps in the pack's word, so the label follows the page language.
        const labelText = button.hasAttribute('data-copy-label') ? button.getAttribute('data-copy-label') || strings.text('copied') : null;
        const messageText = button.getAttribute('data-copy-announce') || labelText || strings.text('copied');

        // Icon swap: snapshot the className and replace with the mask
        // checkmark for the flash window. Wholesale replace is needed because
        // the source icon may be an HGI font glyph (`hgi hgi-stroke hgi-…`)
        // that requires its font classes removed for the mask to take over.
        const icon = button.querySelector('i, .nds-icon');
        let originalIconClass = null;
        if (icon) {
            originalIconClass = icon.getAttribute('class');
            icon.setAttribute('class', 'nds-icon ' + CHECKMARK_CLASS);
        }

        // Label swap
        let labelEl = null;
        let originalNodes = null;
        if (labelText) {
            labelEl = button.querySelector('.nds-label');
            if (labelEl) {
                originalNodes = [...labelEl.childNodes];
                labelEl.textContent = labelText;
            }
        }

        const originalStatus = NDS.status.get(button);
        const originalDisabled = button.getAttribute('aria-disabled');
        NDS.status.set(button, 'success');
        button.setAttribute('aria-disabled', 'true');
        NDS.announce(messageText);

        setTimeout(() => {
            if (originalStatus) NDS.status.set(button, originalStatus);
            else NDS.status.clear(button);
            if (originalDisabled === null) button.removeAttribute('aria-disabled');
            else button.setAttribute('aria-disabled', originalDisabled);
            if (icon) {
                if (originalIconClass == null) icon.removeAttribute('class');
                else icon.setAttribute('class', originalIconClass);
            }
            // The page wrote a new label meanwhile: that one stays.
            if (labelEl && labelEl.textContent === labelText) {
                labelEl.replaceChildren(...originalNodes);
                NDS.i18n.translate(labelEl);   // a language switch during the flash skipped it
            }
            if (typeof opts.onRestore === 'function') opts.onRestore();
        }, duration);
    }

    function findTarget(selector) {
        try {
            return document.querySelector(selector);
        } catch (_) {
            // An id that starts with a digit (#2026-ref) is no valid selector.
            return document.getElementById(selector.replace(/^#/, ''));
        }
    }

    // A field's textContent is empty or the markup's first value, never what the user typed.
    function readText(el) {
        if (el.matches('select')) return [...el.selectedOptions].map(option => option.text).join(', ');
        return (el.matches('input, textarea') ? el.value : el.textContent).trim();
    }

    function resolveText(button) {
        if (!button) return '';

        if (button.hasAttribute('data-copy')) {
            return button.getAttribute('data-copy') || '';
        }

        const targetSelector = button.getAttribute('data-copy-target');
        if (targetSelector) {
            const target = findTarget(targetSelector);
            if (target) return readText(target);
        }

        const codeWrap = button.closest('.nds-code');
        if (codeWrap) {
            // Tabbed code blocks hold one <code> per panel. Copy the button's own
            // panel, else the active (visible) panel, else the block's only code —
            // never blindly the first panel, nor a panel the whole block sits in.
            const ownPanel = button.closest('.nds-tab-panel');
            const openPanel = [...codeWrap.querySelectorAll('.nds-tab-panel')].find(panel => !panel.hidden);
            const codeBlock = (ownPanel && codeWrap.contains(ownPanel) && ownPanel.querySelector('code'))
                || (openPanel && openPanel.querySelector('code'))
                || codeWrap.querySelector('code');
            if (codeBlock) return codeBlock.textContent;
        }

        return '';
    }

    async function copyFrom(button, options) {
        const text = resolveText(button);
        if (!text) return false;
        const ok = await writeText(text);
        if (ok) flash(button, options);
        return ok;
    }

    const controllers = new Map();
    function addListeners(selector, options) {
        const clickSelector = selector || '.nds-copy';
        const opts = options || {};

        if (controllers.has(clickSelector)) controllers.get(clickSelector).abort();
        const abortController = new AbortController();
        controllers.set(clickSelector, abortController);

        document.addEventListener('click', (e) => {
            const btn = e.target.closest(clickSelector);
            // Enter and Space click a disabled look too; a flash holds aria-disabled as well.
            if (btn && btn.getAttribute('aria-disabled') !== 'true') copyFrom(btn, opts);
        }, { signal: abortController.signal });
    }

    function init() {
        addListeners('.nds-copy');
    }

    NDS.Copy = {
        init,
        addListeners: addListeners,
        writeText,
        flash,
        copyFrom
    };
})();
