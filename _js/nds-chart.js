/* NDS.Chart — public surface
 * Rides: (none — base component)
 * Methods:
 *   NDS.Chart.init()                 scan .nds-chart and build the ones that declare a
 *                                     type or a series
 *   NDS.Chart.create(elOrSel, opts)   build one chart — a live chart is returned unchanged
 *                                     (change it with setOptions). Returns the instance. No opts:
 *                                     the data-chart-* its markup declares (null when it declares no series)
 *   NDS.Chart.destroy(elOrSel)        undo create()
 *   instance.setOptions(newOpts)      MERGE new options in and re-render
 *   instance.render()                 redraw in place from the current options
 *   instance.destroy()                empty the element and release its observers
 * Events:
 *   (none)
 * Hooks (on the .nds-chart element):
 *   data-chart-type     bar | line | pie | donut
 *   data-chart-series   JSON, the same value as opts.series
 *   data-chart-labels   JSON, the same value as opts.labels
 *   data-chart-config   JSON, a whole options object (the three above win over it)
 * Gotchas:
 *   - Declarative and programmatic are one path: the data-* attributes are parsed into the
 *     options object create() takes.
 *   - Each type carries its own defaults (bar gaps, line smoothing and dots, donut size)
 *     and your options are merged over them.
 *   - Colours come from --chart-color-1…6 on the element and repeat past six. Pass
 *     opts.colors to override.
 *   - The instance lives on the element as el.ndsChart.
 *   - A point is a number: null draws as 0, with no gap in the line. A line with fewer points
 *     than the others ends early; its bar would be 0.
 *   - A chart with no values draws its frame and "No data"; a pie or donut of zeros, a grey ring and 0.
 */
/**
 * NDS Chart Component — Vanilla SVG Charts
 * Supports: bar, line, pie, donut
 * Zero external dependencies
 * Colors: CSS custom properties (--chart-color-1…6), auto-wraps beyond 6
 */
