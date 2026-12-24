/* NDS.Theme — public surface
 * Rides: (none — base component)
 * Methods:
 *   NDS.Theme.init()      sync the toggles and the switcher, load an active stylesheet theme's
 *                         assets, wire the delegated clicks
 *   NDS.Theme.get()       the mode: 'light' or 'dark'
 *   NDS.Theme.set(mode, el?)  set the mode and persist, keeping the theme token; the
 *                         reveal grows from el's center (screen center without it). get()
 *                         and the saved choice follow at once, the colors with the reveal
 *   NDS.Theme.toggle(el?) flip light and dark, keeping the theme token
 * Events:
 *   (none)
 * Hooks:
 *   data-theme          on <html> — a TOKEN LIST: the mode token (dark; light is the
 *                       default and writes nothing) plus an optional theme token
 *   data-theme-toggle   on a mode toggle
 *   data-theme-label    in a toggle, dark or light: the words shown while a press gives that mode
 *   data-theme-value    on a switcher option — the theme token it applies; empty for the
 *                       site's own look (its data-theme, palette or brand stylesheet)
 *   data-theme-css · data-theme-js   on an option, a stylesheet and/or a script to load
 *                       with the theme. Both optional, each loaded on its own
 *   data-seed-*         inline custom seeds on an option: primary, secondary, tertiary,
 *                       tint, font, weight-regular, weight-medium, weight-semibold,
 *                       weight-bold
 *   data-palette        marks a custom inline-seed theme
 *   <meta name="theme-color">   without media="": the script writes the top bar's (else the
 *                       main nav's, else the page's) background into it on init and on every change
 *   ?theme=<token>      in the page URL — applies that switcher option on init as if
 *                       clicked (persisted), ?theme= returns to the default; every
 *                       switcher choice rewrites it (none for the default), so the
 *                       address bar is a shareable link. Back shows the latest choice instead
 * Gotchas:
 *   - Match the mode with [data-theme~="dark"], never [data-theme="dark"] — the attribute
 *     holds several tokens.
 *   - The saved theme is stamped BEFORE first paint by the inline FOUC script, so a
 *     predefined theme never flashes. A custom inline-seed palette comes back when this
 *     file runs, which can be after first paint — that one can flash. The site's own palette
 *     or brand stylesheet goes when a menu on the page lists the saved theme.
 *   - Two storage keys: nds-theme holds what the user chose (a theme, light or dark, or
 *     both; never a token the page or an event pack put there); nds-palette holds a custom
 *     inline-seed theme only.
 */
