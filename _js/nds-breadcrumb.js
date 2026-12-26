/* NDS.Breadcrumb — public surface
 * Rides: nds-dropmenu (the overflow menu)
 * Methods:
 *   NDS.Breadcrumb.init()              scan + initialize .nds-breadcrumb-nav
 *   NDS.Breadcrumb.create(nav)          instance one breadcrumb — null when it has no items;
 *                                       the live one if started
 *   NDS.Breadcrumb.destroy(nav)         undo create()
 *   instance.destroy()                  drop the overflow menu, restore every level
 * Events:
 *   (none)
 * Hooks:
 *   (none — markup only: a .nds-breadcrumb-nav wrapping the .nds-breadcrumb list)
 * Gotchas:
 *   - Collapse is automatic above 5 items and the threshold is not configurable: first
 *     item, an overflow menu, then the last two.
 *   - The hidden levels are COPIED into the menu as plain links (href + text). Anything
 *     else inside those <li> elements does not travel.
 */
(function() {
    'use strict';

    // English defaults; the assets/i18n/{lang}.json pack overrides them.
    const strings = NDS.i18n.getStrings('breadcrumb', {
        more: 'More',
    });

    // The words' data-i18n marker, on the link or on the one element that holds all its text, so the copy
    // follows a language switch.
    function copyMarker(link, menuItem) {
        const marked = link.matches('[data-i18n]') ? link : link.querySelector('[data-i18n]');
        if (marked?.textContent.trim() !== link.textContent.trim()) return;
        ['data-i18n', 'data-i18n-vars'].forEach(name => {
            if (marked.hasAttribute(name)) menuItem.setAttribute(name, marked.getAttribute(name));
        });
    }

    class NdsBreadcrumb {
        constructor(breadcrumbNav) {
            this._breadcrumbNav = breadcrumbNav;
            this._breadcrumb = breadcrumbNav.querySelector('.nds-breadcrumb');
            this._items = Array.from(this._breadcrumb?.querySelectorAll('li') || []); // a framework may render the list later
            this._threshold = 5; // Collapse if more than 5 items

            if (this._items.length === 0) {
                console.warn('NDS Breadcrumb: No breadcrumb items found');
                return;
            }

            this._valid = true;
            // Here, not in the sweep, so create() also ends the skeleton and stops a second sweep.
            breadcrumbNav.ndsBreadcrumb = this;
            this.init();
            breadcrumbNav.setAttribute('data-nds-breadcrumb-initialized', 'true');
        }

        init() {
            if (this._items.length > this._threshold) {
                this._collapseBreadcrumb();
            }
        }

        _collapseBreadcrumb() {
            // Keep first item (Home) and last 2 items visible
            const firstItem = this._items[0];
            const lastTwoItems = this._items.slice(-2);
            const hiddenItems = this._items.slice(1, -2);

            // Create dropdown container using nds-dropmenu
            const dropdownContainer = this._buildDropdown(hiddenItems);

            this._breadcrumb.replaceChildren(firstItem, dropdownContainer, ...lastTwoItems);

            // Initialize only the newly created dropdown menu
            NDS.Dropmenu.create(dropdownContainer.querySelector('.nds-dropmenu'));
        }

        _buildDropdown(hiddenItems) {
            const ellipsisItem = document.createElement('li');
            ellipsisItem.className = 'nds-breadcrumb-ellipsis';

            // Create nds-dropmenu structure
            const dropmenu = document.createElement('div');
            dropmenu.className = 'nds-dropmenu';

            const button = document.createElement('button');
            button.type = 'button'; // else Enter in a form around the page presses it
            button.className = 'nds-btn nds-subtle nds-ellipsis nds-dropmenu-trigger';
            strings.set(button, 'aria-label', 'more');

            const menu = document.createElement('div');
            menu.className = 'nds-dropmenu-menu nds-breadcrumb-menu';
            NDS.aria.hidden(menu, true);

            const scroll = document.createElement('div');
            scroll.className = 'nds-dropmenu-scroll';
            menu.appendChild(scroll);

            // Add hidden items to dropdown menu
            hiddenItems.forEach(item => {
                const link = item.querySelector('a');
                if (link) {
                    const menuItem = document.createElement('a');
                    if (link.hasAttribute('href')) menuItem.href = link.href;
                    else menuItem.tabIndex = -1; // the menu's arrow keys must still reach it
                    menuItem.className = 'nds-btn nds-subtle nds-dropmenu-item';
                    menuItem.textContent = link.textContent;
                    copyMarker(link, menuItem);
                    scroll.appendChild(menuItem);
                }
            });

            dropmenu.appendChild(button);
            dropmenu.appendChild(menu);
            ellipsisItem.appendChild(dropmenu);

            return ellipsisItem;
        }

        destroy() {
            // Put back the original items: collapse detached the middle ones.
            const menu = this._breadcrumb.querySelector('.nds-breadcrumb-ellipsis .nds-dropmenu');
            menu?.ndsDropmenu?.destroy?.();
            this._breadcrumb.replaceChildren(...this._items);
            // The stamp stays: it is the CSS skeleton gate. Dropping the backref is what
            // lets a later init() or NDS.init.refresh() collapse it again.
            delete this._breadcrumbNav.ndsBreadcrumb;
        }
    }

    function setupBreadcrumbs() {
        const breadcrumbNavs = document.querySelectorAll('.nds-breadcrumb-nav');

        breadcrumbNavs.forEach(nav => {
            // Skip elements inside code examples
            if (nav.closest('code')) {
                return;
            }

            // Live is the backref, not the stamp: a destroyed breadcrumb keeps its stamp. Only a
            // valid construction sets the backref, so an empty one rendered late stays eligible.
            if (!nav.ndsBreadcrumb) new NdsBreadcrumb(nav);
        });
    }

    // Assigned at module eval so the loader's lazy stub resolves.
    NDS.Breadcrumb = {
        init: setupBreadcrumbs,
        create: (nav) => {
            nav = NDS.resolveElement(nav);
            if (!nav) return null;
            if (nav.ndsBreadcrumb) return nav.ndsBreadcrumb;
            const instance = new NdsBreadcrumb(nav);
            return instance._valid ? instance : null;
        },
        destroy: (nav) => NDS.resolveElement(nav)?.ndsBreadcrumb?.destroy(),
    };
})();
