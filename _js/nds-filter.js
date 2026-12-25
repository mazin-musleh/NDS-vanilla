/* NDS.Filter — public surface
 * Rides: nds-dropmenu (top layer, positioning, search, auto-close knobs) · nds-forms (validation)
 *      · nds-pagination · nds-sort · nds-slider · nds-date-picker · nds-accordion
 *        (soft — driven only when present on the filter surface)
 * Methods:
 *   NDS.Filter.init()                 scan + initialize filter surfaces
 *   NDS.Filter.create(container)       instance one surface — idempotent, registers the instance
 *   NDS.Filter.destroy(container)      undo create(); any surface element of the filter works
 *   NDS.Filter.getInstance(elOrSel)    resolve the instance from any surface element
 *   NDS.Filter.getByTarget(targetId)   resolve the instance by its data-filter-target id
 *   NDS.Filter.whenReady(el, cb)       run cb with the instance, now or on ready
 *   NDS.Filter.refresh(root)           re-resolve items + regenerate auto filters for every
 *                                      CLIENT-SIDE instance whose target is root, sits inside
 *                                      it, or wraps it — no getByTarget() lookup first. Omit
 *                                      root for all. Form-mode filters are skipped, AJAX or
 *                                      not: the server owns their result set. Prefer
 *                                      NDS.init.refresh(root),
 *                                      which calls this and every other affected component
 *   instance.setFilterValues(name, values) / .setSearchValue(text)   pick, and apply (a slider: one 'lo-hi'; a date group: one 'from..to')
 *   instance.removeFilterValue(name, value) / .removeSearchFilter() / .resetRangeFilter(name)
 *   instance.renderFilter(name, values, type)     build a group's options from values
 *   instance.getCriteria()             a copy: {search, filters: {name: [values]}}
 *   instance.getVisibleItems() / .getHiddenItems()
 *   instance.syncFilters() / .submitForm() / .clear() / .reset()
 *   instance.reapplyUrlParamsForFilter(name)   the URL's values, for inputs added after load
 *   instance.showNoResultsAlert() / .dismissNoResultsAlert()
 *   instance.clearDropmenuFilters()    empty every dropmenu group
 *   instance.syncUrlParams()         write the criteria to the URL
 *   instance.queryAll(selector)        matches inside the filter's own surfaces only
 *   instance.targetId / .items / .criteria / .filterInputs / .sort / .isFormMode / .isAjaxMode
 *                                      read-only state
 * Events (bubble from the filter surface element):
 *   nds:filter:ready       detail {instance}
 *   nds:filter:change      detail {filter, criteria, totalItems, visibleItems, hiddenItems}
 *   nds:filter:reset       detail {filter, totalItems}
 *   nds:filter:clear       detail {filter}
 *   nds:filter:submit      detail {criteria, form} — cancelable, before a normal form submit
 *   nds:filter:request     detail {criteria, form, hiddenInputsContainer, rollback} — cancelable;
 *                          preventDefault() to send the request yourself (via NDS.request), and call
 *                          detail.rollback() if it fails (chips, badge and URL are already
 *                          committed by then)
 *   nds:filter:success     detail {success, form, isJson, data?, html?, fullHtml?} — after a successful AJAX apply;
 *                          fullHtml is the whole response, html the new container's
 *   nds:filter:error       detail {error, form} — cancelable; preventDefault() suppresses the toast
 *   nds:form:valid         detail {} — dispatched on nds-forms' behalf, so form-level
 *                          listeners work on a filter too
 *   nds:form:invalid       detail {invalidFields, errors} — same, on failed validation
 * Hooks:
 *   data-filter-target · data-filter-items · data-filter · data-filter-type · data-filter-value
 *   data-filter-values · data-filter-legend · data-filter-variant · data-filter-action
 *   data-filter-submit · data-filter-btn · data-filter-query · data-filter-count
 *   data-filter-all-label · data-filter-no-all · data-filter-ignore · data-filter-accordion
 *   data-filter-min · data-filter-max · data-filter-step · data-filter-currency · data-filter-unit
 *   data-filtered · data-total-count · data-filter-no-results · data-ajax · data-chip-class
 *   data-search-value
 * Gotchas:
 *   - Always NDS.Filter.create(); a bare `new NdsFilter` skips the registry, the init stamp
 *     and the ready event, so getInstance/getByTarget/whenReady never see it.
 *   - NDS.Filter rides the delegated bundle, so until that bundle lands NDS.Filter is the
 *     loader's lazy stub and EVERY call on it returns a Promise. getInstance()/getByTarget()
 *     are synchronous reads, so in that gap they hand back a Promise, not an instance —
 *     truthy, with every method undefined. Only whenReady(el, cb) survives it: the stub
 *     bridges the call and the real whenReady runs the callback with the instance. Resolve
 *     through whenReady() from module or deferred script code.
 *   - Every surface (search box, dropmenu, chips, sort toolbar) carries the same
 *     data-filter-target — there is no privileged container element.
 *   - data-filtered is written by the filter to hide an item; CSS owns the hiding. Count
 *     visible items by its absence, never by inline styles.
 *   - nds:filter:change's criteria is NESTED: named filters live under criteria.filters,
 *     the search string under criteria.search — criteria.<name> at the top level reads
 *     undefined.
 *   - Declare data-filter-items only where a live filter exists: a crit rule holds such a
 *     container as skeleton until an instance stamps data-nds-filter-initialized, with no
 *     console warning — NDS.init.audit() is what reports an unclaimed one. The same audit
 *     flags a .nds-filter carrying no data-filter-target: a surface no instance ever binds,
 *     so its options never render.
 *   - A hidden auto-populated filter defers its option build to first open (data-delay="500"
 *     on the dropmenu, options built on nds:dropmenu:prepare). An empty option list right
 *     after load has not run yet — it is not a broken filter. Open the menu to see it.
 *   - .nds-filter is a pure anchor; submit mode is a SEPARATE form carrying the same target:
 *       <form data-filter-target="results" data-filter-submit method="get">
 *       <div class="nds-filter" data-filter-target="results">…</div>
 *     Without data-ajax the browser submits and the server returns the filtered page; add
 *     data-ajax on that form for AJAX submission instead. The filter stamps form="<that
 *     form's id>" on its own controls, so surfaces outside the form still submit — give
 *     the form an id or the criteria never leave the page.
 *     The request and the URL are one query, in the form's own encoding, under names the
 *     author wrote: a group's values as repeated {name} keys, a range as one key per end
 *     (the end input's name, else {name}-min / {name}-max). What no control sends — a
 *     range's unnamed ends, an unnamed search box — is written into
 *     .nds-filter-hidden-inputs on each submit. A group whose own inputs are named is
 *     left alone, even under another key. nds:filter:request exposes that container as
 *     hiddenInputsContainer; add your own fields to it there. Links from before 2.0
 *     (comma lists, one-key ranges, filter-{name}) still open.
 *   - Sort: ONE question decides who owns the order: does the server return all matching
 *     rows, or one page? All rows (the client pages them via data-auto-pagination)
 *     → CLIENT sort: author data-sort triggers, which ARE the client-side engine.
 *     One page (a data-page-url nav) → SERVER sort: author no data-sort at all
 *     (with no triggers _setupSort() returns early and no engine is created) and
 *     put a Dropmenu picker (data-select-name) carrying the filter's target in the form:
 *     a pick sends the form, its value rides the request and the URL, and a reload
 *     picks it again. The presence of data-sort IS the switch; author both and a client
 *     reorder lands on top of a server-paged response, sorting that page only.
 *     Measured in scripts/check-filter-sort-ownership.mjs.
 *   - Auto-generated options come from _buildFilterInput(): div.nds-form-container plus
 *     nds-checkbox, nds-radio or nds-switch, wrapping div.nds-form-header > label[for] >
 *     span.nds-label and div.nds-form-control > the input. Hand-written options must match
 *     that shape — read the generator, do not guess it. A hand-written range is a
 *     [data-filter] group holding a .nds-slider-container (canon in components/slider.md);
 *     put data-filter-currency / data-filter-unit on the group for the chip. A [data-filter]
 *     group holding a .nds-date-picker filters by date: it reads YYYY-MM-DD days from the
 *     picker's .nds-date-value inputs (data-date-format="YYYY-MM-DD" data-calendar="gregory"),
 *     matches each item's day, and holds "from..to" in criteria. In a surface with no Apply
 *     button, outside a form mode filter, a pick (a tick, a released thumb, a committed date)
 *     applies at once, and a menu with no Apply keeps no draft.
 *   - Resetting is markup, not JS: a [data-filter-action="reset"] button inside the surface
 *     clears every input and re-emits nds:filter:change. Hand-clearing fields + NDS.Form.refresh
 *     repaints only — it dispatches nothing.
 */

/**
 * NDS Filter Component
 * Flexible filtration system for filtering card items based on search and dynamic criteria
 *
 * Usage:
 * - Add .nds-filter with data-filter-target="targetContainerId" to filter container
 * - Add data-filter="search" to search input containers
 * - Add data-filter="[name]" to any element in cards to mark filterable content
 * - Add data-filter="[name]" data-filter-type="checkbox|radio" to auto-generate filter inputs
 *
 * Dynamic Filter Names:
 * - Use any name: data-filter="tags", data-filter="role", data-filter="department"
 * - Multiple filters can be used together
 * - Each filter name creates its own criteria group
 *
 * Auto-generate Filter Inputs:
 * - data-filter-type="checkbox" - Multiple selections (OR logic)
 * - data-filter-type="radio" - Single selection
 * - data-filter-type="switch" - Toggle switches (OR logic, same as checkbox)
 * - data-filter-legend="Title" - Sets the fieldset legend
 * - data-filter-variant="nds-primary" - Adds class to inputs
 *
 * Search Behavior:
 * - Inside dropmenu: applies on the Apply button, or on Enter in the dropmenu search
 * - Outside dropmenu: applies on Enter key or search button click
 */

