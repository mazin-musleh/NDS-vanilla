/* NDS.Cookies — public surface
 * Rides: nds-panel (the bottom sheet) · NDS.consent (the consent store) · nds-scroll-more
 *        · nds-switch-toggle (the categories)
 * Methods:
 *   NDS.Cookies.init()                     open the panel after 6 seconds when no choice is
 *                                          stored and the visitor did not close it lately
 *   NDS.Cookies.open(view?, opener?)       open on 'notice' (default) or 'manage'
 *   NDS.Cookies.close()
 * Events:
 *   (none — the choice fires nds:cookies:consent from NDS.consent.set)
 * Hooks:
 *   #nds-cookies-panel               a page's own panel, in the DOM or a <template>, replaces the
 *                                  built one: text, links and categories are then the page's
 *   data-cookies-toggle[="manage"] on any button outside the panel — opens it (armed by the loader)
 *   data-cookies-view              notice | manage | done — the views inside the panel
 *   data-cookies-action            accept | reject | save (then done) · manage · undo (back to notice)
 *   data-cookies-category          on a switch input in the manage view — the category it allows
 *   data-cookies-no-auto-open      on <html> — no auto-open on this page (a kiosk, a TV); the
 *                                  toggle buttons still open it
 * Gotchas:
 *   - A lazy BUNDLE like Accessibility, on every page: fetched only for a visitor with no stored
 *     choice (the loader entry's eager()) or on the first data-cookies-toggle press.
 *   - The built panel's text comes from the cookies section of assets/i18n/{lang}.json, loaded before it is
 *     built, so it never shows English first. A page's own panel keeps its own text.
 *   - Closing without a choice stores none and hides the auto-open for 30 minutes under
 *     nds-cookies-dismissed. That key is never read as consent.
 *   - The auto-open never takes focus, and waits while a panel, a modal, a menu or the image viewer is open.
 *   - The done view closes itself after 5 s. Keyboard focus pauses it; a click in the panel
 *     keeps it open. A page's own panel shows the countdown when its close button carries the ring.
 *   - Before the auto-open, the panel is built (or a page's template unpacked) while the
 *     page is idle, hidden: #nds-cookies-panel exists before it first shows.
 */