// Lives in the MAIN bundle so it runs on every page the topbar renders on (the
// switcher markup is global).
//
// data-theme mixes three owners, and this file keeps them apart: the site (`site`, read
// once at load), an event pack (a key of window.__NDS_THEME_HOOKS), and the user
// (savedMode, savedTheme, palette). Only the user's part is saved.
(() => {
    'use strict';

    const root = document.documentElement;
    // Key is duplicated in the pre-paint FOUC script (head-inline-scripts.html) —
    // a runtime override could only desync the two, so it's a plain const.
    const STORAGE_KEY = 'nds-theme';            // the user's choice: "crimson dark", "light"
    const PALETTE_KEY = 'nds-palette';          // custom inline-seed theme only: { seeds, value }
    const TOGGLE_SELECTOR = '[data-theme-toggle]';
    const SWITCH_SELECTOR = '[data-theme-value]';
    const LINK_ID = 'nds-theme-stylesheet';
    const modes = ['light', 'dark'];
    // data-seed-* suffix → the CSS custom property it sets (custom/inline path).
    const seedProperties = {
        primary: '--brand-primary', secondary: '--brand-secondary',
        tertiary: '--brand-tertiary', tint: '--neutral-tint', font: '--nds-font-brand',
        'weight-regular': '--font-weight-regular', 'weight-medium': '--font-weight-medium',
        'weight-semibold': '--font-weight-semibold', 'weight-bold': '--font-weight-bold',
    };

    // ── The user's choice ───────────────────────────────────────────────────
    let savedMode = '';     // 'light' or 'dark', '' until the user picks a mode
    let savedTheme = '';    // the theme token the user picked, '' for the site's own look
    let palette = null;     // the custom inline-seed theme the user picked
    let pendingMode = null; // a mode the reveal has not drawn yet

    const isMode = word => modes.includes(word);
    const splitWords = value => (value || '').split(/\s+/).filter(Boolean);
    const getHooks = () => window.__NDS_THEME_HOOKS || {};

    // null when empty, undefined when storage is blocked.
    function readStored(key) {
        try { return localStorage.getItem(key); } catch (e) { return undefined; }
    }
    function readChoice() {
        const words = splitWords(readStored(STORAGE_KEY));
        savedMode = words.filter(isMode).pop() || '';
        // Two names come from an older version, which saved the page's own and an event's too.
        const names = words.filter(word => !isMode(word));
        savedTheme = names.length === 1 ? names[0] : '';
        palette = null;
        try {
            const stored = JSON.parse(readStored(PALETTE_KEY) || 'null');
            if (stored && stored.seeds) palette = stored;
        } catch (e) { /* not ours to read */ }
    }
    function saveChoice() {
        const value = [savedTheme, savedMode].filter(Boolean).join(' ');
        try {
            // light is saved too: the page itself can be authored dark.
            value ? localStorage.setItem(STORAGE_KEY, value) : localStorage.removeItem(STORAGE_KEY);
            palette ? localStorage.setItem(PALETTE_KEY, JSON.stringify(palette)) : localStorage.removeItem(PALETTE_KEY);
        } catch (e) { /* storage blocked — selection still applies */ }
    }
    function getChoiceValue() {
        return palette ? palette.value || '' : savedTheme;
    }

    // ── data-theme token plumbing ───────────────────────────────────────────
    function getCurrentTokens() {
        return splitWords(root.getAttribute('data-theme'));
    }
    function writeTokens(tokens) {
        const value = tokens.join(' ');
        if (value === (root.getAttribute('data-theme') || '')) return;
        if (value) root.setAttribute('data-theme', value); else root.removeAttribute('data-theme');
    }
    // Swap every theme token, keep the mode.
    function setThemeTokens(names) {
        writeTokens(names.concat(getCurrentTokens().filter(isMode)));
    }
    function setModeToken(mode) {
        writeTokens(getCurrentTokens().filter(token => !isMode(token)).concat(mode === 'dark' ? 'dark' : []));
    }

    // ── Dark/light modes axis ────────────────────────────────────────────────
    function get() {
        return pendingMode || (getCurrentTokens().includes('dark') ? 'dark' : 'light');
    }
    function setThemeMode(mode) {
        pendingMode = null;
        setModeToken(mode);
        setToggles(mode);
        syncThemeColor();
    }
    // A <meta name="theme-color"> takes the color at the top of the page, so the phone's
    // browser bar matches it. One with media="" is the site's own per-scheme setup.
    // ponytail: a stylesheet theme's CSS lands after this; its bar color updates on the next change.
    function syncThemeColor() {
        const meta = document.querySelector('meta[name="theme-color"]:not([media])');
        if (!meta) return;
        const top = document.querySelector('.nds-topbar, .nds-main-nav');
        const clear = (color) => !color || color === 'rgba(0, 0, 0, 0)' || color === 'transparent';
        let background = top && getComputedStyle(top).backgroundColor;
        if (clear(background)) background = getComputedStyle(document.body).backgroundColor;
        if (!clear(background)) meta.setAttribute('content', background);
    }
    // Circular clip-path reveal (View Transitions) expanding from an origin element's
    // centre — shared by the dark toggle AND the theme switcher. Runs `apply` (the DOM
    // mutation) inside the transition; degrades to a plain call where unsupported.
    let revealAnimation = null;
    function reveal(apply, el) {
        if (NDS.prefersReducedMotion || !document.startViewTransition) return apply();

        // Origin point from the trigger element's center, or screen center.
        let x = innerWidth / 2, y = innerHeight / 2;
        if (el) {
            const rect = el.getBoundingClientRect();
            x = rect.left + rect.width / 2;
            y = rect.top + rect.height / 2;
        }
        const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

        // Chrome 158 crashes the tab when a transition starts while the last one's animation runs.
        if (revealAnimation) revealAnimation.cancel();
        const transition = document.startViewTransition(apply);
        // A skipped transition (hidden tab, a second click) rejects ready; apply still ran.
        transition.ready.then(() => {
            revealAnimation = root.animate(
                { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
                { duration: 500, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }
            );
        }, () => {});
    }
    // The reveal draws a frame later, so the choice is recorded first: get() is right at
    // once, and leaving the page mid-reveal does not lose it.
    function set(theme, el) {
        pendingMode = savedMode = theme === 'dark' ? 'dark' : 'light';
        saveChoice();
        reveal(() => { if (pendingMode) setThemeMode(pendingMode); }, el);
    }
    function toggle(el) {
        set(get() === 'dark' ? 'light' : 'dark', el);
    }
    function setToggles(theme) {
        const elements = document.querySelectorAll(TOGGLE_SELECTOR);
        const isDark = theme === 'dark';
        for (let i = 0; i < elements.length; i++) {
            const el = elements[i];
            const checkbox = el.querySelector('.nds-switch-input');
            if (checkbox) checkbox.checked = isDark;
            // A name that changes says the state by itself: "Light mode, pressed" would say the opposite.
            if (!el.querySelector('[data-theme-label]')) NDS.aria.pressed(el, isDark);
            const icon = el.querySelector('.nds-icon');
            if (icon) {
                icon.classList.toggle('nds-hgi-sun-03', isDark);
                icon.classList.toggle('nds-hgi-moon-02', !isDark);
            }
        }
    }

    // ── Theme SWITCHER axis (predefined token / inline custom / stylesheet) ──
    function findOption(value) {
        return Array.from(document.querySelectorAll(SWITCH_SELECTOR))
            .find(el => (el.getAttribute('data-theme-value') || '') === value);
    }
    function clearInline() {
        for (const key in seedProperties) root.style.removeProperty(seedProperties[key]);
        root.removeAttribute('data-palette');
    }
    // Reads the known seedProperties, not the given keys, so a tampered store can't set
    // arbitrary custom properties on :root.
    function showSeeds(seeds) {
        for (const key in seedProperties) {
            const value = seeds[seedProperties[key]];
            if (value) root.style.setProperty(seedProperties[key], value);
        }
        root.setAttribute('data-palette', '');
    }
    // An event pack loaded by its own <script> tag inlines its CSS as a
    // [data-nds-event-style] block instead of taking the LINK_ID slot, so it has
    // no href for us to swap. Drop the ones we are switching AWAY from, or their
    // theme survives the switch; `keep` is the theme being applied, if any.
    function dropInlineEventStyles(keep) {
        document.querySelectorAll('[data-nds-event-style]').forEach(style => {
            if (style.getAttribute('data-nds-event-style') !== keep) style.remove();
        });
    }
    // The LINK_ID slot is shared with head.html's site-wide `brand:` link.
    function ensureStylesheet(href) {
        let link = document.getElementById(LINK_ID);
        if (link) { if (link.getAttribute('href') !== href) link.setAttribute('href', href); return; }
        link = document.createElement('link');
        link.rel = 'stylesheet'; link.id = LINK_ID; link.href = href;
        document.head.appendChild(link);
    }
    function removeStylesheet() {
        const link = document.getElementById(LINK_ID);
        if (link) link.remove();
    }
    function isSiteLink(link) {
        return !!(link && site.link && link.getAttribute('href') === site.link.getAttribute('href'));
    }
    // Load a stylesheet theme's script once. NDS's own are self-contained event
    // PACKS: they register inject/teardown on window.__NDS_THEME_HOOKS[value], where
    // inject owns the styles + marker token + slide and teardown removes all three
    // (idempotent — our setThemeTokens calls overlap them harmlessly).
    // On load it self-activates when window.__NDS_THEME_ACTIVE matches (first-
    // activation race-guard) OR is undefined (standalone one-tag use on a page this
    // switcher never orchestrated — downstream sites drop the single script tag).
    function ensureThemeJs(value, src) {
        const id = 'nds-theme-js-' + value;
        // Its hooks are there when the page's own tag loaded the pack.
        if (getHooks()[value] || document.getElementById(id)) return;
        const script = document.createElement('script');
        script.id = id; script.defer = true;
        script.onerror = () => script.remove();   // the next pick tries again
        // Trusted Types can refuse another origin's script: the switcher must not stop on it.
        try { script.src = NDS.toTrustedScriptUrl(src); } catch (error) {
            console.warn(`NDS Theme: the theme script was refused (${src})`, error);
            return;
        }
        document.head.appendChild(script);
    }
    function runHook(value, name) {
        const hook = getHooks()[value];
        if (hook && typeof hook[name] === 'function') { try { hook[name](); } catch (e) { /* theme hook failed */ } }
    }
    function syncSwitcher(active) {
        currentValue = active;
        const elements = document.querySelectorAll(SWITCH_SELECTOR);
        for (let i = 0; i < elements.length; i++) {
            const on = (elements[i].getAttribute('data-theme-value') || '') === active;
            elements[i].setAttribute('aria-current', on ? 'true' : 'false');
            // A switcher item rendered as a switch (not a button) reflects on/off state.
            const checkbox = elements[i].querySelector('.nds-switch-input');
            if (checkbox) checkbox.checked = on;
        }
    }

    let currentValue = '';  // the switcher value marked current, for a switcher mounted later
    // Tear down the active stylesheet theme, unless it is the one being applied.
    // window.__NDS_THEME_ACTIVE names it: a pack loaded by its own tag sets that too.
    function leaveSheet(value) {
        const active = window.__NDS_THEME_ACTIVE;
        if (!active || active === value) return;
        runHook(active, 'teardown');
        window.__NDS_THEME_ACTIVE = '';
    }
    function isSheetOption(el) {
        return !!(el && (el.getAttribute('data-theme-css') || el.getAttribute('data-theme-js')));
    }
    function showSheet(value, el) {
        const css = el.getAttribute('data-theme-css'), pack = el.getAttribute('data-theme-js');
        leaveSheet(value);
        // A pack skips its own CSS while the slot is taken, so empty it — but not of the active pack's own link.
        if (css) ensureStylesheet(css); else if (window.__NDS_THEME_ACTIVE !== value) removeStylesheet();
        window.__NDS_THEME_ACTIVE = value;
        if (pack) ensureThemeJs(value, pack);
        runHook(value, 'inject');                       // re-activation; first activation self-injects on load
    }
    // The look the page came with: what the empty option means, and what a reload shows.
    function showSiteLook() {
        if (site.seeds) showSeeds(site.seeds);
        setThemeTokens(site.themes);
        const link = document.getElementById(LINK_ID);
        if (!isSiteLink(link)) {
            if (link) link.remove();
            if (site.link) document.head.appendChild(site.link.cloneNode());
        }
        if (site.pack) {
            window.__NDS_THEME_ACTIVE = site.pack;
            runHook(site.pack, 'inject');
        }
    }
    // Show the user's current choice; el is its option when the page has one.
    function showChoice(el) {
        const value = getChoiceValue();
        const isSiteLook = !palette && !savedTheme && !isSheetOption(el);
        const sheet = isSiteLook ? site.pack : value;
        leaveSheet(sheet);
        dropInlineEventStyles(sheet);
        clearInline();
        if (isSiteLook) showSiteLook();
        else {
            if (!isSheetOption(el)) removeStylesheet();
            setThemeTokens(savedTheme ? [savedTheme] : []);
            if (palette) showSeeds(palette.seeds);
        }
        // The empty option means the site's look, whose own token may have an option to mark.
        reconcileSwitcher(value || isSheetOption(el) ? el : null);
    }
    // Apply a clicked switcher item — inside the shared reveal so a theme change ripples
    // from the clicked item, exactly like the dark toggle. (Predefined/custom recolour
    // synchronously inside the transition; a stylesheet theme's CSS loads async, so it
    // pops in after the ripple — the reveal still plays.)
    function setSelection(el) {
        reveal(() => {
            // Re-clicking the already-active theme goes back to the site's own look.
            // syncSwitcher stamps aria-current="true" on the active item, so this is
            // type-agnostic (predefined / stylesheet / custom seed). The default item
            // itself carries no value/pack/seed, so it is never a toggle-off.
            const off = el.getAttribute('aria-current') === 'true'
                && !!(el.getAttribute('data-theme-value') || el.getAttribute('data-theme-js') || el.getAttribute('data-seed-primary'));
            const value = off ? '' : (el.getAttribute('data-theme-value') || '');
            const isPalette = !off && !isSheetOption(el) && !!el.getAttribute('data-seed-primary');

            palette = null;
            if (isPalette) {
                const seeds = {};
                for (const key in seedProperties) {
                    const seedValue = el.getAttribute('data-seed-' + key);
                    if (seedValue) seeds[seedProperties[key]] = seedValue;
                }
                palette = { value: value, seeds: seeds };
            }
            savedTheme = isPalette ? '' : value;        // custom rides [data-palette], not a token
            saveChoice();
            showChoice(off ? null : el);
            syncUrl(value);
            syncThemeColor();
        }, el);
    }

    // The address bar mirrors the choice — ?theme=<token>, no param for the
    // default — so the current look can be copied as a link.
    function syncUrl(value) {
        const params = new URLSearchParams(location.search);
        if (value) params.set('theme', value); else params.delete('theme');
        NDS.writeUrlParams(params);
    }

    // Mark the current option and load what it declares. The user's pick comes first, then
    // a token the page came with. A click landing in the pre-init gap no-ops, recovers next click.
    function reconcileSwitcher(picked) {
        if (palette) { syncSwitcher(palette.value || ''); return; }

        const el = picked || [savedTheme].concat(getCurrentTokens()).filter(Boolean).map(findOption).find(Boolean);
        const value = el ? el.getAttribute('data-theme-value') || '' : '';
        // The user's pick replaces the site's own palette and brand stylesheet.
        if (value && value === savedTheme) {
            clearInline();
            if (!isSheetOption(el) && isSiteLink(document.getElementById(LINK_ID))) removeStylesheet();
        }
        if (isSheetOption(el)) showSheet(value, el);
        syncSwitcher(value);
    }

    // The site's own look, read before anything here changes it. The head script leaves the
    // authored data-theme in __NDS_THEME_SITE when it adds the saved words.
    // ponytail: an older head script leaves no such record, so an authored word that equals
    // the saved one is taken for the user's; copy the new head to fix it.
    function readSite() {
        const saved = splitWords(readStored(STORAGE_KEY));
        const words = window.__NDS_THEME_SITE === undefined
            ? getCurrentTokens().filter(token => !saved.includes(token))
            : splitWords(window.__NDS_THEME_SITE);
        const link = document.getElementById(LINK_ID);
        // A pack in the head may have filled the slot with its own nds-theme-<name>.min.css.
        const isPackLink = !!link && link.href.includes('nds-theme-' + window.__NDS_THEME_ACTIVE + '.');
        let seeds = null;
        if (root.hasAttribute('data-palette')) {
            seeds = {};
            for (const key in seedProperties) seeds[seedProperties[key]] = root.style.getPropertyValue(seedProperties[key]);
        }
        return {
            mode: words.includes('dark') ? 'dark' : 'light',
            themes: words.filter(word => !isMode(word) && !getHooks()[word]),
            link: link && !isPackLink ? link.cloneNode() : null,
            pack: window.__NDS_THEME_ACTIVE || '',      // only the page's own tag can have set it this early
            seeds,
        };
    }

    // On every page, with or without a switcher: the saved palette, and the saved words in
    // place of the authored ones, which the head script only adds them to.
    const site = readSite();
    readChoice();
    if (readStored(STORAGE_KEY) || palette) {
        const packs = getCurrentTokens().filter(token => getHooks()[token] && token !== savedTheme);
        setThemeTokens(packs.concat(palette ? [] : savedTheme || site.themes));
    }
    if (savedMode) setModeToken(savedMode);
    if (palette) {
        clearInline();
        if (isSiteLink(document.getElementById(LINK_ID))) removeStylesheet();
        showSeeds(palette.seeds);
    }

    // Init: sync the toggles, the switcher and the bar color, then wire delegation. The
    // loader runs it on a toggle, a switcher or the theme-color meta, and mount()/refresh()
    // run it again for a later view: the sync runs every time, the restore until an option
    // is current, the listeners once. First paint is owned by the pre-paint FOUC script.
    let wired = false, paramRead = false;
    function init() {
        setToggles(get());
        // With no option current yet, a switcher mounted now may hold the saved one.
        if (currentValue) syncSwitcher(currentValue);
        else if (document.querySelector(SWITCH_SELECTOR)) reconcileSwitcher();
        if (!paramRead && document.querySelector(SWITCH_SELECTOR)) {
            paramRead = true;

            // ?theme=<token> applies that switcher option as if clicked (and persists
            // it); ?theme= (empty) returns to the default. The URL keeps the param so
            // the link can be copied; while it is there a reload re-applies it. Lands
            // after first paint, so the saved theme shows for a frame first.
            const params = new URLSearchParams(location.search);
            const [navigation] = performance.getEntriesByType('navigation');
            // Back and Forward reopen an old address: a later choice wins, unless storage can't hold one.
            if (params.has('theme') && navigation?.type === 'back_forward' && readStored(STORAGE_KEY) !== undefined) {
                syncUrl(getChoiceValue());
            } else if (params.has('theme')) {
                const option = findOption(params.get('theme'));
                if (option && option.getAttribute('aria-current') !== 'true') setSelection(option);
            }
        }
        syncThemeColor();

        if (wired) return;
        wired = true;

        // A switcher item is usually a button (click); it can also be a switch — then
        // the input's 'change' drives it, so skip the click to avoid a double-toggle.
        document.addEventListener('click', (e) => {
            const el = e.target.closest(SWITCH_SELECTOR);
            if (!el || el.querySelector('.nds-switch-input')) return;
            setSelection(el);
        });
        document.addEventListener('change', (e) => {
            if (!e.target.matches('.nds-switch-input')) return;
            const el = e.target.closest(SWITCH_SELECTOR);
            if (el) setSelection(el);   // setSelection toggles on the item's current state
        });

        // Mode toggle — button click delegation
        document.addEventListener('click', e => {
            const el = e.target.closest(TOGGLE_SELECTOR);
            if (!el || el.querySelector('.nds-switch-input')) return;
            toggle(el);
        });
        // Mode toggle — switch 'change' (track click, label click, keyboard)
        document.addEventListener('change', e => {
            if (!e.target.matches('.nds-switch-input')) return;
            const el = e.target.closest(TOGGLE_SELECTOR);
            if (!el) return;
            set(e.target.checked ? 'dark' : 'light', el);
        });

        // A page from the back/forward cache still shows what was chosen when it was left.
        window.addEventListener('pageshow', (e) => {
            if (!e.persisted || readStored(STORAGE_KEY) === undefined) return;
            const before = JSON.stringify([savedTheme, palette]), modeBefore = savedMode;
            readChoice();
            if (JSON.stringify([savedTheme, palette]) !== before) {
                showChoice(findOption(getChoiceValue()));
                if (new URLSearchParams(location.search).has('theme')) syncUrl(getChoiceValue());
            }
            if (savedMode !== modeBefore) setThemeMode(savedMode || site.mode);
        });
    }

    // Public API
    NDS.Theme = { init, get, set, toggle };
})();
