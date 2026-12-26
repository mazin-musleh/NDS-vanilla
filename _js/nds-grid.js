/* NDS.Grid — public surface
 * Rides: (none — base component)
 * Methods:
 *   NDS.Grid.init()                 watch every divided grid on the page
 *   NDS.Grid.refresh(el)            mark now, and watch a divided grid added after load — el or the grids inside it
 *   NDS.Grid.destroy(el)            stop watching, and take back the marks
 * Events:
 *   (none)
 * Hooks:
 *   .nds-last-row   written on the items of a divided grid's last visual row; the grid's row
 *                   lines read it
 * Gotchas:
 *   - Only a .nds-grid with .nds-divided, or a Drawer list in columns under .nds-drawer.nds-divided,
 *     is watched: a plain grid runs no script.
 *   - The rows are measured, not counted: a grid whose columns change with its width re-marks
 *     itself when its first shown item resizes.
 *   - An item hidden by Pagination ([hidden]) or Filter ([data-filtered]) is skipped: the last
 *     row is the last one on screen, re-marked when either attribute changes.
 */
// NDS Grid — the last visual row of a divided grid, which no selector can reach in an auto-fit grid
(() => {
    'use strict';

    const SELECTOR = '.nds-grid.nds-divided, .nds-drawer.nds-divided .nds-drawer-list.nds-grid';
    const ITEM_SELECTOR = SELECTOR.split(', ').map((grid) => `${grid} > *`).join(', ');
    const CLASS_NAME = 'nds-last-row';

    // Reads only; returns the class writes so the pooled ResizeObserver can
    // run every grid's reads before any write.
    function mark(grid) {
        const items = grid.children;
        if (!items.length) return;
        let first = items.length; // hidden/non-laid-out grid: no last row
        if (grid.offsetParent) {
            // offsetParent is null on an item that is not drawn (a hidden page or filtered-out item).
            let last = items.length - 1;
            while (last >= 0 && !items[last].offsetParent) last--;
            if (last >= 0) {
                const lastTop = items[last].offsetTop;
                first = last;
                for (let i = last - 1; i >= 0; i--) {
                    if (!items[i].offsetParent) continue;
                    // Items of one row overlap, also where the row centers them. 1px: both reads are rounded.
                    if (items[i].offsetTop < lastTop && items[i].offsetTop + items[i].offsetHeight - 1 <= lastTop) break;
                    first = i;
                }
            }
        }
        return () => { for (let i = 0; i < items.length; i++) items[i].classList.toggle(CLASS_NAME, i >= first); };
    }

    // Each grid marks itself from the ResizeObserver, which delivers after
    // layout: the offsetTop reads never force one, the first delivery is the
    // initial scan, and a grid that reflows (viewport resized, items added
    // or removed) re-marks on its own. A scheduled first scan (idle, DCL, after
    // the reveal paint) always raced the time-sliced inits and forced a
    // full-page layout (~1–2s on a table page at 6.6×).
    // The FIRST ITEM is observed, not the grid: the mark shrinks the grid (and
    // the last row's items) inside its own callback, the "ResizeObserver loop"
    // error. Rows depend only on column width and order, which the first item's
    // width tracks, and its content box never moves with the mark.
    // ponytail: fixed-width tracks (a consumer --_tracks) change columns without resizing it; observe the grid too if one needs it.
    // A grid that leaves the DOM releases its observer entry, else an SPA
    // that remounts grids retains every discarded one. Subscribed on the
    // first watch so a page without grids never starts the DOM bus for it.
    const offs = new WeakMap();
    let releasing = false;
    function unwatch(grid) { offs.get(grid)?.(); offs.delete(grid); }
    function rewatch(grid) { if (offs.has(grid)) { unwatch(grid); watch(grid); } }
    // No layout read: a hidden item measures 0 and never resizes again. A <template> is a framework's loop marker.
    const isHidden = (item) => item.hidden || item.hasAttribute('data-filtered') || item.matches('template, script, style')
        || (item.hasAttribute('data-hidden') && NDS.isBandHidden(item));
    function findFirstShown(grid) {
        for (const item of grid.children) if (!isHidden(item)) return item;
        return null;
    }
    function watch(grid) {
        if (offs.has(grid)) return;
        const first = findFirstShown(grid);
        // A grid in a section nobody has scrolled to marks once it draws (NDS.onElementResize).
        offs.set(grid, first ? NDS.onElementResize(first, () => mark(grid)) : () => {});
        if (releasing) return;
        releasing = true;
        NDS.onDomRemove(SELECTOR, (grids) => grids.forEach(unwatch));
        // A re-observed first item delivers again, so the grid re-marks in the observer without forcing layout.
        NDS.onChildrenChange(SELECTOR, (grids) => grids.forEach(rewatch));
        // A page turn or a filter changes which items are drawn without adding or removing any.
        NDS.onAttributeChange(ITEM_SELECTOR, ['hidden', 'data-filtered'], (items) => new Set(items.map((item) => item.parentElement)).forEach(rewatch));
    }

    // null for a reference that names nothing (a missed id, an emptied framework ref): never "every grid".
    const resolve = (ref) => (ref === undefined ? document : NDS.resolveElement(ref));

    function findGrids(container) {
        return container && container.matches?.(SELECTOR)
            ? [container]
            : (container || document).querySelectorAll(SELECTOR);
    }

    // Explicit re-scan (marks now, so the read may force layout) and the
    // registration path for grids added after load.
    function syncGrids(container) {
        if (!(container = resolve(container))) return;
        const grids = findGrids(container);
        for (let i = 0; i < grids.length; i++) { watch(grids[i]); const write = mark(grids[i]); if (write) write(); }
    }

    // Observe only — no reads at init: the observer's first delivery marks.
    function init() { const grids = findGrids(); for (let i = 0; i < grids.length; i++) watch(grids[i]); }

    // Stops watching and takes back the marks it wrote.
    function destroy(container) {
        if (!(container = resolve(container))) return;
        const grids = findGrids(container);
        for (let i = 0; i < grids.length; i++) {
            unwatch(grids[i]);
            for (const item of grids[i].children) item.classList.remove(CLASS_NAME);
        }
    }

    NDS.Grid = { init, refresh: syncGrids, destroy };
})();