(function () {
    'use strict';

    // English defaults; the assets/i18n/{lang}.json pack overrides them.
    const strings = NDS.i18n.getStrings('chart', {
        chart: 'Chart',
        bar: 'Bar chart',
        line: 'Line chart',
        no_data: 'No data',
        series_name: 'Series {n}',
        item_name: 'Item {n}',
    });

    const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
    let uid = 0;

    // ── Utilities ──────────────────────────────────────────────────

    function mergeDeep(target, source) {
        const out = Object.assign({}, target);
        for (const key in source) {
            if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                // A copy even when the target has none, so a later edit to the caller's object stays out.
                const own = target[key] && typeof target[key] === 'object' && !Array.isArray(target[key]) ? target[key] : {};
                out[key] = mergeDeep(own, source[key]);
            } else {
                out[key] = source[key];
            }
        }
        return out;
    }

    function buildSvgElement(tag, attributes) {
        const el = document.createElementNS(SVG_NAMESPACE, tag);
        if (attributes) for (const key in attributes) el.setAttribute(key, attributes[key]);
        return el;
    }

    function buildHtmlElement(tag, className, text) {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (text !== undefined) el.textContent = text;
        return el;
    }

    function toCartesian(cx, cy, radius, angleDeg) {
        const radians = (angleDeg - 90) * Math.PI / 180;
        return { x: cx + radius * Math.cos(radians), y: cy + radius * Math.sin(radians) };
    }

    // isWhole: counts, so no tick falls between two whole numbers.
    function getNiceScale(min, max, ticks, isWhole) {
        if (max === min) max = min + 1;
        const range = max - min;
        const roughStep = range / (ticks || 5);
        const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
        const normalized = roughStep / magnitude;
        let step;
        if (normalized <= 1) step = magnitude;
        else if (normalized <= 2) step = 2 * magnitude;
        else if (normalized <= 5) step = 5 * magnitude;
        else step = 10 * magnitude;
        if (isWhole) step = Math.max(1, step);
        const niceMin = Math.floor(min / step) * step;
        const niceMax = Math.ceil(max / step) * step;
        const steps = [];
        for (let value = niceMin; value <= niceMax + step * 0.01; value += step) {
            steps.push(Math.round(value * 1e10) / 1e10);
        }
        return { min: niceMin, max: niceMax, step, steps };
    }

    // Compact notation for the K/M tiers in the page's language (e.g. "1.2K", Arabic "1.2 ألف");
    // values below 1000 keep the old full-precision String(n) path.
    function formatNumber(value) {
        value ??= 0;   // a null point is drawn at 0
        return Math.abs(value) >= 1e3 ? NDS.formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 }) : String(value);
    }

    function getChartColor(index) {
        return 'var(--_chart-color-' + (index % 6 + 1) + ')';
    }

    function tryParse(text) {
        try { return JSON.parse(text); } catch { return null; }
    }

    // ── Tooltip data store ──────────────────────────────────────────
    const tipData = new WeakMap();

    // ── Default options ─────────────────────────────────────────────

    const pieBase = {
        height: 300,
        legend: { show: true, position: 'bottom' },
        dataLabels: { show: true },
        tooltip: { show: true },
        stroke: { show: false, width: 2, color: 'var(--_chart-dot-fill)' },
        startAngle: 0,
    };

    const axisBase = {
        height: 350,
        legend: { show: true, position: 'top' },
        tooltip: { show: true },
        grid: { show: true },
        yaxis: { show: true, title: '' },
        // labelRotate: 'auto' | 0 | 45 | 90 | <number>  — auto picks 0 or 45 based on fit
        // labelDecimate: false | true | 'auto' | <number>  — true/'auto' computes step; number forces every-Nth
        xaxis: { show: true, title: '', labelRotate: 'auto', labelDecimate: false },
    };

    const typeDefaults = {
        pie: pieBase,
        donut: { ...pieBase, donut: { size: 0.50 } },
        bar: { ...axisBase, bar: { borderRadius: 6, gap: 0.3, stacked: false }, dataLabels: { show: false } },
        line: { ...axisBase, line: { width: 3, smooth: true, dots: true, dotRadius: 4, area: false, crosshair: true } },
    };

    // ── Chart class ────────────────────────────────────────────────

    class NdsChart {
        constructor(el, opts) {
            this._element = el;
            // The caller's options, without the defaults: a new type then brings its own.
            this._callerOptions = mergeDeep({}, opts);
            this._options = this._resolveOptions(this._callerOptions);
            this._tooltip = null;
            this._lastW = 0;
            this._activeHover = null;
            this.abortController = new AbortController();
            this._setupDelegation();
            // Holds the drawing's height until the first render, so a chart mounted into a live view does not collapse for two frames.
            if (!el.firstElementChild) { this._heldMin = el.style.minHeight; el.style.minHeight = this._options.height + 'px'; }
            // The first render is triggered by the ResizeObserver's initial
            // delivery (_setupResize): it reads clientWidth post-layout and
            // schedules render() off a rAF, so construction never forces a
            // synchronous reflow during the component-init burst.
            this._setupResize();
        }

        _resolveOptions(opts) {
            const type = opts.type || 'bar';
            const defaults = typeDefaults[type] || typeDefaults.bar;
            const merged = mergeDeep(defaults, opts);
            merged.type = type;
            return merged;
        }

        _formatValue(value) {
            const formatter = this._options.dataLabels?.format;
            if (typeof formatter === 'function') return formatter(value);
            if (typeof formatter === 'string') return formatNumber(value) + formatter;
            return formatNumber(value);
        }

        _getColor(index) {
            if (this._options.colors) return this._options.colors[index % this._options.colors.length];
            return getChartColor(index);
        }

        // ── Public API ─────────────────────────────────────────────

        setOptions(newOpts) {
            this._callerOptions = mergeDeep(this._callerOptions, newOpts);
            this._options = this._resolveOptions(this._callerOptions);
            this.render();
        }

        destroy() {
            this._destroyed = true;
            this.abortController.abort();
            if (this.renderAbortController) { this.renderAbortController.abort(); this.renderAbortController = null; }
            if (this._offResize) { this._offResize(); this._offResize = null; }
            this._element.replaceChildren();
            NDS.state.remove(this._element, 'dots');
            if (this._heldMin != null) this._element.style.minHeight = this._heldMin;
            // Drop the init sentinel with the instance: leaving it on makes teardown
            // one-way — the init sweep skips a stamped element, so a view that unmounts
            // and mounts again gets an emptied chart no instance will ever claim.
            this._element.removeAttribute('data-nds-chart-initialized');
            delete this._element.ndsChart;
        }

        // ── Event delegation ──────────────────────────────────────

        _setupDelegation() {
            const signal = this.abortController.signal;

            this._element.addEventListener('mouseover', (e) => {
                const data = tipData.get(e.target);
                if (!data) return;
                this._clearHover();
                this._activeHover = { target: e.target, ...data };
                this._showTooltip(e, data.html);
                NDS.state.add(data.activeEl || e.target, 'active');
            }, { signal });

            this._element.addEventListener('mousemove', (e) => {
                if (this._activeHover) this._moveTooltip(e);
            }, { signal });

            this._element.addEventListener('mouseout', (e) => {
                if (!this._activeHover) return;
                if (tipData.has(e.relatedTarget) && this._element.contains(e.relatedTarget)) return;
                this._clearHover();
            }, { signal });
        }

        _clearHover() {
            if (!this._activeHover) return;
            const { target, activeEl } = this._activeHover;
            NDS.state.remove(activeEl || target, 'active');
            this._hideTooltip();
            this._activeHover = null;
        }

        _addTipListeners(el, html, activeEl) {
            tipData.set(el, { html, activeEl });
        }

        // ── ResizeObserver ────────────────────────────────────────

        // The first drawing waits a frame, off the init burst. A later resize draws in the
        // observer's write phase, before paint: a frame late, the old drawing showed at the
        // new width (a metric chart flashed when its container query flipped).
        _setupResize() {
            const renderLater = NDS.throttleToFrame(() => this.render());
            this._offResize = NDS.onElementResize(this._element, () => {
                const width = this._element.clientWidth;
                if (!width || width === this._lastW) return;
                const first = !this._lastW;
                this._lastW = width;
                if (first) renderLater();
                else return () => this.render();
            });
        }

        // ── Layout helpers ────────────────────────────────────────

        _normalizeSeries(series) {
            return series.map((entry, i) => ({
                name: entry.name || strings.text('series_name', { n: i + 1 }),
                // Number(): JSON from a server often holds "3", and text compares and adds as text. A null stays,
                // drawn as 0, so a format function can still name it.
                data: (Array.isArray(entry.data) ? entry.data : [entry]).map(value => value == null ? null : Number(value) || 0),
            }));
        }

        _computeLayout(wrap, height, extraPadBottom = 0, startReach = 0) {
            const isRtl = this._isRtl;
            const totalWidth = wrap.clientWidth || this._element.clientWidth || 600;
            const totalHeight = height || 350;
            const hasY = this._options.yaxis?.show !== false;
            const pad = this._options.padding || {};
            const axisPad = hasY ? 55 : 20;
            const padTop = pad.top ?? 20;
            const padBottom = (pad.bottom ?? 40) + extraPadBottom;
            const baseLeft = pad.left ?? (isRtl ? 20 : axisPad);
            const baseRight = pad.right ?? (isRtl ? axisPad : 20);
            // A tilted first label leans out past the y-axis side: widen that side to hold it.
            const extraStart = Math.max(0, startReach - (isRtl ? baseRight : baseLeft));
            const padLeft = baseLeft + (isRtl ? 0 : extraStart);
            const padRight = baseRight + (isRtl ? extraStart : 0);
            return {
                w: totalWidth, h: totalHeight, padTop, padBottom, padLeft, padRight, isRTL: isRtl, extraStart,
                plotW: totalWidth - padLeft - padRight,
                plotH: totalHeight - padTop - padBottom,
            };
        }

        // Decide whether x-axis labels should be decimated and/or rotated.
        // Returns { step, rotate, extraPad, startReach }. Char width is estimated, not measured —
        // an explicit labelRotate/labelDecimate overrides the auto decision.
        _getXAxisStrategy(catLabels, plotW) {
            const xaxis = this._options.xaxis || {};
            // Hidden labels take no room: a tilt reserved for them shrank a sparkline's plot.
            if (!xaxis.show) return { step: 1, rotate: 0, extraPad: 0, startReach: 0 };
            const isMobile = window.matchMedia(NDS.breakpoints['tablet-max']).matches;
            const fontSize = isMobile ? 11 : 13;
            const charW = fontSize * 0.6;
            const padding = 8;

            const labelTexts = catLabels.map(label => String(label));
            const maxLength = Math.max(1, ...labelTexts.map(labelText => labelText.length));
            const maxLabelW = maxLength * charW;

            let step = 1;
            const labelDecimate = xaxis.labelDecimate;
            if (typeof labelDecimate === 'number' && labelDecimate > 1) {
                step = Math.floor(labelDecimate);
            } else if (labelDecimate === true || labelDecimate === 'auto') {
                const slotNeeded = maxLabelW + padding;
                const fits = Math.max(1, Math.floor(plotW / slotNeeded));
                step = Math.max(1, Math.ceil(catLabels.length / fits));
            }

            const effectiveSlot = (plotW / Math.max(1, catLabels.length)) * step;
            let rotate = xaxis.labelRotate;
            if (rotate === undefined || rotate === 'auto') {
                rotate = maxLabelW > effectiveSlot - padding ? 45 : 0;
            } else if (rotate === true) {
                rotate = 45;
            } else if (rotate === false) {
                rotate = 0;
            }
            rotate = Math.max(0, Math.min(90, Number(rotate) || 0));

            const extraPad = rotate
                ? Math.max(0, Math.ceil(maxLabelW * Math.sin(rotate * Math.PI / 180)) - 14)
                : 0;

            // How far the tilted first label reaches sideways past the plot's edge; one font size spare,
            // since the width is a guess. A bar's label sits half a slot in from the edge.
            const radians = rotate * Math.PI / 180;
            const inset = this._options.type === 'bar' ? plotW / Math.max(1, catLabels.length) / 2 : 0;
            const startReach = rotate ? Math.ceil(String(catLabels[0] ?? '').length * charW * Math.cos(radians) + fontSize - inset) : 0;

            return { step, rotate, extraPad, startReach, charW };
        }

        _getValueY(value, scale, layout) {
            return layout.padTop + layout.plotH - ((value - scale.min) / (scale.max - scale.min)) * layout.plotH;
        }

        _buildSvg(layout, ariaLabel) {
            const svg = buildSvgElement('svg', {
                width: layout.w, height: layout.h,
                class: 'nds-chart-svg',
                role: 'img',
                // The chart element's own aria-label names what it shows; the type is the fallback.
                'aria-label': this._element.getAttribute('aria-label') || ariaLabel,
            });
            // text-anchor follows the CSS direction, so a forced one has to reach the labels too.
            if (this._options.direction) svg.style.direction = layout.isRTL ? 'rtl' : 'ltr';
            return svg;
        }

        // The word a chart shows in place of its values, said in its name too.
        _addEmptyLabel(svg, x, y, text) {
            svg.setAttribute('aria-label', `${svg.getAttribute('aria-label')}: ${text}`);
            const label = buildSvgElement('text', { x, y, class: 'nds-chart-empty-label', 'text-anchor': 'middle', 'dominant-baseline': 'central' });
            label.textContent = text;
            svg.appendChild(label);
        }

        // ── Shared axis chart setup (bar + line) ──────────────────

        _renderAxisChart(wrap, ariaLabel, computeScale) {
            const { series, labels, height } = this._options;
            const seriesList = this._normalizeSeries(series || []);
            const pointCount = Math.max(0, ...seriesList.map(entry => entry.data.length));

            // No point in any series: an empty plot, with no axis values to misread.
            if (!pointCount) {
                const layout = this._computeLayout(wrap, height);
                const svg = this._buildSvg(layout, ariaLabel);
                if (this._options.grid?.show) this._renderGrid(svg, getNiceScale(0, 1), layout);
                this._addEmptyLabel(svg, layout.w / 2, layout.padTop + layout.plotH / 2, strings.text('no_data'));
                wrap.appendChild(svg);
                return null;
            }

            // Extra labels keep an empty slot (the months to come); a point past them is named by its number.
            const catCount = Math.max(pointCount, labels?.length || 0);
            const catLabels = Array.from({ length: catCount }, (_, i) => i < (labels?.length || 0) ? labels[i] : `${i + 1}`);

            // Two-step layout: provisional plotW → x-axis strategy → final layout with extraPad
            const provisional = this._computeLayout(wrap, height);
            const xStrategy = this._getXAxisStrategy(catLabels, provisional.plotW);
            const layout = this._computeLayout(wrap, height, xStrategy.extraPad, xStrategy.startReach);

            const isWhole = seriesList.every(entry => entry.data.every(value => Number.isInteger(Number(value))));
            let scale = computeScale(seriesList, catCount, isWhole);
            // The scale reaches the band's ends, so its edges show.
            const band = this._options.yaxis?.band;
            const bandEnds = [band?.from, band?.to].filter(Number.isFinite);
            if (bandEnds.some(value => value > scale.max || value < scale.min)) {
                scale = getNiceScale(Math.min(scale.min, ...bandEnds), Math.max(scale.max, ...bandEnds), 5, isWhole && bandEnds.every(Number.isInteger));
            }
            const svg = this._buildSvg(layout, ariaLabel);

            if (this._options.grid?.show) this._renderGrid(svg, scale, layout);
            const bandEdges = bandEnds.length ? this._renderBand(svg, band, scale, layout) : null;
            if (this._options.yaxis?.show) this._renderYAxis(svg, scale, layout);

            return { seriesArr: seriesList, pointCount, catCount, catLabels, L: layout, scale, svg, xStrategy, bandEdges };
        }

        _renderGrid(svg, scale, layout) {
            scale.steps.forEach(value => {
                const y = this._getValueY(value, scale, layout);
                svg.appendChild(buildSvgElement('line', {
                    x1: layout.padLeft, y1: y,
                    x2: layout.padLeft + layout.plotW, y2: y,
                    class: 'nds-chart-gridline',
                }));
            });
        }

        // A strip from band.from to band.to behind the series; a missing end runs to the plot's edge.
        // Returns the dashed edges, which the caller draws last, over the bars and lines.
        _renderBand(svg, band, scale, layout) {
            const clamp = value => Math.min(Math.max(value, scale.min), scale.max);
            const top = this._getValueY(clamp(band.to ?? scale.max), scale, layout);
            const bottom = this._getValueY(clamp(band.from ?? scale.min), scale, layout);
            if (bottom - top < 1) return null;
            svg.appendChild(buildSvgElement('rect', {
                x: layout.padLeft, y: top, width: layout.plotW, height: bottom - top, class: 'nds-chart-band',
            }));
            const edges = buildSvgElement('g', { class: 'nds-chart-band-edges' });
            [band.from, band.to].filter(value => Number.isFinite(value) && value >= scale.min && value <= scale.max).forEach(value => {
                const y = this._getValueY(value, scale, layout);
                edges.appendChild(buildSvgElement('line', { x1: layout.padLeft, y1: y, x2: layout.padLeft + layout.plotW, y2: y, class: 'nds-chart-band-edge' }));
            });
            const range = band.from == null ? `≤ ${this._formatValue(band.to)}`
                : band.to == null ? `≥ ${this._formatValue(band.from)}`
                : `${this._formatValue(band.from)} – ${this._formatValue(band.to)}`;
            // The label goes in the legend, where no point can cover it; the range is said to a screen reader.
            svg.setAttribute('aria-label', `${svg.getAttribute('aria-label')}. ${band.label || ''} ${range}`.replace(/\s+/g, ' ').trim());
            return edges;
        }

        _renderYAxis(svg, scale, layout) {
            scale.steps.forEach(value => {
                const textElement = buildSvgElement('text', {
                    x: layout.isRTL ? layout.w - 8 - layout.extraStart : layout.padLeft - 8,
                    y: this._getValueY(value, scale, layout) + 4,
                    class: 'nds-chart-axis-label',
                    'text-anchor': layout.isRTL ? 'start' : 'end',
                });
                textElement.textContent = this._formatValue(value);
                svg.appendChild(textElement);
            });
        }

        // edges: the first and last points sit on the plot's edges (a line chart), so their flat labels
        // run inward from the point instead of centring over it and spilling past the SVG.
        _renderXLabels(svg, catLabels, xPositions, layout, xStrategy, edges = false) {
            const { step, rotate, charW } = xStrategy;
            const baseY = layout.padTop + layout.plotH;
            const y = rotate ? baseY + 14 : baseY + 30;
            const last = catLabels.length - 1;
            const dir = layout.isRTL ? -1 : 1;
            let lastEnd = null; // where the last flat label drawn ends, along the reading direction

            catLabels.forEach((label, i) => {
                if (step > 1 && i % step !== 0) return;

                const x = xPositions[i];
                const attributes = { x, y, class: 'nds-chart-axis-label' };

                if (rotate === 0) {
                    const anchor = (edges && last > 0 && (i === 0 ? 'start' : i === last && 'end')) || 'middle';
                    // An edge label runs inward, toward its neighbour: skip a label that would touch the last one drawn.
                    const labelW = String(label).length * charW;
                    const start = anchor === 'start' ? x : anchor === 'end' ? x - dir * labelW : x - dir * labelW / 2;
                    if (lastEnd !== null && dir * (start - lastEnd) < 4) return;
                    lastEnd = start + dir * labelW;
                    attributes['text-anchor'] = anchor;
                } else {
                    attributes['text-anchor'] = 'end';
                    attributes.transform = `rotate(${layout.isRTL ? rotate : -rotate} ${x} ${y})`;
                }

                const textElement = buildSvgElement('text', attributes);
                textElement.textContent = label;
                svg.appendChild(textElement);
            });
        }

        // ── Render orchestrator ──────────────────────────────────

        render() {
            // A deferred or throttled frame can land after destroy(); it must not draw into the emptied element.
            if (this._destroyed) return;
            if (!this._element.clientWidth) {
                this._deferCount = (this._deferCount || 0) + 1;
                if (this._deferCount < 10) {
                    requestAnimationFrame(() => this.render());
                    return;
                }
            }
            this._deferCount = 0;
            this._activeHover = null;
            // Per-render AbortController: overlay pointer listeners attach to this
            // signal so the prior overlay's listener entries release on each rebuild
            // instead of accumulating on the instance-lifetime this.abortController until destroy.
            if (this.renderAbortController) this.renderAbortController.abort();
            this.renderAbortController = new AbortController();
            this._element.replaceChildren();
            if (this._heldMin != null) { this._element.style.minHeight = this._heldMin; this._heldMin = null; }
            this._element.classList.add('nds-chart');
            this._element.setAttribute('data-chart-type', this._options.type);

            const { type } = this._options;
            // Direction resolution:
            //   1. opts.direction              — explicit config override ('ltr' | 'rtl')
            //   2. computed CSS direction      — covers both `dir="…"` attribute on any
            //      ancestor AND CSS `direction: …` set on a wrapper (e.g. metric chart)
            // Computed direction always returns 'ltr' or 'rtl' (HTML default is ltr),
            // so no explicit page fallback is needed.
            if (this._options.direction) {
                this._isRtl = this._options.direction === 'rtl';
            } else {
                this._isRtl = getComputedStyle(this._element).direction === 'rtl';
            }

            const hasAxes = type === 'bar' || type === 'line';
            const yTitle = this._options.yaxis?.title;
            const xTitle = this._options.xaxis?.title;

            const body = buildHtmlElement('div', 'nds-chart-body');
            if (hasAxes && yTitle) {
                const title = body.appendChild(buildHtmlElement('span', 'nds-chart-axis-title', yTitle));
                title.setAttribute('data-chart-axis', 'y');
            }

            const canvasWrap = buildHtmlElement('div', 'nds-chart-canvas-wrap');
            const canvas = buildHtmlElement('div', 'nds-chart-canvas');

            if (this._options.legend?.show && this._options.legend.position === 'top') {
                canvasWrap.appendChild(this._buildLegend());
            }

            canvasWrap.appendChild(canvas);

            if (hasAxes && xTitle) {
                canvasWrap.appendChild(buildHtmlElement('div', 'nds-chart-axis-title', xTitle)).setAttribute('data-chart-axis', 'x');
            }

            if (this._options.legend?.show && this._options.legend.position === 'bottom') {
                canvasWrap.appendChild(this._buildLegend());
            }

            body.appendChild(canvasWrap);
            this._element.appendChild(body);

            if (type === 'pie' || type === 'donut') this._renderPie(canvas);
            else if (type === 'bar') this._renderBar(canvas);
            else if (type === 'line') this._renderLine(canvas);

            this._tooltip = buildHtmlElement('div', 'nds-chart-tooltip');
            this._element.appendChild(this._tooltip);
            this._lastW = this._element.clientWidth;
        }

        // ── Pie / Donut ──────────────────────────────────────────

        _renderPie(wrap) {
            const { series, labels, height, stroke, startAngle } = this._options;
            const values = Array.isArray(series) ? series : [];
            // Number() as in _normalizeSeries. A negative has no slice, so it takes nothing from the total.
            const data = values.map(value => Math.max(0, Number(value) || 0));
            const total = data.reduce((sum, value) => sum + value, 0);

            const size = height || 300;
            const cx = size / 2, cy = size / 2;
            const outerR = size / 2 - 10;
            const isDonut = this._options.type === 'donut';
            const innerR = isDonut ? outerR * (this._options.donut?.size ?? 0.5) : 0;

            const svg = buildSvgElement('svg', {
                viewBox: `0 0 ${size} ${size}`,
                class: 'nds-chart-svg',
                role: 'img',
                'aria-label': this._element.getAttribute('aria-label') || strings.text('chart'),
                style: `max-height:${size}px`,
            });

            // Zero is a result, so it shows as 0; no value at all is "No data".
            if (!total) {
                const text = values.some(value => value != null && value !== '') ? formatNumber(0) : strings.text('no_data');
                svg.appendChild(buildSvgElement('path', { d: this._buildArcPath(cx, cy, outerR, innerR, 0, 360), class: 'nds-chart-empty' }));
                this._addEmptyLabel(svg, cx, cy, text);
                wrap.appendChild(svg);
                return;
            }

            let current = startAngle || 0;

            data.forEach((value, i) => {
                if (value <= 0) return;
                const angle = (value / total) * 360;
                const end = current + angle;

                const slice = buildSvgElement('path', {
                    d: this._buildArcPath(cx, cy, outerR, innerR, current, end),
                    fill: this._getColor(i),
                    class: 'nds-chart-slice',
                });

                if (stroke?.show) {
                    slice.setAttribute('stroke', stroke.color || '#fff');
                    slice.setAttribute('stroke-width', stroke.width || 2);
                }

                const label = labels?.[i] || strings.text('item_name', { n: i + 1 });
                const percent = ((value / total) * 100).toFixed(1) + '%';
                this._addTipListeners(slice,
                    `<strong>${NDS.escapeHtml(label)}</strong><br>${NDS.escapeHtml(formatNumber(value))} (${NDS.escapeHtml(percent)})`,
                    null);
                svg.appendChild(slice);

                if (this._options.dataLabels?.show && angle > 20) {
                    const labelR = isDonut ? (outerR + innerR) / 2 : outerR * 0.65;
                    const position = toCartesian(cx, cy, labelR, current + angle / 2);
                    const textElement = buildSvgElement('text', {
                        x: position.x, y: position.y,
                        class: 'nds-chart-pie-label',
                        fill: 'var(--_chart-pie-label-' + (i % 6 + 1) + ')',
                        'text-anchor': 'middle',
                        'dominant-baseline': 'central',
                    });
                    textElement.textContent = percent;
                    svg.appendChild(textElement);
                }

                current = end;
            });

            wrap.appendChild(svg);
        }

        _buildArcPath(cx, cy, outerR, innerR, startAngle, endAngle) {
            const sweep = Math.min(endAngle - startAngle, 359.999);
            const end = startAngle + sweep;
            const outerStart = toCartesian(cx, cy, outerR, startAngle);
            const outerEnd = toCartesian(cx, cy, outerR, end);
            const largeArc = sweep > 180 ? 1 : 0;

            if (innerR <= 0) {
                return [
                    `M ${cx} ${cy}`,
                    `L ${outerStart.x} ${outerStart.y}`,
                    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
                    'Z',
                ].join(' ');
            }

            const innerStart = toCartesian(cx, cy, innerR, startAngle);
            const innerEnd = toCartesian(cx, cy, innerR, end);
            return [
                `M ${outerStart.x} ${outerStart.y}`,
                `A ${outerR} ${outerR} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
                `L ${innerEnd.x} ${innerEnd.y}`,
                `A ${innerR} ${innerR} 0 ${largeArc} 0 ${innerStart.x} ${innerStart.y}`,
                'Z',
            ].join(' ');
        }

        // ── Bar Chart ────────────────────────────────────────────

        _renderBar(wrap) {
            const { bar, dataLabels } = this._options;
            const stacked = bar?.stacked || false;

            const context = this._renderAxisChart(wrap, strings.text('bar'), (seriesEntries, catCount, isWhole) => {
                let maxValue = 0, minValue = 0;
                for (let category = 0; category < catCount; category++) {
                    const values = seriesEntries.map(entry => entry.data[category] || 0);
                    const sum = sign => values.reduce((total, value) => total + (value * sign > 0 ? value : 0), 0);
                    maxValue = Math.max(maxValue, stacked ? sum(1) : Math.max(...values));
                    minValue = Math.min(minValue, stacked ? sum(-1) : Math.min(...values));
                }
                // Room for a value under the lowest bar, off the category labels.
                if (minValue < 0 && dataLabels?.show) minValue -= (maxValue - minValue) * 0.12;
                return getNiceScale(minValue, maxValue, 5, isWhole);
            });
            if (!context) return;

            const { seriesArr: seriesList, pointCount, catCount, catLabels, L: layout, scale, svg, xStrategy, bandEdges } = context;
            const groupW = layout.plotW / catCount;
            const gapOffset = (groupW * (bar?.gap ?? 0.3)) / 2;
            const usableW = groupW - gapOffset * 2;
            const barCount = stacked ? 1 : seriesList.length;
            const barW = usableW / barCount;
            const radius = Math.min(bar?.borderRadius ?? 6, barW / 2);
            const zeroY = this._getValueY(0, scale, layout);

            for (let category = 0; category < pointCount; category++) {
                const categoryIndex = layout.isRTL ? catCount - 1 - category : category;
                const groupX = layout.padLeft + categoryIndex * groupW + gapOffset;
                // Positives stack up from zero, negatives down. The last of each has the round end;
                // the total goes on the upper one, or under the lower when there is none.
                let upY = 0, downY = 0, stackTotal = 0, topIndex = -1, bottomIndex = -1;

                if (stacked) seriesList.forEach((entry, seriesIndex) => {
                    const value = entry.data[category] || 0;
                    if (value > 0) topIndex = seriesIndex;
                    if (value < 0) bottomIndex = seriesIndex;
                    stackTotal += value;
                });
                stackTotal = Number(stackTotal.toPrecision(15));   // 0.1 + 0.2 reads 0.3
                const totalIndex = topIndex >= 0 ? topIndex : bottomIndex;

                seriesList.forEach((entry, seriesIndex) => {
                    const value = entry.data[category] || 0;
                    const isDown = value < 0;
                    const barH = (Math.abs(value) / (scale.max - scale.min)) * layout.plotH;
                    const x = groupX + (stacked ? 0 : seriesIndex * barW);
                    const y = isDown ? zeroY + downY : zeroY - upY - barH;

                    const cornerRadius = !stacked || seriesIndex === topIndex || seriesIndex === bottomIndex ? radius : 0;
                    const rectWidth = stacked ? usableW : barW;
                    const rect = this._buildRoundedRect(x, y, rectWidth, barH, cornerRadius, isDown);
                    rect.setAttribute('fill', this._getColor(seriesIndex));
                    rect.setAttribute('class', 'nds-chart-bar');

                    svg.appendChild(rect);

                    // A zero bar has nothing to hover: a clear area on the zero line answers for it.
                    // In a stack a zero part has no place of its own.
                    let tipTarget = rect;
                    if (!value && !stacked) {
                        tipTarget = buildSvgElement('rect', {
                            x, y: zeroY - 20, width: rectWidth, height: 20,
                            fill: 'transparent', class: 'nds-chart-bar-hit',
                        });
                        svg.appendChild(tipTarget);
                    }
                    this._addTipListeners(tipTarget,
                        `<strong>${NDS.escapeHtml(entry.name)}</strong><br>${NDS.escapeHtml(catLabels[category])}: ${NDS.escapeHtml(this._formatValue(value))}`,
                        null);

                    if (dataLabels?.show && (!stacked || seriesIndex === totalIndex)) {
                        const labelElement = buildSvgElement('text', {
                            x: x + rectWidth / 2, y: isDown ? y + barH + 16 : y - 6,
                            class: 'nds-chart-data-label',
                            'text-anchor': 'middle',
                        });
                        labelElement.textContent = this._formatValue(stacked ? stackTotal : value);
                        svg.appendChild(labelElement);
                    }

                    if (stacked) { if (isDown) downY += barH; else upY += barH; }
                });
            }

            if (this._options.xaxis?.show) {
                const xPositions = catLabels.map((_, category) => {
                    const categoryIndex = layout.isRTL ? catCount - 1 - category : category;
                    return layout.padLeft + categoryIndex * groupW + groupW / 2;
                });
                this._renderXLabels(svg, catLabels, xPositions, layout, xStrategy);
            }

            if (bandEdges) svg.appendChild(bandEdges);
            wrap.appendChild(svg);
        }

        // The corners are round at the end away from zero: the top, or the bottom when isDown.
        _buildRoundedRect(x, y, width, height, radius, isDown) {
            if (height <= 0) return buildSvgElement('path', { d: '' });
            radius = Math.min(radius, height / 2, width / 2);
            const [end, base, turn] = isDown ? [y + height, y, y + height - radius] : [y, y + height, y + radius];
            return buildSvgElement('path', { d: [
                `M ${x + radius} ${end}`,
                `L ${x + width - radius} ${end}`,
                `Q ${x + width} ${end} ${x + width} ${turn}`,
                `L ${x + width} ${base}`,
                `L ${x} ${base}`,
                `L ${x} ${turn}`,
                `Q ${x} ${end} ${x + radius} ${end}`,
                'Z',
            ].join(' ') });
        }

        // ── Line Chart ───────────────────────────────────────────

        _renderLine(wrap) {
            const { line } = this._options;
            const smooth = line?.smooth !== false;
            const showDots = line?.dots !== false;
            const dotR = line?.dotRadius ?? 4;
            const lineW = line?.width ?? 3;
            const showArea = line?.area || false;

            const context = this._renderAxisChart(wrap, strings.text('line'), (seriesEntries, catCount, isWhole) => {
                let maxValue = 0, minValue = 0;
                seriesEntries.forEach(entry => entry.data.forEach(value => {
                    if (value > maxValue) maxValue = value;
                    if (value < minValue) minValue = value;
                }));
                return getNiceScale(Math.min(0, minValue), maxValue, 5, isWhole);
            });
            if (!context) return;

            const { seriesArr: seriesList, pointCount, catCount, catLabels, L: layout, scale, svg, xStrategy, bandEdges } = context;

            // Pre-compute x-positions (shared by points and x-labels)
            const xPositions = catLabels.map((_, category) => {
                const ratio = catCount === 1 ? 0.5 : category / (catCount - 1);
                return layout.isRTL
                    ? layout.padLeft + layout.plotW - ratio * layout.plotW
                    : layout.padLeft + ratio * layout.plotW;
            });

            const computed = seriesList.map((entry, seriesIndex) => {
                const points = entry.data.map((value, index) => ({
                    x: xPositions[index], y: this._getValueY(value, scale, layout), val: value, idx: index,
                }));
                return { s: entry, pts: points, pathD: this._buildPath(points, smooth), color: this._getColor(seriesIndex) };
            });

            // Layer 1: Areas (gradient mask fades from the peaks to zero, and from the lows up to it)
            if (showArea) {
                const id = 'nds-af-' + uid++;
                const zeroY = this._getValueY(0, scale, layout);
                const pointYs = computed.flatMap(computedSeries => computedSeries.pts.map(point => point.y));
                const lowestY = Math.max(zeroY, ...pointYs);
                const margin = layout.plotH * 0.05;
                const topY = Math.min(zeroY, ...pointYs) - margin;
                const bottomY = lowestY > zeroY ? lowestY + margin : zeroY;
                const zeroAt = (zeroY - topY) / (bottomY - topY) || 1;   // a plot with no height divides 0 by 0

                const defs = buildSvgElement('defs');
                const gradient = buildSvgElement('linearGradient', {
                    id, gradientUnits: 'userSpaceOnUse',
                    x1: 0, y1: topY, x2: 0, y2: bottomY,
                });
                gradient.appendChild(buildSvgElement('stop', { offset: '0%', class: 'nds-chart-area-top' }));
                gradient.appendChild(buildSvgElement('stop', { offset: `${zeroAt * 50}%`, class: 'nds-chart-area-top' }));
                gradient.appendChild(buildSvgElement('stop', { offset: `${zeroAt * 100}%`, class: 'nds-chart-area-bottom' }));
                if (zeroAt < 1) {
                    gradient.appendChild(buildSvgElement('stop', { offset: `${50 + zeroAt * 50}%`, class: 'nds-chart-area-top' }));
                    gradient.appendChild(buildSvgElement('stop', { offset: '100%', class: 'nds-chart-area-top' }));
                }
                defs.appendChild(gradient);

                const mask = buildSvgElement('mask', { id: id + '-m' });
                mask.appendChild(buildSvgElement('rect', {
                    x: 0, y: topY, width: layout.w, height: bottomY - topY, fill: `url(#${id})`,
                }));
                defs.appendChild(mask);
                svg.insertBefore(defs, svg.firstChild);

                const group = buildSvgElement('g', { mask: `url(#${id}-m)` });
                computed.forEach(({ pts: points, pathD, color }) => {
                    if (points.length > 1) {
                        const areaD = pathD
                            + ` L ${points[points.length - 1].x} ${zeroY}`
                            + ` L ${points[0].x} ${zeroY} Z`;
                        group.appendChild(buildSvgElement('path', { d: areaD, fill: color }));
                    }
                });
                svg.appendChild(group);
            }

            // Layer 2: Lines
            computed.forEach(({ pathD, color }) => {
                svg.appendChild(buildSvgElement('path', {
                    d: pathD, stroke: color, 'stroke-width': lineW,
                    fill: 'none', class: 'nds-chart-line',
                }));
            });

            // Layer 2.5: Spotlight halo — persistent indicator, fixed at the configured
            // index (e.g. 'last'). Only the inner dot at that index gets the spotlight
            // state to inflate via CSS; hover-active dots elsewhere on the line do NOT
            // get a halo (transient hover ≠ persistent marker).
            const spotlightOption = line?.spotlight;
            let spotlightHomeIndex = -1;
            if (spotlightOption !== undefined && spotlightOption !== false && spotlightOption !== null) {
                const index = spotlightOption === 'last' ? pointCount - 1
                    : spotlightOption === 'first' ? 0
                    : Number(spotlightOption);
                if (Number.isFinite(index) && index >= 0 && index < catLabels.length) {
                    spotlightHomeIndex = index;
                    computed.forEach(({ pts: points, color }) => {
                        const hoverPoint = points.find(point => point.idx === index);
                        if (!hoverPoint) return;
                        svg.appendChild(buildSvgElement('circle', {
                            cx: hoverPoint.x, cy: hoverPoint.y, r: dotR * 2.5,
                            fill: color, 'fill-opacity': 0.18,
                            class: 'nds-chart-spotlight-halo',
                            style: 'pointer-events:none;',
                        }));
                    });
                }
            }

            // Layer 3: Dots (always rendered; CSS hides all but active/spotlight when
            // showDots is false). Single rendering path covers both visible and sparkline modes.
            const enableCrosshair = line?.crosshair !== false;
            const dotsByIndex = catLabels.map(() => []);
            if (showDots) NDS.state.add(this._element, 'dots'); else NDS.state.remove(this._element, 'dots');

            computed.forEach(({ s: entry, pts: points, color }) => {
                points.forEach(point => {
                    const dot = buildSvgElement('circle', {
                        cx: point.x, cy: point.y, r: dotR,
                        fill: 'var(--_chart-dot-fill)', stroke: color, 'stroke-width': 2,
                        class: 'nds-chart-dot',
                    });
                    svg.appendChild(dot);
                    dotsByIndex[point.idx].push(dot);

                    // Per-dot tooltips only when crosshair is off (and only when dots are visible —
                    // hidden dots have no surface to hover, so the hit area would be misleading).
                    if (!enableCrosshair && showDots) {
                        const hitArea = buildSvgElement('circle', {
                            cx: point.x, cy: point.y, r: (dotR || 4) * 3,
                            fill: 'transparent', class: 'nds-chart-dot-hit',
                        });
                        this._addTipListeners(hitArea,
                            `<strong>${NDS.escapeHtml(entry.name)}</strong><br>${NDS.escapeHtml(catLabels[point.idx])}: ${NDS.escapeHtml(this._formatValue(point.val))}`,
                            dot);
                        svg.appendChild(hitArea);
                    }
                });
            });

            // Mark the spotlight home index. Stays put; hover only toggles active on the
            // nearest dot, leaving the spotlight alone.
            if (spotlightHomeIndex >= 0) {
                (dotsByIndex[spotlightHomeIndex] || []).forEach(dot =>
                    NDS.state.add(dot, 'spotlight'));
            }

            // Layer 4: Crosshair line + plot-area overlay (snaps to nearest x-index on hover)
            if (enableCrosshair) {
                // touch-action on SVG <rect> is unreliable in mobile browsers — they walk
                // up to the SVG element to decide gesture ownership, so set it here too.
                // pan-y reserves only horizontal drags for the crosshair and lets vertical
                // swipes scroll the page (a bare 'none' trapped page scroll on mobile).
                svg.style.touchAction = 'pan-y';

                const colors = computed.map(computedSeries => computedSeries.color);
                const crosshair = buildSvgElement('line', {
                    x1: 0, y1: layout.padTop, x2: 0, y2: layout.padTop + layout.plotH,
                    class: 'nds-chart-crosshair',
                    style: 'display:none',
                });
                svg.appendChild(crosshair);


                const overlay = buildSvgElement('rect', {
                    x: layout.padLeft, y: layout.padTop,
                    width: layout.plotW, height: layout.plotH,
                    fill: 'transparent',
                    class: 'nds-chart-overlay',
                });
                svg.appendChild(overlay);

                let lastIndex = -1, pinnedIndex = -1;
                const signal = this.renderAbortController.signal;

                // Touch tooltips pin to the top of the chart and follow the crosshair X
                // so the user's finger never covers them. Mouse keeps the cursor-follow
                // behavior since that is not the same problem.
                const setTipPosition = (e, crosshairX) => {
                    if (!this._tooltip) return;
                    const rect = this._element.getBoundingClientRect();
                    const tooltipWidth = this._tooltip.offsetWidth;
                    if (e.pointerType && e.pointerType !== 'mouse') {
                        const gap = 8;
                        const svgRect = svg.getBoundingClientRect();
                        const chartX = svgRect.left + (crosshairX / layout.w) * svgRect.width - rect.left;
                        // Place tooltip on the side with more room so it never covers the line
                        let x = chartX < rect.width / 2 ? chartX + gap : chartX - tooltipWidth - gap;
                        x = Math.max(4, Math.min(x, rect.width - tooltipWidth - 4));
                        this._tooltip.style.left = x + 'px';
                        // Anchor to the SVG's top edge so a top-positioned legend
                        // is not covered. Falls inside the SVG's padTop band.
                        this._tooltip.style.top = (svgRect.top - rect.top) + 'px';
                    } else {
                        this._moveTooltip(e);
                    }
                };

                const dismiss = () => {
                    lastIndex = pinnedIndex = -1;
                    crosshair.style.display = 'none';
                    dotsByIndex.forEach(dots => dots.forEach(dot => NDS.state.remove(dot, 'active')));
                    this._hideTooltip();
                };

                // Build the tip as DOM so caller-supplied colors[] flow through
                // marker.style.backgroundColor (a CSSOM setter) instead of an
                // HTML style-attribute interpolation.
                const fillTip = (index) => {
                    this._tooltip.replaceChildren();
                    const title = document.createElement('strong');
                    title.textContent = catLabels[index] ?? '';
                    this._tooltip.appendChild(title);
                    for (let seriesIndex = 0; seriesIndex < seriesList.length; seriesIndex++) {
                        const entry = seriesList[seriesIndex];
                        const value = entry.data[index];
                        if (value === undefined) continue;
                        this._tooltip.appendChild(document.createElement('br'));
                        const marker = document.createElement('span');
                        marker.className = 'nds-chart-tip-marker';
                        marker.style.backgroundColor = colors[seriesIndex];
                        this._tooltip.appendChild(marker);
                        this._tooltip.appendChild(document.createTextNode(entry.name + ': ' + this._formatValue(value)));
                    }
                    NDS.state.add(this._tooltip, 'visible');
                };

                // Snap the crosshair to the nearest x-index under the pointer.
                const setCrosshair = (e) => {
                    const rect = svg.getBoundingClientRect();
                    if (!rect.width) return;
                    const mouseSvgX = ((e.clientX - rect.left) / rect.width) * layout.w;

                    let nearest = 0, minDistance = Infinity;
                    for (let i = 0; i < pointCount; i++) {
                        const distance = Math.abs(xPositions[i] - mouseSvgX);
                        if (distance < minDistance) { minDistance = distance; nearest = i; }
                    }

                    if (nearest === lastIndex) { setTipPosition(e, xPositions[lastIndex]); return; }
                    lastIndex = nearest;
                    crosshair.setAttribute('x1', xPositions[nearest]);
                    crosshair.setAttribute('x2', xPositions[nearest]);
                    crosshair.style.display = '';

                    for (let i = 0; i < dotsByIndex.length; i++) {
                        const action = i === nearest ? 'add' : 'remove';
                        dotsByIndex[i].forEach(dot => NDS.state[action](dot, 'active'));
                    }

                    if (this._options.tooltip?.show !== false && this._tooltip) {
                        fillTip(nearest);
                        setTipPosition(e, xPositions[nearest]);
                    }
                };

                // Pointer Events unify mouse + touch + pen. setPointerCapture keeps
                // events flowing when a finger drags outside the overlay bounds —
                // preventDefault suppresses text-selection/callout during a horizontal
                // scrub (scroll ownership is decided by touch-action: pan-y, not here).
                overlay.addEventListener('pointerdown', (e) => {
                    if (e.pointerType !== 'mouse') {
                        e.preventDefault();
                        try { overlay.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
                    }
                    setCrosshair(e); // show on a press/click even without an x move
                }, { signal });

                overlay.addEventListener('pointermove', (e) => {
                    // A pen hovering past does not move its own pin.
                    if (e.pointerType === 'pen' && !e.buttons && pinnedIndex >= 0) return;
                    setCrosshair(e);
                }, { signal });

                // pointerleave fires on actual boundary crossing even when captured,
                // so dismiss it only for mouse, and for a pen that hovered and pinned nothing —
                // touch is tap-to-pin (below).
                overlay.addEventListener('pointerleave', (e) => {
                    if (e.pointerType === 'mouse' || (e.pointerType === 'pen' && !e.buttons && pinnedIndex < 0)) dismiss();
                }, { signal });

                // Tap-to-pin (touch, pen): a tap pins the crosshair and it persists — including
                // through taps outside the chart. Tapping the already-pinned point clears it
                // (lastIndex is still pinnedIndex); tapping/scrubbing to a different
                // point moves the pin. pointercancel clears it when a vertical scroll claims
                // the gesture. Mouse is unaffected (hover-to-show / leave-to-hide).
                overlay.addEventListener('pointercancel', dismiss, { signal });
                overlay.addEventListener('pointerup', (e) => {
                    if (e.pointerType === 'mouse' || !e.isPrimary) return;   // a second finger pins nothing
                    if (lastIndex === pinnedIndex) dismiss();
                    else pinnedIndex = lastIndex;
                }, { signal });
            }

            if (this._options.xaxis?.show) {
                this._renderXLabels(svg, catLabels, xPositions, layout, xStrategy, true);
            }

            if (bandEdges) svg.appendChild(bandEdges);
            wrap.appendChild(svg);
        }

        _buildPath(points, smooth) {
            if (!points.length) return '';
            if (!smooth || points.length < 2) {
                return points.map((point, i) => `${i === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
            }
            let path = `M ${points[0].x} ${points[0].y}`;
            for (let i = 0; i < points.length - 1; i++) {
                const p0 = points[Math.max(i - 1, 0)];
                const p1 = points[i];
                const p2 = points[i + 1];
                const p3 = points[Math.min(i + 2, points.length - 1)];
                const divisor = 8;
                // Held between the two points, so the curve never swings past them (below zero beside a peak).
                const low = Math.min(p1.y, p2.y), high = Math.max(p1.y, p2.y);
                const cp1x = p1.x + (p2.x - p0.x) / divisor;
                const cp1y = Math.min(high, Math.max(low, p1.y + (p2.y - p0.y) / divisor));
                const cp2x = p2.x - (p3.x - p1.x) / divisor;
                const cp2y = Math.min(high, Math.max(low, p2.y - (p3.y - p1.y) / divisor));
                path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
            }
            return path;
        }

        // ── Legend ────────────────────────────────────────────────

        _buildLegend() {
            const { labels, type } = this._options;
            const series = this._options.series || [];
            const legend = buildHtmlElement('div', 'nds-chart-legend');
            const isPie = type === 'pie' || type === 'donut';
            const items = isPie
                ? Array.from({ length: Math.max(series.length, labels?.length || 0) }, (_, i) => labels?.[i] || strings.text('item_name', { n: i + 1 }))
                : series.map((entry, i) => entry.name || strings.text('series_name', { n: i + 1 }));

            items.forEach((name, i) => {
                const item = buildHtmlElement('div', 'nds-chart-legend-item');
                const marker = buildHtmlElement('span', 'nds-chart-legend-marker');
                marker.style.backgroundColor = this._getColor(i);
                item.appendChild(marker);
                item.appendChild(buildHtmlElement('span', 'nds-chart-legend-label', name));
                legend.appendChild(item);
            });
            const band = this._options.yaxis?.band;
            if (!isPie && band?.label && [band.from, band.to].some(Number.isFinite)) {
                const item = buildHtmlElement('div', 'nds-chart-legend-item');
                item.appendChild(buildHtmlElement('span', 'nds-chart-legend-marker nds-chart-legend-band'));
                item.appendChild(buildHtmlElement('span', 'nds-chart-legend-label', band.label));
                legend.appendChild(item);
            }

            return legend;
        }

        // ── Tooltip ──────────────────────────────────────────────

        _showTooltip(e, html) {
            if (!this._options.tooltip?.show || !this._tooltip) return;
            this._tooltip.innerHTML = NDS.toTrustedHtml(html);
            NDS.state.add(this._tooltip, 'visible');
            this._moveTooltip(e);
        }

        _moveTooltip(e) {
            if (!this._tooltip) return;
            const rect = this._element.getBoundingClientRect();
            let x = e.clientX - rect.left + 12;
            let y = e.clientY - rect.top - 10;
            const tooltipWidth = this._tooltip.offsetWidth;
            const th = this._tooltip.offsetHeight;
            if (x + tooltipWidth > rect.width) x = Math.max(4, x - tooltipWidth - 24);
            if (y + th > rect.height) y = y - th;
            if (y < 0) y = 4;
            this._tooltip.style.left = x + 'px';
            this._tooltip.style.top = y + 'px';
        }

        _hideTooltip() {
            if (this._tooltip) {
                NDS.state.remove(this._tooltip, 'visible');
            }
        }
    }

    // ── Public interface ───────────────────────────────────────────

    // Re-render every chart instance when document direction or language changes.
    // Lang switcher uses View Transitions; the shared NDS.onAttributeChange dispatch fires
    // before the new snapshot is captured, so the new render is animated cleanly.
    // A language change waits for its pack: the chart's names are its words.
    let dirObserverReady = false;
    function setupDirObserver() {
        if (dirObserverReady) return;
        dirObserverReady = true;
        const renderAll = () => document.querySelectorAll('.nds-chart[data-nds-chart-initialized]').forEach(el => {
            if (el.ndsChart) el.ndsChart.render();
        });
        NDS.onAttributeChange('html', ['dir'], renderAll);
        document.addEventListener('nds:language:change', renderAll);
    }

    function setupCharts() {
        setupDirObserver();
        // Every root, stamped or not: the instance backref is the truth. A re-render
        // that keeps the element but wipes its SVG (stamp and instance intact) gets
        // redrawn here; a cloned root (stamp, no instance) gets claimed.
        document.querySelectorAll('.nds-chart').forEach(el => {
            if (el.ndsChart) {
                if (!el.firstElementChild && !el.ndsChart._deferCount) el.ndsChart.render();
                return;
            }
            const config = readChartConfig(el);

            // Series, not type: the markup for a JS-created chart carries the type as a hint
            // and gets its data from NDS.Chart.create. Claimed here, it would show "No data"
            // and that create() would return this instance, its options ignored.
            if (config.series) {
                el.ndsChart = new NdsChart(el, config);
                el.setAttribute('data-nds-chart-initialized', '');
            }
        });
    }

    // The chart a markup element declares in its data-chart-* attributes.
    function readChartConfig(el) {
        const dataset = el.dataset;
        const config = tryParse(dataset.chartConfig) || {};
        if (dataset.chartType) config.type = dataset.chartType;
        if (dataset.chartSeries) config.series = tryParse(dataset.chartSeries) || config.series;
        if (dataset.chartLabels) config.labels = tryParse(dataset.chartLabels) || config.labels;
        return config;
    }

    function createChart(el, opts) {
        el = NDS.resolveElement(el);
        if (!el) return null;
        if (el.ndsChart) return el.ndsChart;
        // No options: the chart its markup declares, so destroy → create rebuilds it.
        if (!opts) {
            opts = readChartConfig(el);
            if (!opts.series) return null;
        }
        setupDirObserver();
        el.ndsChart = new NdsChart(el, opts);
        el.setAttribute('data-nds-chart-initialized', '');
        return el.ndsChart;
    }

    NDS.Chart = {
        init: setupCharts,
        create: createChart,
        destroy: (el) => NDS.resolveElement(el)?.ndsChart?.destroy(),
    };
})();
