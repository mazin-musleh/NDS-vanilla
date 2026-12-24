/* NDS.Accessibility — public surface
 * Rides: (none — base component)
 * Methods:
 *   NDS.Accessibility.init(triggerEl?)         build and wire the panel
 *   NDS.Accessibility.open(triggerEl?) / .close() / .toggle(triggerEl?)
 *                                              triggerEl: the calling element — the cold-arm
 *                                              loading target, whose data-panel-side places a new panel; omit it
 *                                              to fall back to the page's [data-accessibility-toggle]
 *   NDS.Accessibility.toggleMode(id)          turn one mode on or off
 *   NDS.Accessibility.setVisualFilter(id, level?) turn a visual filter on or off; level 1-3 sets a cvd filter's
 *                                             strength, 0 turns it off
 *   NDS.Accessibility.cycleSetting(key, values) step a graded setting to its next value
 *   NDS.Accessibility.reset()                 back to defaults at once (only the button confirms)
 *   NDS.Accessibility.state                   a deep CLONE of the saved state — read-only
 *   NDS.Accessibility.isReady                 true once the panel is built AND wired; false
 *                                             while the bundle loads or the panel builds
 *   NDS.Accessibility.isStarted               true once init() ran, by a press or the loader
 * Events:
 *   nds:accessibility:sign-language (bubbles)  detail {} — the sign language button was pressed; open your service
 * Hooks:
 *   data-accessibility-panel · data-accessibility-toggle · data-accessibility-action · data-accessibility-link
 *   data-accessibility-statement · data-accessibility-report · data-accessibility-sign-language
 *                             on any toggle: the site's own addresses. None set, nothing shows
 *   (the panel markup lives in this file, not the page HTML — built into a
 *   <template> and pulled out on arm by its fixed id, nds-accessibility-panel)
 *   data-a11y-mode · data-a11y-visual · data-a11y-setting · data-a11y-value
 *   data-a11y-exclude-token   letter-spacing: the tile goes on a page whose script joins its letters (ar, fa, ur…)
 *   data-armed                the panel gate (see below)
 *   written on <html>: data-a11y — the token list of active modes
 * Gotchas:
 *   - Every mode is a CSS token override in _variables-a11y.scss. This file only manages
 *     state, persistence, focus and the panel lifecycle — styling is never done here.
 *   - One per page, for the page's lifetime: no public destroy(), and NDS.init.destroy()
 *     leaves it alone. Its modes live on <html>, outside any view.
 *   - This file is a BUNDLE, not a <script> tag: nds-loader.js registers it `lazy`, so
 *     nothing here is downloaded until the FAB is pressed — or, for a visitor whose
 *     saved prefs or device contrast setting must apply at load, at init time via the entry's eager(). The loader
 *     stamps `loading` on the pressed trigger to cover that fetch and runArmed() below
 *     clears it, so the two read as one spinner. data-armed is stamped by init() itself
 *     once a panel exists, not written by anything external. A visitor who never presses
 *     the FAB downloads none of this.
 *   - Preferences live in localStorage under 'nds-a11y'. There is no pre-paint FOUC guard
 *     for them (removed 2026-05 in favor of the page's own pre-reveal hidden gate) — the
 *     saved state is applied by init() itself.
 *   - The words are the accessibility section of the pack: the panel markup carries them as
 *     data-i18n markers core translates, and the script's own text reads words.text().
 *   - The CSS (panel + mode token overrides) is this bundle's PAIRED SHEET: the
 *     build names it in the manifest and nds-loader.js requests it alongside this
 *     file, so the two download in parallel and a page that never arms fetches
 *     neither. Nothing here loads it. A saved-prefs return visit can still show a
 *     brief unstyled flash of its active modes until the sheet lands; a consumer
 *     who cares links it blocking in <head> (see ui-shell/accessibility.md).
 */
// NDS Accessibility — site-wide a11y panel (FAB + slide-in disclosure)
//
// Modes are CSS-only token overrides in _variables-a11y.scss; this JS
// only manages state, persistence, focus, and the open/close lifecycle.
// Storage: localStorage['nds-a11y'] = { modes, bundles, excluded, settings }.
// Pattern: W3C APG Disclosure — non-blocking, page stays interactive.

