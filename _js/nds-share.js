/* NDS.Share — public surface
 * Rides: nds-copy (the copy-link action)
 *      · nds-dropmenu (when the buttons sit in a menu; soft — an inline row works too)
 * Requires:
 *   .nds-share needs .nds-share-x, .nds-share-linkedin, .nds-share-whatsapp, .nds-share-copy, .nds-share-device, [data-share-href] — no button shares
 * Methods:
 *   NDS.Share.init()   delegate clicks on .nds-share, and show each .nds-share-device where
 *                      the browser has navigator.share — safe to call again
 * Events:
 *   (none)
 * Hooks:
 *   data-share-url     on the .nds-share wrapper; defaults to the page URL. A URL whose
 *                      scheme is not http(s), mailto or tel is rejected and the page URL is used
 *   data-share-title   on the wrapper; defaults to document.title
 *   data-share-href    on any other button in the wrapper: a link pattern for a target the
 *                      classes don't cover; {url} and {title} are filled in, encoded
 * Gotchas:
 *   - The built-in targets are identified by CLASS: .nds-share-x, .nds-share-linkedin,
 *     .nds-share-whatsapp, .nds-share-copy, .nds-share-device. A class wins over data-share-href.
 *   - .nds-share-device opens the device's share sheet. Write it `hidden`: init() shows it
 *     only where the browser has navigator.share. One added later needs init() again.
 *   - X, LinkedIn, WhatsApp and data-share-href open a 600×400 popup window; a mailto: or
 *     tel: pattern opens in the same tab, so no empty window stays behind.
 *   - init() stamps .nds-share-menu on each share dropmenu's menu.
 */
(function () {
    'use strict';

    // noopener: the page in the popup must not steer this one. Size alone does not cut that link.
    const POPUP_FEATURES = 'width=600,height=400,noopener';

    function openPopup(url) {
        window.open(url, '_blank', POPUP_FEATURES);
    }

    function shareOnX(url, title) {
        openPopup(`https://x.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`);
    }

    function shareOnLinkedIn(url) {
        openPopup(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`);
    }

    function shareOnWhatsApp(url, title) {
        openPopup(`https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}`);
    }

    // Read the share URL from the wrapper, validating the scheme. The
    // `data-share-url` attribute is caller-controlled markup; without
    // validation, `data-share-url="javascript:alert(1)"` would pollute the
    // clipboard via the copy path (and any future direct-navigation caller).
    // Falls back to the page URL when the attribute is missing or its
    // scheme is outside the navigation allowlist.
    function getShareUrl(wrapper) {
        return NDS.toSafeUrl(wrapper.getAttribute('data-share-url')) || window.location.href;
    }

    async function copyLink(url, button, wrapper) {
        const ok = await NDS.Copy.writeText(url);
        if (!ok) return;
        // A menu closed and opened again during the flash is a new visit: it stays open.
        let isReopened = false;
        if (wrapper.ndsDropmenu) wrapper.addEventListener('nds:dropmenu:opened', () => { isReopened = true; }, { once: true });
        NDS.Copy.flash(button, {
            onRestore: () => {
                if (!isReopened) wrapper.ndsDropmenu?.close();
            }
        });
    }

    function handleClick(button) {
        const wrapper = button.closest('.nds-share');
        if (!wrapper) return;
        const url = getShareUrl(wrapper);
        const title = wrapper.getAttribute('data-share-title') || document.title;

        if (button.classList.contains('nds-share-x')) shareOnX(url, title);
        else if (button.classList.contains('nds-share-linkedin')) shareOnLinkedIn(url);
        else if (button.classList.contains('nds-share-whatsapp')) shareOnWhatsApp(url, title);
        else if (button.classList.contains('nds-share-copy')) copyLink(url, button, wrapper);
        else if (button.classList.contains('nds-share-device')) shareOnDevice(url, title);
        else shareOnHref(button.getAttribute('data-share-href'), url, title);
    }

    function shareOnDevice(url, title) {
        // The sheet takes web links only: a mail or phone link goes as text.
        const data = /^https?:/.test(url) ? { url, title } : { text: url, title };
        // A closed sheet rejects: nothing to show
        navigator.share(data).catch(() => {});
    }

    function shareOnHref(template, url, title) {
        const href = NDS.toSafeUrl(template && template.replace(/\{(url|title)\}/g, (_, key) => encodeURIComponent(key === 'url' ? url : title)));
        if (!href) return;
        // A mail or phone link opens its app; in a popup it would leave an empty window
        if (/^(mailto|tel):/.test(href)) window.location.href = href;
        else openPopup(href);
    }

    const TARGET_SELECTOR = '.nds-share-x, .nds-share-linkedin, .nds-share-whatsapp, .nds-share-copy, .nds-share-device, [data-share-href]';

    let abortController = null;
    function init() {
        if (abortController) abortController.abort();
        abortController = new AbortController();
        // Identifier on each share menu (rule: a component-owned menu names
        // itself). Share items are plain buttons — no nested dropmenu to
        // mis-stamp — so a scoped sweep is unambiguous.
        document.querySelectorAll('.nds-share .nds-dropmenu-menu')
            .forEach(menu => menu.classList.add('nds-share-menu'));
        if (navigator.share) document.querySelectorAll('.nds-share-device').forEach(button => { button.hidden = false; });
        document.addEventListener('click', (e) => {
            const button = e.target.closest(TARGET_SELECTOR);
            if (!button) return;
            handleClick(button);
        }, { signal: abortController.signal });
    }

    NDS.Share = { init };
})();
