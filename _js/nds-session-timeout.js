/* NDS.SessionTimeout — public surface
 * Rides: nds-modal (the warning and ended dialogs), nds-countdown (the time left in the warning)
 * Methods:
 *   NDS.SessionTimeout.init(options)   start timing the session; once per page, from the page's own script
 *     timeout   the server's idle timeout, in seconds (required)
 *     warn      seconds before the end to open the warning (default 120, at least 20)
 *     left      seconds left when the server rendered the page (default: timeout), for a server that
 *               does not renew the session on every request
 *     extend    a URL to POST on every extend. A 401 or a redirect ends the session; any other failure
 *               keeps the old deadline. Leave it out and renew in nds:session:extend instead
 *     logout    a URL to go to at the end, and the warning's Sign out link. Without it the ended modal opens
 *     signin    the ended modal's Sign in link (default: this page, which a signed-out visitor leaves for sign-in)
 *     key       the name tabs share the deadline under (default: the extend URL). Give each service with
 *               its own sign-in its own key when they share an origin
 *   NDS.SessionTimeout.extend()        renew the session now: the event, the keep-alive request, a new deadline
 *   NDS.SessionTimeout.reset()         the server just renewed it (the page's own request did): a new deadline only.
 *                                      It also restarts an ended session, after the user signs in again in place
 *   NDS.SessionTimeout.end()           the server says the session is gone: end it now
 *   NDS.SessionTimeout.destroy()       stop the timers and listeners, and close a session modal (a sign-out)
 * Events (on document):
 *   nds:session:extend   detail {reason: 'activity' | 'confirm' | 'api'} — the server session must be renewed now
 *   nds:session:end      detail (none), cancelable — preventDefault() stops the logout redirect or the ended modal;
 *                        the warning then closes
 * Hooks:
 *   .nds-session-timeout   on both modals the script builds: a styling hook. Their text is set through
 *                          window.NDS_I18N['session-timeout']
 * Gotchas:
 *   - The deadline is the last renewal plus the timeout, never the last click: activity renews the server
 *     at most once a minute, and only a renewal moves the deadline.
 *   - The modals' text comes from the session-timeout section of assets/i18n/{lang}.json, loaded at init; each modal is
 *     built when it first opens.
 *   - The warning focuses its box, not its first button: no focus ring until Tab. Enter still presses
 *     the primary button (Modal).
 *   - Every way the warning closes extends the session: its buttons, Escape, the overlay. Except when the
 *     page opens a modal of its own over it: that extends nothing, and the warning comes back after it.
 *   - Modal shows one at a time, so the warning closes a modal the page has open (its nds:modal:closed
 *     fires), and opens it again once the user stays.
 *   - Tabs share the deadline through localStorage, so activity in one tab keeps every tab signed in.
 */