(() => {
    'use strict';

    const PANEL_ID = 'nds-cookies-panel';
    const DISMISS_KEY = 'nds-cookies-dismissed';
    const DELAY = 6000;
    const RETRY_DELAY = 500;
    const CLOSE_DELAY = 5000;
    const categories = ['performance', 'functional', 'targeting'];

    // English defaults; the assets/i18n/{lang}.json pack overrides them.
    const strings = NDS.i18n.getStrings('cookies', {
        panel_label: 'Cookie settings',
        title: 'Cookies',
        description: 'This site uses cookies to make it easy to use and to improve your experience. If you continue to browse, you accept the Terms and Conditions of this site and its use of cookies.',
        accept: 'Accept',
        reject: 'Reject',
        manage: 'Manage',
        close: 'Close',
        scroll_panel: 'Scroll panel',
        manage_title: 'Manage Cookies',
        manage_description: 'This site stores cookies on your browser. They are mostly used to make the site work as you expect. They do not usually identify you. You can turn off some types below, but parts of the site and its services may then not work.',
        types: 'Cookie types',
        necessary: 'Necessary Cookies',
        necessary_info: 'Always active',
        performance: 'Performance Cookies',
        functional: 'Functional Cookies',
        targeting: 'Targeting Cookies',
        confirm: 'Confirm My Choices',
        reject_all: 'Reject All',
        done_title: 'Thank you!',
        done: 'Your choice is saved. To change it, select Undo.',
        undo: 'Undo',
    });


    const getEscapedText = (key) => NDS.escapeHtml(strings.text(key));
    const buildCloseButton = (ring = '') => `<div class="nds-panel-action">
          <button type="button" class="nds-btn nds-subtle nds-icon-only" data-panel-close aria-label="${getEscapedText('close')}" data-i18n-aria-label="cookies.close">
            <i class="nds-icon nds-hgi-cancel-01" aria-hidden="true"></i>${ring}
          </button>
        </div>`;
    // Scroll More, as in the a11y panel: a long view scrolls, and a button brings the rest up.
    const scrollBody = (inner) => `<div class="nds-panel-body nds-scroll-more">
      <div class="nds-scroll-more-content nds-flex nds-col">${inner}
      </div>
      <button type="button" class="nds-btn nds-subtle nds-show-more" aria-label="${getEscapedText('scroll_panel')}" data-i18n-aria-label="cookies.scroll_panel">
        <i class="nds-icon nds-hgi-arrow-down-01" aria-hidden="true"></i>
      </button>
    </div>`;
    const buildCategory = (name, locked) => `<div class="nds-form-container nds-switch">
            <div class="nds-form-header">
              <label for="nds-cookies-${name}"><span class="nds-label" data-i18n="cookies.${name}">${getEscapedText(name)}</span>${locked ? `<span class="nds-info" data-i18n="cookies.${name}_info">${getEscapedText(name + '_info')}</span>` : ''}</label>
            </div>
            <div class="nds-form-control">
              <div class="nds-switch-toggle">
                <input type="checkbox" role="switch" id="nds-cookies-${name}" class="nds-switch-input" data-cookies-category="${name}"${locked ? ' checked disabled' : ''}>
                <div class="nds-switch-track"><div class="nds-switch-thumb"></div></div>
              </div>
            </div>
          </div>`;

    function buildPanelMarkup() {
        return `<dialog id="${PANEL_ID}" class="nds-panel nds-cookies" data-panel-side="bottom" data-panel-static aria-label="${getEscapedText('panel_label')}" data-i18n-aria-label="cookies.panel_label">
  <div class="nds-cookies-view" data-cookies-view="notice">
    <div class="nds-panel-header">
      <span class="nds-featured-icon nds-circle"><i class="nds-icon nds-hgi-cookie" aria-hidden="true"></i></span>
      <div class="nds-panel-text"><span class="nds-panel-title" data-i18n="cookies.title">${getEscapedText('title')}</span></div>
      ${buildCloseButton()}
    </div>
    ${scrollBody(`
      <p data-i18n="cookies.description">${getEscapedText('description')}</p>`)}
    <div class="nds-panel-footer nds-col-sm">
      <button type="button" class="nds-btn nds-primary" data-cookies-action="accept"><span class="nds-label" data-i18n="cookies.accept">${getEscapedText('accept')}</span></button>
      <button type="button" class="nds-btn nds-secondary-outline" data-cookies-action="reject"><span class="nds-label" data-i18n="cookies.reject">${getEscapedText('reject')}</span></button>
      <button type="button" class="nds-btn nds-subtle" data-cookies-action="manage"><span class="nds-label" data-i18n="cookies.manage">${getEscapedText('manage')}</span></button>
    </div>
  </div>
  <div class="nds-cookies-view" data-cookies-view="manage" hidden>
    <div class="nds-panel-header">
      <span class="nds-featured-icon nds-circle"><i class="nds-icon nds-hgi-cookie" aria-hidden="true"></i></span>
      <div class="nds-panel-text"><span class="nds-panel-title" data-i18n="cookies.manage_title">${getEscapedText('manage_title')}</span></div>
      ${buildCloseButton()}
    </div>
    ${scrollBody(`
      <p data-i18n="cookies.manage_description">${getEscapedText('manage_description')}</p>
      <fieldset class="nds-form-group nds-switch-group" aria-label="${getEscapedText('types')}" data-i18n-aria-label="cookies.types">
        ${buildCategory('necessary', true)}
        ${categories.map(categoryName => buildCategory(categoryName)).join('')}
      </fieldset>`)}
    <div class="nds-panel-footer nds-col-sm">
      <button type="button" class="nds-btn nds-primary" data-cookies-action="save"><span class="nds-label" data-i18n="cookies.confirm">${getEscapedText('confirm')}</span></button>
      <button type="button" class="nds-btn nds-secondary-outline" data-cookies-action="reject"><span class="nds-label" data-i18n="cookies.reject_all">${getEscapedText('reject_all')}</span></button>
    </div>
  </div>
  <div class="nds-cookies-view" data-cookies-view="done" hidden>
    <div class="nds-panel-header">
      <span class="nds-featured-icon nds-circle" data-status="success"><i class="nds-icon nds-hgi-checkmark-circle-02" aria-hidden="true"></i></span>
      <div class="nds-panel-text"><span class="nds-panel-title" data-i18n="cookies.done_title">${getEscapedText('done_title')}</span></div>
      ${buildCloseButton(`
            <div class="nds-progress-circle">
              <svg width="100%" height="100%" viewBox="0 0 24 24">
                <circle class="nds-progress-bg" cx="12" cy="12" r="10" fill="none" stroke-width="2"></circle>
                <circle class="nds-progress-track" cx="12" cy="12" r="10" fill="none" stroke-width="2" stroke-dasharray="62.83" stroke-dashoffset="62.83" stroke-linecap="round"></circle>
              </svg>
            </div>`)}
    </div>
    ${scrollBody(`
      <p role="status" data-i18n="cookies.done">${getEscapedText('done')}</p>`)}
    <div class="nds-panel-footer nds-col-sm">
      <button type="button" class="nds-btn nds-subtle" data-cookies-action="undo"><span class="nds-label" data-i18n="cookies.undo">${getEscapedText('undo')}</span></button>
    </div>
  </div>
</dialog>`;
    }

    // A page's own panel wins; otherwise the built one joins the page as a template would.
    async function resolvePanel() {
        const own = NDS.fromTemplate(PANEL_ID);
        if (own) return own;
        await strings.load();
        if (!document.getElementById(PANEL_ID)) {
            const template = document.createElement('template');
            template.innerHTML = NDS.toTrustedHtml(buildPanelMarkup());
            document.body.appendChild(template);
        }
        return NDS.fromTemplate(PANEL_ID);
    }

    let wired = false;
    let initDone = false;
    let chose = false;
    let hasOpener = false;
    let autoTimer = null;
    let closeAbortController = null;
    let switchedAt = -Infinity;

    // The done view closes itself: keyboard focus pauses it, a click keeps it. No hover pause: the
    // choosing click leaves the pointer on the panel. Only keyboard focus: a click leaves it on the close button.
    function scheduleClose(panel) {
        cancelClose();
        const view = panel.querySelector('[data-cookies-view="done"]');
        const ring = view.querySelector('.nds-progress-circle')?.closest('.nds-btn');
        closeAbortController = new AbortController();
        const { signal } = closeAbortController;
        let timer = null, remaining = CLOSE_DELAY, start = 0;
        const isHeld = () => !!panel.querySelector(':focus-visible');
        const run = () => {
            if (timer || isHeld()) return;
            NDS.state.remove(view, 'paused');
            start = Date.now();
            timer = setTimeout(close, remaining);
        };
        const pause = () => {
            NDS.state.add(view, 'paused');
            if (!timer) return;
            clearTimeout(timer);
            timer = null;
            remaining -= Date.now() - start;
        };
        panel.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) pause(); }, { signal });
        panel.addEventListener('focusout', (e) => { if (!panel.contains(e.relatedTarget)) run(); }, { signal });
        panel.addEventListener('click', (e) => { if (!e.target.closest('[data-cookies-action]')) cancelClose(); }, { signal });
        signal.addEventListener('abort', () => {
            clearTimeout(timer);
            NDS.state.remove(view, 'paused');
            ring?.classList.remove('nds-progress');
        });
        ring?.style.setProperty('--progress-duration', CLOSE_DELAY + 'ms');
        ring?.classList.add('nds-progress');
        if (isHeld()) pause(); else run();
    }

    function cancelClose() {
        closeAbortController?.abort();
        closeAbortController = null;
    }

    const findView = (panel, name) => panel.querySelector(`[data-cookies-view="${name}"]`);
    const focusClose = (panel, name) => findView(panel, name)?.querySelector('[data-panel-close]')?.focus();

    function showView(panel, name) {
        panel.querySelectorAll('[data-cookies-view]').forEach(view => { view.hidden = view.dataset.cookiesView !== name; });
        if (name === 'manage') {
            // A stored choice shows as it is; with none, every optional category starts off.
            panel.querySelectorAll('[data-cookies-category]').forEach(input => {
                if (!input.disabled) input.checked = NDS.consent.isAllowed(input.dataset.cookiesCategory);
            });
        }
    }

    async function open(view = 'notice', from = null, { focus = true } = {}) {
        // An open before the delay, or before init(): the auto-open would flip its view back to the notice.
        initDone = true;
        clearTimeout(autoTimer);
        cancelClose(); // the countdown of the last choice
        addDocumentListeners();
        const panel = await resolvePanel();
        if (!panel) return;
        chose = false;
        hasOpener = !!from;
        const name = view === 'manage' && findView(panel, 'manage') ? 'manage' : 'notice';
        const wasOpen = NDS.state.has(panel, 'open') && !NDS.state.has(panel, 'closing');
        showView(panel, name);
        NDS.Panel.open(panel, { focus, opener: from });
        // Open already (the auto-open): Panel has nothing to do, but the visitor asked for it.
        if (wasOpen && focus) focusClose(panel, name);
    }

    function close() {
        const panel = document.getElementById(PANEL_ID);
        if (panel) NDS.Panel.close(panel);
    }

    function handleAction(btn) {
        const panel = btn.closest('#' + PANEL_ID);
        const action = btn.dataset.cookiesAction;
        if (!['accept', 'reject', 'save', 'manage', 'undo'].includes(action)) return;
        if (action === 'save') {
            NDS.consent.set(Array.from(panel.querySelectorAll('[data-cookies-category]:checked'), i => i.dataset.cookiesCategory));
        } else if (action === 'accept' || action === 'reject') {
            NDS.consent.set(action === 'accept');
        }
        if (action !== 'manage' && action !== 'undo') chose = true;
        // Undo goes back to the choice: the stored one stays until the next replaces it.
        const view = action === 'manage' ? 'manage' : action === 'undo' ? 'notice' : 'done';
        // A page's own panel may lack the view: with no thanks to show, the choice ends it.
        if (!findView(panel, view)) { if (view === 'done') close(); return; }
        showView(panel, view);
        focusClose(panel, view);
        if (view === 'done') {
            scheduleClose(panel);
            // Its status text was there before the view showed, so a screen reader may not read it.
            NDS.announce(findView(panel, view).querySelector('[role="status"]')?.textContent.trim());
        } else cancelClose();
    }

    function addDocumentListeners() {
        if (wired) return;
        wired = true;
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('#' + PANEL_ID + ' [data-cookies-action]');
            // The second press of a double click lands on the button that took the first one's place.
            if (!btn || (e.isTrusted && e.timeStamp - switchedAt < 400)) return;
            switchedAt = e.timeStamp;
            handleAction(btn);
        });
        // The auto-open has no opener: a keyboard user goes back where they came from.
        document.addEventListener('focusin', (e) => {
            const panel = e.target.closest('#' + PANEL_ID);
            if (panel && !hasOpener && !NDS.state.has(panel, 'closing') && e.relatedTarget && !panel.contains(e.relatedTarget) && e.target.matches(':focus-visible')) NDS.Panel.open(panel, { focus: false, opener: e.relatedTarget });
        });
        document.addEventListener('nds:panel:closed', (e) => {
            if (e.detail.panel.id !== PANEL_ID) return;
            cancelClose();
            // Closed with no choice: ask again later, not on every page.
            if (!chose && !NDS.consent.get()) NDS.cookie.set(DISMISS_KEY, '1', 30 / 1440);
        });
    }

    // No auto-open: a choice is stored, the visitor closed it lately, or the page opts out.
    const skipAuto = () => NDS.consent.get() || NDS.cookie.get(DISMISS_KEY)
        || NDS.readFlag(document.documentElement, 'data-cookies-no-auto-open');

    // The panel is static: it waits for any open panel by itself. For what dims and locks the page (a modal, a
    // menu, the image viewer) it waits here: looking again also skips the gap between two menus.
    function openNotice() {
        if (skipAuto()) return;
        if (document.body.hasAttribute('data-nds-scroll-lock')) { autoTimer = setTimeout(openNotice, RETRY_DELAY); return; }
        open('notice', null, { focus: false });
    }

    function init() {
        if (initDone) return;
        initDone = true;
        addDocumentListeners();
        if (skipAuto()) return;
        // Build and unpack the panel during the wait: hidden, it costs no styling, so
        // the open at DELAY is left only the first paint of it, not one long block.
        NDS.onIdle(resolvePanel);
        autoTimer = setTimeout(openNotice, DELAY);
    }

    NDS.Cookies = { init, open, close };
})();