(function() {
    'use strict';

    // English defaults; the assets/i18n/{lang}.json pack overrides them.
    const strings = NDS.i18n.getStrings('filter', {
        update_failed: 'Could not update results',
        update_failed_description: 'Something went wrong applying the filter. The results shown are unchanged.',
        no_results: 'No results',
        no_results_description: 'No item matches the current filters.',
        no_options: 'No options to filter by',
        clear: 'Clear filters',
        all: 'All',
        apply: 'Apply',
        min: 'Minimum',
        max: 'Maximum',
        max_value: 'Maximum value',
    });

    const observedElements = new WeakSet(); // filter elements with a DOM-add watcher
    const boundInputs = new WeakSet(); // inputs whose change listener was wired
    // Case, accents and Arabic spelling (أ/ا, ة/ه, ى/ي) do not count in a search.
    const normalizeText = (text) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/\u0629/g, '\u0647').replace(/\u0649/g, '\u064A');

    const itemCaches = new WeakMap(); // item → { values, searchText }, built by _buildItemCache

    // The page's query, with each `filter-{name}` a native submit before 2.0 sent (generated options)
    // also read as `{name}`, unless the page has that key too: old links still open.
    function readSearchParams() {
        const params = new URLSearchParams(window.location.search);
        for (const key of new Set(params.keys())) {
            const name = key.startsWith('filter-') && key.slice(7);
            if (name && !params.has(name)) params.getAll(key).forEach(value => params.append(name, value));
        }
        return params;
    }

    class NdsFilter {
        constructor(filterContainer, surfaces = null) {
            this._filterContainer = filterContainer;
            this.targetId = filterContainer.getAttribute('data-filter-target');
            this._targetContainer = this.targetId ? document.getElementById(this.targetId) : null;

            // Every element carrying this filter's data-filter-target — the
            // filter's surfaces (search box, dropmenu, applied-chips, auto-fill,
            // sort toolbar). The representative element passed to the constructor
            // is included too; there is no privileged "container", just the target
            // set. queryAll searches these subtrees instead of sweeping the whole
            // document. Recomputed in refresh() for the dynamic-DOM path.
            // `surfaces` (when passed by the loader) is this target's already-grouped
            // surface set, so the constructor skips re-scanning the document for them.
            this._targetRoots = this._resolveTargetRoots(surfaces);

            // Identifier on the filter's own dropmenu menu (rule: a component-owned
            // menu names itself). The .nds-filter anchor IS the dropmenu wrapper
            // when filters render in a dropdown; the own-descendant check skips a
            // nested sub-component's menu (e.g. a multiselect used as a control).
            this._targetRoots.forEach(root => {
                if (!root.matches || !root.matches('.nds-dropmenu')) return;
                NDS.findOwnParts(root, '.nds-dropmenu-menu', '.nds-dropmenu').forEach(menu => menu.classList.add('nds-filter-menu'));
            });

            // Get all filterable items (empty array if no target)
            this.items = this._resolveItems();

            // Filter criteria storage - dynamic structure.
            // Sort state lives inside the NDS.Sort instance (this.sort); read via this.sort.getState().
            this.criteria = {
                search: '',
                filters: {}  // { filterName: [selectedValues] }
            };

            // Filter inputs storage - dynamic structure
            this.filterInputs = {};  // { filterName: { inputs: [], type: 'checkbox'|'radio' } }

            // Search inputs storage
            this._searchInputs = {
                direct: null,
                dropmenu: null
            };

            // Form submission mode detection.
            // .nds-filter is always a pure anchor; form mode is driven by a separate
            // <form data-filter-target="X" data-filter-submit> element linked via the
            // same target id. Add data-ajax on that form for AJAX submission.
            // Surface lookups resolve from _targetRoots (the elements carrying
            // this filter's data-filter-target) rather than re-scanning the whole
            // document — a root IS the linked element, so .matches() on the small
            // root set replaces a document-wide attribute query per surface.
            this._submissionForm = this._targetRoots.find(targetRoot => targetRoot.matches('form[data-filter-submit]')) || null;

            this.isFormMode = !!this._submissionForm;
            this.isAjaxMode = this.isFormMode && this._submissionForm.hasAttribute('data-ajax');

            // Hidden inputs container for form mode
            this._hiddenInputsContainer = null;

            // Resolve applied-chips container: inside filter first, then a linked root.
            this._appliedContainer = filterContainer.querySelector('.nds-filter-applied')
                || this._targetRoots.find(targetRoot => targetRoot.matches('.nds-filter-applied'))
                || null;

            // Resolve external auto-fill linked by data-filter-target.
            this._autoFillElement = this._targetRoots.find(targetRoot => targetRoot.matches('.nds-auto-fill')) || null;

            // Resolve search-query slot — a root carrying [data-filter-query] or one
            // holding it as a descendant. When present, the search keyword is routed
            // into this slot instead of the applied-chips row.
            this._searchQuerySlot = this._query('[data-filter-query]');

            this._filterLabels = {};  // { filterName: { value: label } } — auto-built from data-filter-value

            this.abortController = new AbortController();
            this._wiredMenus = new WeakSet();
            // Pool subscriber handles from _setupManualFilter's NDS.onDomAdd
            // calls; released atomically in destroy() so the per-element
            // closures don't outlive the filter instance.
            this._offDomAdds = [];
            // Filter element / range root → its listener controller; destroy() aborts them all.
            this._filterElementAbortControllers = new Map();
            // In-flight AJAX submission controller. Re-created per submit so a
            // newer Apply click aborts the prior request before it can replace
            // fresh results with stale ones.
            this.fetchAbortController = null;
            this._directSearchAbortControllers = new Map(); // direct search input → its listener controller

            // Per-item match cache (itemCaches) is
            // built lazily on the first syncFilters() pass that has criteria
            // — pages where the user never interacts with the filter skip the
            // cost entirely. Flipped to false whenever this.items is
            // reassigned (AJAX HTML inject, refresh()).
            this._cacheBuilt = false;

            // Auto-populated filters (data-filter-type without data-filter-values)
            // whose options come from a full item scan via _collectFilterValues.
            // When such a filter is hidden at rest (inside a dropmenu, or behind a
            // search input) AND not active in the URL, its option build is deferred
            // here and triggered on first engagement (_buildDeferredFilters). Manual,
            // static-values, and URL-active filters build eagerly during init.
            this._deferredFilters = [];

            // Before init(): a URL-active filter fires its change event from there, and a listener reads detail.filter.ndsFilter.
            filterContainer.ndsFilter = this;
            this.init();
        }

        // Items belong to the container itself, so the caller never has to write a
        // defensive selector. For a <tbody> that means its own rows: a nested table
        // inside an expanded sub-row has rows of its own that are never this table's
        // items, and a detail row is part of its parent rather than an item in its
        // own right. Non-table containers are untouched, where a wrapper between the
        // container and its cards is normal.
        _resolveItems() {
            if (!this._targetContainer) return [];
            // The no-results alert is ours, not an item: it carries .nds-card, and in a table its row is a tr.
            const alertId = `nds-filter-no-results-${this.targetId}`;
            return NDS.findOwnItems(this._targetContainer, this._targetContainer.querySelectorAll(this._getItemSelector()))
                .filter(el => el.id !== alertId && !el.classList.contains('nds-filter-no-results-row'));
        }

        _getItemSelector() {
            const ref = this._targetContainer?.getAttribute('data-filter-items');
            if (!ref) return '.nds-card';
            // Canonical form is a bare class (matches data-filter-target / data-auto-pagination
            // style). A value with punctuation is a full selector and is used as written; bare
            // tokens resolve as a class first, then fall back to a tag selector (e.g. "tr").
            if (/[.#\[:\s>+~,*=]/.test(ref)) return ref;
            return this._targetContainer.querySelector(`.${ref}`) ? `.${ref}` : ref;
        }

        _getFilterValue(el) {
            return el.getAttribute('data-filter-value') || el.textContent.trim();
        }

        // Resolve this filter's surfaces: every element carrying its
        // data-filter-target. The representative element is always included (it
        // carries the target too, but unshift guarantees it even if markup ever
        // diverges) so a query never misses the element the instance was built on.
        // `surfaces`, when supplied (loader init path), is the pre-grouped set for
        // this target — used as-is to avoid a redundant document scan; refresh()
        // and create() pass nothing, so they re-scan for the current DOM.
        _resolveTargetRoots(surfaces = null) {
            const roots = surfaces
                ? surfaces.slice()
                : (this.targetId
                    ? Array.from(document.querySelectorAll(`[data-filter-target="${this.targetId}"]`))
                    : []);
            if (!roots.includes(this._filterContainer)) roots.unshift(this._filterContainer);
            return roots;
        }

        /**
         * Find all elements matching `selector` that belong to this filter instance.
         * A filter is the set of elements carrying its data-filter-target (its
         * surfaces); this searches each surface's subtree uniformly — there is no
         * privileged container. Elements inside the target list (e.g. <span
         * data-filter> markers on cards) are excluded so they aren't mistaken for
         * controls.
         *
         * Searches the small linked subtrees (this._targetRoots) rather than
         * sweeping the whole document, so cost scales with the filter's own UI
         * regions, not the page.
         */
        queryAll(selector) {
            const set = new Set();
            for (const root of this._targetRoots) {
                if (root.matches(selector)) set.add(root);
                root.querySelectorAll(selector).forEach(el => set.add(el));
            }

            let matches = Array.from(set);
            if (this._targetContainer) {
                matches = matches.filter(el => !this._targetContainer.contains(el));
            }

            return matches;
        }

        _query(selector) {
            return this.queryAll(selector)[0] || null;
        }

        init() {
            this._setupFilterElements();
            this._setupActionButtons();
            this._setupChipStyle();
            this._readUrlParams();

            // Create the sort engine AFTER _readUrlParams so its URL-read DOM reorder
            // happens on items whose filter visibility is already settled.
            this._setupSort();

            // Setup form submission mode
            if (this.isFormMode) {
                this._setupFormSubmission();
            }

            // Populate filter-count slots on first load even without URL params
            this._syncFilterCount();
        }

        _setupChipStyle() {
            // Get chip classes from data-chip-class attribute on .nds-filter-applied
            const chipClass = this._appliedContainer?.getAttribute('data-chip-class') || 'nds-primary';
            this._chipClass = chipClass;
        }

        // ==============================================
        // FORM SUBMISSION MODE
        // ==============================================

        /**
         * Setup form submission handlers
         */
        _setupFormSubmission() {
            // Create hidden inputs container inside the form that will be submitted
            this._hiddenInputsContainer = document.createElement('div');
            this._hiddenInputsContainer.className = 'nds-filter-hidden-inputs';
            this._hiddenInputsContainer.style.display = 'none';
            this._submissionForm.appendChild(this._hiddenInputsContainer);

            // A pick sends the form, as a chip removal does.
            this._getPickers().forEach(({ dropmenu, input }) => {
                this._associateWithForm(input);
                dropmenu.addEventListener('nds:dropmenu:select', (e) => {
                    if (e.target === dropmenu) this._commitCriteriaChange();
                }, { signal: this.abortController.signal });
            });

            // Handle form submission
            this._submissionForm.addEventListener('submit', (e) => {
                // Both branches read the form's named controls — AJAX through
                // FormData, native through the browser — so criteria that no
                // control carries must exist as real inputs before either runs.
                // A named search box sends what it holds, Enter or not: the chips and URL say so too.
                if (this._searchInputs.direct?.input.name) this._setSearch(this._searchInputs.direct.input.value);
                this._writeCriteriaInputs();

                if (this.isAjaxMode) {
                    e.preventDefault();
                    this._handleAjaxSubmit();
                } else {
                    this._handleFormSubmit(e);
                }
            }, { signal: this.abortController.signal });
        }

        /**
         * Fill .nds-filter-hidden-inputs so the submission carries everything
         * this.criteria claims that no control sends: a range's ends (unnamed
         * thumbs, unnamed date values), an unnamed search box. Rebuilt on every
         * submit, in the pairs syncUrlParams writes, so the request and the URL
         * are one query.
         *
         * A group whose own inputs are named is left alone, even under another
         * key (`sector[]`): the author chose what the server reads.
         */
        _writeCriteriaInputs() {
            const box = this._hiddenInputsContainer;
            if (!box) return;
            box.textContent = '';
            // FormData, not form.elements: a control named "elements" shadows that.
            const sent = new Set(new FormData(this._submissionForm).keys());

            const add = (name, value) => {
                if (!name) return;
                const input = document.createElement('input');
                input.type = 'hidden';
                input.name = name;
                input.value = value;
                box.appendChild(input);
            };

            for (const [name, values] of Object.entries(this.criteria.filters)) {
                if (!values.length || this._filterReachesForm(name)) continue;
                // A range end the author named sends itself.
                this._groupParams(name, values).forEach(([key, value]) => sent.has(key) || add(key, value));
            }

            // The direct search box is the form-associated one (_setupDirectSearch);
            // an unnamed one submits nothing, so carry the keyword here instead.
            if (this.criteria.search && !this._searchInputs.direct?.input.name) {
                add(this._getSearchInputName(), this.criteria.search);
            }
        }

        // Do this group's options put anything in the form, under any key? A range is
        // checked per end in _writeCriteriaInputs instead.
        _filterReachesForm(filterName) {
            const filterInput = this.filterInputs[filterName];
            if (!filterInput || filterInput.type === 'range') return false;
            return Array.from(filterInput.inputs || []).some(input => input.name);
        }

        /**
         * Handle standard form submission
         */
        _handleFormSubmit(e) {
            // Validate the submission form (may differ from the anchor)
            const result = NDS.Form.validate(this._submissionForm, {
                showMessages: true,
                focusFirst: true
            });

            if (!result.valid) {
                e.preventDefault();
                this._filterContainer.dispatchEvent(new CustomEvent('nds:form:invalid', {
                    detail: { invalidFields: result.invalidFields, errors: result.errors },
                    bubbles: true
                }));
                return;
            }

            // Dispatch preventable event
            const submitEvent = new CustomEvent('nds:filter:submit', {
                detail: {
                    // A copy, as nds:filter:change hands out: a handler must not edit live filter state.
                    criteria: this.getCriteria(),
                    form: this._submissionForm
                },
                cancelable: true,
                bubbles: true
            });

            const shouldContinue = this._filterContainer.dispatchEvent(submitEvent);

            if (!shouldContinue) {
                e.preventDefault();
                return;
            }

            NDS.state.set(this._filterContainer, 'submitting');
            this._showTriggerLoading();

            this._filterContainer.dispatchEvent(new CustomEvent('nds:form:valid', {
                detail: {},
                bubbles: true
            }));
        }

        /**
         * Handle AJAX form submission. Thin orchestrator — each step lives in
         * a private helper so the fetch chain stays scannable. Only form-mode
         * AJAX filters reach this; it never runs at first paint.
         */
        _handleAjaxSubmit() {
            // Snapshot the applied state BEFORE syncUrlParams overwrites it. The
            // URL is the component's own record of what is currently applied, and
            // _readUrlParams() can rebuild criteria + controls + chips from it — so
            // one string is the whole rollback. Taken here, after a reset() has
            // already cleared the controls but before the URL is rewritten, so a
            // failed Clear restores the filters it was about to drop.
            const appliedUrl = window.location.search;

            this._commitAppliedUi();

            // Unified change event (fires in all modes)
            this._dispatchFilterEvent();

            // Dispatch preventable AJAX submit event
            const ajaxEvent = new CustomEvent('nds:filter:request', {
                detail: {
                    criteria: this.getCriteria(),
                    form: this._submissionForm,
                    hiddenInputsContainer: this._hiddenInputsContainer,
                    // Chips, badge and URL are already committed above, so a
                    // consumer who preventDefaults and then fails has no way back
                    // to the state the displayed results represent. Same rollback
                    // the built-in path runs — theirs to call from a .catch.
                    rollback: () => this._rollbackApplied(appliedUrl)
                },
                cancelable: true,
                bubbles: true
            });
            if (!this._filterContainer.dispatchEvent(ajaxEvent)) return;

            NDS.state.set(this._filterContainer, 'submitting');
            this._showTriggerLoading();
            if (this._targetContainer) this._targetContainer.classList.add('nds-loading');

            const { url, options } = this._buildAjaxRequest();
            const { signal } = options;
            // 4MB — an HTML fragment is legitimately larger than a JSON payload,
            // so the shared default is raised here rather than for everyone. A
            // ceiling against a runaway response, not a target.
            NDS.request(url, { ...options, maxBytes: 4194304 })
                .then(({ isJson, data }) => {
                    const eventDetail = this._renderAjaxResponse({ isJson, data });
                    // Swapped-in results start before the complete event, so its handlers find them live.
                    // A bundle that fails to load leaves them unstarted; it does not undo the filters.
                    const mounted = isJson ? null : NDS.init.mount(this._targetContainer).catch(() => {});
                    return Promise.resolve(mounted).then(() => {
                        // A newer request took over while this one mounted: it owns the loading state.
                        if (!signal.aborted) this._finishAjaxSubmit(eventDetail, isJson);
                    });
                })
                .catch(error => this._handleAjaxError(error, appliedUrl));
        }

        /**
         * Build the fetch URL + options for the current form state. Resets
         * this.fetchAbortController so a previous in-flight submission can be aborted
         * before the new one starts.
         */
        _buildAjaxRequest() {
            // The attributes, not form.method / form.action: a group named "method" or "action" shadows those.
            const method = (this._submissionForm.getAttribute('method') || 'GET').toUpperCase();
            const url = new URL(this._submissionForm.getAttribute('action') || '', window.location.href);
            url.hash = '';

            // Abort any in-flight submission so a faster second Apply click
            // can't be overtaken by the slower first response (replaceWith
            // in _renderAjaxResponse would otherwise install stale results).
            if (this.fetchAbortController) this.fetchAbortController.abort();
            this.fetchAbortController = new AbortController();

            const options = {
                method,
                headers: {},
                signal: this.fetchAbortController.signal
            };

            // Collect form data from the submission form (respects HTML `form="id"`
            // attribute on scattered inputs associated with this form).
            const formData = new FormData(this._submissionForm);

            // GET replaces the action's query with the form's, as a native submit does.
            if (method === 'GET') url.search = new URLSearchParams(formData).toString();
            else options.body = formData;

            return { url: url.href, options };
        }

        /**
         * Apply the parsed response to the DOM. JSON leaves rendering to the
         * consumer (via the complete event); HTML swaps the target container
         * with the response's matching #id subtree. Returns the eventDetail
         * object that _finishAjaxSubmit will dispatch.
         */
        _renderAjaxResponse({ isJson, data }) {
            const eventDetail = {
                success: true,
                form: this._filterContainer,
                isJson
            };

            if (isJson) {
                eventDetail.data = data;
                this._revealTargetContainer();
                return eventDetail;
            }

            // HTML response — inject into target container
            eventDetail.html = data;
            eventDetail.fullHtml = data;

            if (!this._targetContainer || !this.targetId) return eventDetail;

            const parser = new DOMParser();
            // The server's HTML: the site's own default Trusted Types policy approves it, never NDS's.
            const parsedDocument = parser.parseFromString(data, 'text/html');
            const targetInResponse = parsedDocument.getElementById(this.targetId);

            if (targetInResponse) {
                const newContainer = targetInResponse.cloneNode(true);
                NDS.init.destroy(this._targetContainer);
                this._targetContainer.replaceWith(newContainer);
                this._targetContainer = newContainer;
                this.items = this._resolveItems();
                this._cacheBuilt = false;
                // A new engine replays a URL sort through onChange: this request already reported, and pages below.
                this._refreshing = true;
                try { this._resyncSort(); } finally { this._refreshing = false; }
                this._revealTargetContainer();
                // New results open on page 1, as a client-side filter change does.
                this._syncPagination();
                eventDetail.html = newContainer.innerHTML;
            } else {
                // A 200 with no usable container is a server/config fault, not a
                // result. Throwing routes it to _handleAjaxError, which settles the
                // UI exactly like a timeout — the previous results stay on screen
                // rather than being wiped for a response that carried nothing.
                console.warn(`NDS Filter: response contained no #${this.targetId}. Leaving the target untouched.`);
                throw new Error(`Response contained no #${this.targetId}`);
            }

            return eventDetail;
        }

        /**
         * Ensure the target container is visible (server responses sometimes
         * keep hidden/display:none on the placeholder shell).
         */
        _revealTargetContainer() {
            if (!this._targetContainer) return;
            this._targetContainer.removeAttribute('hidden');
            if (this._targetContainer.style.display === 'none') {
                this._targetContainer.style.display = '';
            }
            // A swapped-in container arrives without the init stamp, and the crit
            // hold in _skeleton.scss keys on exactly that attribute — so a fresh
            // result set would render visibility:hidden and never come back.
            this._targetContainer.setAttribute('data-nds-filter-initialized', 'true');
        }

        // Undo what _handleAjaxSubmit set on start; success and failure both release through here.
        _releaseSubmitUi() {
            if (this._targetContainer) this._targetContainer.classList.remove('nds-loading');
            NDS.state.clear(this._filterContainer);
            if (this._triggerButton) { NDS.state.remove(this._triggerButton, 'loading'); this._triggerButton = null; }
        }

        /**
         * Settle UI state after a successful response: clear loading, refresh
         * dependent UI, fire the complete event.
         */
        _finishAjaxSubmit(eventDetail, isJson) {
            this._releaseSubmitUi();

            this._commitAppliedUi();

            this._filterContainer.dispatchEvent(new CustomEvent('nds:filter:success', {
                detail: eventDetail,
                bubbles: true
            }));

            // JSON developers render inside the complete-event handler and may set
            // data-total-count on the target container there — re-run the count so
            // the slots reflect their updates.
            if (isJson) this._syncFilterCount();
        }

        /**
         * Settle UI state on AJAX failure. AbortError is silent — the newer
         * request that aborted us owns the loading state. A timeout is NOT
         * silent: NDS.request aborts it with a TimeoutError, so it lands here
         * and releases the UI instead of parking it in `submitting` forever.
         */
        _handleAjaxError(error, appliedUrl) {
            if (error.name === 'AbortError') return;

            console.error('NDS Filter: AJAX submission failed:', error);

            this._releaseSubmitUi();
            this._rollbackApplied(appliedUrl);

            // Cancelable so a consumer with its own error UI can suppress the
            // toast — same opt-out idiom as nds:filter:request.
            const shouldToast = this._filterContainer.dispatchEvent(new CustomEvent('nds:filter:error', {
                detail: {
                    error: error.message,
                    form: this._filterContainer
                },
                cancelable: true,
                bubbles: true
            }));
            if (shouldToast) this._showAjaxErrorToast();
        }

        /**
         * Put the applied-filter state back where it was before a failed submission.
         * The results on screen never changed, so the chips, badge, controls and URL
         * must not either — a failed Clear that still emptied the chips would claim
         * no filters while filtered results are displayed.
         *
         * Restores this filter's keys from the snapshotted URL because _readUrlParams() is the same
         * path that rebuilds this state on page load, so every control type it
         * already handles (checkbox, radio, range) is covered for free. Clear first:
         * _readUrlParams only sets what the params contain, it never unsets.
         */
        _rollbackApplied(appliedUrl) {
            // This filter's keys only: a week, page or sort changed while the request ran stays.
            const applied = new URLSearchParams(appliedUrl || '');
            const params = new URLSearchParams(window.location.search);
            for (const key of this._getUrlKeys()) {
                params.delete(key);
                applied.getAll(key).forEach((value) => params.append(key, value));
            }
            NDS.writeUrlParams(params);

            this._setSearch('');
            this._resetFilterInputs();
            this._readUrlParams();

            // _readUrlParams re-renders these only when the URL had params; call
            // them unconditionally so a rollback to "nothing applied" lands too.
            // Both are pure renders, so the double call when params exist is free.
            this._syncFilterButtonBadge();
            this._syncAppliedChips();
            this._syncApplyButtonLabel();
        }

        /**
         * Announce an AJAX failure. Without this the only signal is a border tint
         * on the search input, which reads as "nothing happened" — and since the
         * results are deliberately left in place, nothing else on screen moves.
         * The message stays generic: the actionable detail (a bad endpoint, a
         * response missing the target) is a server fault the end user can't fix,
         * so it goes to console.error above and no further.
         */
        _showAjaxErrorToast() {
            const alertId = `nds-filter-ajax-error-${this.targetId}`;
            // Id dedupe, mirroring showNoResultsAlert: don't stack a duplicate id
            // when a retry fails while the first toast is still up.
            if (document.getElementById(alertId)) return;

            NDS.Alert.create({
                display: 'toast',
                status: 'error',
                title: strings.text('update_failed'),
                description: strings.text('update_failed_description'),
                id: alertId,
                // The toast is the only failure signal — the results on screen
                // are unchanged, so nothing else marks the page.
                duration: 5000
            });
        }

        /**
         * Get the custom name for search input or return default
         */
        _getSearchInputName() {
            return this._searchInputs.direct?.input.name || this._searchInputs.dropmenu?.input.name || 'search';
        }

        // ==============================================
        // URL PARAMETERS
        // ==============================================

        // One write path for the search keyword (typed, dropmenu, URL, API), so a
        // shared link reproduces the list and no search box keeps a stale word.
        // It is only matched and written to value / textContent, never rendered as
        // HTML, so nothing is stripped. Kept as typed, as the request sends it; only
        // the match ignores case.
        _setSearch(raw) {
            const value = String(raw || '');
            this.criteria.search = value.trim();
            this._mirrorSearchInputs(value);
        }

        // Sanitize a URL-supplied value for *matching* against existing DOM
        // input values (filter checkboxes/radios/switches). It keeps characters
        // that are legitimately part of a filter value (e.g. "Healthcare & Social")
        // so the equality match against input.value succeeds. Safe because the
        // value is only compared, never rendered as HTML (stored criteria come
        // from input.value itself).
        // No length cap: an option's value can be long, and a capped one never matches.
        _sanitizeFilterValue(text) {
            if (!text) return '';
            return text.replace(/<[^>]*>/g, '');
        }

        _readUrlParams() {
            const params = readSearchParams();
            let hasParams = false;

            // Each filter reads its own input's `name` as the URL key. Multi-filter
            // pages are responsible for using distinct input names; there is no
            // automatic URL namespacing.
            const searchParamName = this._getSearchInputName();
            const searchParam = params.get(searchParamName);

            if (searchParam) {
                this._setSearch(searchParam);
                hasParams = true;
            }

            // Sort URL params (?sort=…&order=…) are owned by NDS.Sort (see _setupSort) when the
            // filter has sort buttons; it reads them in its init, after _readUrlParams.
            const sorted = this.queryAll('[data-sort]').length > 0;

            for (const filterName of Object.keys(this.filterInputs)) {
                if (filterName === searchParamName || (sorted && (filterName === 'sort' || filterName === 'order'))) continue;
                const values = this._readGroupParam(filterName, params);
                if (!values.length) continue;
                this._setFilterFromUrl(filterName, values);
                hasParams = true;
            }

            this._readPickerParams(params);

            if (hasParams) {
                this._settleAfterCriteriaChange();
            }
        }

        // Check every input in a filter group whose value is one of `values`. Values pass
        // through _sanitizeFilterValue but keep their literal chars so
        // matching against trusted input.value succeeds (e.g. "Healthcare & Social").
        _checkInputsForValues(filterData, values) {
            const wanted = values.map(value => this._sanitizeFilterValue(value).trim().toLowerCase());
            filterData.inputs.forEach(input => {
                if (wanted.includes(input.value.toLowerCase())) input.checked = true;
            });
        }

        // One group's values in a query, as criteria holds them: a value per key, a range's two
        // ends as one encoded string. Old links still open: a comma list ("sector=a,b") and a
        // one-key range ("fee=200-1500", "updated=a..b"), as written before 2.0.
        _readGroupParam(filterName, params = readSearchParams()) {
            const filterInput = this.filterInputs[filterName];
            if (!filterInput) return [];
            if (filterInput.type === 'range') {
                const [low, high] = this._rangeKeys(filterName).map(key => params.get(key) || '');
                if (!low && !high) {
                    const encoded = params.get(filterName);
                    return encoded ? [encoded] : [];
                }
                if (filterInput.date) return [low + '..' + high];
                return [(low || filterInput.min) + '-' + (high || filterInput.max)];
            }
            const values = params.getAll(filterName);
            // A radio value is matched whole: an option may stand for a list ("1,2,3").
            if (filterInput.type === 'radio') return values.slice(0, 1);
            // An option's own value stays whole ("Health, Education"); only the rest is an old comma list.
            const options = new Set(Array.from(filterInput.inputs || [], input => input.value.toLowerCase()));
            return values.flatMap(value => options.has(value.trim().toLowerCase()) ? [value] : value.split(','));
        }

        // One group's criteria as query pairs, the same in the URL and the request: a value per
        // key, a range as one key per end with an open end left out.
        _groupParams(filterName, values) {
            const filterInput = this.filterInputs[filterName];
            if (filterInput?.type !== 'range') return values.map(value => [filterName, value]);
            const ends = filterInput.date ? this._parseDateRange(values[0]) : this._parseEncodedRange(values[0]);
            if (!ends) return [];
            // An "up to" slider's low end is its floor, never sent.
            const skipLow = filterInput.single && !filterInput.date;
            return this._rangeKeys(filterName)
                .map((key, i) => [key, String(ends[i])])
                .filter(([, value], i) => value && !(i === 0 && skipLow));
        }

        // A range's two keys, low end first: the name the author gave that end's input (a thumb,
        // a .nds-date-value), else {name}-min and {name}-max.
        _rangeKeys(filterName) {
            const { date, single, minInput, maxInput, outs } = this.filterInputs[filterName];
            // A single picker's second value input holds the same day in another format, not an end.
            const [low, high] = date ? [outs[0], single ? null : outs[1]] : [minInput, maxInput];
            return [low?.name || `${filterName}-min`, high?.name || `${filterName}-max`];
        }

        // One group's controls and criteria from criteria-shaped values (a range: one encoded
        // string). Without `values` it reads the group's own URL keys, if any.
        _setFilterFromUrl(filterName, values = this._readGroupParam(filterName)) {
            const filterData = this.filterInputs[filterName];
            if (!values.length || !filterData) return;
            if (filterData.type === 'range') {
                this._setRangeFromUrl(filterName, values[0]);
            } else {
                this._checkInputsForValues(filterData, values);
                this._syncFilterCriteria(filterName);
            }
        }

        // Settle filter UI after a criteria change sourced from URL params.
        // In form mode we update UI only — calling syncFilters() would run
        // syncUrlParams() and rewrite the URL we just read from.
        _settleAfterCriteriaChange() {
            this._syncApplyButtonLabel();
            if (this.isFormMode) {
                this._syncFilterButtonBadge();
                this._syncAppliedChips();
            } else {
                this.syncFilters();
            }
        }

        /**
         * Re-apply URL params for a specific filter after dynamic inputs are added
         */
        reapplyUrlParamsForFilter(filterName) {
            const values = this._readGroupParam(filterName);
            if (!values.length) return;

            // Re-scan the element for current inputs (handles async/dynamic content)
            const filterData = this.filterInputs[filterName];
            if (filterData.type !== 'range') this._setupManualFilter(filterData.element, filterName);

            // Read again: the new options decide which values stay whole.
            this._setFilterFromUrl(filterName);
            this._settleAfterCriteriaChange();
        }

        syncUrlParams() {
            // Preserve existing params not managed by this filter
            const params = new URLSearchParams(window.location.search);
            const searchParamName = this._getSearchInputName();

            for (const key of this._getUrlKeys()) {
                params.delete(key);
            }

            if (this.criteria.search) {
                params.set(searchParamName, this.criteria.search);
            }

            for (const [filterName, values] of Object.entries(this.criteria.filters)) {
                if (values.length) this._groupParams(filterName, values).forEach(([key, value]) => params.append(key, value));
            }

            // A picker in a filter form is sent with it, so its pick stays in the URL as the request has it.
            this._getPickers().forEach(({ name, input }) => { if (input.value) params.set(name, input.value); });

            NDS.writeUrlParams(params);
        }

        // This filter's own keys: the search, each group's (a range's two ends, and the older one-key
        // and filter-{name} forms, so a write replaces them), and its pickers'. Sort/order are owned
        // by NDS.Sort, and other filters' params (distinct names) are left untouched too.
        _getUrlKeys() {
            const keys = new Set([this._getSearchInputName()]);
            for (const [filterName, filterInput] of Object.entries(this.filterInputs)) {
                keys.add(filterName).add(`filter-${filterName}`);
                if (filterInput.type === 'range') this._rangeKeys(filterName).forEach(key => keys.add(key));
            }
            this._getPickers().forEach(({ name }) => keys.add(name));
            return keys;
        }

        // Form mode: a Dropmenu picker (data-select-name) carrying this filter's target, such as a
        // server sort. Its hidden input rides the form like any control.
        _getPickers() {
            if (!this.isFormMode) return [];
            return this._targetRoots
                .filter(root => root.matches('.nds-dropmenu[data-select-name]'))
                .map(dropmenu => ({ dropmenu, name: dropmenu.getAttribute('data-select-name'), input: dropmenu.querySelector('input[data-nds-select-value]') }))
                .filter(picker => picker.input);
        }

        // On load and on a rollback: pick the URL's value in each picker, or its first pick when the URL
        // has none (a failed pick from the default). Silently, so it sends no request.
        _readPickerParams(params) {
            this._getPickers().forEach(({ dropmenu, name }) => {
                const value = params.get(name);
                const item = value && [...dropmenu.querySelectorAll('[data-value]')].find(el => el.getAttribute('data-value') === value);
                if (item) dropmenu.ndsDropmenu?.setSelection(item, { silent: true });
                else dropmenu.ndsDropmenu?.reset();
            });
        }

        _setupActionButtons() {
            const actionButtons = this.queryAll('[data-filter-action]');

            actionButtons.forEach(button => {
                const action = button.getAttribute('data-filter-action');

                switch (action) {
                    case 'apply':  this._addApplyButtonListeners(button); break;
                    case 'clear':  this._addClearButtonListeners(button); break;
                    case 'reset':  this._addResetButtonListeners(button); break;
                }
            });
        }

        _addApplyButtonListeners(button) {
            const { signal } = this.abortController;

            this._applyButton = button;
            // Tag as the dropmenu's primary action so Enter inside
            // any filter dropmenu panel triggers Apply.
            button.setAttribute('data-dropmenu-primary', '');
            const labelEl = button.querySelector('.nds-label');
            this._applyButtonBaseLabel = labelEl ? labelEl.textContent : strings.text('apply');

            // In form mode, turn the apply button into a submit for the
            // submission form — works whether the button is inside the form
            // or externally associated via HTML's `form="id"` attribute.
            if (this.isFormMode && button.type !== 'submit') {
                button.type = 'submit';
            }
            if (this.isFormMode && this._submissionForm.id && button.form !== this._submissionForm) {
                button.setAttribute('form', this._submissionForm.id);
            }

            button.addEventListener('click', (e) => {
                this._syncSearchFromDropmenu();

                // In form mode, trigger submission programmatically so it works
                // even if the button isn't natively form-associated. Spin the
                // always-visible filter trigger, not this apply button — the
                // dropmenu closes on apply and hides it.
                if (this.isFormMode) {
                    e.preventDefault();
                    this.submitForm(this._resolveFilterButton() || this._applyButton);
                    return;
                }

                // Standard client-side filtering mode
                e.preventDefault();
                this.syncFilters();
            }, { signal });
        }

        _addClearButtonListeners(button) {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.clearDropmenuFilters();
            }, { signal: this.abortController.signal });
        }

        _addResetButtonListeners(button) {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.reset();
            }, { signal: this.abortController.signal });
        }

        // Mirror the dropmenu search input's value into criteria.search and the
        // direct search box (when both exist). No-op when there is no dropmenu
        // search input. Used by the apply button and any other path that needs
        // to settle search state from the dropmenu surface.
        _syncSearchFromDropmenu() {
            if (!this._searchInputs.dropmenu) return;
            this._setSearch(this._searchInputs.dropmenu.input.value);
        }

        // ==============================================
        // SORT (delegated to NDS.Sort)
        // ==============================================

        // Re-root the sort engine when the container it was created on is no longer
        // the live one — an AJAX response and refresh() both replace or re-resolve
        // _targetContainer, leaving the old instance driving a detached node while
        // its triggers still fire. Both paths route here so only one has to remember.
        _resyncSort() {
            if (this.sort && this.sort.root !== this._targetContainer) {
                this.sort.destroy();
                this.sort = null;
            }
            if (!this.sort) this._setupSort();
        }

        _setupSort() {
            if (!this._targetContainer) return;

            // Sort buttons may live inside the filter container OR externally
            // via data-filter-target="<id>". queryAll() spans both; pass a live
            // getter so NDS.Sort resolves triggers with the same scope rules.
            if (!this.queryAll('[data-sort]').length) return;

            // Root the sort instance on the items container — that's the
            // canonical scope across the filter component (queryAll/URL params
            // already key off targetId). Side effects: nds:sort:change
            // dispatches from the items container (bubbles to document
            // unchanged), and two filter controls pointing at the same target
            // share one sort instance via NDS.Sort's root.ndsSort dedup cache.
            this.sort = NDS.Sort.create(this._targetContainer, {
                items: () => this.items,
                reorderIn: this._targetContainer,
                triggers: () => this.queryAll('[data-sort]'),
                // As markup wiring reads it (NDS.Sort.init): one cycle trigger makes the set cycle.
                mode: this.queryAll('[data-sort][data-sort-mode="cycle"]').length ? 'cycle' : 'direct',
                a11y: 'pressed',
                accessor: (item, key) => item.getAttribute('data-sort-' + key),
                keyFrom: (trigger) => trigger.getAttribute('data-sort') || '',
                urlSync: { keyParam: 'sort', orderParam: 'order' },
                onChange: ({ orderedItems }) => {
                    this.items = orderedItems;
                    // refresh() re-sorts first; its syncFilters pages (keeping the page) and reports once.
                    // reset() pages and reports once, after the reset event.
                    if (this._refreshing || this._resetting) return;
                    this._syncPagination();
                    // Counts are null in form mode only, as filter.md documents for nds:filter:change.
                    if (this.isFormMode) this._dispatchFilterEvent();
                    else this._dispatchFilterEvent(this.getVisibleItems().length);
                }
            });
        }

        _getActiveFilterCount() {
            const searchActive = this._searchInputs.dropmenu
                && this._searchInputs.dropmenu.input.value.trim();
            return this._getAppliedFilterCount() + (searchActive ? 1 : 0);
        }

        _getAppliedFilterCount() {
            let count = 0;
            for (const values of Object.values(this.criteria.filters)) {
                count += values.length;
            }
            return count;
        }

        _syncApplyButtonLabel() {
            if (!this._applyButton) return;

            const count = this._getActiveFilterCount();
            const labelEl = this._applyButton.querySelector('.nds-label');

            if (labelEl) {
                labelEl.textContent = count > 0
                    ? `${this._applyButtonBaseLabel} (${count})`
                    : this._applyButtonBaseLabel;
            }
        }

        // The always-visible filter dropmenu trigger (.nds-filter-btn). Cached on
        // first resolve — walked once, not on every filter change.
        _resolveFilterButton() {
            if (this._filterButton === undefined) {
                this._filterButton = this._query('.nds-filter-btn, [data-filter-btn]');
            }
            return this._filterButton;
        }

        _syncFilterButtonBadge() {
            const filterBtn = this._resolveFilterButton();
            if (!filterBtn) return;

            NDS.setBadge(filterBtn, this._getAppliedFilterCount());
        }

        _syncAppliedChips() {
            // Refresh filter-count slots (query + count) regardless of whether
            // an applied-chips container exists on this page.
            this._syncFilterCount();
            this._syncAccordionCounts();

            const appliedContainer = this._appliedContainer;
            if (!appliedContainer) return;

            // Find chips container inside applied container
            const chipsContainer = appliedContainer.querySelector('.nds-chips');
            if (!chipsContainer) return;

            // Find auto-fill container (optional): external first, then internal.
            const autoFillContainer = this._autoFillElement
                || this._filterContainer.querySelector('.nds-auto-fill');

            // A removed chip takes focus with it: the chip now in its place gets it, else the Filter button.
            const focusAt = [...chipsContainer.children].findIndex(chip => chip.contains(document.activeElement));
            chipsContainer.replaceChildren();
            this._refocusChips(chipsContainer, focusAt);

            // When a [data-filter-query] slot is present, the search keyword is routed
            // into that slot (via _syncFilterCount) instead of rendering as a chip here.
            const searchInChips = !!(this.criteria.search && !this._searchQuerySlot);
            const hasFilters = searchInChips ||
                Object.values(this.criteria.filters).some(values => values.length > 0);

            if (!hasFilters) {
                appliedContainer.setAttribute('hidden', '');
                // Show auto-fill when no filters
                if (autoFillContainer) {
                    autoFillContainer.removeAttribute('hidden');
                }
                return;
            }

            appliedContainer.removeAttribute('hidden');
            // Hide auto-fill when filters are applied
            if (autoFillContainer) {
                autoFillContainer.setAttribute('hidden', '');
            }

            // Add search chip (skipped when routed to [data-filter-query])
            if (searchInChips) {
                const searchChip = this._buildFilterChip('search', this.criteria.search, () => {
                    this.removeSearchFilter();
                });
                chipsContainer.appendChild(searchChip);
            }

            // Add chips for all dynamic filters
            for (const [filterName, values] of Object.entries(this.criteria.filters)) {
                const filterData = this.filterInputs[filterName];
                // Range filters render one chip for the whole span; removing it
                // restores the full bounds rather than unchecking an input.
                if (filterData?.type === 'range') {
                    if (values.length) {
                        const chip = this._buildFilterChip(filterName, values[0], () => {
                            this.resetRangeFilter(filterName);
                        }, this._buildRangeChipLabel(filterName, values[0]));
                        chipsContainer.appendChild(chip);
                    }
                    continue;
                }
                values.forEach(value => {
                    const displayLabel = filterData?.labels?.[value.toLowerCase()] || value;
                    const chip = this._buildFilterChip(filterName, value, () => {
                        this.removeFilterValue(filterName, value);
                    }, displayLabel);
                    chipsContainer.appendChild(chip);
                });
            }
        }

        _refocusChips(chipsContainer, at) {
            if (at < 0) return;
            // After the rebuild: the chips are back in the container by then.
            queueMicrotask(() => {
                const chips = chipsContainer.children;
                const target = chips[Math.min(at, chips.length - 1)] || this._resolveFilterButton();
                target?.focus({ preventScroll: true });
            });
        }

        // Whether anything is filtering right now. One derivation for both
        // readers — the count slot (which skips its scan when nothing filters)
        // and syncFilters (which skips filtering entirely). If they disagree,
        // the slot reports the unfiltered total beside a filtered grid.
        _hasActiveCriteria() {
            return !!(this.criteria.search && this.criteria.search.trim() !== '')
                || Object.values(this.criteria.filters).some(values => values.length > 0);
        }

        _syncFilterCount() {
            // Query slot — quoted keyword; empty when no search
            if (this._searchQuerySlot) {
                const query = this.criteria.search || '';
                this._searchQuerySlot.textContent = query ? '\u201C' + query + '\u201D' : '';
            }

            // Count slot — a linked root carrying [data-filter-count] or holding it.
            const countSlot = this._query('[data-filter-count]');
            if (!countSlot || !this._targetContainer) return;

            // Count source priority:
            //   1. Server-provided: data-total-count on the target container
            //      (for SSR pages or JSON-AJAX developers)
            //   2. DOM enumeration: visible (non-`[data-filtered]`) items
            const totalAttribute = this._targetContainer.getAttribute('data-total-count');
            if (totalAttribute !== null && totalAttribute !== '') {
                countSlot.textContent = NDS.formatNumber(parseInt(totalAttribute, 10) || 0);
                this._announceCount(countSlot);
                return;
            }

            // No active criteria → nothing is filtered out, so the visible count
            // is just the item total. Skip the per-item scan (it would only
            // ever return items.length here) — this is the common first-load case.
            if (!this._hasActiveCriteria()) {
                countSlot.textContent = NDS.formatNumber(this.items.length);
                this._announceCount(countSlot);
                return;
            }

            // Filtered: count from the cached item list (refreshed on init and after
            // AJAX injection) so transient UI like the no-results alert — which also
            // carries .nds-card — isn't counted as a result. `item.hidden` is
            // pagination-driven for non-current-page items; those are still matches.
            let visible = 0;
            for (const item of this.items) {
                if (!item.hasAttribute('data-filtered')) visible++;
            }
            countSlot.textContent = NDS.formatNumber(visible);
            this._announceCount(countSlot);
        }

        // A screen reader hears the count line when a filter changes it, in the page's own words.
        _announceCount(countSlot) {
            const line = countSlot.closest('.nds-toolbar-text') || countSlot;
            const text = line.textContent;
            if (this._countLine === undefined || this._countLine === text) { this._countLine = text; return; }
            this._countLine = text;
            NDS.onNextPaint(() => NDS.announce(line.innerText.trim())); // innerText needs layout: read it after the paint
        }

        // displayLabel may be a DOM node (range chips render formatted
        // nds-number-format price nodes) or a plain string — NDS.buildChip
        // accepts both.
        _buildFilterChip(type, value, onRemove, displayLabel) {
            return NDS.buildChip(displayLabel || value, {
                chipClass: this._chipClass,
                data: { filterType: type, filterValue: value },
                onRemove,
                signal: this.abortController.signal,
            });
        }

        removeSearchFilter() {
            this._setSearch('');
            if (this._searchInputs.dropmenu) this._syncApplyButtonLabel();

            this._commitCriteriaChange();
        }

        removeFilterValue(filterName, value) {
            const filterData = this.filterInputs[filterName];
            if (!filterData) return;
            if (filterData.type === 'range') {
                this.resetRangeFilter(filterName);
                return;
            }

            filterData.inputs.forEach(input => {
                if (input.value.toLowerCase() === value.toLowerCase()) {
                    input.checked = false;
                }
            });
            this._syncAllRadio(filterData);

            this._syncFilterCriteria(filterName);
            this._syncApplyButtonLabel();

            this._commitCriteriaChange();
        }

        // A radio group must never sit with nothing checked: unchecking its
        // chosen option restores the auto-prepended "All" (value=""), which
        // _syncFilterCriteria then reads as no filter. No-op for the other
        // types — only radios get an All option, and only radios can't self-clear.
        _syncAllRadio(filterData) {
            if (filterData.type !== 'radio') return;
            // inputs is a NodeList (querySelectorAll) — wrap before .some/.find,
            // matching _syncFilterCriteria's Array.from use.
            const inputs = Array.from(filterData.inputs);
            // Only the empty group needs restoring: setFilterValues may have just
            // checked a real option, and checking All would silently unselect it
            // (same-name radios are mutually exclusive in the DOM).
            if (inputs.some(input => input.checked)) return;
            const allInput = inputs.find(input => input.value === '');
            if (allInput) allInput.checked = true;
        }

        _setupFilterElements() {
            // queryAll already excludes elements inside the target container
            // (e.g. <span data-filter> markers on cards).
            const filterElements = this.queryAll('[data-filter]');
            const params = readSearchParams();
            const deferringMenus = this._classifyDeferringMenus(filterElements, params);
            filterElements.forEach(element => this._dispatchFilterElement(element, params, deferringMenus));
            this._flushAccordionInit();
            this._detectDirectSearch();
            this._addDeferredDropmenuListeners();
            this._addMenuListeners();
        }

        // A pick in a surface with no Apply, outside a form mode filter, applies at once: nothing
        // else would apply it. Elsewhere it waits for Apply or the submit.
        _appliesOnPick(element) {
            if (this.isFormMode) return false;
            const surface = this._targetRoots.find(root => root.contains(element));
            return !surface?.querySelector('[data-filter-action="apply"]');
        }

        // A menu's ticks are a draft until its Apply: closing it any other way puts the applied
        // filters back, so a search, a chip or a sort never applies a tick nobody applied.
        // A menu with no Apply holds no draft: a pick there applies, or waits for the submit.
        _addMenuListeners() {
            const { signal } = this.abortController;
            this._targetRoots.forEach(dropmenu => {
                if (!dropmenu.matches?.('.nds-dropmenu') || this._wiredMenus.has(dropmenu)) return;
                this._wiredMenus.add(dropmenu);
                if (dropmenu.hasAttribute('data-search')) this._addOptionSearchListeners(dropmenu, signal);
                if (!dropmenu.querySelector('[data-filter-action="apply"]')) return;
                // Its own open and close only: a menu inside it (a Date Picker's calendar) bubbles the same events.
                dropmenu.addEventListener('nds:dropmenu:opened', (e) => {
                    // A reopen during the close transition cancels `closed`: keep the snapshot taken before the draft.
                    if (e.target !== dropmenu || this._appliedFilters) return;
                    this._appliedFilters = JSON.parse(JSON.stringify(this.criteria.filters));
                }, { signal });
                dropmenu.addEventListener('nds:dropmenu:closed', (e) => {
                    if (e.target !== dropmenu) return;
                    const applied = this._appliedFilters;
                    this._appliedFilters = null;
                    if (applied && JSON.stringify(applied) !== JSON.stringify(this.criteria.filters)) this._restoreFilterInputs(applied);
                }, { signal });
            });
        }

        // The menu's option search reaches collapsed groups (data-filter-accordion): a query opens
        // them all, and an empty query or closing the menu folds back the ones it opened.
        _addOptionSearchListeners(dropmenu, signal) {
            let opened = null;   // [accordion, index] pairs the query opened
            const restore = () => {
                opened?.forEach(([accordion, index]) => accordion.ndsAccordion?.closeItem(index));
                opened = null;
            };
            dropmenu.addEventListener('input', (e) => {
                if (!e.target.closest('.nds-dropmenu-search')) return;
                if (!e.target.value.trim()) return restore();
                if (opened) return;
                opened = [];
                dropmenu.querySelectorAll('.nds-accordion').forEach(accordion => {
                    if (!accordion.ndsAccordion) return;
                    NDS.findOwnParts(accordion, '.nds-accordion-btn', '.nds-accordion').forEach((button, index) => {
                        if (button.getAttribute('aria-expanded') !== 'true') opened.push([accordion, index]);
                    });
                    accordion.ndsAccordion.openAll();
                });
            }, { signal });
            dropmenu.addEventListener('nds:dropmenu:closed', (e) => { if (e.target === dropmenu) restore(); }, { signal });
        }

        // Set every group's controls, and the criteria, to `applied` (a criteria.filters copy).
        _restoreFilterInputs(applied) {
            this._resetFilterInputs();
            for (const [name, values] of Object.entries(applied)) {
                const filterInput = this.filterInputs[name];
                if (!filterInput || !values.length) continue;
                this._setFilterFromUrl(name, values);
            }
            this._syncApplyButtonLabel();
        }

        // Dropmenus that will defer an auto-populated filter (hidden + not
        // URL-active). Their first open already pays a prepare/delay pass, so a
        // static-values filter in the same menu can defer its DOM build onto that
        // same hook for free. A static filter in a menu that wouldn't otherwise
        // defer stays eager — deferring it would add a needless first-open delay
        // for no real init saving (static builds skip the _collectFilterValues scan).
        _classifyDeferringMenus(filterElements, params) {
            const deferringMenus = new Set();
            filterElements.forEach(element => {
                const type = element.getAttribute('data-filter-type');
                if (!type || type === 'slider' || element.hasAttribute('data-filter-values')) return;
                const name = element.getAttribute('data-filter');
                const menu = element.closest('.nds-dropmenu-menu');
                if (menu && !params.has(name)) deferringMenus.add(menu);
            });
            return deferringMenus;
        }

        _dispatchFilterElement(element, params, deferringMenus) {
            const filterName = element.getAttribute('data-filter');
            const filterType = element.getAttribute('data-filter-type');

            if (filterName === 'search') {
                this._setupSearchFilter(element);
                return;
            }
            if (element.querySelector('.nds-date-picker')) {
                this._setupDateFilter(element, filterName);
                return;
            }
            // A group holding a slider you wrote is a range filter too, with no data-filter-type.
            if (filterType === 'slider' || element.querySelector('.nds-slider-container')) {
                this._setupRangeFilter(element, filterName);
                return;
            }
            if (filterType === 'checkbox' || filterType === 'radio' || filterType === 'switch') {
                // Check for explicit values via data-filter-values (array or object)
                const staticValues = element.getAttribute('data-filter-values');
                let values = null;
                if (staticValues) {
                    const raw = JSON.parse(staticValues);
                    if (Array.isArray(raw)) {
                        values = raw;
                    } else {
                        // Object form: keys = values, values = labels
                        values = Object.keys(raw);
                        this._filterLabels[filterName] = raw;
                    }
                }

                // Hidden at rest (inside a dropmenu) and not URL-active: defer the
                // option build to first engagement. Auto-populated filters defer the
                // _collectFilterValues scan; static-values filters defer the DOM build
                // but only when their menu already defers an auto filter (see
                // _classifyDeferringMenus above). The parsed `values` ride along so
                // the prepare hook builds without re-reading the attribute. URL-active
                // filters fall through to the eager build so _readUrlParams can check
                // inputs on load.
                const menu = element.closest('.nds-dropmenu-menu');
                const canDefer = !!menu && !params.has(filterName)
                    && (!values || deferringMenus.has(menu));
                if (canDefer) {
                    this._deferredFilters.push({ element, filterName, filterType, values });
                } else {
                    this._setupDynamicFilter(element, filterName, filterType, values);
                }
                return;
            }
            this._setupManualFilter(element, filterName);
        }

        // Auto-detect direct search input (anywhere linked to this filter).
        _detectDirectSearch() {
            if (this._searchInputs.direct) return;
            const candidates = this.queryAll('input.nds-search-input, input[name="search"], input[type="search"]');

            for (const input of candidates) {
                if (input.hasAttribute('data-filter-ignore') || input.closest('[data-filter-ignore]')) continue;
                if (input.closest('.nds-dropmenu-menu')) continue;

                const wrapper = input.closest('.nds-form-control') || input.parentElement;
                const clearBtn = wrapper?.querySelector('.nds-clear');

                this._searchInputs.direct = { input: input, clearBtn: clearBtn };

                this._setupDirectSearch(input, clearBtn);
                return;
            }
        }

        // Build deferred auto-populated filters via the dropmenu's delayed-open
        // mode: mark the dropmenu data-delay="500" so the user's first open
        // shows a loading state and waits before opening, and build the options
        // on the nds:dropmenu:prepare hook it fires just before opening. The menu
        // therefore opens already populated and correctly measured — the build
        // never races the open animation, and the dropmenu clears data-delay
        // after the first open so later opens are immediate. Released via the
        // shared abort signal in destroy().
        _addDeferredDropmenuListeners() {
            if (!this._deferredFilters.length) return;
            const { signal } = this.abortController;
            const dropmenus = new Set();
            this._deferredFilters.forEach(({ element }) => {
                const dropmenu = element.closest('.nds-dropmenu');
                if (dropmenu) dropmenus.add(dropmenu);
            });
            dropmenus.forEach(dropmenu => {
                // An authored delay wins; destroy() takes back only this one.
                if (!dropmenu.hasAttribute('data-delay')) {
                    dropmenu.setAttribute('data-delay', '500');
                    (this._ownDelay ||= []).push(dropmenu);
                }
                dropmenu.addEventListener('nds:dropmenu:prepare', () => this._buildDeferredFilters(), { signal });
            });
        }

        // Build options for filters whose option build was deferred at init (see
        // _setupFilterElements) — auto-populated (_collectFilterValues scan) and
        // static-values (DOM build) alike. Idempotent: the first engagement event
        // builds the whole set; later events no-op. Deferred filters are never
        // URL-active, so there is no URL state to re-apply after building.
        _buildDeferredFilters() {
            if (!this._deferredFilters.length) return;
            const deferred = this._deferredFilters;
            this._deferredFilters = [];
            deferred.forEach(({ element, filterName, filterType, values }) => {
                // Skip if already built (e.g. refresh() rebuilt it eagerly before
                // first engagement) — re-running would scan + wire into a stale node.
                if (this.filterInputs[filterName]) return;
                this._setupDynamicFilter(element, filterName, filterType, values || null);
            });
            this._flushAccordionInit();
        }

        // ==============================================
        // SEARCH FILTER
        // ==============================================

        _setupSearchFilter(element) {
            let searchInput;
            if (element.matches('input')) {
                searchInput = element;
            } else {
                searchInput = element.querySelector(
                    'input.nds-search-input, ' +
                    'input[name="search"], ' +
                    'input[type="search"], ' +
                    'input[type="text"]'
                );
            }

            if (!searchInput) {
                console.warn('NDS Filter: No search input found in search filter element', element);
                return;
            }

            const isInsideDropmenu = element.closest('.nds-dropmenu-menu') !== null;
            const searchContainer = element.matches('input') ? element.parentElement : element;
            const clearBtn = searchContainer.querySelector('.nds-clear');

            const searchRef = { input: searchInput, clearBtn: clearBtn };

            if (isInsideDropmenu) {
                this._searchInputs.dropmenu = searchRef;
                this._setupDropmenuSearch(searchInput, clearBtn);
            } else {
                this._searchInputs.direct = searchRef;
                this._setupDirectSearch(searchInput, clearBtn);
            }
        }

        _setupDropmenuSearch(searchInput, clearBtn) {
            const signal = this.abortController.signal;
            searchInput.addEventListener('input', () => {
                if (clearBtn) {
                    this._syncClearButtonVisibility(searchInput, clearBtn);
                }
                this._syncApplyButtonLabel();
            }, { signal });

            searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !NDS.isComposing(e)) {
                    e.preventDefault();
                    // Same flow as the Apply button: settle search state from the
                    // dropmenu surface, then submit (form mode) or apply.
                    this._syncSearchFromDropmenu();

                    if (this.isFormMode) {
                        this.submitForm();
                        return;
                    }

                    this.syncFilters();
                }
            }, { signal });

            if (clearBtn) {
                clearBtn.addEventListener('click', () => {
                    searchInput.value = '';
                    this._syncClearButtonVisibility(searchInput, clearBtn);
                    this._syncApplyButtonLabel();
                }, { signal });
            }
        }

        _setupDirectSearch(searchInput, clearBtn) {
            // Per box, not the instance signal: refresh() drops a replaced box's listeners, which the instance signal would hold until destroy().
            this._directSearchAbortControllers.get(searchInput)?.abort();
            const searchController = new AbortController();
            this._directSearchAbortControllers.set(searchInput, searchController);
            const signal = searchController.signal;
            // Both entry paths land here — the explicit data-filter="search"
            // element and _detectDirectSearch — so the form association is
            // set once. The dropmenu search is deliberately left out: its value
            // is mirrored onto this input before submit, and naming both would
            // put two `search` entries in the same FormData.
            this._associateWithForm(searchInput);
            const searchContainer = searchInput.closest('.nds-search-box, .nds-form-control')?.parentElement ||
                                   searchInput.closest('.nds-search-content')?.parentElement ||
                                   searchInput.parentElement;
            // closest(), not button:has(): :has() in a selector throws below Chrome 105 / Firefox 121.
            const searchBtn = searchContainer?.querySelector('button.nds-search-btn, button[type="submit"]') ||
                              searchContainer?.querySelector('button .nds-hgi-search-01')?.closest('button');
            this._directSearchButton = searchBtn || null;

            searchInput.addEventListener('input', () => {
                if (clearBtn) {
                    this._syncClearButtonVisibility(searchInput, clearBtn);
                }
            }, { signal });

            searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !NDS.isComposing(e)) {
                    e.preventDefault();

                    // _runDirectSearch submits in form mode, else runs syncFilters.
                    this._runDirectSearch(searchInput);
                }
            }, { signal });

            if (searchBtn) {
                searchBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this._runDirectSearch(searchInput);
                }, { signal });
            }

            if (clearBtn) {
                // removeSearchFilter clears criteria, mirrors both search inputs
                // (incl. this one) + clear buttons, then resubmits/reapplies.
                clearBtn.addEventListener('click', () => this.removeSearchFilter(), { signal });
            }
        }

        _runDirectSearch(searchInput) {
            this._setSearch(searchInput.value);
            if (this._searchInputs.dropmenu) this._syncApplyButtonLabel();

            // In form mode, submit the form directly (spinner on the search button)
            if (this.isFormMode) {
                this.submitForm(this._directSearchButton);
                return;
            }

            // Client-side mode: apply filters
            this.syncFilters();
        }

        // Spin the current trigger button, first clearing any other trigger that
        // was left spinning by an overlapping submit — only one spins at a time.
        // Clear-then-add are adjacent here so the current button always ends up
        // stamped (never removed-without-re-add).
        _showTriggerLoading() {
            [this._filterButton, this._directSearchButton].forEach(btn => {
                if (btn && btn !== this._triggerButton) NDS.state.remove(btn, 'loading');
            });
            if (this._triggerButton) NDS.state.add(this._triggerButton, 'loading');
        }

        /**
         * Submit the form: the one submit path for user actions, the API setters and reset()
         */
        submitForm(triggerBtn) {
            if (!this._submissionForm) return;
            // This call is the submission, so drop any commit queued in the same
            // tick — a setter followed by submitForm() sends one request.
            this._commitQueued = false;
            // Track which button triggered this submit so its spinner shows at
            // submit and clears via the AJAX lifecycle (native submits self-clear
            // on navigation). null for programmatic submits with no button.
            this._triggerButton = triggerBtn || null;

            // Dismiss any feedback in filter container; a field's error stays with its field
            NDS.Feedback.dismissAll(this._filterContainer, { own: true });

            // requestSubmit, never .submit(): .submit() skips the submit event, so
            // _setupFormSubmission's listener never fires — validation is bypassed and
            // AJAX mode silently degrades to a full-page navigation.
            this._submissionForm.requestSubmit();
        }

        _syncClearButtonVisibility(input, clearBtn) {
            if (!clearBtn) return;
            clearBtn.hidden = !input.value.trim();
        }

        // Write `value` into whichever search inputs exist (direct + dropmenu) and
        // sync each one's clear button. Callers handle apply-label / filter
        // application / form submission separately.
        _mirrorSearchInputs(value) {
            if (this._searchInputs.direct) {
                this._searchInputs.direct.input.value = value;
                this._syncClearButtonVisibility(
                    this._searchInputs.direct.input,
                    this._searchInputs.direct.clearBtn
                );
            }
            if (this._searchInputs.dropmenu) {
                this._searchInputs.dropmenu.input.value = value;
                this._syncClearButtonVisibility(
                    this._searchInputs.dropmenu.input,
                    this._searchInputs.dropmenu.clearBtn
                );
            }
        }

        // ==============================================
        // DYNAMIC FILTER (AUTO-GENERATED)
        // ==============================================

        _setupDynamicFilter(element, filterName, inputType, explicitValues = null) {
            // Generate filter inputs (may replace element with fieldset)
            const actualElement = this._buildFilterInputs(element, filterName, inputType, explicitValues) || element;

            // Setup the filter after generation
            this._setupManualFilter(actualElement, filterName);
            const menu = actualElement.closest('.nds-dropmenu-menu');
            if (menu) this._syncEmptyGroups(menu);
        }

        // A group with no options (no rows yet, or none with its mark) hides with one
        // divider beside it, so the menu never shows bare lines. A menu left with no
        // group says so. Recomputed on every build: refresh() can bring the options back.
        _syncEmptyGroups(menu) {
            const scroll = menu.querySelector('.nds-dropmenu-scroll') || menu;
            const kids = [...scroll.children];
            kids.forEach(el => {
                if (!el.hasAttribute('data-filter-empty')) return;
                el.hidden = false;
                el.removeAttribute('data-filter-empty');
            });
            const hide = el => { el.hidden = true; el.setAttribute('data-filter-empty', ''); };
            const isDivider = el => el?.matches('.nds-divider') && !el.hidden;
            let groups = 0, shown = 0;
            kids.forEach((el, i) => {
                if (!el.matches('[data-filter]') && !el.querySelector('[data-filter]')) return;
                groups++;
                if (el.matches('input, select, textarea') || el.querySelector('input, select, textarea')) { shown++; return; }
                hide(el);
                const divider = isDivider(kids[i - 1]) ? kids[i - 1] : isDivider(kids[i + 1]) ? kids[i + 1] : null;
                if (divider) hide(divider);
            });
            let note = scroll.querySelector(':scope > [data-filter-empty-note]');
            if (groups && !shown) {
                if (!note) {
                    note = document.createElement('div');
                    note.className = 'nds-empty-placeholder';
                    note.setAttribute('data-filter-empty-note', '');
                    note.innerHTML = NDS.toTrustedHtml('<i class="nds-icon nds-hgi-filter" aria-hidden="true"></i><span class="nds-empty-message"></span>');
                    strings.set(note.lastChild, 'text', 'no_options');
                    scroll.prepend(note);
                }
                note.hidden = false;
            } else if (note) {
                note.hidden = true;
            }
        }

        _setupManualFilter(element, filterName) {
            const inputs = element.querySelectorAll('input[type="checkbox"], input[type="radio"], .nds-switch-input');

            // Always set up the DOM observer, even with 0 inputs (handles cascading/async filters)
            if (!observedElements.has(element)) {
                observedElements.add(element);
                const off = NDS.onDomAdd('input[type="checkbox"], input[type="radio"], .nds-switch-input', (nodes) => {
                    // Ignore nodes that already have listeners bound — they are
                    // being moved, not genuinely inserted.
                    const fresh = nodes.filter(node => element.contains(node) && !boundInputs.has(node));
                    if (fresh.length > 0) {
                        this._setupManualFilter(element, filterName);
                        this.reapplyUrlParamsForFilter(filterName);
                    }
                });
                // The flag goes with the watcher, so a re-create watches again.
                this._offDomAdds.push(() => { off(); observedElements.delete(element); });
            }

            if (inputs.length === 0) {
                return;
            }

            // Determine input type (switch inputs are checkboxes but treated specially)
            const firstInput = inputs[0];
            let inputType;
            if (firstInput.classList.contains('nds-switch-input')) {
                inputType = 'switch';
            } else {
                inputType = firstInput.type;
            }

            // Initialize criteria for this filter
            if (!this.criteria.filters[filterName]) {
                this.criteria.filters[filterName] = [];
            }

            // Build value-to-label map (resolves display labels from associated <label> elements)
            const labels = {};
            inputs.forEach(input => {
                const container = input.closest('.nds-form-container');
                if (container) {
                    const labelEl = container.querySelector('.nds-form-header .nds-label');
                    if (labelEl) {
                        labels[input.value.toLowerCase()] = labelEl.textContent.trim();
                    }
                }
            });

            this.filterInputs[filterName] = {
                inputs: inputs,
                type: inputType,
                element: element,
                labels: labels           // Store value-to-label map
            };

            // Per-filter-element controller: refresh()/renderFilter()/onDomAdd
            // cascades may re-call _setupManualFilter on the same element with a
            // fresh input set (or the same set after a replaceChildren() rebuild).
            // Aborting+resetting here releases the prior listener-target entries
            // atomically so they don't accumulate on the long-lived this.abortController.signal
            // until destroy(). The per-input boundInputs mark is preserved
            // (it's used by the onDomAdd filter above to distinguish moves from
            // genuine inserts), but it no longer gates the bind itself — every
            // call re-wires every current input.
            this._filterElementAbortControllers.get(element)?.abort();
            const elementController = new AbortController();
            this._filterElementAbortControllers.set(element, elementController);

            const applies = this._appliesOnPick(element);
            inputs.forEach(input => {
                boundInputs.add(input);
                this._associateWithForm(input);
                input.addEventListener('change', () => {
                    this._syncFilterCriteria(filterName);
                    this._syncApplyButtonLabel();
                    if (applies) this._commitCriteriaChange();
                }, { signal: elementController.signal });
            });

            // Registered and still empty, the group's URL key is the next syncUrlParams' to delete.
            this._setFilterFromUrl(filterName);
        }

        // ==============================================
        // SLIDER FILTER (numeric range — data-filter-type="slider")
        // ==============================================
        // A slider (NDS.Slider) acting as a filter input. Mode is inferred from the
        // bounds: data-filter-min + data-filter-max → dual range (two thumbs);
        // data-filter-max alone → single "up to" (one thumb, floor 0). Each item
        // carries its numeric value on a [data-filter="name" data-filter-value="N"]
        // marker. Criteria holds one encoded "lo-hi" string (single pins lo to the
        // floor) when narrower than full bounds (empty = inactive), so the existing
        // count / chip / URL machinery treats it like a single-value filter.

        _setupRangeFilter(element, filterName) {
            const root = this._buildRangeControl(element, filterName);
            if (!root) return;

            const container = root.querySelector('.nds-slider-container');
            // Single ("up to") has one .nds-slider thumb; dual has .nds-slider-min/-max.
            const single = !container.classList.contains('nds-slider-range');
            const minInput = single ? null : container.querySelector('.nds-slider-min');
            const maxInput = single ? container.querySelector('.nds-slider') : container.querySelector('.nds-slider-max');

            if (!this.criteria.filters[filterName]) this.criteria.filters[filterName] = [];

            this.filterInputs[filterName] = {
                type: 'range',
                single,
                element: root,
                controlContainer: container,
                minInput,
                maxInput,
                min: parseFloat(maxInput.min),
                max: parseFloat(maxInput.max),
                currency: root.getAttribute('data-filter-currency') || '',
                unit: root.getAttribute('data-filter-unit') || ''
            };

            // Per-element controller mirrors _setupManualFilter so destroy()
            // releases the thumb listener(s) atomically.
            this._filterElementAbortControllers.get(root)?.abort();
            const rootController = new AbortController();
            this._filterElementAbortControllers.set(root, rootController);

            const handleInput = () => {
                this._syncRangeCriteria(filterName);
                this._syncApplyButtonLabel();
            };
            if (minInput) minInput.addEventListener('input', handleInput, { signal: rootController.signal });
            maxInput.addEventListener('input', handleInput, { signal: rootController.signal });
            // Released, not on every step of the drag.
            if (this._appliesOnPick(root)) {
                [minInput, maxInput].forEach(input => input?.addEventListener('change', () => this._commitCriteriaChange(), { signal: rootController.signal }));
            }

            // Filter builds the slider, so it kicks off Slider for it (the loader
            // only auto-inits Slider when a static .nds-slider exists at load).
            // init() is idempotent; Slider ships in Filter's bundle.
            NDS.Slider.init();
        }

        // Replace the placeholder with a fieldset holding the canonical slider
        // markup (see components/slider.md). Mode is inferred from the bounds:
        // both data-filter-min + data-filter-max → dual range (two thumbs);
        // data-filter-max alone → single "up to" (one thumb, floor 0).
        _buildRangeControl(placeholder, filterName) {
            // Your own slider markup is used as written.
            if (placeholder.querySelector('.nds-slider-container')) return placeholder;
            const hasMin = placeholder.hasAttribute('data-filter-min');
            const hasMax = placeholder.hasAttribute('data-filter-max');
            const min = hasMin ? parseFloat(placeholder.getAttribute('data-filter-min')) : 0;
            const max = parseFloat(placeholder.getAttribute('data-filter-max'));
            if (!hasMax || isNaN(min) || isNaN(max) || max <= min) {
                console.warn(`NDS Filter: slider filter "${filterName}" needs data-filter-max (add data-filter-min for a dual range; max alone = single "up to").`);
                return null;
            }
            const single = !hasMin;
            const step = placeholder.getAttribute('data-filter-step') || '1';
            const legendText = placeholder.getAttribute('data-filter-legend') || '';
            const currency = placeholder.getAttribute('data-filter-currency') || '';
            const unit = placeholder.getAttribute('data-filter-unit') || '';
            const isInDropmenu = placeholder.closest('.nds-dropmenu-menu') !== null;

            const fieldset = document.createElement('fieldset');
            // The group keeps its id and data-filter, as a checkbox group does: a lookup or a re-init still finds it.
            for (const attribute of placeholder.attributes) fieldset.setAttribute(attribute.name, attribute.value);
            fieldset.classList.add('nds-form-group', 'nds-filter-range');
            if (isInDropmenu) {
                fieldset.classList.add('nds-dropmenu-group');
                fieldset.setAttribute('data-no-auto-close', '');
            }
            if (legendText) {
                const legend = document.createElement('legend');
                legend.className = 'nds-label';
                legend.textContent = legendText;
                fieldset.appendChild(legend);
            }

            const container = document.createElement('div');
            container.className = 'nds-slider-container nds-form-container nds-stacked' + (single ? '' : ' nds-slider-range');

            const numberFormat = { currency, unit };
            const control = document.createElement('div');
            control.className = 'nds-form-control';
            const track = document.createElement('div');
            track.className = 'nds-slider-track';

            if (single) {
                // One thumb resting at max — the filter is off until dragged down.
                track.appendChild(this._buildRangeInput(null, min, max, step, max, 'max_value'));
                control.appendChild(track);
                control.appendChild(this._buildRangeOutput(null, numberFormat, max));
            } else {
                control.appendChild(this._buildRangeOutput('min', numberFormat, min));
                track.appendChild(this._buildRangeInput('min', min, max, step, min, 'min'));
                track.appendChild(this._buildRangeInput('max', min, max, step, max, 'max'));
                control.appendChild(track);
                control.appendChild(this._buildRangeOutput('max', numberFormat, max));
            }
            container.appendChild(control);
            fieldset.appendChild(container);

            placeholder.replaceWith(fieldset);
            return fieldset;
        }

        _buildRangeOutput(which, numberFormat, value) {
            const out = document.createElement('output');
            const formatted = numberFormat.currency || numberFormat.unit;
            out.className = `nds-slider-value${which ? ' nds-slider-value-' + which : ''}${formatted ? ' nds-number-format' : ''}`;
            if (numberFormat.currency) out.setAttribute('data-currency', numberFormat.currency);
            if (numberFormat.unit) out.setAttribute('data-unit', numberFormat.unit);
            out.textContent = String(value);
            return out;
        }

        _buildRangeInput(which, min, max, step, value, labelKey) {
            const input = document.createElement('input');
            input.type = 'range';
            input.className = which ? `nds-slider nds-slider-${which}` : 'nds-slider';
            input.min = min;
            input.max = max;
            input.step = step;
            input.value = value;
            strings.set(input, 'aria-label', labelKey);
            return input;
        }

        // Read both thumbs into criteria. Empty (inactive) when the span covers the
        // full bounds; otherwise one "lo-hi" encoded string.
        _syncRangeCriteria(filterName) {
            const filterInput = this.filterInputs[filterName];
            if (!filterInput || filterInput.type !== 'range') return;
            if (filterInput.date) {
                const [from = '', last = ''] = filterInput.outs.map(out => out.value);
                // A single picker spans its pick: one day, or a whole month or year when it picks those.
                const to = filterInput.single ? this._periodEnd(from, filterInput.controlContainer) : last;
                this.criteria.filters[filterName] = from || to ? [from + '..' + to] : [];
                return;
            }
            let low, high;
            if (filterInput.single) {
                // "Up to": lo pinned to the floor, hi = the single thumb.
                low = filterInput.min;
                high = parseFloat(filterInput.maxInput.value);
                if (isNaN(high)) high = filterInput.max;
            } else {
                low = parseFloat(filterInput.minInput.value);
                high = parseFloat(filterInput.maxInput.value);
                if (isNaN(low)) low = filterInput.min;
                if (isNaN(high)) high = filterInput.max;
                if (low > high) { const previousLow = low; low = high; high = previousLow; }
            }
            this.criteria.filters[filterName] = (low <= filterInput.min && high >= filterInput.max) ? [] : [low + '-' + high];
        }

        // Write both thumbs and repaint the slider fill.
        _setRangeValues(filterName, low, high) {
            const filterInput = this.filterInputs[filterName];
            if (!filterInput || filterInput.type !== 'range') return;
            if (filterInput.date) {
                // The picker takes YYYY-MM-DD and shows it in its own format and calendar. The criteria take
                // the days as given: the picker's bundle may land after this, and a URL carries both ends.
                // A write from the URL, a chip or a reset: its caller commits, the user did not pick.
                this._writingDates = true;
                // Through the picker when it is there: the raw day reads as one the user typed, with a
                // "Converted from" note. A day it refuses still shows, with its error.
                const picker = filterInput.input.ndsDatePicker;
                const written = low && picker && (filterInput.single ? picker.setValue(low) : high && picker.setValues([low, high]));
                if (!written) NDS.setValue(filterInput.input, low ? (high && !filterInput.single ? `${low} - ${high}` : low) : '');
                this._writingDates = false;
                this.criteria.filters[filterName] = low || high ? [low + '..' + (high || (filterInput.single ? low : ''))] : [];
                return;
            }
            if (filterInput.single) {
                filterInput.maxInput.value = high;          // single: only the cutoff thumb (lo is pinned)
            } else {
                filterInput.minInput.value = low;
                filterInput.maxInput.value = high;
            }
            NDS.Slider.refresh(filterInput.controlContainer);
            this._syncRangeCriteria(filterName);
        }

        // Decode "lo-hi"; '-' is the delimiter, so each bound may carry its own
        // leading '-' (negative ranges). null if not a numeric pair.
        _parseEncodedRange(text) {
            const match = /^(-?\d*\.?\d+)-(-?\d*\.?\d+)$/.exec(text || '');
            return match ? [parseFloat(match[1]), parseFloat(match[2])] : null;
        }

        _setRangeFromUrl(filterName, raw) {
            const filterInput = this.filterInputs[filterName];
            if (!filterInput || filterInput.type !== 'range') return;
            if (filterInput.date) {
                const days = this._parseDateRange(this._sanitizeFilterValue(raw));
                if (days) this._setRangeValues(filterName, ...days);
                return;
            }
            const pair = this._parseEncodedRange(this._sanitizeFilterValue(raw));
            if (!pair) return;
            let [low, high] = pair;
            low = Math.min(Math.max(low, filterInput.min), filterInput.max);
            high = Math.min(Math.max(high, filterInput.min), filterInput.max);
            if (low > high) { const previousLow = low; low = high; high = previousLow; }
            this._setRangeValues(filterName, low, high);
        }

        _matchesRange(item, filterName, encoded) {
            if (this.filterInputs[filterName].date) {
                const days = this._parseDateRange(encoded);
                if (!days) return true;
                // A day or a full ISO date-time: its first ten characters compare as a day.
                const value = String(itemCaches.get(item)?.values[filterName]?.[0] || '');
                const day = value.slice(0, 10);
                if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) {
                    if (value && !this._warnedDates?.has(filterName)) {
                        (this._warnedDates ||= new Set()).add(filterName);
                        console.warn(`NDS Filter: date filter "${filterName}" reads each item's day as YYYY-MM-DD (Gregorian) in data-filter-value; "${value}" never matches.`);
                    }
                    return false;
                }
                return (!days[0] || day >= days[0]) && (!days[1] || day <= days[1]);
            }
            const pair = this._parseEncodedRange(encoded);
            if (!pair) return true;
            const [low, high] = pair;
            const itemValues = itemCaches.get(item)?.values[filterName];
            if (!itemValues || !itemValues.length) return false;
            const value = parseFloat(itemValues[0]);
            if (isNaN(value)) return false;
            return value >= low && value <= high;
        }

        // Build the chip label as nds-number-format nodes so a range chip renders
        // exactly like the card tags / slider outputs — currency icon (CSS ::after
        // on [data-currency]) + thousand separators (NDS.Numbers) — not a string.
        _buildRangeChipLabel(filterName, encoded) {
            const filterInput = this.filterInputs[filterName];
            if (filterInput?.date) return this._buildDateChipLabel(filterInput, encoded);
            // Same decoder the URL and matching paths use, so a negative floor
            // ("-20-15") splits at the delimiter rather than the leading sign.
            const pair = this._parseEncodedRange(encoded);
            if (!pair) return null;  // chip falls back to the raw encoded value
            const fragment = document.createDocumentFragment();
            // Single ("up to") shows just the cutoff with a ≤ prefix; dual shows lo – hi.
            if (filterInput && filterInput.single) {
                const lessOrEqualMark = document.createElement('span');
                lessOrEqualMark.textContent = '≤ ';
                fragment.appendChild(lessOrEqualMark);
                fragment.appendChild(this._buildRangeValueNode(String(pair[1]), filterInput));
                return fragment;
            }
            fragment.appendChild(this._buildRangeValueNode(String(pair[0]), filterInput));
            const separator = document.createElement('span');
            separator.textContent = ' – ';
            fragment.appendChild(separator);
            fragment.appendChild(this._buildRangeValueNode(String(pair[1]), filterInput));
            return fragment;
        }

        _buildRangeValueNode(value, filterInput) {
            const span = document.createElement('span');
            span.textContent = value;
            // Opt-in like the slider's own output: a currency or unit, or the output you wrote carrying the class.
            if (!filterInput || !(filterInput.currency || filterInput.unit || filterInput.controlContainer.querySelector('.nds-slider-value.nds-number-format'))) return span;
            span.className = 'nds-number-format';
            if (filterInput.currency) span.setAttribute('data-currency', filterInput.currency);
            if (filterInput.unit) span.setAttribute('data-unit', filterInput.unit);
            NDS.Numbers.format(span);
            return span;
        }

        // The full span of a slider, no days for a date filter.
        _clearRange(filterName) {
            const filterInput = this.filterInputs[filterName];
            if (filterInput.date) this._setRangeValues(filterName, '', '');
            else this._setRangeValues(filterName, filterInput.min, filterInput.max);
        }

        // ==============================================
        // DATE FILTER (a group holding a Date Picker)
        // ==============================================
        // A range picker (nds-date-range) gives from and to, a single one a day. Criteria holds one
        // "from..to" of YYYY-MM-DD days, either end open, so the range machinery (chip, URL, reset,
        // request) carries it. The picker writes the days into its .nds-date-value inputs, in
        // Gregorian whatever calendar it shows. Each item's [data-filter="name"] value is its day.

        _setupDateFilter(element, filterName) {
            const picker = element.querySelector('.nds-date-picker');
            const outs = [...picker.querySelectorAll('.nds-date-value')];
            if (!outs.length || outs.some(out => out.getAttribute('data-date-format') !== 'YYYY-MM-DD' || out.getAttribute('data-calendar') !== 'gregory')) {
                console.warn(`NDS Filter: date filter "${filterName}" reads the days from .nds-date-value inputs: give its Date Picker one (two in a range) with data-date-format="YYYY-MM-DD" data-calendar="gregory".`);
                return;
            }
            if (!this.criteria.filters[filterName]) this.criteria.filters[filterName] = [];
            this.filterInputs[filterName] = {
                type: 'range',
                date: true,
                single: !picker.classList.contains('nds-date-range'),
                element,
                controlContainer: picker,
                input: picker.querySelector('.nds-date-input'),
                outs
            };

            this._filterElementAbortControllers.get(element)?.abort();
            const elementController = new AbortController();
            this._filterElementAbortControllers.set(element, elementController);
            // With no Apply in its surface and no form to submit it (a field beside the search box), a date
            // the user commits (Save, or typed) applies, as a search does on Enter. In a menu, a panel
            // with Apply or a form, it waits like the other groups. A range writes both its values in
            // one go: one commit for the pair.
            const applies = this._appliesOnPick(element);
            let queued = false;
            // The picker fires change on each value it writes.
            outs.forEach(out => out.addEventListener('change', () => {
                const before = String(this.criteria.filters[filterName]);
                this._syncRangeCriteria(filterName);
                this._syncApplyButtonLabel();
                if (!applies || this._writingDates || queued || String(this.criteria.filters[filterName]) === before) return;
                queued = true;
                queueMicrotask(() => { queued = false; this._commitCriteriaChange(); });
            }, { signal: elementController.signal }));
        }

        // Each day as a <time>, in the field's own format and calendar ("06/10/2026 - 15/10/2026").
        // A single picker shows its one pick ("10/2026" for a month).
        _buildDateChipLabel(filterInput, encoded) {
            const days = (this._parseDateRange(encoded) || []).slice(0, filterInput.single ? 1 : 2);
            const picker = filterInput.controlContainer;
            // Formatted here, never copied from the field: before the picker's bundle lands, the field holds the raw day.
            const options = { format: picker.getAttribute('data-format') || NDS.Date.getFormat(picker), calendar: NDS.Date.getCalendar(picker) };
            const fragment = document.createDocumentFragment();
            // A range with one end reads as the slider's "up to".
            if (!filterInput.single && days.filter(Boolean).length === 1) fragment.append(days[0] ? '≥ ' : '≤ ');
            days.filter(Boolean).forEach((day, i) => {
                if (i) fragment.append(' – ');
                const time = document.createElement('time');
                time.dateTime = day;
                time.textContent = NDS.Date.format(NDS.Date.readDay(day), options) || day;
                fragment.append(time);
            });
            return fragment;
        }

        // The last day a single pick covers, as YYYY-MM-DD: the day itself, or the end of the month or
        // year it starts in the field's calendar (a Hijri month ends on another Gregorian day).
        _periodEnd(day, picker) {
            const mode = picker.getAttribute('data-picker-mode');
            if (!day || (mode !== 'month' && mode !== 'year')) return day;
            const calendar = NDS.Date.getCalendar(picker);
            const unit = (date) => NDS.Date.format(date, { format: mode === 'month' ? 'MM/YYYY' : 'YYYY', calendar });
            const [year, month, date] = day.split('-').map(Number);
            const end = new Date(year, month - 1, date);
            const start = unit(end);
            // ponytail: walks a day at a time (31 or 366 steps, once per pick); fine for a click.
            do end.setDate(end.getDate() + 1); while (unit(end) === start);
            end.setDate(end.getDate() - 1);
            return NDS.Date.format(end, { format: 'YYYY-MM-DD', calendar: 'gregory' });
        }

        // Decode "from..to" (YYYY-MM-DD, either end may be empty); null if not that shape.
        _parseDateRange(text) {
            const match = /^(\d{4}-\d{2}-\d{2})?\.\.(\d{4}-\d{2}-\d{2})?$/.exec(text || '');
            return match && (match[1] || match[2]) ? [match[1] || '', match[2] || ''] : null;
        }

        // Chip-remove / clear handler for a range filter: restore the full span.
        resetRangeFilter(filterName) {
            const filterInput = this.filterInputs[filterName];
            if (!filterInput || filterInput.type !== 'range') return;
            this._clearRange(filterName);
            this._syncApplyButtonLabel();
            this._commitCriteriaChange();
        }

        // ==============================================
        // AUTO-GENERATION
        // ==============================================

        _collectFilterValues(filterName) {
            const values = new Set();
            const labelMap = {};

            // Record one marker element's value; map machine value → display
            // label when data-filter-value provides one.
            const harvest = el => {
                const value = this._getFilterValue(el);
                if (!value) return;
                values.add(value);
                const machineValue = el.getAttribute('data-filter-value');
                if (machineValue) labelMap[machineValue] = el.textContent.trim();
            };

            this.items.forEach(card => {
                const filterElements = card.querySelectorAll(`[data-filter="${filterName}"]`);
                const itemHasFilter = card.getAttribute('data-filter') === filterName;
                filterElements.forEach(harvest);
                // The item itself can carry the marker too
                if (itemHasFilter) harvest(card);
            });

            // Store auto-collected labels for use by _buildFilterInputs
            if (Object.keys(labelMap).length > 0) {
                this._filterLabels[filterName] = labelMap;
            }

            return Array.from(values).sort((left, right) => left.localeCompare(right, 'ar'));
        }

        _buildFilterInputs(container, filterName, inputType, explicitValues = null) {
            // Use explicit values if provided, otherwise collect from cards
            const collectedValues = explicitValues || this._collectFilterValues(filterName);

            if (collectedValues.length === 0) {
                // No rows at all is an empty list, not a missing mark.
                if (!explicitValues && this.items.length) {
                    console.warn(`NDS Filter: No values found for filter "${filterName}". Use data-filter-values or renderFilter() to provide values.`);
                }
                return;
            }

            const legendText = container.getAttribute('data-filter-legend') || '';
            const variant = container.getAttribute('data-filter-variant') || '';
            // Per-group opt-in: turn this fieldset into a collapsible
            // accordion item (legend → header button, fields → body). Reuse
            // the closest .nds-accordion ancestor if the author grouped
            // several under one; otherwise each group gets its own root.
            const collapsible = container.hasAttribute('data-filter-accordion');

            // Radios cannot be deselected once chosen, so auto-prepend an "All"
            // option with value="" — _syncFilterCriteria already excludes empty
            // values, so selecting it clears the filter.
            const includeAllOption = inputType === 'radio'
                && !container.hasAttribute('data-filter-no-all');
            const allLabel = container.getAttribute('data-filter-all-label');
            const values = includeAllOption ? ['', ...collectedValues] : collectedValues;

            const isInDropmenu = container.closest('.nds-dropmenu-menu') !== null;
            // Read before _resolveFilterFieldset: it swaps a placeholder div for a fieldset, detaching the div.
            const searchable = isInDropmenu && !!container.closest('.nds-dropmenu[data-search]');
            const multiple = values.length > 1;

            const fieldset = this._resolveFilterFieldset(container, { legendText, isInDropmenu, multiple });

            // Add group class for groups (multiple inputs) — match input type
            if (multiple) {
                const groupClass = inputType === 'radio'
                    ? 'nds-radio-group'
                    : inputType === 'switch'
                        ? 'nds-switch-group'
                        : 'nds-checkbox-group';
                if (!fieldset.classList.contains(groupClass)) {
                    fieldset.classList.add(groupClass);
                }
            }

            // Add data-no-auto-close if in dropmenu
            if (isInDropmenu) {
                fieldset.setAttribute('data-no-auto-close', '');
            }

            const inputContext = {
                inputType,
                groupName: `filter-${filterName}-${NDS.getUniqueId()}`,
                filterName,
                variant,
                includeAllOption,
                allLabel,
                labelMap: this._filterLabels[filterName] || {},
                // Row-level search opt-in gated on the parent dropmenu opting in.
                searchable,
            };

            values.forEach((value, index) => {
                fieldset.appendChild(this._buildFilterInput(value, index, inputContext));
            });

            if (collapsible) {
                this._wrapAsAccordionItem(fieldset, legendText);
            }

            return fieldset;
        }

        // Wrap a generated fieldset in nds-accordion-item markup (header
        // button + collapse + content + body). If the fieldset already sits
        // inside a .nds-accordion (author grouping), reuse that root;
        // otherwise synthesize a per-group root. Init is deferred to
        // _flushAccordionInit so every group's button is in place first.
        _wrapAsAccordionItem(fieldset, legendText) {
            const legend = fieldset.querySelector(':scope > legend');
            const title = legendText || (legend ? legend.textContent : '');
            if (legend) legend.remove();
            fieldset.classList.remove('nds-dropmenu-group');

            // Already wrapped — refresh()/renderFilter() replaced this group's
            // inputs in place, so the header, collapse and count tag still hold.
            // Building a second item here would nest it inside the old one's body.
            // Keyed on our own marker rather than the parent's class: an author
            // may legitimately place a filter placeholder inside their own
            // .nds-accordion-body, and that one still needs its first wrap.
            if (fieldset.hasAttribute('data-filter-wrapped')) return;
            fieldset.setAttribute('data-filter-wrapped', '');

            const filterName = fieldset.getAttribute('data-filter') || '';
            const id = `nds-filter-acc-${NDS.getUniqueId()}`;
            const item = document.createElement('div');
            item.className = 'nds-accordion-item';
            item.innerHTML = NDS.toTrustedHtml(
                `<h3 class="nds-accordion-header">` +
                    `<button class="nds-btn nds-subtle nds-menu-btn nds-accordion-btn" type="button" ` +
                        `aria-expanded="false" aria-controls="${id}" data-no-auto-close>` +
                        `<span class="nds-accordion-title">${NDS.escapeHtml(title)}</span>` +
                        `<span class="nds-tag nds-green nds-rounded" ` +
                            `data-filter-count-for="${NDS.escapeHtml(filterName)}" hidden></span>` +
                    `</button>` +
                `</h3>` +
                `<div class="nds-accordion-collapse" id="${id}">` +
                    `<div class="nds-accordion-content">` +
                        `<div class="nds-accordion-body"></div>` +
                    `</div>` +
                `</div>`);
            const existingRoot = fieldset.parentNode.closest('.nds-accordion');
            if (existingRoot) {
                fieldset.parentNode.insertBefore(item, fieldset);
            } else {
                const root = document.createElement('div');
                root.className = 'nds-accordion';
                fieldset.parentNode.insertBefore(root, fieldset);
                root.appendChild(item);
            }
            item.querySelector('.nds-accordion-body').appendChild(fieldset);

            this._accordionInitPending = true;
        }

        // Hand off to accordion.js's own initializer — it wires listeners,
        // stamps data-nds-accordion-initialized (clears the skeleton), and sets
        // .ndsAccordion on the container.
        //
        // Once per build pass, never per group: NDS.Accordion.init() scans every
        // .nds-accordion on the page, and a live root adopts the groups added since.
        _flushAccordionInit() {
            if (!this._accordionInitPending) return;
            this._accordionInitPending = false;
            NDS.Accordion.init();
        }

        // Sync applied-count tags on filter-accordion headers with the current
        // criteria. Hidden at 0, shows the number of selected values otherwise.
        _syncAccordionCounts() {
            const tags = this._filterContainer.querySelectorAll('[data-filter-count-for]');
            tags.forEach(tag => {
                const name = tag.getAttribute('data-filter-count-for');
                const count = (this.criteria.filters[name] || []).length;
                tag.textContent = count || '';
                tag.toggleAttribute('hidden', !count);
            });
        }

        // Resolve the element that will hold the generated inputs. Three shapes:
        //   - container is already a <fieldset> → clear it, re-add legend
        //   - multiple values → build a real <fieldset>, copy the placeholder's
        //     class/data attributes onto it, and replace the placeholder
        //   - single value → keep the placeholder div as a dropmenu item
        // Returns the element to append inputs into.
        _resolveFilterFieldset(container, { legendText, isInDropmenu, multiple }) {
            if (container.tagName === 'FIELDSET') {
                const fieldset = container;
                if (isInDropmenu && !fieldset.classList.contains('nds-dropmenu-group')) {
                    fieldset.classList.add('nds-dropmenu-group');
                }
                const existingLegend = fieldset.querySelector('legend');
                fieldset.replaceChildren();
                if (existingLegend || legendText) {
                    const legend = document.createElement('legend');
                    legend.className = 'nds-label';
                    legend.textContent = legendText || (existingLegend ? existingLegend.textContent : '');
                    fieldset.appendChild(legend);
                }
                return fieldset;
            }

            if (multiple) {
                const fieldset = document.createElement('fieldset');
                fieldset.className = container.className;
                Array.from(container.attributes).forEach(attribute => {
                    if (attribute.name !== 'class' && attribute.name !== 'id') {
                        fieldset.setAttribute(attribute.name, attribute.value);
                    }
                });
                if (container.id) fieldset.id = container.id;
                if (isInDropmenu && !fieldset.classList.contains('nds-dropmenu-group')) {
                    fieldset.classList.add('nds-dropmenu-group');
                }
                // Add form classes since placeholder only has dropmenu classes
                fieldset.classList.add('nds-form-group');
                if (legendText) {
                    const legend = document.createElement('legend');
                    legend.className = 'nds-label';
                    legend.textContent = legendText;
                    fieldset.appendChild(legend);
                }
                container.replaceWith(fieldset);
                return fieldset;
            }

            // Single value: keep as div, treat as dropmenu item
            if (isInDropmenu) {
                container.classList.remove('nds-dropmenu-group');
                if (!container.classList.contains('nds-dropmenu-item')) {
                    container.classList.add('nds-dropmenu-item');
                }
            }
            container.replaceChildren();
            return container;
        }

        // Form mode: a filter's surfaces are linked by data-filter-target, not
        // by nesting, so its controls — authored or generated — may live
        // anywhere on the page. Associate them with the submission form via
        // HTML's native `form` attribute so FormData/GET submissions include
        // them (matching the Apply button's association in _addApplyButtonListeners).
        // No-op outside form mode, when the form has no id to reference, or
        // when the input already belongs to it.
        _associateWithForm(input) {
            if (!this.isFormMode || !this._submissionForm.id) return;
            if (input.form !== this._submissionForm) {
                input.setAttribute('form', this._submissionForm.id);
            }
        }

        // Build one .nds-form-container holding a single checkbox / radio /
        // switch input for `value`. `index` drives the id and "All"-option
        // detection; `ctx` carries the shared per-group settings.
        _buildFilterInput(value, index, inputContext) {
            const { inputType, groupName, filterName, variant, includeAllOption, allLabel, labelMap, searchable } = inputContext;
            const id = `${groupName}-${index}`;
            const isAllOption = includeAllOption && index === 0;

            const formContainer = document.createElement('div');
            formContainer.className = inputType === 'switch'
                ? 'nds-form-container nds-switch'
                : inputType === 'radio'
                    ? 'nds-form-container nds-radio'
                    : 'nds-form-container nds-checkbox';
            if (searchable) formContainer.setAttribute('data-search-item', '');

            const formHeader = document.createElement('div');
            formHeader.className = 'nds-form-header';

            const label = document.createElement('label');
            label.setAttribute('for', id);

            const labelSpan = document.createElement('span');
            labelSpan.className = 'nds-label';
            if (isAllOption && !allLabel) strings.set(labelSpan, 'text', 'all');
            else labelSpan.textContent = isAllOption ? allLabel : (labelMap[value] || value);

            label.appendChild(labelSpan);
            formHeader.appendChild(label);

            const formControl = document.createElement('div');
            formControl.className = 'nds-form-control';

            if (inputType === 'switch') {
                const switchWrapper = document.createElement('div');
                switchWrapper.className = 'nds-switch-toggle';
                if (variant) {
                    switchWrapper.classList.add(variant);
                }

                const input = document.createElement('input');
                input.type = 'checkbox';
                input.id = id;
                input.name = filterName;
                input.value = value;
                input.className = 'nds-switch-input';

                const track = document.createElement('div');
                track.className = 'nds-switch-track';

                const thumb = document.createElement('div');
                thumb.className = 'nds-switch-thumb';

                track.appendChild(thumb);
                switchWrapper.appendChild(input);
                switchWrapper.appendChild(track);
                formControl.appendChild(switchWrapper);
            } else {
                const inputClass = inputType === 'radio' ? 'nds-radio-input' : 'nds-checkbox-input';
                const input = document.createElement('input');
                input.type = inputType;
                input.id = id;
                input.name = filterName;
                input.value = value;
                input.className = inputClass;
                if (variant) {
                    input.classList.add(variant);
                }
                if (isAllOption) {
                    input.checked = true;
                }

                formControl.appendChild(input);
            }

            formContainer.appendChild(formHeader);
            formContainer.appendChild(formControl);
            return formContainer;
        }

        _syncFilterCriteria(filterName) {
            const filterData = this.filterInputs[filterName];
            if (!filterData) return;

            if (filterData.type === 'range') {
                this._syncRangeCriteria(filterName);
                return;
            }

            this.criteria.filters[filterName] = Array.from(filterData.inputs)
                .filter(input => input.checked && input.value !== '')
                .map(input => input.value);
        }

        // ==============================================
        // FILTER APPLICATION
        // ==============================================

        // The "commit applied UI + URL" triple: six sites route through here so a
        // path that omits one call can't silently desync the URL from the chips.
        _commitAppliedUi() {
            // Committed while the menu is open (its Reset): this is now what closing puts back.
            if (this._appliedFilters) this._appliedFilters = JSON.parse(JSON.stringify(this.criteria.filters));
            this.syncUrlParams();
            this._syncFilterButtonBadge();
            this._syncAppliedChips();
        }

        // How a criteria change gets committed. Form mode, AJAX or not, asks the
        // server again; client mode filters the items already on the page. One
        // definition so a new commit path can't pick the wrong half — the chip,
        // clear and range-reset paths all route here.
        _commitCriteriaChange() {
            if (!this.isFormMode) {
                this.syncFilters();
                return;
            }

            // Coalesce. Setting three filters in a row is one intent, but each
            // submit is a server round-trip, so queue on a microtask and let a
            // run of criteria changes collapse into one request. An explicit
            // submitForm() in the same tick supersedes the queued one — it
            // clears the flag, so the consumer's own call is the one that goes.
            this._commitQueued = true;
            if (this._commitScheduled) return;
            this._commitScheduled = true;
            Promise.resolve().then(() => {
                this._commitScheduled = false;
                // destroy() aborts this signal; without the check a queued
                // commit would fetch on behalf of a dead instance.
                if (!this._commitQueued || this.abortController.signal.aborted) return;
                this._commitQueued = false;
                this.submitForm();
            });
        }

        syncFilters() {
            // Dismiss any feedback in filter container; a field's error stays with its field
            NDS.Feedback.dismissAll(this._filterContainer, { own: true });

            // Form mode only updates state here: submitting is submitForm()'s job.
            if (this.isFormMode) {
                this._commitAppliedUi();
                this._dispatchFilterEvent();
                return;
            }

            // If no criteria, show all items and update UI
            if (!this._hasActiveCriteria()) {
                this._showAllItems();

                // Dismiss no-results alert if exists
                this.dismissNoResultsAlert();

                this._commitAppliedUi();
                this._syncPagination(this._getPageOptions());

                // Always dispatch change event, even when clearing all criteria
                this._dispatchFilterEvent(this.items.length);
                return;
            }

            // No skeleton: the pass below is synchronous, so nothing loads.
            this._ensureCacheBuilt();

            let visibleCount = 0;

            // Settles synchronously by design: the body is a write-only
            // data-filtered toggle with no layout reads, and it paints the
            // final filtered set. Chunking it across frames would show every
            // item first and collapse to the matches after — do not defer.
            NDS.hideMany(this._targetContainer, () => this.items.forEach(item => {
                const isVisible = this._matchesCriteria(item);

                if (isVisible) {
                    this._showItem(item);
                    visibleCount++;
                } else {
                    this._hideItem(item);
                }
            }));

            this._syncPagination(this._getPageOptions());
            this._syncNoResultsAlert(visibleCount);
            this._commitAppliedUi();
            // Last, as on every path: a listener reads the URL, the chips and the page as they now are.
            this._dispatchFilterEvent(visibleCount);
        }

        _syncNoResultsAlert(visibleCount) {
            if (!this._targetContainer) return;

            // No items at all is Empty's message, not "no match".
            if (visibleCount === 0 && this.items.length) {
                this.showNoResultsAlert();
            } else {
                this.dismissNoResultsAlert();
            }
        }

        showNoResultsAlert() {
            // Public entry point (form/AJAX modes call it directly) — no container
            // to render into means no alert, not a crash on _targetContainer.tagName.
            if (!this._targetContainer) return;
            const alertId = `nds-filter-no-results-${this.targetId}`;
            if (document.getElementById(alertId)) return;

            // If the target container is a <table>/<tbody>, wrap the alert in a
            // full-width <tr><td colspan=N> so it spans the table instead of
            // collapsing into a single cell.
            let insertTarget = this._targetContainer;
            const tag = this._targetContainer.tagName;
            if (tag === 'TBODY' || tag === 'TABLE') {
                const tbody = tag === 'TBODY'
                    ? this._targetContainer
                    : (this._targetContainer.querySelector('tbody') || this._targetContainer);
                const table = tbody.closest('table') || tbody;
                const headerRow = table.querySelector('tr');
                const colspan = headerRow ? headerRow.querySelectorAll('th, td').length : 1;

                const row = document.createElement('tr');
                row.className = 'nds-filter-no-results-row';
                const cell = document.createElement('td');
                if (colspan > 1) cell.setAttribute('colspan', colspan);
                row.appendChild(cell);
                tbody.appendChild(row);
                insertTarget = cell;
            }

            NDS.Alert.create({
                status: 'warning',
                description: this._targetContainer.getAttribute('data-filter-no-results') || strings.text('no_results_description'),
                target: insertTarget,
                title: strings.text('no_results'),
                id: alertId,
                closable: false,
                actions: [
                    {
                        label: strings.text('clear'),
                        variant: 'neutral',
                        onClick: () => {
                            this.reset();
                        }
                    }
                ]
            });
        }

        dismissNoResultsAlert() {
            const alertId = `nds-filter-no-results-${this.targetId}`;
            const existingAlert = document.getElementById(alertId);
            if (!existingAlert) return;

            const tableRow = existingAlert.closest('tr.nds-filter-no-results-row');
            NDS.Alert.dismiss(existingAlert);
            if (tableRow && tableRow.isConnected) tableRow.remove();
        }

        _matchesCriteria(item) {
            // Check search criteria
            if (this.criteria.search && !this._matchesSearch(item)) {
                return false;
            }

            // Check all dynamic filter criteria
            for (const [filterName, selectedValues] of Object.entries(this.criteria.filters)) {
                if (selectedValues.length > 0 && !this._matchesFilter(item, filterName, selectedValues)) {
                    return false;
                }
            }

            return true;
        }

        // Build the cache on demand — the first syncFilters() with criteria
        // triggers it via _ensureCacheBuilt. Sites that reassign this.items
        // flip _cacheBuilt to false; this method then re-runs on the next
        // syncFilters pass.
        _ensureCacheBuilt() {
            if (this._cacheBuilt) return;
            this._buildItemCache();
            this._cacheBuilt = true;
        }

        // An item's text without its menus (a row menu's "Closed" option would match every row)
        // and without what the author marks data-filter-ignore.
        _getSearchText(source) {
            const skipped = '.nds-dropmenu-menu, [data-filter-ignore]';
            if (!source.querySelector(skipped)) return source.textContent;
            const walker = document.createTreeWalker(source, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, node =>
                node.nodeType === Node.TEXT_NODE ? NodeFilter.FILTER_ACCEPT
                    : node.matches(skipped) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP);
            let text = '';
            while (walker.nextNode()) text += walker.currentNode.nodeValue;
            return text;
        }

        // Walk each item once and stash its filter values + normalized search
        // text in itemCaches. syncFilters() then matches against the
        // cache instead of re-querying every item's [data-filter] descendants
        // and re-walking textContent on every pass.
        _buildItemCache() {
            for (const item of this.items) {
                const filterValues = {};

                const filterElements = item.querySelectorAll('[data-filter]');
                for (let i = 0; i < filterElements.length; i++) {
                    const el = filterElements[i];
                    const name = el.getAttribute('data-filter');
                    if (!filterValues[name]) filterValues[name] = [];
                    filterValues[name].push(this._getFilterValue(el).toLowerCase());
                }

                const itemFilter = item.getAttribute('data-filter');
                if (itemFilter) {
                    if (!filterValues[itemFilter]) filterValues[itemFilter] = [];
                    filterValues[itemFilter].push(this._getFilterValue(item).toLowerCase());
                }

                const textSource = item.querySelector('.nds-card-content') || item;
                itemCaches.set(item, { values: filterValues, searchText: normalizeText(this._getSearchText(textSource) + ' ' + (item.getAttribute('data-search-value') || '')) });
            }
        }

        _matchesSearch(item) {
            const searchText = normalizeText(this.criteria.search);
            return (itemCaches.get(item)?.searchText || '').includes(searchText);
        }

        _matchesFilter(item, filterName, selectedValues) {
            // Range: numeric in-bounds test against the item's cached value.
            if (this.filterInputs[filterName]?.type === 'range') {
                return this._matchesRange(item, filterName, selectedValues[0]);
            }

            const itemValues = itemCaches.get(item)?.values[filterName];
            if (!itemValues || itemValues.length === 0) return false;

            // Radio (AND-style single selection) and checkbox (OR) share the
            // same expression — at least one selected value matches one of the
            // item's values. Radio's "single selection" constraint is enforced
            // at the input layer, not here.
            return selectedValues.some(value => itemValues.includes(value.toLowerCase()));
        }

        // ==============================================
        // ITEM VISIBILITY
        // ==============================================

        _showItem(item) {
            // Visual hide is owned by CSS: `[data-filtered]{display:none!important}`
            // in the critical layer. Clearing the attribute un-hides; no inline style.
            item.removeAttribute('data-filtered');
        }

        _showAllItems() {
            NDS.hideMany(this._targetContainer, () => this.items.forEach(item => this._showItem(item)));
        }

        _hideItem(item) {
            // A same-value write still queues a record for every data-filtered watcher (Selection, Grid).
            if (!item.hasAttribute('data-filtered')) item.setAttribute('data-filtered', 'true');
        }

        // ==============================================
        // RESET FUNCTIONALITY
        // ==============================================

        // Uncheck every filter input, zero out the criteria entries, and
        // re-check the "All" radio (value="") so radio groups keep a valid
        // selection after clearing. Shared by clear() and clearDropmenuFilters().
        _resetFilterInputs() {
            for (const [filterName, filterData] of Object.entries(this.filterInputs)) {
                if (filterData.type === 'range') {
                    // Restore the full span (_syncRangeCriteria clears the criteria).
                    this._clearRange(filterName);
                    continue;
                }
                filterData.inputs.forEach(input => {
                    input.checked = false;
                });
                this._syncAllRadio(filterData);
                this.criteria.filters[filterName] = [];
            }
        }

        clearDropmenuFilters() {
            // Emptying the dropmenu search box has to zero criteria.search with it.
            // Clearing the value alone left the keyword applied: the box read empty
            // and the Apply count dropped, while the results stayed filtered and the
            // search chip stayed up until the next Apply. _setSearch keeps the direct box in step.
            if (this._searchInputs.dropmenu) this._setSearch('');

            this._resetFilterInputs();

            this._syncApplyButtonLabel();
            this._dispatchClearEvent();

            this._commitCriteriaChange();
        }

        clear() {
            this._setSearch('');

            this._resetFilterInputs();

            // Clear sort and restore original DOM order (NDS.Sort handles snapshot + restore + a11y)
            if (this.sort && this.sort.getState().key) {
                this.sort.reset();
            }

            // Clear form state if in form mode
            if (this.isFormMode) {
                NDS.state.clear(this._filterContainer);
            }

            this._syncApplyButtonLabel();
            this._dispatchClearEvent();
        }

        reset() {
            // Shown before clear(), whose sort reset runs onChange over these items.
            this._showAllItems();
            this._resetting = true;
            try {
                this.clear();
            } finally {
                this._resetting = false;
            }

            this.dismissNoResultsAlert();

            NDS.Feedback.dismissAll(this._filterContainer, { own: true });
            // The fields are empty now: their errors go, words and outline.
            this._filterContainer.querySelectorAll('.nds-form-container[data-status="error"], .nds-form-group[data-status="error"]').forEach(field => NDS.Form.clearStatus(field));

            this._dispatchResetEvent();

            // In form mode, resubmit: the server's results still carry the old criteria
            if (this.isFormMode) {
                this.submitForm();
                return;
            }

            this._commitAppliedUi();
            this._syncPagination();
            this._dispatchFilterEvent(this.items.length);
        }

        // ==============================================
        // EVENTS
        // ==============================================

        _dispatchFilterEvent(visibleCount) {
            const hasCount = arguments.length > 0;
            const event = new CustomEvent('nds:filter:change', {
                detail: {
                    filter: this._filterContainer,
                    // getCriteria(), not a shallow spread: the spread handed out the
                    // live criteria.filters object, so a consumer holding an old
                    // detail.criteria saw it track later changes and every
                    // what-changed comparison read as unchanged.
                    criteria: this.getCriteria(),
                    totalItems: hasCount ? this.items.length : null,
                    visibleItems: hasCount ? visibleCount : null,
                    hiddenItems: hasCount ? this.items.length - visibleCount : null
                },
                bubbles: true
            });

            this._filterContainer.dispatchEvent(event);
        }

        _dispatchResetEvent() {
            const event = new CustomEvent('nds:filter:reset', {
                detail: {
                    filter: this._filterContainer,
                    totalItems: this.items.length
                },
                bubbles: true
            });

            this._filterContainer.dispatchEvent(event);
        }

        _dispatchClearEvent() {
            const event = new CustomEvent('nds:filter:clear', {
                detail: {
                    filter: this._filterContainer
                },
                bubbles: true
            });

            this._filterContainer.dispatchEvent(event);
        }

        // ==============================================
        // PAGINATION INTEGRATION
        // ==============================================

        // options is forwarded to pagination. A criteria CHANGE resets to page 1, which
        // is right: the result set is different, so the old page number is meaningless.
        // A refresh() is not a criteria change — the rows moved under an unchanged filter
        // — so it passes { keepPage: true } and the user stays where they were.
        _syncPagination(options = {}) {
            if (!this._targetContainer) return;

            // Walk up to find the .nds-paged-content wrapper (pagination expects this as the container).
            // Pagination resolves the nav itself (explicit data-auto-pagination="#id" or adjacency) and
            // no-ops when there's none, so we just hand it the wrapper.
            const pagedContent = this._targetContainer.closest('.nds-paged-content');
            if (pagedContent) NDS.Pagination.refresh(pagedContent, options);
        }

        // ==============================================
        // PUBLIC API
        // ==============================================

        getVisibleItems() {
            return this.items.filter(item => !item.hasAttribute('data-filtered'));
        }

        getHiddenItems() {
            return this.items.filter(item => item.hasAttribute('data-filtered'));
        }

        getCriteria() {
            // Deep clone — a caller's snapshot must not alias the live filter arrays.
            // JSON, not structuredClone: criteria is plain strings, and structuredClone needs Chrome 98.
            return JSON.parse(JSON.stringify(this.criteria));
        }

        /**
         * Refresh items list and regenerate filters
         */
        refresh() {
            // Re-resolve _targetContainer in case it was null at init or replaced
            if (this.targetId) {
                this._targetContainer = document.getElementById(this.targetId);
            }

            // Re-resolve target surfaces in case the surrounding UI changed
            this._targetRoots = this._resolveTargetRoots();
            // Re-stamp: a container or surface rendered (or re-rendered) after
            // createInstance is otherwise held by the skeleton gate under a live instance.
            this._targetRoots.forEach(root => root.setAttribute('data-nds-filter-initialized', 'true'));
            this._targetContainer?.setAttribute('data-nds-filter-initialized', 'true');

            // A replaced search box leaves the cached ref (and its listeners) on a
            // detached node; drop it so detection rebinds to the live one.
            if (this._searchInputs.direct && !this._searchInputs.direct.input.isConnected) this._searchInputs.direct = null;
            this._directSearchAbortControllers.forEach((controller, input) => {
                if (input.isConnected) return;
                controller.abort();
                this._directSearchAbortControllers.delete(input);
            });
            this._detectDirectSearch();

            // Update items list
            this.items = this._resolveItems();
            this._cacheBuilt = false;

            // The criteria did not change, only the rows, so pagination must hold the
            // user's page — see _getPageOptions/_syncPagination. A row edited on page 3
            // that snapped the list back to page 1 was the bug. Set before _resyncSort:
            // a new engine replays a URL sort through onChange.
            this._refreshing = true;
            try {
                this._resyncSort();

                // Regenerate auto-scanned filters only (skip data-filter-values — those have their own source)
                const filterElements = this.queryAll('[data-filter-type]');
                filterElements.forEach(element => {
                    const filterName = element.getAttribute('data-filter');
                    const filterType = element.getAttribute('data-filter-type');
                    // A slider's range comes from its own min/max, not the items.
                    if (element.hasAttribute('data-filter-values') || filterType === 'slider') return;

                    // Clear existing inputs first
                    element.replaceChildren();

                    // Regenerate (may replace element with fieldset)
                    this._setupDynamicFilter(element, filterName, filterType);
                });
                this._flushAccordionInit();

                // New rows join the active sort, then the current filters apply.
                this.sort?.refresh();
                this.syncFilters();
            } finally {
                this._refreshing = false;
            }
        }

        // Page-1 reset belongs to a criteria change, not to a re-scan of the same filter.
        _getPageOptions() {
            return this._refreshing ? { keepPage: true } : {};
        }

        setSearchValue(value) {
            this._setSearch(value);

            this._syncApplyButtonLabel();
            // Not syncFilters(): in AJAX mode that repaints chips, badge and URL
            // from the new criteria without fetching, so the page would state a
            // keyword the displayed results were never filtered by. Same commit
            // path as removeFilterValue — the closest sibling, also a programmatic
            // criteria change.
            this._commitCriteriaChange();
        }

        setFilterValues(filterName, values) {
            // A group in a menu never opened has no inputs yet.
            this._buildDeferredFilters();
            const filterData = this.filterInputs[filterName];
            if (!filterData) return;

            if (filterData.type === 'range') {
                // One "lo-hi" string; none restores the full span.
                if (values.length) this._setRangeFromUrl(filterName, values[0]);
                else this._clearRange(filterName);
            } else {
                const valuesLower = values.map(value => value.toLowerCase());
                filterData.inputs.forEach(input => {
                    input.checked = valuesLower.includes(input.value.toLowerCase());
                });
                // setFilterValues(name, []) is the per-filter clear — a radio group
                // lands back on "All" rather than empty, same as the chip and clear paths.
                this._syncAllRadio(filterData);
            }

            // A date group sets its criteria itself: the picker holds no range with only an end day, so a read-back drops it.
            if (!filterData.date) this._syncFilterCriteria(filterName);
            this._syncApplyButtonLabel();
            // See setSearchValue — commit, don't just repaint, so AJAX mode
            // re-fetches instead of showing chips for an unrequested filter.
            this._commitCriteriaChange();
        }

        renderFilter(filterName, values, inputType = null) {
            const container = this._filterContainer.querySelector(`[data-filter="${filterName}"]`);
            if (!container) return;

            // Determine input type from data attribute or parameter
            const type = inputType || container.getAttribute('data-filter-type') || 'checkbox';

            // Generate inputs with explicit values; a URL value it took has to reach the items and chips too.
            this._setupDynamicFilter(container, filterName, type, values);
            this._flushAccordionInit();
            if (readSearchParams().has(filterName)) this._settleAfterCriteriaChange();
        }

        destroy() {
            this.abortController.abort();
            this._directSearchAbortControllers.forEach(controller => controller.abort());
            this._directSearchAbortControllers.clear();
            if (this.fetchAbortController) this.fetchAbortController.abort();
            // The aborted request skips its own release: its loading marks would stay on the page.
            if (this._filterContainer.ndsFilter === this && NDS.state.has(this._filterContainer, 'submitting')) this._releaseSubmitUi();
            // Sort is created by this filter, so it dies with it — its trigger
            // listeners live on surfaces that outlive the target container.
            if (this.sort) { this.sort.destroy(); this.sort = null; }
            // The form outlives the filter: a stale box would submit its last criteria beside the next instance's.
            this._hiddenInputsContainer?.remove();
            // Release pooled NDS.onDomAdd subscribers registered per filter
            // element by _setupManualFilter; without this, each filter instance
            // would leak one closure per filter element for the page lifetime.
            this._offDomAdds.forEach(off => off());
            this._offDomAdds.length = 0;
            this._ownDelay?.forEach(dropmenu => dropmenu.removeAttribute('data-delay'));
            this._filterElementAbortControllers.forEach(controller => controller.abort());
            this._filterElementAbortControllers.clear();
            this._showAllItems();
            // Only release shared registry/backref state when THIS instance owns it.
            // A stale reference — destroyed, then re-inited on the same element —
            // shares the representative and targetId with the live instance, so its
            // destroy must not clobber that one's backref or map entry. The stamps stay on
            // every surface: they release the crit hold, so removing them would hide the
            // items destroy just showed. Liveness is the registry, not the stamp.
            if (this._filterContainer.ndsFilter === this) {
                delete this._filterContainer.ndsFilter;
            }
            if (this.targetId && instancesByTarget.get(this.targetId) === this) {
                instancesByTarget.delete(this.targetId);
            }
        }
    }

    // ==============================================
    // AUTO-INITIALIZATION
    // ==============================================

    // A filter is identified by its data-filter-target, not by a container.
    // Tracks the live instances so init is idempotent per target and so
    // getByTarget/getInstance can resolve without depending on a .nds-filter
    // element existing (e.g. a search-only filter).
    const instancesByTarget = new Map();

    // Resolve the LIVE instance for a target id, or null. A framework view
    // unmounted without NDS.init.destroy() leaves a detached instance squatting
    // its id: every claim below would then skip the remount and the crit hold
    // (data-nds-filter-initialized) would keep the new region hidden forever.
    // A detached representative means that filter is gone — destroy it (which
    // releases its pooled NDS.onDomAdd/listener subscriptions) and free the id.
    function getLiveInstance(id) {
        const instance = instancesByTarget.get(id);
        if (!instance) return null;
        if (instance._filterContainer?.isConnected) return instance;
        console.warn(`NDS Filter: reclaiming target "${id}" — its instance was removed from the DOM without NDS.init.destroy(). Call destroy() on unmount.`);
        instance.destroy();
        instancesByTarget.delete(id);
        return null;
    }

    // Construct an instance on `representative` (the element that carries the
    // backref, init-guard attribute, and dispatches the filter's events) and
    // register it by target id.
    function createInstance(representative, surfaces) {
        const instance = new NdsFilter(representative, surfaces);
        // Stamp every linked surface + the target container: the constructor's
        // init has applied URL params by now, so this releases the crit holds
        // (items region, auto-fill row) — including holds keyed on ancestor
        // surfaces (the search-box wrapper, a form-mode <form>), which would
        // otherwise pin a nested auto-fill hidden forever. The data-nds-loaded
        // pattern, per element; the representative's stamp doubles as the
        // public init marker.
        // _targetRoots, not the passed-in surfaces: it is the authoritative set in
        // both paths — the loader's grouped surfaces, or the document scan a manual
        // create() falls back to — so neither leaves a linked surface unstamped.
        instance._targetRoots.forEach(root => root.setAttribute('data-nds-filter-initialized', 'true'));
        instance._targetContainer?.setAttribute('data-nds-filter-initialized', 'true');
        if (instance.targetId) {
            instancesByTarget.set(instance.targetId, instance);
        }
        representative.dispatchEvent(new CustomEvent('nds:filter:ready', {
            detail: { instance },
            bubbles: true
        }));
        return instance;
    }

    function setupFilters(scope) {
        // One filter per unique data-filter-target. Group every linked surface
        // (search box, dropmenu, applied-chips, auto-fill, sort toolbar) by target,
        // then build once per target. The representative (events, backref, init guard)
        // is the .nds-filter surface when present, where pages look for them; otherwise
        // the first surface (e.g. a lone search box), so a filter needs no .nds-filter
        // element at all.
        //
        // scope narrows the scan to a changed container (see refresh() below) — a
        // new [data-filter-target] can only appear inside it, per that method's
        // contract, so this skips a whole-document scan on every scoped refresh.
        const root = scope || document;
        const groups = new Map();
        const addCandidate = el => {
            if (el.closest('code')) return;
            const id = el.getAttribute('data-filter-target');
            if (!id || getLiveInstance(id)) return;
            if (!groups.has(id)) groups.set(id, []);
            groups.get(id).push(el);
        };
        // querySelectorAll never matches the root element itself — check it separately.
        if (root !== document && root.matches?.('[data-filter-target]')) addCandidate(root);
        root.querySelectorAll('[data-filter-target]').forEach(addCandidate);

        groups.forEach(surfaces => {
            const representative = surfaces.find(el => el.classList.contains('nds-filter')) || surfaces[0];
            createInstance(representative, surfaces);
        });
    }

    // ==============================================
    // GLOBAL API
    // ==============================================

    NDS.Filter = {
        init: setupFilters,
        // Idempotent, and registers exactly like the loader path — matching
        // NDS.Sort.create / NDS.DatePicker.create. Constructing bare skipped the
        // init stamp (the crit hold then kept the target hidden), the backref,
        // the target registry and the ready event, so getInstance/getByTarget/
        // whenReady all missed an instance that was otherwise working.
        create: (container) => {
            container = NDS.resolveElement(container);
            if (!container) return null;
            if (container.ndsFilter) return container.ndsFilter;
            const id = container.getAttribute('data-filter-target');
            const live = id && getLiveInstance(id);
            if (live) return live;
            return createInstance(container);
        },
        destroy: (container) => NDS.Filter.getInstance(container)?.destroy(),

        getInstance: (container) => {
            container = NDS.resolveElement(container);
            if (!container) return null;
            // Direct backref (representative element), else resolve via the
            // element's target linkage so any surface element works.
            if (container.ndsFilter) return container.ndsFilter;
            const id = container.getAttribute('data-filter-target');
            return id ? getLiveInstance(id) : null;
        },

        getByTarget: (targetId) => getLiveInstance(targetId),

        /**
         * Re-resolve items and regenerate auto-scanned filters for every instance
         * whose target container is `root`, sits inside it, or contains it. This is
         * the NDS.init.refresh(container) entry point: a filter is identified by its
         * data-filter-target, never by the mutated container, so the caller cannot be
         * expected to resolve the instance first — that lookup is the trap this
         * removes. No arg (or document) refreshes every live filter.
         *
         * Form-mode instances are SKIPPED. The server owns the result set there: it
         * ran the query, chose the rows and returned exactly one page of them.
         * instance.refresh() would re-filter those rows client-side against criteria
         * the server has already applied — and client matching (data-filter-value
         * equality) is not server matching (full-text, joins, collation), so rows the
         * server deliberately returned can be hidden. It also regenerates the filter
         * options from the visible page only, shrinking a server-supplied option list
         * to whatever the current 20 rows happen to contain. A server-driven filter
         * refetches through its own submit path; nothing here should second-guess it.
         * @param {Element|Document} [root] - the container whose contents changed
         */
        refresh: (root) => {
            // Claim any filter surface that did not exist at page load FIRST. The walk
            // dispatches an owner's refresh INSTEAD of its init, so without this an
            // injected [data-filter-target] region is never instanced — and the crit
            // hold keyed on data-nds-filter-initialized would keep it hidden forever.
            // Idempotent: createInstance skips a target already in the registry.
            // Scoped to root — a new surface can only appear inside "the container
            // whose contents changed" (see this method's JSDoc above).
            setupFilters(root);

            const scope = root && root !== document ? root : null;
            instancesByTarget.forEach(instance => {
                // Reap an instance whose surfaces left the DOM (route change with
                // no NDS.init.destroy()) instead of refreshing a detached filter.
                // Before the form-mode skip, so a detached form-mode instance is released too.
                if (!getLiveInstance(instance.targetId)) return;
                // isFormMode, not isAjaxMode: a <form data-filter-submit> WITHOUT
                // data-ajax is server-driven too — the browser submits and the server
                // returns the filtered page. Re-scanning it would rebuild the option
                // list from the rows currently rendered and hand back unchecked inputs,
                // so the next real submit would silently drop the applied filter.
                if (instance.isFormMode) return;
                const target = instance.targetId
                    ? document.getElementById(instance.targetId)
                    : instance._targetContainer;
                // No scope: refresh all. Scoped: the target is root, inside it, or
                // wraps it (a tbody handed in for a table-level target).
                if (scope && target && !(scope === target || scope.contains(target) || target.contains(scope))) return;
                instance.refresh();
            });
        },

        /**
         * Execute callback when a filter is ready, handling the race condition
         * where the filter may already be initialized before the listener is added.
         * @param {string|Element} container - Selector or element (any surface)
         * @param {Function} callback - Receives the filter instance
         */
        whenReady: (container, callback) => {
            container = NDS.resolveElement(container);
            if (!container) return;

            // Already initialized — resolve immediately (backref or target map)
            const existing = NDS.Filter.getInstance(container);
            if (existing) {
                callback(existing);
                return;
            }

            // Not yet. Ready fires on the representative surface only, and bubbling
            // never reaches siblings — a search box sitting beside the .nds-filter
            // would wait forever. Match at the document by target id instead; an
            // element without one (an ancestor wrapper) still gets the bubble.
            const id = container.getAttribute('data-filter-target');
            if (id) {
                const handleReady = (e) => {
                    if (e.detail?.instance?.targetId !== id) return;
                    document.removeEventListener('nds:filter:ready', handleReady);
                    callback(e.detail.instance);
                };
                document.addEventListener('nds:filter:ready', handleReady);
                return;
            }
            container.addEventListener('nds:filter:ready', (e) => {
                callback(e.detail.instance);
            }, { once: true });
        }
    };

    // Note: Initialization handled by nds-loader.js unified system
})();