(() => {
    'use strict';

    const WARN_ID = 'nds-session-warning';
    const ENDED_ID = 'nds-session-ended';

    // English defaults; the assets/i18n/{lang}.json pack overrides them.
    const strings = NDS.i18n.getStrings('session-timeout', {
        warning_title: 'Your session is about to end',
        warning_description: 'You have not used the page for a while. When the time runs out, you are signed out and lose any data you have not saved.',
        stay: 'Stay signed in',
        sign_out: 'Sign out',
        ended_title: 'Your session has ended',
        ended_description: 'You were signed out because the page was not used. Sign in again to continue.',
        sign_in: 'Sign in',
    });


    // The marker, the end of the tag and the word: core writes it again when the language changes.
    const getMarkedText = (key) => `data-i18n="session-timeout.${key}">${NDS.escapeHtml(strings.text(key))}`;
    const buildIcon = (name) => `<div class="nds-card-header">
    <div class="nds-card-featured-icon">
      <span class="nds-featured-icon nds-xl nds-circle">
        <i class="nds-icon nds-hgi-${name}" aria-hidden="true"></i>
      </span>
    </div>
  </div>`;

    const buildWarningMarkup = () => `<dialog id="${WARN_ID}" class="nds-session-timeout nds-modal nds-card nds-stroke nds-sm nds-center" data-status="warning" role="alertdialog" aria-labelledby="${WARN_ID}-title" aria-describedby="${WARN_ID}-desc ${WARN_ID}-countdown">
  ${buildIcon('alert-circle')}
  <div class="nds-card-content">
    <div class="nds-card-text">
      <span class="nds-card-title" id="${WARN_ID}-title" ${getMarkedText('warning_title')}</span>
      <p class="nds-card-description" id="${WARN_ID}-desc" ${getMarkedText('warning_description')}</p>
      <span class="nds-card-number"><span class="nds-countdown" id="${WARN_ID}-countdown" data-countdown=""><span class="nds-countdown-value" data-unit="m">--</span>:<span class="nds-countdown-value" data-unit="s">--</span></span></span>
    </div>
  </div>
  <div class="nds-card-actions nds-col-sm">
    <button type="button" class="nds-btn nds-primary nds-lg" data-modal-close><span class="nds-label" ${getMarkedText('stay')}</span></button>${logoutUrl ? `
    <a class="nds-btn nds-secondary-outline nds-lg" href="${NDS.escapeHtml(logoutUrl)}"><span class="nds-label" ${getMarkedText('sign_out')}</span></a>` : ''}
  </div>
</dialog>`;

    const buildEndedMarkup = () => `<dialog id="${ENDED_ID}" class="nds-session-timeout nds-modal nds-card nds-stroke nds-sm nds-center" data-status="error" data-modal-static role="alertdialog" aria-labelledby="${ENDED_ID}-title" aria-describedby="${ENDED_ID}-desc">
  ${buildIcon('cancel-circle')}
  <div class="nds-card-content">
    <div class="nds-card-text">
      <span class="nds-card-title" id="${ENDED_ID}-title" ${getMarkedText('ended_title')}</span>
      <p class="nds-card-description" id="${ENDED_ID}-desc" ${getMarkedText('ended_description')}</p>
    </div>
  </div>
  <div class="nds-card-actions nds-col-sm">
    <a class="nds-btn nds-primary nds-lg" href="${NDS.escapeHtml(signinUrl || location.href)}"><span class="nds-label" ${getMarkedText('sign_in')}</span></a>
  </div>
</dialog>`;

    // Built when it first opens, then kept for the next time.
    function build(id, markup) {
        if (!document.getElementById(id)) document.body.insertAdjacentHTML('beforeend', NDS.toTrustedHtml(markup()));
        return document.getElementById(id);
    }

    // The longest wait before a re-check: a timer can stand still while the computer sleeps, and a
    // delay over 24.8 days fires at once.
    const MAX_WAIT = 60000;

    let initDone = false;
    let abortController = null;
    let warnEl = null, endedEl = null;
    let timeout, warn, renewEvery, extendUrl, logoutUrl, signinUrl, key;
    let renewed = 0;    // the last renewal, epoch ms — the session ends at renewed + timeout
    let confirmed = 0;  // the last one the server answered for: a failed extend goes back to it
    let tried = 0;      // the last extend, epoch ms: a failed one still holds activity off for renewEvery
    let timer = null;
    let warning = false;
    let ended = false;
    let redirected = false;
    let interrupted = null; // the page's own modal the warning closed; it opens again after
    let yielded = 0;        // the renewal whose warning gave way to a modal of the page; it comes back after that one

    const readStoredTime = () => { try { return +localStorage.getItem(key) || 0; } catch { return 0; } };
    const store = (ms) => { try { localStorage.setItem(key, String(ms)); } catch {} };
    const getLeft = () => renewed + timeout - Date.now();

    // Bring the state up to now, before anything reads it.
    function sync() {
        const now = Date.now();
        // A clock set back leaves these in the future, where they would hold every renewal off.
        renewed = Math.min(renewed, now);
        confirmed = Math.min(confirmed, now);
        tried = Math.min(tried, now);
        const stored = readStoredTime();
        // From before the clock went back: later it would pass for a renewal. A smaller gap is another tab, a moment ahead.
        if (stored > now + MAX_WAIT) store(renewed);
        else if (stored <= now && stored > renewed) renewed = confirmed = stored; // another tab renewed
        // The host removed the warning, which fires no close.
        if (warning && !(warnEl.isConnected && warnEl.open)) warning = false;
    }

    // One timeout to the next edge: the warning, then the end. Hidden, asleep or restored tabs re-check on return.
    function check() {
        clearTimeout(timer);
        if (ended) return;
        sync();
        const left = getLeft();
        if (left <= 0) return end();
        if (left <= warn) openWarning(left);
        else if (warning) {
            // Renewed while ours was warning, by another tab or reset().
            warning = false;
            NDS.Modal.close();
        }
        timer = setTimeout(check, Math.min(left <= warn ? left : left - warn, MAX_WAIT));
    }

    function openWarning(left) {
        if (warning || (yielded === renewed && NDS.Modal.isOpen())) return;
        yielded = 0;
        warning = true;
        warnEl = build(WARN_ID, buildWarningMarkup);
        // Before the focus, so a screen reader reads the real time left.
        const countdown = warnEl.querySelector('.nds-countdown');
        if (countdown) NDS.Countdown.setTarget(countdown, Math.ceil(left / 1000));
        // Modal shows one at a time: opening ours closes the page's.
        // ponytail: one is remembered; a second one interrupted before the first came back replaces it.
        interrupted = document.querySelector('.nds-modal[open]:not(.nds-session-timeout, [data-state~="closing"])') || interrupted;
        NDS.Modal.open(warnEl);
        // Opened by a timer, not the user: focus the box (no ring), so Tab is what shows one.
        warnEl.tabIndex = -1;
        warnEl.focus({ preventScroll: true });
    }

    // As the warning starts to close, not after its fade: a Stay in the last moment is in time.
    function handleWarningClosing(el) {
        if (el !== warnEl) return; // one the host removed, which Modal lets go of only now
        const isDismissed = warning; // false: a renewal closed it
        warning = false;
        // Modal closes this one before it opens the page's: only after that call is it known which it was.
        queueMicrotask(() => {
            if (!initDone || ended) return;
            if (isDismissed && NDS.Modal.isOpen()) {
                yielded = renewed;
                // The page opened its own modal again: it is back already.
                if (interrupted?.open && !NDS.state.has(interrupted, 'closing')) interrupted = null;
                return;
            }
            if (isDismissed) extend('confirm');
            if (!ended && !warning && !NDS.Modal.isOpen()) reopenInterrupted();
        });
    }

    function reopenInterrupted() {
        const modal = interrupted;
        interrupted = null;
        if (modal?.isConnected) NDS.Modal.open(modal);
    }

    function handleModalClosed(e) {
        // Closed with no closing state: a <form method="dialog">, or Chrome's repeat Escape.
        if (e.target === warnEl && warning) handleWarningClosing(warnEl);
        else if ((yielded || interrupted) && !warning && !ended && !NDS.Modal.isOpen()) {
            yielded = 0;
            check();
            if (!ended && !warning) reopenInterrupted();
        }
    }

    function renew(at) {
        sync(); // never behind another tab's renewal
        renewed = Math.max(renewed, at);
        store(renewed);
        check();
    }

    function confirm(at) {
        confirmed = Math.max(confirmed, at);
        renew(at);
    }

    function extend(reason) {
        if (ended) return;
        sync();
        // The timer is late (the computer slept): the session is over, and a click does not bring it back.
        if (getLeft() <= 0) return check();
        const at = tried = Date.now();
        renew(at);
        document.dispatchEvent(new CustomEvent('nds:session:extend', { detail: { reason } }));
        if (!extendUrl || ended) return;
        const { signal } = abortController;
        // keepalive: a click that leaves the page must not cancel it, the stored deadline already counts on it.
        NDS.request(extendUrl, { method: 'POST', credentials: 'same-origin', redirect: 'manual', keepalive: true, signal }).then(() => {
            if (!signal.aborted && !ended) confirm(at);
        }, (error) => {
            // destroy() since, or a later renewal went through: this answer is about a session that is gone.
            if (signal.aborted || at < confirmed) return;
            // Status 0 is a redirect under redirect: 'manual', the server sending the user to sign in.
            if (error.status === 401 || error.status === 0) return end();
            console.warn('NDS SessionTimeout: the extend request failed; the old deadline stands'
                + (error.status === 403 ? '. A 403 is often a missing CSRF token: renew in nds:session:extend instead' : ''), error);
            // Not renewed after all: back to the last answered renewal, unless something renewed since.
            // ponytail: other tabs keep the optimistic deadline; their own extend fails or ends it.
            sync();
            if (renewed === at) { renewed = confirmed; store(confirmed); check(); }
        });
    }

    function end() {
        if (ended) return;
        sync();
        ended = true;
        clearTimeout(timer);
        const go = document.dispatchEvent(new CustomEvent('nds:session:end', { cancelable: true }));
        if (!ended) return; // a listener called destroy() or reset()
        if (go && logoutUrl) { redirected = true; location.assign(logoutUrl); return; }
        const wasWarning = warning;
        warning = false;
        // A new dialog, not the warning restyled: opening it moves focus, so the change is announced.
        if (go) NDS.Modal.open(endedEl = build(ENDED_ID, buildEndedMarkup));
        // Nothing replaced the warning: its Stay button would do nothing now.
        else if (wasWarning) NDS.Modal.close();
    }

    function handleActivity() {
        // Clock and memory only: a wheel fires this per frame.
        const since = Date.now() - Math.max(renewed, tried);
        if (ended || (since >= 0 && since < renewEvery)) return;
        sync();
        if (!warning && Date.now() - Math.max(renewed, tried) >= renewEvery) extend('activity');
    }

    function init(options) {
        if (initDone) return;
        const config = options || {};
        timeout = config.timeout * 1000;
        warn = (config.warn || 120) * 1000;
        if (!(timeout > warn)) {
            console.warn('NDS SessionTimeout: init() needs timeout, a number of seconds above warn', config);
            return;
        }
        if (warn < 20000) console.warn('NDS SessionTimeout: a warn under 20 seconds fails WCAG 2.2.1', config);
        initDone = true;
        // Activity renews before the warning could open, so an active user never sees it.
        renewEvery = Math.min(60000, (timeout - warn) / 2);
        extendUrl = NDS.toSafeUrl(config.extend);
        logoutUrl = NDS.toSafeUrl(config.logout);
        signinUrl = NDS.toSafeUrl(config.signin);
        key = 'nds-session:' + (config.key || extendUrl || '');
        strings.load();
        // The warning's buttons close through Modal's delegated handlers, unwired on a page with no other modal.
        NDS.Modal.init();

        abortController = new AbortController();
        const { signal } = abortController;
        for (const type of ['pointerdown', 'keydown', 'wheel']) {
            document.addEventListener(type, handleActivity, { signal, passive: true, capture: true });
        }
        document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); }, { signal });
        // Back/forward cache restore. Back after the logout redirect would show the old page again: leave again.
        window.addEventListener('pageshow', (e) => {
            if (!e.persisted || !redirected) check();
            // A renewal after our end is a new sign-in: ask the server, never sign that one out.
            else if (readStoredTime() > renewed) location.reload();
            else location.replace(logoutUrl);
        }, { signal });
        window.addEventListener('storage', (e) => { if (e.key === key) check(); }, { signal });
        document.addEventListener('nds:modal:closed', handleModalClosed, { signal });
        signal.addEventListener('abort', NDS.state.onAdd('closing', '#' + WARN_ID, handleWarningClosing), { once: true });
        // Sign in defaults to this page, and a link to the page's own address with a # only scrolls. On window,
        // so the page's own handler goes first.
        window.addEventListener('click', (e) => {
            const link = e.target.closest?.(`#${ENDED_ID} a`);
            if (!link?.href.includes('#') || signinUrl || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
            if (link.href.split('#')[0] !== location.href.split('#')[0]) return;
            e.preventDefault();
            location.reload();
        }, { signal });

        // The page was just served, or a view was just mounted, with `left` seconds left.
        // ponytail: up to the bundle's load delay (~1-3 s) later than the server's clock; a Stay click in
        // that gap gets a 401, which ends the session. The server can pass a smaller `left`.
        const left = parseInt(config.left, 10);
        confirm(Date.now() - (left >= 0 ? timeout - Math.min(left * 1000, timeout) : 0));
    }

    function destroy() {
        if (!initDone) return;
        clearTimeout(timer);
        abortController.abort();
        // A sign-out in a single-page app: no session modal stays up.
        if (warnEl) NDS.Modal.destroy(warnEl);
        if (endedEl) NDS.Modal.destroy(endedEl);
        // Built from init()'s links: a later init() builds them again with its own.
        warnEl?.remove();
        endedEl?.remove();
        warnEl = endedEl = null;
        interrupted = null;
        initDone = warning = ended = redirected = false;
        renewed = confirmed = tried = yielded = 0;
    }

    NDS.SessionTimeout = {
        init,
        extend: () => initDone && extend('api'),
        reset: () => {
            if (!initDone) return;
            // Not its open state: that comes a frame after it opens.
            const wasEnded = ended;
            if (wasEnded && endedEl?.open && !NDS.state.has(endedEl, 'closing')) NDS.Modal.close();
            ended = false;
            confirm(Date.now());
            if (wasEnded && !NDS.Modal.isOpen()) reopenInterrupted();
        },
        end: () => initDone && end(),
        destroy
    };
})();