(() => {
    'use strict';

    // The one panel this component ever builds or looks up — a fixed constant,
    // not read off whichever element triggered the arm. The FAB's own
    // data-panel-toggle is real (nds-fab.js needs it for auto-positioning,
    // Panel.js needs it to open an already-built panel later) but a custom
    // trigger passed into open()/toggle() has no obligation to carry it, and
    // trusting it here silently orphaned the whole component: resolvePanel()
    // returned null, but initDone was already set, so nothing — not even the
    // real FAB — could ever arm it again for the rest of the page.
    const PANEL_ID = 'nds-accessibility-panel';

    const { add: addState, remove: removeState, clear: clearState } = NDS.state;

    const STORAGE_KEY = 'nds-a11y';
    const root = document.documentElement;

    // English defaults; the assets/i18n/{lang}.json pack overrides them. The panel markup carries
    // the same words as data-i18n markers, which core translates.
    const words = NDS.i18n.getStrings('accessibility', {
        panel_title: 'Accessibility Tools',
        panel_label: 'Accessibility settings',
        close_panel: 'Close accessibility panel',
        toggle_theme: 'Toggle theme',
        dark_mode: 'Dark mode',
        light_mode: 'Light mode',
        scroll_panel: 'Scroll panel',
        section_modes: 'Quick Settings',
        section_readable: 'Text and Reading',
        section_visual: 'Colors and Contrast',
        aria_readable: 'Text and reading controls',
        aria_visual: 'Color and contrast controls',
        default: 'Default',
        font_sizing: 'Font Sizing',
        dyslexia: 'Dyslexia Font',
        highlight_titles: 'Highlight Titles',
        highlight_links: 'Highlight Links',
        reading_mask: 'Reading Mask',
        pause_motion: 'Pause Motion',
        text_align: 'Text Alignment',
        line_height: 'Line Height',
        letter_spacing: 'Letter Spacing',
        word_spacing: 'Word Spacing',
        strong_focus: 'Keyboard Outline',
        sign_language: 'Sign language',
        statement: 'Accessibility statement',
        report: 'Report an accessibility problem',
        reset: 'Reset Settings',
        mode_epilepsy_safe: 'Less motion and softer colors',
        mode_epilepsy_safe_desc: 'Can help with epilepsy and motion sensitivity',
        mode_visually_impaired: 'Bigger text and strong contrast',
        mode_visually_impaired_desc: 'Can help with low vision',
        mode_cognitive_disability: 'Clear titles, no motion',
        mode_cognitive_disability_desc: 'Can help with cognitive disabilities',
        mode_motor_impaired: 'Bigger buttons',
        mode_motor_impaired_desc: 'Can help with motor disabilities or shaky hands',
        mode_colorblind: 'Easier red and green',
        mode_colorblind_desc: 'Can help with color blindness',
        mode_dyslexia_friendly: 'Different letters, more space',
        mode_dyslexia_friendly_desc: 'Some people with dyslexia prefer this',
        mode_adhd_friendly: 'Focus on one part',
        mode_adhd_friendly_desc: 'Some people with ADHD may like this. Adds a reading mask, clear titles and no motion',
        visual_boost_contrast: 'Boost Contrast',
        visual_monochrome: 'Monochrome',
        visual_high_contrast: 'High Contrast',
        visual_high_saturation: 'Stronger Colors',
        visual_low_saturation: 'Softer Colors',
        visual_cvd_deutan: 'Green Color Blindness',
        visual_cvd_protan: 'Red Color Blindness',
        visual_cvd_tritan: 'Blue Color Blindness',
        on: 'on',
        off: 'off',
        set: 'set to',
        reset_announce: 'All accessibility settings reset to default.',
        reset_done: 'Settings reset',
        active: 'active',
        confirm_reset: 'Press again to confirm',
        confirm_reset_msg: 'Press the reset button again to confirm.',
        reset_cancelled: 'Reset cancelled.',
        start: 'Start',
        end: 'End',
        justify: 'Justify',
        low: 'Low',
        high: 'High',
        small: 'Small',
        medium: 'Medium',
        large: 'Large',
        mask_toolbar: 'Reading mask controls',
        mask_size_down: 'Decrease mask band',
        mask_size_up: 'Increase mask band',
        mask_grab: 'Drag mask vertically. Use arrow keys to nudge.',
        mask_close: 'Close reading mask',
    });

    // Letter cycle 0/0.04/0.08/0.12em and word cycle 0/0.16/0.32/0.48em both
    // step Default → Small → Medium → Large, so one tier map covers both.
    // Read through words.text(), so each value is said in the page language.
    const spacingTier = {
        '0':       'default',
        '0.04em':  'small',  '0.08em':  'medium',  '0.12em':  'large',
        '0.16em':  'small',  '0.32em':  'medium',  '0.48em':  'large',
    };

    const PLAY_PRESS_MS = 1000;     // a video that starts this soon after a press was asked for
    const RESET_DONE_MS = 2000;     // post-reset success flash
    const READY_MAX_MS = 3000;      // longest wait for the panel's CSS and bundles

    // Bundles map an accordion-section toggle to a recipe of
    // { primitives: [...], settings: { ... } }. `[...]` is sugar for
    // `{ primitives: [...] }`.
    //
    // SOURCE OF TRUTH for the bundle → primitives mapping. The summary
    // block at the bottom of _variables-a11y.scss is documentation only.
    //
    // `settings` is the bundle's "opening position" — applied on activation
    // for keys still at default (see activateBundle), restored on deactivation
    // for keys the user didn't manually re-cycle.
    const modeBundles = {
        'epilepsy-safe':        ['reduce-motion', 'low-saturation'],          // WCAG 2.3.1
        'visually-impaired':    {                                              // WCAG 1.4.6 + 1.30× scale
            primitives: ['high-contrast'],
            settings:   { 'font-step': 2 },
        },
        'cognitive-disability': ['highlight-titles', 'reduce-motion'],
        'motor-impaired':       [],                                            // SCSS-only effect (rings + 48×48)
        'colorblind':           ['cvd-deutan'],
        'dyslexia-friendly':    {                                              // OpenDyslexic + WCAG 1.4.8 spacing
            primitives: ['dyslexia', 'highlight-links'],
            settings:   { 'line-height': '1.6', 'letter-spacing': '0.12em', 'word-spacing': '0.16em' },
        },
        'adhd-friendly':        ['reduce-motion', 'highlight-titles', 'reading-mask'],
    };

    // Letter spacing breaks the letters of a script that joins them. The browser names the page
    // language's script, so every language written in one is covered (ar, fa, ur, pa-Arab…).
    // On such a page the tile goes, a bundle's preset skips it and a saved value does not apply.
    const joinedScripts = new Set(['Arab', 'Syrc', 'Mong', 'Nkoo', 'Adlm', 'Mand']);
    const isLetterSpacingBlocked = () => {
        try { return joinedScripts.has(new Intl.Locale(document.documentElement.lang || 'en').maximize().script); }
        catch { return false; }   // not a language tag
    };

    // Normalize a bundle entry. line-height + word-spacing + the font primitives still
    // apply where letter spacing does not.
    function getBundleRecipe(name) {
        const entry = modeBundles[name];
        if (!entry) return { primitives: [], settings: null };
        if (Array.isArray(entry)) return { primitives: entry, settings: null };
        let settings = entry.settings || null;
        if (settings && isLetterSpacingBlocked() && 'letter-spacing' in settings) {
            const stripped = {};
            for (const key in settings) if (key !== 'letter-spacing') stripped[key] = settings[key];
            settings = stripped;
        }
        return { primitives: entry.primitives || [], settings };
    }

    // Mutex group — clicking any of these mutes the others (filters compose
    // multiplicatively; users want exactly one).
    const visualFilters = ['boost-contrast', 'monochrome', 'high-contrast', 'high-saturation', 'low-saturation', 'cvd-deutan', 'cvd-protan', 'cvd-tritan'];

    const fontPercents = { 1: '115%', 2: '130%', 3: '150%', 4: '200%' };   // $step-scales in _variables-a11y.scss
    const strengthNames = { 1: 'low', 2: 'medium', 3: 'high' };
    const isGradedFilter = name => name.startsWith('cvd-');

    // OS-supplied preferences auto-supply the matching primitive token
    // (same way bundles do). state.excluded still wins.
    const osMediaQueries = {
        'reduce-motion': matchMedia('(prefers-reduced-motion: reduce)'),
        // A Windows contrast theme already sets every color: High Contrast on top would clash with it.
        'high-contrast': matchMedia('(prefers-contrast: more) and (forced-colors: none)'),
    };
    function isSuppliedByOs(name) {
        return !!(osMediaQueries[name] && osMediaQueries[name].matches);
    }

    // Continuous scalars → inline CSS var on <html> + presence token in
    // data-a11y. The token gates the SCSS rule so author CSS isn't
    // clobbered when an UNRELATED mod is on. font-step is NOT here — it's
    // discrete and gets folded into data-a11y as `font-step-N` directly.
    const scalarProperties = [
        { key: 'line-height',    cssVar: '--user-line-height',    token: 'has-line-height',    def: 'normal' },
        { key: 'letter-spacing', cssVar: '--user-letter-spacing', token: 'has-letter-spacing', def: '0' },
        { key: 'word-spacing',   cssVar: '--user-word-spacing',   token: 'has-word-spacing',   def: '0' },
    ];

    // The saved settings from the start: a toggleMode() before init() would save defaults over them.
    let state = load();
    let panel = null;
    let openerEl = null;       // element that opened the panel — focus returns here
    let initAbortController = null;             // AbortController for listeners scoped to current init
    let maskAbortController = null;         // reading-mask pointer listener (lifecycle = mode on/off)
    let maskTopEl = null;
    let maskBottomEl = null;
    let maskControlsEl = null;
    let resetAbortController = null; // armed by the first reset press, until the next one or a cancel
    let resetDoneTimer = null;      // post-reset visible-flash
    let initDone = false;
    let motionAbortController = null; // while reduce-motion is on: stops media that starts by itself
    let maskReturnEl = null;          // where focus was before it entered the mask toolbar
    let mounted = null;       // resolves once the bundles the built panel needs are in
    let arming = false;       // cold build in flight — see runArmed()

    function getDefaultState() {
        return {
            modes:    [],                      // user-toggled primitives
            bundles:  [],                      // active accordion bundles
            excluded: [],                      // primitives the user clicked OFF; override bundle/OS
            settings: {
                'font-step': 0,                // 0 = default; 1-4 = N rungs up
                'text-align': 'default',
                'line-height': 'normal',
                'letter-spacing': '0',
                'word-spacing': '0',
                'cvd-level': 2,                // strength of the cvd filter: 1 low, 2 medium, 3 high
                'mask-band': 60,               // half-height of mask clear band, px
                'mask-y': null,                // band center Y, px; null = viewport center on first activation
            },
            // Per-bundle snapshot of pre-activation settings, used by the
            // deactivation path to revert what the bundle wrote (without
            // touching values the user manually re-cycled).
            settingsSnapshots: {},
        };
    }
    const MASK_BAND_MIN = 20;
    const MASK_BAND_MAX = 160;
    const MASK_BAND_STEP = 20;
    const MASK_KEY_NUDGE = 20;
    const MASK_KEY_PAGE = 100;
    const MASK_TOOLBAR_H = 58;       // reading-mask toolbar height (fixed 4-button bar), at its 48px buttons

    function load() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return getDefaultState();
            const parsed = JSON.parse(raw);
            // Route the localStorage payload through NDS.i18n.mergeOwnKeys so a planted
            // __proto__ key can't replace the rehydrated state's prototype.
            const result = NDS.i18n.mergeOwnKeys(getDefaultState(), parsed);
            result.settings = NDS.i18n.mergeOwnKeys(getDefaultState().settings, parsed.settings || {});
            // A visit saved before every writer kept the type stored font-step as text.
            for (const key in result.settings) result.settings[key] = toSettingType(key, result.settings[key]);
            if (!Array.isArray(result.modes))    result.modes = [];
            if (!Array.isArray(result.bundles))  result.bundles = [];
            if (!Array.isArray(result.excluded)) result.excluded = [];
            return result;
        } catch {
            return getDefaultState();
        }
    }

    // A setting keeps its default's type whoever writes it: a tile cycles text, a bundle and a caller may pass numbers.
    function toSettingType(key, value) {
        const defaultValue = getDefaultState().settings[key];
        if (typeof defaultValue === 'number') return Number(value);
        return typeof defaultValue === 'string' ? String(value) : value;
    }

    // (state.modes ∪ each active bundle's primitives ∪ OS-supplied) − state.excluded
    function getEffectiveTokens() {
        const tokens = new Set(state.modes);
        for (const queryName in osMediaQueries) if (osMediaQueries[queryName].matches) tokens.add(queryName);
        for (let i = 0; i < state.bundles.length; i++) {
            const bundle = state.bundles[i];
            const { primitives } = getBundleRecipe(bundle);
            if (primitives.length > 0) {
                primitives.forEach(primitive => tokens.add(primitive));
            } else {
                tokens.add(bundle);                 // marker-only bundle (motor-impaired)
            }
        }
        for (let i = 0; i < state.excluded.length; i++) tokens.delete(state.excluded[i]);
        return tokens;
    }

    function isSuppliedByBundle(primitive) {
        for (let i = 0; i < state.bundles.length; i++) {
            const { primitives } = getBundleRecipe(state.bundles[i]);
            if (primitives.indexOf(primitive) !== -1) return true;
        }
        return false;
    }

    // A state with nothing active has nothing worth keeping — drop the key so the
    // next visit boots cold and the panel stays inert in its template. Mask
    // geometry and filter strength alone don't count: they only matter while their mode is on.
    // String() both sides: cycled settings come back as strings ('0' vs 0).
    function isDefaultState(candidate) {
        if (candidate.modes.length || candidate.bundles.length || candidate.excluded.length) return false;
        const defaults = getDefaultState().settings;
        for (const key in defaults) {
            if (key === 'mask-band' || key === 'mask-y' || key === 'cvd-level') continue;
            if (String(candidate.settings[key]) !== String(defaults[key])) return false;
        }
        return true;
    }

    function save() {
        try {
            if (isDefaultState(state)) localStorage.removeItem(STORAGE_KEY);
            else localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {}
    }

    // Persist + push to DOM. Every state mutator ends with commit() so
    // save() and syncRoot() stay paired.
    function commit() { save(); syncRoot(); }

    // Single source of truth for the visible state — runs after every mutation.
    function syncRoot() {
        const settings = state.settings;
        const tokens = getEffectiveTokens();
        const step = parseInt(settings['font-step'], 10) || 0;
        if (step >= 1 && step <= 4) tokens.add('font-step-' + step);
        if (settings['text-align'] && settings['text-align'] !== 'default') {
            tokens.add('text-align-' + settings['text-align']);
        }

        // Medium is what a bare cvd token means.
        if (settings['cvd-level'] !== 2 && visualFilters.some(filter => isGradedFilter(filter) && tokens.has(filter))) {
            tokens.add('cvd-level-' + settings['cvd-level']);
        }

        // Continuous scalars → inline var when non-default + presence token.
        scalarProperties.forEach(({ key, cssVar, def: defaultValue, token }) => {
            const value = settings[key];
            if (value && value !== defaultValue && !(key === 'letter-spacing' && isLetterSpacingBlocked())) {
                root.style.setProperty(cssVar, value);
                tokens.add(token);
            } else {
                root.style.removeProperty(cssVar);
            }
        });

        if (tokens.size === 0) {
            root.removeAttribute('data-a11y');
        } else {
            root.setAttribute('data-a11y', Array.from(tokens).join(' '));
        }

        if (panel) syncUi();

        setReadingMask(tokens.has('reading-mask'));
        setMotionPause(tokens.has('reduce-motion'));
    }

    // Media that moves with no one asking: autoplay, or a muted video a script starts. A hero runs its own.
    const isAmbient = media => (media.autoplay || (media.muted && media.tagName === 'VIDEO'))
        && !media.closest('.nds-hero-section')?.ndsHero;

    // WCAG 2.2.2 Pause, Stop, Hide. Pauses what plays now and what starts by itself later. A press
    // on the page just before plays it: the visitor asked. We don't auto-resume on toggle-off
    // (motion-sensitive users own resume).
    function setMotionPause(active) {
        if (active === !!motionAbortController) return;
        if (!active) { motionAbortController.abort(); motionAbortController = null; return; }
        motionAbortController = new AbortController();
        document.querySelectorAll('video, audio').forEach(media => {
            if (!media.paused && isAmbient(media)) media.pause();
        });
        // Not navigator.userActivation: the press that turned this mode on counts there for 5 seconds.
        const options = { capture: true, signal: motionAbortController.signal };
        let pressedAt = -Infinity;
        const notePress = (e) => {
            if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
            if (!panel?.contains(e.target)) pressedAt = e.timeStamp;
        };
        document.addEventListener('pointerdown', notePress, options);
        document.addEventListener('keydown', notePress, options);
        // play does not bubble: capture.
        document.addEventListener('play', (e) => {
            if (e.timeStamp - pressedAt > PLAY_PRESS_MS && isAmbient(e.target)) e.target.pause();
        }, options);
    }

    // Reading mask — telescope-style: fixed at saved Y, only moves on
    // grab-handle drag or arrow-key nudge. Layout: [size−] [grab] [size+]
    // [close] horizontally. Persists mask-y on drag-end, mask-band on size click.
    function buildMaskDom() {
        if (!maskTopEl) {
            maskTopEl = document.createElement('div');
            maskTopEl.className = 'nds-a11y-mask nds-a11y-mask-top';
            NDS.aria.hidden(maskTopEl, true);
            document.body.appendChild(maskTopEl);
        }
        if (!maskBottomEl) {
            maskBottomEl = document.createElement('div');
            maskBottomEl.className = 'nds-a11y-mask nds-a11y-mask-bottom';
            NDS.aria.hidden(maskBottomEl, true);
            document.body.appendChild(maskBottomEl);
        }
        if (maskControlsEl) return;
        maskControlsEl = document.createElement('div');
        maskControlsEl.className = 'nds-a11y-mask-controls';
        maskControlsEl.setAttribute('role', 'toolbar');
        // Built via createElement so JSON-sourced labels can't break out of the
        // attribute via innerHTML string concat.
        NDS.aria.label(maskControlsEl, words.text('mask_toolbar'));
        [
            { action: 'size-down', icon: 'nds-icon nds-hgi-zoom-out-area',         label: words.text('mask_size_down') },
            { action: 'size-up',   icon: 'nds-icon nds-hgi-zoom-in-area',          label: words.text('mask_size_up')   },
            { action: 'grab',      icon: 'hgi hgi-stroke hgi-arrow-all-direction', label: words.text('mask_grab')      },
            { action: 'close',     icon: 'nds-icon nds-hgi-cancel-01',             label: words.text('mask_close')     },
        ].forEach(({ action, icon, label }) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'nds-btn nds-subtle nds-icon-only';
            btn.dataset.action = action;
            NDS.aria.label(btn, label || '');
            const i = document.createElement('i');
            i.className = icon;
            NDS.aria.hidden(i, true);
            btn.appendChild(i);
            maskControlsEl.appendChild(btn);
        });
        document.body.appendChild(maskControlsEl);
    }

    function removeMask() {
        if (maskAbortController) { maskAbortController.abort(); maskAbortController = null; }
        const hadFocus = !!maskControlsEl?.contains(document.activeElement);
        if (maskTopEl)      { maskTopEl.remove();      maskTopEl      = null; }
        if (maskBottomEl)   { maskBottomEl.remove();   maskBottomEl   = null; }
        if (maskControlsEl) { maskControlsEl.remove(); maskControlsEl = null; }
        // Closed from its own toolbar: focus goes back where the visitor was reading.
        if (hadFocus) {
            const target = [maskReturnEl, document.querySelector('[data-accessibility-toggle]')].find(el => el?.isConnected && el.getClientRects().length);
            target?.focus({ preventScroll: true });
        }
        maskReturnEl = null;
    }

    function setReadingMask(active) {
        if (active && !maskAbortController) {
            buildMaskDom();

            const grabBtn = maskControlsEl.querySelector('[data-action="grab"]');
            // Fixed-size 4-button control bar — its height is constant, so the
            // MASK_TOOLBAR_H constant stands in for an offsetHeight read that
            // would otherwise force a reflow when the mask activates during init.
            const toolbarH = MASK_TOOLBAR_H;

            let currentY = state.settings['mask-y'];
            if (typeof currentY !== 'number' || currentY < 0 || currentY > window.innerHeight) {
                currentY = window.innerHeight / 2;
            }

            // Deferred one frame past activation: reading-mask can turn on
            // synchronously from init() on a return visit (saved prefs), and
            // these two vary by breakpoint/theme so — unlike MASK_TOOLBAR_H —
            // they can't be hardcoded; rAF keeps the read off the init path.
            let headerOffset = 72;
            let toolbarGap = 8;
            const readGeometry = () => {
                headerOffset = parseFloat(getComputedStyle(root).getPropertyValue('--nds-nav-height')) || 72;
                toolbarGap = parseFloat(getComputedStyle(root).getPropertyValue('--spacing-md')) || 8;
            };

            const sizeButtons = [['size-down', MASK_BAND_MIN], ['size-up', MASK_BAND_MAX]]
                .map(([action, limit]) => ({ btn: maskControlsEl.querySelector(`[data-action="${action}"]`), limit }));

            let isToolbarBelow = true;
            const render = ({ keepSide = false } = {}) => {
                const vh = window.innerHeight;
                const band = state.settings['mask-band'] || 60;
                sizeButtons.forEach(({ btn, limit }) => NDS.aria.disabled(btn, band === limit));
                // Clamp by viewport edges + sticky header (NOT toolbar height,
                // so the band can reach the very last row of content).
                currentY = Math.max(
                    band + headerOffset,
                    Math.min(vh - band, currentY)
                );
                const bandTop    = currentY - band;
                const bandBottom = currentY + band;

                // Top mask: anchor BOTTOM edge to bandTop via calc(- 100%)
                // — 100% resolves to actual rendered height at composite,
                // independent of how 100lvh resolves.
                maskTopEl.style.transform    = `translate3d(0, calc(${currentY - band}px - 100%), 0)`;
                maskBottomEl.style.transform = `translate3d(0, ${bandBottom}px, 0)`;

                // Toolbar — fits below by default, flips above when there's
                // no room. CSS supplies `inset-block-start: var(--spacing-md)`
                // (= toolbarGap), so the flip-above branch subtracts 2× to
                // keep the gap symmetric without a hardcoded toolbar height.
                const fitsBelow = bandBottom + toolbarH + toolbarGap <= vh;
                if (!keepSide || !fitsBelow) isToolbarBelow = fitsBelow;
                maskControlsEl.style.transform = isToolbarBelow
                    ? `translate3d(-50%, ${bandBottom}px, 0)`
                    : `translate3d(-50%, calc(${bandTop - 2 * toolbarGap}px - 100%), 0)`;
            };

            const moveTo = (y) => { currentY = y; render(); };

            const persistY = () => {
                state.settings['mask-y'] = currentY;
                save();
            };

            maskAbortController = new AbortController();
            const { signal } = maskAbortController;

            // Global Esc closes the mask, unless something open owns the key: a modal, a panel
            // (this one included) or a menu, or a handler that already used it.
            document.addEventListener('keydown', (e) => {
                if (e.key !== 'Escape') return;
                // Showing, not "no hidden attribute": a closed menu may be hidden by CSS alone.
                if (e.defaultPrevented || [...document.querySelectorAll('.nds-modal, .nds-panel, .nds-dropmenu-menu')].some(el => el.getClientRects().length)) return;
                e.preventDefault();
                toggleMode('reading-mask');
            }, { signal });

            maskControlsEl.addEventListener('focusin', (e) => {
                if (e.relatedTarget && !maskControlsEl.contains(e.relatedTarget)) maskReturnEl = e.relatedTarget;
            }, { signal });

            // Toolbar click handler (delegated). Close routes through
            // toggleMode so bundle-supplied reading-mask correctly lands in
            // state.excluded (matches panel-tile semantics).
            maskControlsEl.addEventListener('click', (e) => {
                const btn = e.target.closest('button[data-action]');
                if (!btn) return;
                const action = btn.dataset.action;
                if (action === 'size-up' || action === 'size-down') {
                    const current = state.settings['mask-band'] || 60;
                    const next = action === 'size-up'
                        ? Math.min(MASK_BAND_MAX, current + MASK_BAND_STEP)
                        : Math.max(MASK_BAND_MIN, current - MASK_BAND_STEP);
                    if (next === current) return;
                    // The edge beside the toolbar stays, so its buttons hold still under the pointer.
                    // With no room left on the other side, render() moves the band and the toolbar with it.
                    currentY += isToolbarBelow ? current - next : next - current;
                    state.settings['mask-band'] = next;
                    render({ keepSide: true });
                    persistY();
                } else if (action === 'close') {
                    toggleMode('reading-mask');
                }
            }, { signal });

            // Pointer-capture drag with delta math. Works for mouse / touch / pen.
            let dragging = false;
            let dragStartY = 0;
            let dragStartBandY = 0;

            grabBtn.addEventListener('pointerdown', (e) => {
                dragging = true;
                dragStartY = e.clientY;
                dragStartBandY = currentY;
                addState(grabBtn, 'dragging');
                if (grabBtn.setPointerCapture) {
                    try { grabBtn.setPointerCapture(e.pointerId); } catch {}
                }
                e.preventDefault();
            }, { signal });

            // rAF-throttle so high-frequency pointermove events (~60–120/s on
            // drag) collapse to one DOM write per frame. The dragging guard
            // stays OUTSIDE the rAF closure so a stale move queued between
            // pointerup and the next frame can't render a frame after release.
            const onMaskMove = NDS.throttleToFrame((deltaY) => {
                if (!dragging) return;
                moveTo(dragStartBandY + deltaY);
            });
            grabBtn.addEventListener('pointermove', (e) => {
                if (!dragging) return;
                onMaskMove(e.clientY - dragStartY);
            }, { signal });

            const endDrag = (e) => {
                if (!dragging) return;
                dragging = false;
                clearState(grabBtn);
                if (grabBtn.releasePointerCapture && e && e.pointerId != null) {
                    try { grabBtn.releasePointerCapture(e.pointerId); } catch {}
                }
                persistY();
            };
            grabBtn.addEventListener('pointerup',     endDrag, { signal });
            grabBtn.addEventListener('pointercancel', endDrag, { signal });

            // Keyboard nudge — keeps the mask usable for keyboard-only users.
            grabBtn.addEventListener('keydown', (e) => {
                let next = currentY;
                switch (e.key) {
                    case 'ArrowUp':   next -= MASK_KEY_NUDGE; break;
                    case 'ArrowDown': next += MASK_KEY_NUDGE; break;
                    case 'PageUp':    next -= MASK_KEY_PAGE;  break;
                    case 'PageDown':  next += MASK_KEY_PAGE;  break;
                    case 'Home':      next = 0;               break;
                    case 'End':       next = window.innerHeight; break;
                    default: return;
                }
                e.preventDefault();
                moveTo(next);
                persistY();
            }, { signal });

            // Re-clamp on resize so a saved Y from a taller window doesn't strand the mask.
            const offResize = NDS.onResize(() => render());
            signal.addEventListener('abort', offResize);

            requestAnimationFrame(() => { if (signal.aborted) return; readGeometry(); render(); });

        } else if (!active && maskAbortController) {
            removeMask();
        }
    }

    // Bundle switch ON ⇔ in state.bundles. Primitive tile ON ⇔ in
    // getEffectiveTokens (so bundle-supplied primitives also light up).
    function isModeActive(name, tokens) {
        if (modeBundles[name]) return state.bundles.includes(name);
        return tokens.has(name);
    }

    function syncUi() {
        const tokens = getEffectiveTokens();
        // Tile buttons reflect active state via aria-pressed + data-state~="selected"
        // in lockstep — ARIA for SR, data-state for the NDS button SCSS.
        const setPressed = (el, on) => {
            NDS.aria.pressed(el, on);
            if (on) addState(el, 'selected');
            else removeState(el, 'selected');
        };

        // A stepped tile: the lit bars, and the same value as words for a screen reader.
        const setLevel = (btn, level, text) => {
            const valueEl = btn.querySelector('[data-a11y-value]');
            if (valueEl) valueEl.textContent = text;
            const bars = btn.querySelectorAll('[data-a11y-bars] .nds-accessibility-tile-bar');
            bars.forEach((bar, i) => (i < level ? addState : removeState)(bar, 'active'));
        };

        panel.querySelectorAll('[data-a11y-mode]').forEach(el => {
            const active = isModeActive(el.dataset.a11yMode, tokens);
            if (el.tagName === 'INPUT') el.checked = active;
            else setPressed(el, active);
        });
        // Visual filter buttons reflect EFFECTIVE state regardless of slot
        // (state.modes vs bundle primitives) so bundle-supplied filters
        // light up their tile too.
        panel.querySelectorAll('button[data-a11y-visual]').forEach(btn => {
            const active = tokens.has(btn.dataset.a11yVisual);
            setPressed(btn, active);
            if (btn.dataset.a11yCycle) setLevel(btn, active ? state.settings['cvd-level'] : 0, words.text(active ? strengthNames[state.settings['cvd-level']] : 'off'));
        });
        // Setting tile bars: cycle's first entry is "off / default" (not a
        // level), so render (cycle.length - 1) bars and light up `idx` of them.
        panel.querySelectorAll('button[data-a11y-setting]').forEach(btn => {
            const key = btn.dataset.a11ySetting;
            const cycle = NDS.splitList(btn.dataset.a11yCycle);
            const current = String(state.settings[key]);
            const index = Math.max(0, cycle.indexOf(current));
            setPressed(btn, current !== cycle[0]);   // a saved value the tile no longer offers is still on
            setLevel(btn, index, formatSettingValue(key, current));
        });
        // Live "(n)" counter next to each accordion title. Empty when 0
        // so the title stays clean by default.
        const countActive = (collapseId, selector) => {
            const root = panel.querySelector(collapseId);
            return root ? root.querySelectorAll(selector).length : 0;
        };
        const counts = {
            modes:    countActive('#a11y-modes-collapse',    'input[data-a11y-mode]:checked'),
            readable: countActive('#a11y-readable-collapse', 'button[aria-pressed="true"]'),
            visual:   countActive('#a11y-visual-collapse',   'button[aria-pressed="true"]'),
        };
        panel.querySelectorAll('[data-a11y-count]').forEach(el => {
            const count = counts[el.dataset.a11yCount] || 0;
            el.textContent = count > 0 ? String(count) : '';
        });
        // SR sibling — visible badge is aria-hidden so SR users would
        // otherwise miss the count entirely.
        panel.querySelectorAll('[data-a11y-count-sr]').forEach(el => {
            const count = counts[el.dataset.a11yCountSr] || 0;
            el.textContent = count > 0 ? `, ${count} ${words.text('active')}` : '';
        });
        // The FAB carries the sum of the section counts, like Filter's button.
        const total = counts.modes + counts.readable + counts.visual;
        document.querySelectorAll('[data-accessibility-toggle]').forEach(toggle => NDS.setBadge(toggle, total));
    }

    // Render (cycle.length - 1) bars in [data-a11y-bars]. Idempotent.
    function renderSettingBars(btn) {
        const cycle = NDS.splitList(btn.dataset.a11yCycle);
        const barsEl = btn.querySelector('[data-a11y-bars]');
        if (!barsEl || barsEl.children.length) return;
        const levels = Math.max(0, cycle.length - 1);
        const fragment = document.createDocumentFragment();
        for (let i = 0; i < levels; i++) {
            const bar = document.createElement('span');
            bar.className = 'nds-accessibility-tile-bar';
            fragment.appendChild(bar);
        }
        barsEl.appendChild(fragment);
    }

    function formatSettingValue(key, value) {
        if (key === 'font-step') {
            const count = parseInt(value, 10) || 0;
            return count === 0 ? words.text('default') : fontPercents[count];
        }
        if (key === 'text-align') {
            return words.has(value) ? words.text(value) : words.text('default');
        }
        if (key === 'line-height') {
            return value === 'normal' ? words.text('default') : value + '×';
        }
        if (key === 'letter-spacing' || key === 'word-spacing') {
            return spacingTier[value] ? words.text(spacingTier[value]) : value;
        }
        return value;
    }

    // Live-region announcer (WCAG 4.1.3) — delegates the clear-then-set
    // re-utterance to NDS.announce. A closed panel hides its own status region (the mask
    // closed by its button or Escape), so the page's shared one speaks then.
    function announce(message) {
        if (!panel) return;
        NDS.announce(message, isPanelOpen() ? panel.querySelector('[data-a11y-status]') : undefined);
    }

    // Resolve a localized label by reading the visible <span class="nds-label">. Mode, filter
    // and setting names never collide, so one query covers all three.
    function getLabel(name) {
        if (!panel) return name;
        const el = panel.querySelector(
            '[data-a11y-mode="' + name + '"], [data-a11y-visual="' + name + '"], [data-a11y-setting="' + name + '"]'
        );
        if (!el) return name;
        const lab = (el.labels?.[0] || el).querySelector('.nds-label');   // a switch is named by its <label>
        return lab ? lab.textContent.trim() : name;
    }

    // ----------------------------------------------
    // Mutators — every change goes through these, and each ends with commit().
    // ----------------------------------------------
    // Restore snapshotted settings only where the current value still matches what
    // the bundle wrote (the user didn't re-cycle the tile mid-session).
    function deactivateBundle(name, i) {
        state.bundles.splice(i, 1);
        const snapshot = state.settingsSnapshots[name];
        if (!snapshot) return;
        const { settings: bundleSettings } = getBundleRecipe(name);
        for (const key in snapshot) {
            // String() both sides: a cycled tile stores strings ('2' vs 2).
            if (bundleSettings && String(state.settings[key]) !== String(bundleSettings[key])) continue;
            state.settings[key] = toSettingType(key, snapshot[key]);
        }
        delete state.settingsSnapshots[name];
    }

    // Clear the user's exclusions on this bundle's primitives, so re-toggling is a fresh
    // activation, not a silent "minus N effects". Then snapshot the current values and
    // apply the bundle defaults, but ONLY where the user is still at default.
    function activateBundle(name) {
        state.bundles.push(name);
        const { primitives, settings } = getBundleRecipe(name);
        if (primitives.length && state.excluded.length) {
            state.excluded = state.excluded.filter(primitive => !primitives.includes(primitive));
        }
        if (!settings) return;
        const defaults = getDefaultState().settings;
        const snapshot = {};
        for (const key in settings) {
            snapshot[key] = state.settings[key];
            if (String(state.settings[key]) === String(defaults[key])) state.settings[key] = settings[key];
        }
        state.settingsSnapshots[name] = snapshot;
    }

    function toggleMode(name) {
        if (modeBundles[name]) {
            const i = state.bundles.indexOf(name);
            if (i >= 0) deactivateBundle(name, i);
            else activateBundle(name);
        } else {
            // PRIMITIVE — four supply slots: state.modes (user-direct),
            // state.excluded (user-direct removal), bundle, OS. Effective
            // ON ≡ (in modes OR supplied) AND NOT excluded.
            const inModes   = state.modes.indexOf(name)   !== -1;
            const excluded  = state.excluded.indexOf(name) !== -1;
            const supplied  = isSuppliedByBundle(name) || isSuppliedByOs(name);
            const effective = (inModes || supplied) && !excluded;

            if (effective) {
                if (inModes) state.modes = state.modes.filter(mode => mode !== name);
                if (supplied && !excluded) state.excluded.push(name);
            } else {
                if (excluded) {
                    state.excluded = state.excluded.filter(token => token !== name);
                    if (!supplied && !inModes) state.modes.push(name);
                } else if (!inModes) {
                    state.modes.push(name);
                }
            }
        }
        commit();

        const isOn = modeBundles[name]
            ? state.bundles.includes(name)
            : getEffectiveTokens().has(name);
        announce(getLabel(name) + ' ' + (isOn ? words.text('on') : words.text('off')));
    }

    function setVisualFilter(filter, level) {
        // Visual filters are mutex AND can be supplied via state.modes,
        // bundle primitives, or OS — toggle has to manage all three so
        // bundle-/OS-supplied filters can't stack with the user's pick.
        const tokens = getEffectiveTokens();
        const wasActive = tokens.has(filter);
        const isSuppliedElsewhere = primitive => isSuppliedByBundle(primitive) || isSuppliedByOs(primitive);

        // A strength for the filter already on changes nothing else.
        const isGraded = isGradedFilter(filter) && level !== undefined;
        if (isGraded && !strengthNames[level] && !wasActive) return;
        if (isGraded && strengthNames[level]) state.settings['cvd-level'] = Number(level);
        const turnsOff = wasActive && !(isGraded && strengthNames[level]);
        // Off, or on with no strength given: the next start is medium again.
        if (!isGraded || turnsOff) state.settings['cvd-level'] = getDefaultState().settings['cvd-level'];

        if (turnsOff) {
            // Turn off — strip from modes, exclude if supplied elsewhere.
            if (state.modes.includes(filter)) {
                state.modes = state.modes.filter(mode => mode !== filter);
            }
            if (isSuppliedElsewhere(filter) && !state.excluded.includes(filter)) {
                state.excluded.push(filter);
            }
        } else if (!wasActive) {
            // Turn on — mute every OTHER filter first, in both slots.
            visualFilters.forEach(other => {
                if (other === filter) return;
                const i = state.modes.indexOf(other);
                if (i >= 0) state.modes.splice(i, 1);
                if (isSuppliedElsewhere(other) && !state.excluded.includes(other)) {
                    state.excluded.push(other);
                }
            });
            const excludedIndex = state.excluded.indexOf(filter);
            if (excludedIndex >= 0) state.excluded.splice(excludedIndex, 1);
            if (!isSuppliedElsewhere(filter) && !state.modes.includes(filter)) {
                state.modes.push(filter);
            }
        }
        commit();

        if (isGraded && !turnsOff) announce(getLabel(filter) + ' ' + words.text('set') + ' ' + words.text(strengthNames[level]));
        else announce(getLabel(filter) + ' ' + (turnsOff ? words.text('off') : words.text('on')));
    }

    // A tile with data-a11y-cycle steps through off and the strengths; one without toggles.
    function pressVisualTile(btn) {
        const filter = btn.dataset.a11yVisual;
        const cycle = NDS.splitList(btn.dataset.a11yCycle || '');
        if (!cycle.length) { setVisualFilter(filter); return; }
        const current = getEffectiveTokens().has(filter) ? String(state.settings['cvd-level']) : '0';
        setVisualFilter(filter, Number(cycle[(cycle.indexOf(current) + 1) % cycle.length]));
    }

    function cycleSetting(key, cycle) {
        const current = String(state.settings[key]);
        // String() the values too: a caller may pass numbers ([0, 1, 2, 3]).
        const index = cycle.map(String).indexOf(current);
        const next = toSettingType(key, cycle[(index + 1) % cycle.length]);
        state.settings[key] = next;
        commit();
        announce(getLabel(key) + ' ' + words.text('set') + ' ' + formatSettingValue(key, next));
    }

    function reset() {
        state = getDefaultState();
        commit();
        announce(words.text('reset_announce'));
        flashResetDone();
    }

    // Visible reset confirmation for sighted users — uses the shared
    // .nds-btn[data-status="success"] styling from _buttons.scss.
    function flashResetDone() {
        if (!panel) return;
        const btn = panel.querySelector('[data-accessibility-action="reset"]');
        if (!btn) return;
        const label = btn.querySelector('.nds-label');
        if (!label) return;
        if (resetDoneTimer) clearTimeout(resetDoneTimer);
        if (!btn.dataset.flashOriginal) btn.dataset.flashOriginal = label.textContent;
        // Insert icon as direct button child before the label. The
        // .nds-btn[data-status="success"] rule in _buttons.scss auto-swaps
        // any child .nds-icon to a checkmark via the shared --nds-icon var.
        // Tagged with data-flash-icon so the timer / pre-empt paths find it.
        if (!btn.querySelector(':scope > [data-flash-icon]')) {
            const icon = document.createElement('i');
            icon.className = 'nds-icon';
            icon.dataset.flashIcon = '';
            NDS.aria.hidden(icon, true);
            btn.insertBefore(icon, label);
        }
        label.textContent = words.text('reset_done');
        NDS.status.set(btn, 'success');
        resetDoneTimer = setTimeout(() => {
            resetDoneTimer = null;
            endResetFlash(btn);
        }, RESET_DONE_MS);
    }

    // The flash's end and its pre-empt must undo the same things, or arming saves "Settings reset" as the label.
    function endResetFlash(btn) {
        const label = btn.querySelector('.nds-label');
        if (label && btn.dataset.flashOriginal) {
            label.textContent = btn.dataset.flashOriginal;
            delete btn.dataset.flashOriginal;
        }
        btn.querySelector(':scope > [data-flash-icon]')?.remove();
        NDS.status.clear(btn);
    }

    // Two-press reset confirmation.
    function handleResetClick(btn) {
        // Restore the real label if a post-reset flash is mid-flight, so
        // arming doesn't capture "Settings reset" as the original.
        if (resetDoneTimer) {
            clearTimeout(resetDoneTimer);
            resetDoneTimer = null;
            endResetFlash(btn);
        }
        if (resetAbortController) {
            restoreResetLabel(btn);
            reset();
            return;
        }
        const label = btn.querySelector('.nds-label');
        if (!label) { reset(); return; }
        btn.dataset.originalLabel = label.textContent;
        label.textContent = words.text('confirm_reset');
        addState(btn, 'arming');
        announce(words.text('confirm_reset_msg'));
        // No time limit (WCAG 2.2.1): it waits until the visitor goes elsewhere.
        resetAbortController = new AbortController();
        const { signal } = resetAbortController;
        const cancel = () => { restoreResetLabel(btn); announce(words.text('reset_cancelled')); };
        btn.focus();   // Safari does not focus a clicked button
        btn.addEventListener('focusout', () => { if (document.hasFocus()) cancel(); }, { signal });
        document.addEventListener('pointerdown', (e) => { if (!btn.contains(e.target)) cancel(); }, { signal });
    }

    function restoreResetLabel(btn) {
        if (resetAbortController) { resetAbortController.abort(); resetAbortController = null; }
        const label = btn.querySelector('.nds-label');
        if (label && btn.dataset.originalLabel) {
            label.textContent = btn.dataset.originalLabel;
            delete btn.dataset.originalLabel;
            NDS.i18n.translate(label);   // a label saved before the pack landed comes back in the page language
        }
        removeState(btn, 'arming');
    }

    // ----------------------------------------------
    // Open / Close — NDS.Panel owns the lifecycle: the slide, the sticky-header
    // offset, scroll re-measurement, Escape, outside-click, and focus-in. What
    // stays here is only what Panel cannot know about:
    //   • the lazy-arm boot gate: the FAB IS a [data-panel-toggle] (data-fab-side
    //     "auto" needs it to find the panel's side), so the boot gate's capture
    //     listener has to pre-empt Panel's own delegated handler on the FAB's
    //     first click — see the Accessibility entry's lazy hook in nds-loader.js;
    //   • the cold-arm loading affordance, covering the first (heavy) build —
    //     shared by every trigger via open()/toggle() below, not just the FAB.
    // NDS.Panel ships in the delegated bundle: until it lands, its stub answers
    // ANY call with a Promise — always truthy — which would read as "open" and
    // wrongly trigger close() on a panel Panel.js never actually opened.
    // ----------------------------------------------
    const isPanelOpen = () => !!(panel && !NDS.Panel.__ndsStub && NDS.Panel.isOpen(panel));

    // Cold-start gate — shared by EVERY trigger (the FAB, a demo button, a
    // consumer's own NDS.Accessibility.open() call), not just the FAB's own
    // click path. First call: spinner on the trigger (or a plain query when
    // there isn't one) while the panel builds and its CSS and bundles land,
    // THEN proceed. Already armed: proceed immediately, same tick.
    //
    // The arming check comes FIRST and swallows the call: init() sets
    // initDone synchronously, so a second activation inside the build window
    // would otherwise take the warm branch, open at once, and then get closed
    // again when this build's own proceed() fires. Repeat activations during a
    // cold build are noise, not a queue — the trigger is already spinning.
    // (The FAB's pointer-events go dead under .nds-loading, but keyboard
    // activation and a consumer's own open()/toggle() call do not.)
    function runArmed(proceed, triggerEl) {
        if (arming) return;
        if (initDone) { if (panel) proceed(); return; }
        arming = true;
        const fab = triggerEl || document.querySelector('[data-accessibility-toggle]');
        if (fab) NDS.state.add(fab, 'loading');
        init(triggerEl);
        whenDressed().then(() => {
            arming = false;
            if (fab) NDS.state.remove(fab, 'loading');
            if (panel) proceed();
        });
    }

    // The panel's sheet and bundles, or READY_MAX_MS: a request that hangs must not keep the panel shut.
    // No link means the consumer's own build carries the CSS.
    function whenDressed() {
        const link = document.querySelector('link[rel="stylesheet"][href*="nds-accessibility"]');
        const styled = !link || link.sheet ? null : new Promise((resolve) => {
            link.addEventListener('load', resolve, { once: true });
            link.addEventListener('error', resolve, { once: true });
        });
        return Promise.race([
            Promise.all([styled, mounted]).catch(() => {}),
            new Promise((resolve) => setTimeout(resolve, READY_MAX_MS)),
        ]);
    }

    function open(triggerEl) {
        triggerEl = NDS.resolveElement(triggerEl);
        runArmed(() => {
            openerEl = document.activeElement;
            NDS.Panel.open(panel);
        }, triggerEl);
    }

    function close() {
        if (panel) NDS.Panel.close(panel);
    }

    function toggle(triggerEl) {
        triggerEl = NDS.resolveElement(triggerEl);
        runArmed(() => {
            openerEl = document.activeElement;
            NDS.Panel.toggle(panel);
        }, triggerEl);
    }

    // ----------------------------------------------
    // Init / destroy
    // ----------------------------------------------
    function destroy() {
        // Route through close() first so Panel's open-state cleanup runs before
        // the AbortController aborts the closed-event listener.
        if (isPanelOpen()) close();
        // A reset still asking to confirm, or flashing done, gets its own label back.
        const resetBtn = panel && panel.querySelector('[data-accessibility-action="reset"]');
        if (resetAbortController && resetBtn) restoreResetLabel(resetBtn);
        if (resetDoneTimer) { clearTimeout(resetDoneTimer); resetDoneTimer = null; if (resetBtn) endResetFlash(resetBtn); }
        if (initAbortController) { initAbortController.abort(); initAbortController = null; }
        removeMask();
    }

    // Module-scoped so it allocates once. Function-declaration hoisting
    // keeps forward references to toggleMode/setVisualFilter/etc. valid.
    const wire = [
        { sel: 'input[data-a11y-mode]',     event: 'change', fn: el => toggleMode(el.dataset.a11yMode) },
        { sel: 'button[data-a11y-mode]',    event: 'click',  fn: el => toggleMode(el.dataset.a11yMode) },
        { sel: 'button[data-a11y-visual]',  event: 'click',  fn: pressVisualTile, each: renderSettingBars },
        { sel: 'button[data-a11y-setting]', event: 'click',
          fn: el => cycleSetting(el.dataset.a11ySetting, NDS.splitList(el.dataset.a11yCycle)),
          each: renderSettingBars,
        },
        { sel: '[data-accessibility-action]', event: 'click',
          fn: el => {
              if (el.dataset.accessibilityAction === 'reset') handleResetClick(el);
              else if (el.dataset.accessibilityAction === 'sign-language') openSignLanguage();
          },
        },
    ];

    // Font Sizing grows the panel too: the control stays where it was, so the next press lands on it.
    function keepInPlace(el, change) {
        const scroller = panel.querySelector('.nds-scroll-more-content');
        const top = el.getBoundingClientRect().top;
        change(el);
        if (!scroller?.contains(el)) return;
        // On a short screen the whole panel scrolls instead: it takes what the first could not.
        [scroller, panel].forEach(box => { box.scrollTop += el.getBoundingClientRect().top - top; });
    }

    // The site's service opens over the page: the panel steps aside first.
    function openSignLanguage() {
        close();
        panel.dispatchEvent(new CustomEvent('nds:accessibility:sign-language', { bubbles: true, detail: {} }));
    }

    // The statement, report and sign language entries: each shows only when a toggle carries its address.
    // Sign language with no address is a button that fires the event.
    function syncHelp() {
        const getAddress = name => document.querySelector(`[data-accessibility-toggle][data-accessibility-${name}]`)?.getAttribute('data-accessibility-' + name);
        panel.querySelectorAll('[data-accessibility-link]').forEach(link => {
            const address = getAddress(link.dataset.accessibilityLink);
            const url = address ? NDS.toSafeUrl(address) : '';
            link.hidden = !url;
            if (url) link.href = url;
        });
        const sign = panel.querySelector('[data-accessibility-action="sign-language"]');
        if (sign) sign.hidden = getAddress('sign-language') !== '';
        const help = panel.querySelector('.nds-accessibility-help');
        if (help) help.hidden = !help.querySelector('a:not([hidden])');
    }

    // On a page whose script joins its letters, the letter-spacing tile goes.
    function dropExcludedTiles() {
        if (panel && isLetterSpacingBlocked()) panel.querySelectorAll('[data-a11y-exclude-token="letter-spacing"]').forEach(el => el.remove());
    }

    // Panel markup — built here, not shipped in the page, so it exists only once
    // armed. The panel's words are data-i18n markers core translates. side comes off the
    // FAB's own data-panel-side (fallback 'end') so the FAB is the one place
    // to reposition both itself (data-fab-side="auto") and the panel it builds — no
    // JS edit needed for the common case.
    function buildPanelMarkup(side) {
        return `<dialog id="nds-accessibility-panel"
       class="nds-panel nds-accessibility-panel"
       data-panel-side="${NDS.escapeHtml(side)}"
       aria-label="Accessibility settings"
       data-i18n-aria-label="accessibility.panel_label"
       data-accessibility-panel>

    <div class="nds-panel-header">
        <span class="nds-featured-icon nds-circle">
            <i class="nds-icon nds-hgi-accessibility" aria-hidden="true"></i>
        </span>
        <div class="nds-panel-text">
            <h2 class="nds-panel-title" data-i18n="accessibility.panel_title">Accessibility Tools</h2>
        </div>
        <button class="nds-btn nds-subtle nds-icon-only"
                data-panel-close
                type="button"
                aria-label="Close accessibility panel"
                data-i18n-aria-label="accessibility.close_panel">
            <i class="nds-icon nds-hgi-cancel-01" aria-hidden="true"></i>
        </button>
    </div>

    <div class="nds-panel-body">
        <div class="nds-scroll-more nds-divided">
            <div class="nds-scroll-more-content">

                <div class="nds-sr-only" data-a11y-status role="status" aria-live="polite" aria-atomic="true"></div>

                <!-- Display — quick toggle -->
                <div class="nds-accessibility-quick">
                    <button class="nds-btn nds-subtle nds-theme-toggle-wrap"
                            data-theme-toggle
                            type="button">
                        <i class="nds-icon nds-hgi-moon-02" aria-hidden="true"></i>
                        <span class="nds-label" data-theme-label="dark" data-i18n="accessibility.dark_mode">Dark mode</span>
                        <span class="nds-label" data-theme-label="light" data-i18n="accessibility.light_mode">Light mode</span>
                    </button>
                    <a class="nds-btn nds-subtle" data-accessibility-link="sign-language" hidden>
                        <i class="hgi hgi-stroke hgi-sign-language-c" aria-hidden="true"></i>
                        <span class="nds-label" data-i18n="accessibility.sign_language">Sign language</span>
                    </a>
                    <button class="nds-btn nds-subtle" type="button" data-accessibility-action="sign-language" hidden>
                        <i class="hgi hgi-stroke hgi-sign-language-c" aria-hidden="true"></i>
                        <span class="nds-label" data-i18n="accessibility.sign_language">Sign language</span>
                    </button>
                </div>

        <!-- Accessibility settings — one accordion, three items:
             Quick Settings (switches), Text and Reading (tile grid), Colors
             and Contrast (tile grid). First item open by default; the other
             two collapsed to keep the panel compact on first open. -->
        <div class="nds-accordion nds-lg nds-accessibility-modes" id="a11y-accordion">

            <!-- Item 1: Quick Settings (bundle switches) -->
            <div class="nds-accordion-item">
                <h3 class="nds-accordion-header">
                    <button class="nds-btn nds-subtle nds-menu-btn nds-accordion-btn"
                            type="button"
                            aria-expanded="true"
                            data-state="open"
                            aria-controls="a11y-modes-collapse">
                        <span class="nds-accordion-title"><span data-i18n="accessibility.section_modes">Quick Settings</span> <span class="nds-a11y-count nds-tag nds-green nds-rounded nds-sm" data-a11y-count="modes" aria-hidden="true"></span><span class="nds-sr-only" data-a11y-count-sr="modes"></span></span>
                    </button>
                </h3>
                <div class="nds-accordion-collapse" id="a11y-modes-collapse" data-state="open">
                    <div class="nds-accordion-content">
                        <div class="nds-accordion-body">
                            <fieldset class="nds-form-group nds-switch-group" aria-label="Quick Settings" data-i18n-aria-label="accessibility.section_modes">

                                <div class="nds-form-container nds-switch">
                                    <div class="nds-form-header">
                                        <label for="a11y-mode-epilepsy-safe">
                                            <span class="nds-label" data-i18n="accessibility.mode_epilepsy_safe">Less motion and softer colors</span>
                                            <span class="nds-info"  data-i18n="accessibility.mode_epilepsy_safe_desc">Can help with epilepsy and motion sensitivity</span>
                                        </label>
                                    </div>
                                    <div class="nds-form-control">
                                        <div class="nds-switch-toggle">
                                            <input type="checkbox" role="switch" id="a11y-mode-epilepsy-safe" class="nds-switch-input" data-a11y-mode="epilepsy-safe">
                                            <div class="nds-switch-track"><div class="nds-switch-thumb"></div></div>
                                        </div>
                                    </div>
                                </div>

                                <div class="nds-form-container nds-switch">
                                    <div class="nds-form-header">
                                        <label for="a11y-mode-visually-impaired">
                                            <span class="nds-label" data-i18n="accessibility.mode_visually_impaired">Bigger text and strong contrast</span>
                                            <span class="nds-info"  data-i18n="accessibility.mode_visually_impaired_desc">Can help with low vision</span>
                                        </label>
                                    </div>
                                    <div class="nds-form-control">
                                        <div class="nds-switch-toggle">
                                            <input type="checkbox" role="switch" id="a11y-mode-visually-impaired" class="nds-switch-input" data-a11y-mode="visually-impaired">
                                            <div class="nds-switch-track"><div class="nds-switch-thumb"></div></div>
                                        </div>
                                    </div>
                                </div>

                                <div class="nds-form-container nds-switch">
                                    <div class="nds-form-header">
                                        <label for="a11y-mode-cognitive-disability">
                                            <span class="nds-label" data-i18n="accessibility.mode_cognitive_disability">Clear titles, no motion</span>
                                            <span class="nds-info"  data-i18n="accessibility.mode_cognitive_disability_desc">Can help with cognitive disabilities</span>
                                        </label>
                                    </div>
                                    <div class="nds-form-control">
                                        <div class="nds-switch-toggle">
                                            <input type="checkbox" role="switch" id="a11y-mode-cognitive-disability" class="nds-switch-input" data-a11y-mode="cognitive-disability">
                                            <div class="nds-switch-track"><div class="nds-switch-thumb"></div></div>
                                        </div>
                                    </div>
                                </div>

                                <div class="nds-form-container nds-switch">
                                    <div class="nds-form-header">
                                        <label for="a11y-mode-motor-impaired">
                                            <span class="nds-label" data-i18n="accessibility.mode_motor_impaired">Bigger buttons</span>
                                            <span class="nds-info"  data-i18n="accessibility.mode_motor_impaired_desc">Can help with motor disabilities or shaky hands</span>
                                        </label>
                                    </div>
                                    <div class="nds-form-control">
                                        <div class="nds-switch-toggle">
                                            <input type="checkbox" role="switch" id="a11y-mode-motor-impaired" class="nds-switch-input" data-a11y-mode="motor-impaired">
                                            <div class="nds-switch-track"><div class="nds-switch-thumb"></div></div>
                                        </div>
                                    </div>
                                </div>

                                <div class="nds-form-container nds-switch">
                                    <div class="nds-form-header">
                                        <label for="a11y-mode-colorblind">
                                            <span class="nds-label" data-i18n="accessibility.mode_colorblind">Easier red and green</span>
                                            <span class="nds-info"  data-i18n="accessibility.mode_colorblind_desc">Can help with color blindness</span>
                                        </label>
                                    </div>
                                    <div class="nds-form-control">
                                        <div class="nds-switch-toggle">
                                            <input type="checkbox" role="switch" id="a11y-mode-colorblind" class="nds-switch-input" data-a11y-mode="colorblind">
                                            <div class="nds-switch-track"><div class="nds-switch-thumb"></div></div>
                                        </div>
                                    </div>
                                </div>

                                <div class="nds-form-container nds-switch">
                                    <div class="nds-form-header">
                                        <label for="a11y-mode-dyslexia-friendly">
                                            <span class="nds-label" data-i18n="accessibility.mode_dyslexia_friendly">Different letters, more space</span>
                                            <span class="nds-info"  data-i18n="accessibility.mode_dyslexia_friendly_desc">Some people with dyslexia prefer this</span>
                                        </label>
                                    </div>
                                    <div class="nds-form-control">
                                        <div class="nds-switch-toggle">
                                            <input type="checkbox" role="switch" id="a11y-mode-dyslexia-friendly" class="nds-switch-input" data-a11y-mode="dyslexia-friendly">
                                            <div class="nds-switch-track"><div class="nds-switch-thumb"></div></div>
                                        </div>
                                    </div>
                                </div>

                                <div class="nds-form-container nds-switch">
                                    <div class="nds-form-header">
                                        <label for="a11y-mode-adhd-friendly">
                                            <span class="nds-label" data-i18n="accessibility.mode_adhd_friendly">Focus on one part</span>
                                            <span class="nds-info"  data-i18n="accessibility.mode_adhd_friendly_desc">Some people with ADHD may like this. Adds a reading mask, clear titles and no motion</span>
                                        </label>
                                    </div>
                                    <div class="nds-form-control">
                                        <div class="nds-switch-toggle">
                                            <input type="checkbox" role="switch" id="a11y-mode-adhd-friendly" class="nds-switch-input" data-a11y-mode="adhd-friendly">
                                            <div class="nds-switch-track"><div class="nds-switch-thumb"></div></div>
                                        </div>
                                    </div>
                                </div>

                            </fieldset>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Item 2: Text and Reading (tile grid) -->
            <div class="nds-accordion-item">
                <h3 class="nds-accordion-header">
                    <button class="nds-btn nds-subtle nds-menu-btn nds-accordion-btn"
                            type="button"
                            aria-expanded="false"
                            aria-controls="a11y-readable-collapse">
                        <span class="nds-accordion-title"><span data-i18n="accessibility.section_readable">Text and Reading</span> <span class="nds-a11y-count nds-tag nds-green nds-rounded nds-sm" data-a11y-count="readable" aria-hidden="true"></span><span class="nds-sr-only" data-a11y-count-sr="readable"></span></span>
                    </button>
                </h3>
                <div class="nds-accordion-collapse" id="a11y-readable-collapse">
                    <div class="nds-accordion-content">
                        <div class="nds-accordion-body">
                            <div class="nds-grid" role="group" aria-label="Text and reading controls" data-i18n-aria-label="accessibility.aria_readable">

                                <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-setting="font-step" data-a11y-cycle="0,1,2,3,4" aria-pressed="false">
                                    <i class="hgi hgi-stroke hgi-text-smallcaps" aria-hidden="true"></i>
                                    <span class="nds-label" data-i18n="accessibility.font_sizing">Font Sizing</span>
                                    <span class="nds-accessibility-tile-bars" data-a11y-bars aria-hidden="true"></span>
                                    <span class="nds-accessibility-tile-value" data-a11y-value>Default</span>
                                </button>

                                <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-setting="line-height" data-a11y-cycle="normal,1.6,1.8,2.0" aria-pressed="false">
                                    <i class="hgi hgi-stroke hgi-paragraph-spacing" aria-hidden="true"></i>
                                    <span class="nds-label" data-i18n="accessibility.line_height">Line Height</span>
                                    <span class="nds-accessibility-tile-bars" data-a11y-bars aria-hidden="true"></span>
                                    <span class="nds-accessibility-tile-value" data-a11y-value>Default</span>
                                </button>

                                <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-setting="letter-spacing" data-a11y-cycle="0,0.04em,0.08em,0.12em" data-a11y-exclude-token="letter-spacing" aria-pressed="false">
                                    <i class="hgi hgi-stroke hgi-letter-spacing" aria-hidden="true"></i>
                                    <span class="nds-label" data-i18n="accessibility.letter_spacing">Letter Spacing</span>
                                    <span class="nds-accessibility-tile-bars" data-a11y-bars aria-hidden="true"></span>
                                    <span class="nds-accessibility-tile-value" data-a11y-value>Default</span>
                                </button>

                                <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-setting="word-spacing" data-a11y-cycle="0,0.16em,0.32em,0.48em" aria-pressed="false">
                                    <i class="hgi hgi-stroke hgi-text-kerning" aria-hidden="true"></i>
                                    <span class="nds-label" data-i18n="accessibility.word_spacing">Word Spacing</span>
                                    <span class="nds-accessibility-tile-bars" data-a11y-bars aria-hidden="true"></span>
                                    <span class="nds-accessibility-tile-value" data-a11y-value>Default</span>
                                </button>

                                <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-setting="text-align" data-a11y-cycle="default,start,end" aria-pressed="false">
                                    <i class="hgi hgi-stroke hgi-text-align-left" aria-hidden="true"></i>
                                    <span class="nds-label" data-i18n="accessibility.text_align">Text Alignment</span>
                                    <span class="nds-accessibility-tile-bars" data-a11y-bars aria-hidden="true"></span>
                                    <span class="nds-accessibility-tile-value" data-a11y-value>Default</span>
                                </button>

                                <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-mode="dyslexia" aria-pressed="false">
                                    <i class="hgi hgi-stroke hgi-glasses" aria-hidden="true"></i>
                                    <span class="nds-label" data-i18n="accessibility.dyslexia">Dyslexia Font</span>
                                </button>

                                <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-mode="highlight-titles" aria-pressed="false">
                                    <i class="nds-icon nds-hgi-highlighter" aria-hidden="true"></i>
                                    <span class="nds-label" data-i18n="accessibility.highlight_titles">Highlight Titles</span>
                                </button>

                                <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-mode="highlight-links" aria-pressed="false">
                                    <i class="hgi hgi-stroke hgi-link-04" aria-hidden="true"></i>
                                    <span class="nds-label" data-i18n="accessibility.highlight_links">Highlight Links</span>
                                </button>

                                <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-mode="strong-focus" aria-pressed="false">
                                    <i class="hgi hgi-stroke hgi-center-focus" aria-hidden="true"></i>
                                    <span class="nds-label" data-i18n="accessibility.strong_focus">Keyboard Outline</span>
                                </button>

                                <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-mode="reading-mask" aria-pressed="false">
                                    <i class="hgi hgi-stroke hgi-distribute-vertical-center" aria-hidden="true"></i>
                                    <span class="nds-label" data-i18n="accessibility.reading_mask">Reading Mask</span>
                                </button>

                                <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-mode="reduce-motion" aria-pressed="false">
                                    <i class="hgi hgi-stroke hgi-pause" aria-hidden="true"></i>
                                    <span class="nds-label" data-i18n="accessibility.pause_motion">Pause Motion</span>
                                </button>

                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Item 3: Colors and Contrast (single-pick filters + colorblind primitive) -->
            <div class="nds-accordion-item">
                <h3 class="nds-accordion-header">
                    <button class="nds-btn nds-subtle nds-menu-btn nds-accordion-btn"
                            type="button"
                            aria-expanded="false"
                            aria-controls="a11y-visual-collapse">
                        <span class="nds-accordion-title"><span data-i18n="accessibility.section_visual">Colors and Contrast</span> <span class="nds-a11y-count nds-tag nds-green nds-rounded nds-sm" data-a11y-count="visual" aria-hidden="true"></span><span class="nds-sr-only" data-a11y-count-sr="visual"></span></span>
                    </button>
                </h3>
                <div class="nds-accordion-collapse" id="a11y-visual-collapse">
                    <div class="nds-accordion-content">
                        <div class="nds-accordion-body">
                            <div class="nds-grid" role="group" aria-label="Color and contrast controls" data-i18n-aria-label="accessibility.aria_visual">

                                <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-visual="boost-contrast" aria-pressed="false">
                                    <i class="hgi hgi-stroke hgi-flash" aria-hidden="true"></i>
                                    <span class="nds-label" data-i18n="accessibility.visual_boost_contrast">Boost Contrast</span>
                                </button>

                                <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-visual="monochrome" aria-pressed="false">
                                    <i class="hgi hgi-stroke hgi-color-picker" aria-hidden="true"></i>
                                    <span class="nds-label" data-i18n="accessibility.visual_monochrome">Monochrome</span>
                                </button>

                                <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-visual="high-contrast" aria-pressed="false">
                                    <i class="hgi hgi-stroke hgi-blur" aria-hidden="true"></i>
                                    <span class="nds-label" data-i18n="accessibility.visual_high_contrast">High Contrast</span>
                                </button>

                                <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-visual="high-saturation" aria-pressed="false">
                                    <i class="hgi hgi-stroke hgi-sparkles" aria-hidden="true"></i>
                                    <span class="nds-label" data-i18n="accessibility.visual_high_saturation">Stronger Colors</span>
                                </button>

                                <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-visual="low-saturation" aria-pressed="false">
                                    <i class="hgi hgi-stroke hgi-droplet" aria-hidden="true"></i>
                                    <span class="nds-label" data-i18n="accessibility.visual_low_saturation">Softer Colors</span>
                                </button>

                                <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-visual="cvd-deutan" data-a11y-cycle="0,1,2,3" aria-pressed="false">
                                    <i class="hgi hgi-stroke hgi-colors" aria-hidden="true"></i>
                                    <span class="nds-label" data-i18n="accessibility.visual_cvd_deutan">Green Color Blindness</span>
                                    <span class="nds-accessibility-tile-bars" data-a11y-bars aria-hidden="true"></span>
                                    <span class="nds-accessibility-tile-value" data-a11y-value>off</span>
                                </button>

                                <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-visual="cvd-protan" data-a11y-cycle="0,1,2,3" aria-pressed="false">
                                    <i class="hgi hgi-stroke hgi-colors" aria-hidden="true"></i>
                                    <span class="nds-label" data-i18n="accessibility.visual_cvd_protan">Red Color Blindness</span>
                                    <span class="nds-accessibility-tile-bars" data-a11y-bars aria-hidden="true"></span>
                                    <span class="nds-accessibility-tile-value" data-a11y-value>off</span>
                                </button>

                                <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-visual="cvd-tritan" data-a11y-cycle="0,1,2,3" aria-pressed="false">
                                    <i class="hgi hgi-stroke hgi-colors" aria-hidden="true"></i>
                                    <span class="nds-label" data-i18n="accessibility.visual_cvd_tritan">Blue Color Blindness</span>
                                    <span class="nds-accessibility-tile-bars" data-a11y-bars aria-hidden="true"></span>
                                    <span class="nds-accessibility-tile-value" data-a11y-value>off</span>
                                </button>

                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </div>

                <div class="nds-accessibility-help" hidden>
                    <a class="nds-link" data-accessibility-link="statement" data-i18n="accessibility.statement" hidden>Accessibility statement</a>
                    <a class="nds-link" data-accessibility-link="report" data-i18n="accessibility.report" hidden>Report an accessibility problem</a>
                </div>

            </div>
            <button class="nds-btn nds-subtle nds-show-more" type="button" aria-label="Scroll panel" data-i18n-aria-label="accessibility.scroll_panel">
                <i class="nds-icon nds-hgi-arrow-down-01" aria-hidden="true"></i>
            </button>
        </div>
    </div>

    <div class="nds-panel-footer">
        <button class="nds-btn nds-secondary-outline" type="button" data-accessibility-action="reset">
            <span class="nds-label" data-i18n="accessibility.reset">Reset Settings</span>
        </button>
    </div>
</dialog>`;
    }

    // Default: nothing ships in the page's HTML for this — buildPanelMarkup() above
    // supplies the <template> content instead. Still honors a page-authored
    // <template class="nds-panel-template"> or a bare panel already in the
    // document (pre-1.13 markup, or a consumer's own customized copy).
    function resolvePanel(side) {
        const live = document.querySelector('[data-accessibility-panel]');
        if (live) return live;
        const id = PANEL_ID;
        // No page-authored <template> for this id — inject the markup this
        // bundle carries so fromTemplate can arm it exactly like one, without
        // it ever sitting in the page's HTML. side comes from the trigger's
        // data-panel-side — a trigger without it gets the 'end' default, same
        // as the built-in FAB markup ships.
        if (!document.getElementById(id) && ![...document.querySelectorAll('template')].some(item => item.content.getElementById(id))) {
            const template = document.createElement('template');
            template.innerHTML = NDS.toTrustedHtml(buildPanelMarkup(side));
            document.body.appendChild(template);
        }
        const injected = NDS.fromTemplate(id);
        // Accordion/Panel/Fab live in an injected bundle (delegated, low-priority,
        // never gated on the reveal) that may still be a lazy stub the instant
        // fromTemplate's refresh runs — nds-loader.js skips a stub on purpose,
        // and nothing revisits content built AFTER the page's own one-time
        // detection pass, since that accordion didn't exist yet to be detected.
        // mount() loads the bundles this panel's own markup needs and nothing else.
        if (injected) mounted = NDS.init.mount(injected);
        return injected;
    }

    // triggerEl: the element that caused this arm (a click on it, if any) —
    // buildPanelMarkup() reads ITS data-panel-side, rather than an arbitrary
    // document-order first-match. Falls back to a plain query when arming
    // with no trigger (the saved-prefs path).
    function init(triggerEl) {
        if (initDone) destroy();
        initDone = true;

        const trigger = triggerEl || document.querySelector('[data-accessibility-toggle]');
        panel = resolvePanel((trigger && trigger.dataset.panelSide) || 'end');
        // No trigger is fine (open() from code); no panel unlatches so the next arm retries.
        if (!panel) { initDone = false; return; }
        // Not in the markup: before the first press the panel does not exist, so the id would point nowhere.
        document.querySelectorAll('[data-accessibility-toggle]').forEach(toggle => toggle.setAttribute('aria-controls', panel.id));

        // Stamped here, not just in the boot gate, so the marker is true whichever
        // path armed the component.
        panel.setAttribute('data-armed', '');

        // commit, not a bare syncRoot: save() drops a default-state key on the spot,
        // so a stale all-defaults visitor stops arming from the next visit on.
        state = load();
        commit();

        initAbortController = new AbortController();
        const { signal } = initAbortController;

        // Panel drives open/close, aria-expanded and focus-return for the FAB,
        // which is one of its toggles. Only a programmatic open has no opener for
        // Panel to return to, so cover that case here.
        panel.addEventListener('nds:panel:closed', () => {
            if (openerEl && typeof openerEl.focus === 'function' && document.contains(openerEl)) {
                openerEl.focus();
            }
            openerEl = null;
        }, { signal });

        // Re-apply when an OS preference flips mid-session.
        for (const key in osMediaQueries) {
            osMediaQueries[key].addEventListener('change', () => syncRoot(), { signal });
        }

        // A trigger a view adds later gets the link and the count too: the loader runs init() once.
        signal.addEventListener('abort', NDS.onDomAdd('[data-accessibility-toggle]', (toggles) => {
            toggles.forEach(toggle => toggle.setAttribute('aria-controls', panel.id));
            syncHelp();
            syncUi();
        }));

        wire.forEach(({ sel: selector, event, fn, each }) => {
            panel.querySelectorAll(selector).forEach(el => {
                if (each) each(el);
                el.addEventListener(event, () => keepInPlace(el, fn), { signal });
            });
        });

        dropExcludedTiles();
        syncHelp();
        // A press can build the panel before the pack lands: once it is in, write the script's
        // own words (values, counts) again.
        words.load().then(syncUi);

        syncUi();
    }

    NDS.Accessibility = {
        init,
        open, close, toggle,
        toggleMode, setVisualFilter, cycleSetting,
        reset,
        // Panel built AND wired. Not the same as [data-armed], which init()
        // stamps partway through the cold build — the boot gate has to tell
        // "still building" (swallow the click) from "done" (let Panel's own
        // delegated toggle have it) and the attribute answers yes to both.
        get isReady() { return initDone && !arming && !!panel; },
        // Started, by a press or by the loader: the loader then skips its own init().
        get isStarted() { return initDone; },
        // JSON, not structuredClone: state is stored JSON, and structuredClone needs Chrome 98.
        get state() { return JSON.parse(JSON.stringify(state)); },
    };
})();

