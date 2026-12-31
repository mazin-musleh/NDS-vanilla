---
layout: page
title: Drawer
hero_title: Drawer
hero_description: A vertical list of links and buttons, with submenus that open in place
breadcrumb: [["Components", "/components/?shelf=Components"]]
lang: en
direction: ltr
since: "1.0.0"
updated: "2.4.x"
last_edit: "31/12/2026 - 09:11 PM"
---

<section id="drawer-overview" class="nds-content-section nds-doc-overview">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Overview</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

A drawer is a vertical list of links and buttons. An item can hold a submenu: a nested list that opens in place under it. The same list also holds flat links, or notification rows with a title and a description, in one column or in columns. A search box above the list can filter a long menu.

Pick another component when:

- the list is the site's main navigation: [Main Navigation](../ui-shell/main-nav)
- the list is the site's main side menu, which collapses to a rail: [Side Menu](../ui-shell/sidemenu)
- the menu opens from one button, over the page: [Dropmenu](../components/dropmenu)
- each item opens a panel of content, not a list of links: [Accordion](../components/accordion)
- the surface slides in over the page: [Panels](../components/panel)

</div>
  </div>
</section>

<section id="drawer-markup" class="nds-content-section nds-doc-markup nds-demo-section">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Markup</h2>
    </div>
    <div class="nds-section-body">
<script type="text/html" id="drawer-nested" data-canon data-variants="drawer-variants-table">
<nav class="nds-drawer" aria-label="Service menu">
  <ul class="nds-drawer-list">
    <li>
      <a href="#" class="nds-btn nds-subtle nds-indicator">
        <span class="nds-featured-icon nds-sm">
          <i class="hgi hgi-stroke hgi-home-01" aria-hidden="true"></i>
        </span>
        <span class="nds-label">Dashboard</span>
      </a>
    </li>
    <li>
      <button type="button" class="nds-btn nds-subtle nds-menu-btn nds-indicator" aria-expanded="false">
        <span class="nds-featured-icon nds-sm">
          <i class="hgi hgi-stroke hgi-file-01" aria-hidden="true"></i>
        </span>
        <span class="nds-label">Requests</span>
      </button>
      <ul>
        <li>
          <button type="button" class="nds-btn nds-subtle nds-menu-btn nds-indicator" aria-expanded="false">
            <span class="nds-label">Licenses</span>
          </button>
          <ul>
            <li>
              <a href="#" class="nds-btn nds-subtle nds-indicator">
                <span class="nds-label">New license</span>
              </a>
            </li>
            <li data-state="active">
              <a href="#" class="nds-btn nds-subtle nds-indicator">
                <span class="nds-label">Renew a license</span>
              </a>
            </li>
          </ul>
        </li>
        <li>
          <a href="#" class="nds-btn nds-subtle nds-indicator">
            <span class="nds-label">Appointments</span>
          </a>
        </li>
      </ul>
    </li>
    <li>
      <button type="button" class="nds-btn nds-subtle nds-menu-btn nds-indicator" aria-expanded="false">
        <span class="nds-featured-icon nds-sm">
          <i class="hgi hgi-stroke hgi-settings-01" aria-hidden="true"></i>
        </span>
        <span class="nds-label">Settings</span>
      </button>
      <ul>
        <li>
          <a href="#" class="nds-btn nds-subtle nds-indicator">
            <span class="nds-label">Profile</span>
          </a>
        </li>
        <li>
          <a href="#" class="nds-btn nds-subtle nds-indicator">
            <span class="nds-label">Security</span>
          </a>
        </li>
      </ul>
    </li>
    <li>
      <a href="#" class="nds-btn nds-subtle nds-indicator">
        <span class="nds-featured-icon nds-sm">
          <i class="hgi hgi-stroke hgi-help-circle" aria-hidden="true"></i>
        </span>
        <span class="nds-label">Help</span>
      </a>
    </li>
  </ul>
</nav>
</script>
<script type="text/html" id="drawer-links" data-canon>
<nav class="nds-drawer" aria-label="Quick links">
  <ul class="nds-drawer-list">
    <li>
      <a href="#" class="nds-btn nds-subtle">
        <span class="nds-featured-icon nds-sm">
          <i class="hgi hgi-stroke hgi-link-02" aria-hidden="true"></i>
        </span>
        <span class="nds-label">Services portal</span>
        <i class="nds-icon nds-hgi-arrow-next-01" aria-hidden="true"></i>
      </a>
    </li>
    <li>
      <a href="#" class="nds-btn nds-subtle">
        <span class="nds-featured-icon nds-sm">
          <i class="hgi hgi-stroke hgi-link-02" aria-hidden="true"></i>
        </span>
        <span class="nds-label">Laws and regulations</span>
        <i class="nds-icon nds-hgi-arrow-next-01" aria-hidden="true"></i>
      </a>
    </li>
    <li>
      <a href="#" class="nds-btn nds-subtle">
        <span class="nds-featured-icon nds-sm">
          <i class="hgi hgi-stroke hgi-link-02" aria-hidden="true"></i>
        </span>
        <span class="nds-label">Open data</span>
        <i class="nds-icon nds-hgi-arrow-next-01" aria-hidden="true"></i>
      </a>
    </li>
    <li>
      <a href="#" class="nds-btn nds-subtle">
        <span class="nds-featured-icon nds-sm">
          <i class="hgi hgi-stroke hgi-link-02" aria-hidden="true"></i>
        </span>
        <span class="nds-label">Contact directory</span>
        <i class="nds-icon nds-hgi-arrow-next-01" aria-hidden="true"></i>
      </a>
    </li>
  </ul>
</nav>
</script>
<script type="text/html" id="drawer-rich" data-canon>
<nav class="nds-drawer" aria-label="Notifications">
  <ul class="nds-drawer-list">
    <li data-status="success">
      <a href="#" class="nds-btn nds-subtle">
        <span class="nds-featured-icon nds-sm">
          <i class="hgi hgi-stroke hgi-checkmark-circle-01" aria-hidden="true"></i>
        </span>
        <span class="nds-drawer-item">
          <span class="nds-drawer-item-head">
            <span class="nds-tag" data-status="success">
              <span class="nds-label">Approved</span>
            </span>
            <span class="nds-label">License approved</span>
          </span>
          <span class="nds-description">The licensing authority reviewed and approved your business license application.</span>
        </span>
      </a>
    </li>
    <li data-status="warning">
      <a href="#" class="nds-btn nds-subtle">
        <span class="nds-featured-icon nds-sm">
          <i class="hgi hgi-stroke hgi-alert-02" aria-hidden="true"></i>
        </span>
        <span class="nds-drawer-item">
          <span class="nds-drawer-item-head">
            <span class="nds-tag" data-status="warning">
              <span class="nds-label">Due</span>
            </span>
            <span class="nds-label">Payment overdue</span>
          </span>
          <span class="nds-description">The annual registration fee of 1,200 SAR is past due. Pay it to keep the service active.</span>
        </span>
      </a>
    </li>
    <li data-status="info">
      <a href="#" class="nds-btn nds-subtle">
        <span class="nds-featured-icon nds-sm">
          <i class="hgi hgi-stroke hgi-mail-01" aria-hidden="true"></i>
        </span>
        <span class="nds-drawer-item">
          <span class="nds-drawer-item-head">
            <span class="nds-tag" data-status="info">
              <span class="nds-label">New</span>
            </span>
            <span class="nds-label">New message</span>
          </span>
          <span class="nds-description">The Ministry of Commerce sent a message about your trade license renewal.</span>
        </span>
      </a>
    </li>
  </ul>
</nav>
</script>
<script type="text/html" id="drawer-scroll" data-canon>
<nav class="nds-drawer" aria-label="Service centers" style="--drawer-max-height: 200px;">
  <div class="nds-scroll-more">
    <ul class="nds-drawer-list nds-scroll-more-content">
      <li>
        <a href="#" class="nds-btn nds-subtle">
          <span class="nds-label">Riyadh</span>
        </a>
      </li>
      <li>
        <a href="#" class="nds-btn nds-subtle">
          <span class="nds-label">Jeddah</span>
        </a>
      </li>
      <li>
        <a href="#" class="nds-btn nds-subtle">
          <span class="nds-label">Makkah</span>
        </a>
      </li>
      <li>
        <a href="#" class="nds-btn nds-subtle">
          <span class="nds-label">Madinah</span>
        </a>
      </li>
      <li>
        <a href="#" class="nds-btn nds-subtle">
          <span class="nds-label">Dammam</span>
        </a>
      </li>
      <li>
        <a href="#" class="nds-btn nds-subtle">
          <span class="nds-label">Tabuk</span>
        </a>
      </li>
      <li>
        <a href="#" class="nds-btn nds-subtle">
          <span class="nds-label">Abha</span>
        </a>
      </li>
      <li>
        <a href="#" class="nds-btn nds-subtle">
          <span class="nds-label">Hail</span>
        </a>
      </li>
    </ul>
    <button type="button" class="nds-btn nds-subtle nds-md nds-show-more">
      <span class="nds-label" data-i18n="scroll-more.show_more">Show more</span>
      <i class="nds-icon nds-hgi-arrow-down-01" aria-hidden="true"></i>
    </button>
  </div>
</nav>
</script>
<script type="text/html" id="drawer-panel-rows" data-canon>
<div class="nds-drawer nds-divided">
  <ul class="nds-drawer-list" aria-label="Upcoming exams">
    <li>
      <button type="button" class="nds-btn nds-subtle" data-panel-toggle="drawer-exam-panel">
        <time class="nds-date-tile" datetime="2026-12-13"></time>
        <span class="nds-drawer-item">
          <span class="nds-drawer-item-head">
            <span class="nds-label">ACCT 301 · Managerial Accounting</span>
          </span>
          <span class="nds-meta">
            <span class="nds-meta-item">
              <i class="hgi hgi-stroke hgi-clock-01" aria-hidden="true"></i>
              9:00 – 11:00 AM
            </span>
            <span class="nds-meta-item">
              <i class="hgi hgi-stroke hgi-location-01" aria-hidden="true"></i>
              Exam Hall A-12
            </span>
          </span>
        </span>
      </button>
    </li>
    <li>
      <button type="button" class="nds-btn nds-subtle" data-panel-toggle="drawer-exam-panel">
        <time class="nds-date-tile" datetime="2026-12-14"></time>
        <span class="nds-drawer-item">
          <span class="nds-drawer-item-head">
            <span class="nds-label">FIN 320 · Corporate Finance</span>
          </span>
          <span class="nds-meta">
            <span class="nds-meta-item">
              <i class="hgi hgi-stroke hgi-clock-01" aria-hidden="true"></i>
              1:00 – 3:00 PM
            </span>
            <span class="nds-meta-item">
              <i class="hgi hgi-stroke hgi-location-01" aria-hidden="true"></i>
              Exam Hall B-04
            </span>
          </span>
        </span>
      </button>
    </li>
    <li>
      <button type="button" class="nds-btn nds-subtle" data-panel-toggle="drawer-exam-panel">
        <time class="nds-date-tile" datetime="2026-12-16"></time>
        <span class="nds-drawer-item">
          <span class="nds-drawer-item-head">
            <span class="nds-label">STAT 210 · Business Statistics</span>
          </span>
          <span class="nds-meta">
            <span class="nds-meta-item">
              <i class="hgi hgi-stroke hgi-clock-01" aria-hidden="true"></i>
              9:00 – 11:00 AM
            </span>
            <span class="nds-meta-item">
              <i class="hgi hgi-stroke hgi-location-01" aria-hidden="true"></i>
              Exam Hall A-07
            </span>
          </span>
        </span>
      </button>
    </li>
  </ul>
</div>
<dialog id="drawer-exam-panel" class="nds-panel" aria-label="Exam details">
  <div class="nds-panel-header">
    <div class="nds-panel-text">
      <span class="nds-panel-title">Exam details</span>
      <p class="nds-panel-description">The time, the hall and what to bring.</p>
    </div>
    <div class="nds-panel-action">
      <button type="button" class="nds-btn nds-subtle nds-icon-only" data-panel-close aria-label="Close panel" data-i18n-aria-label="panel.close_panel">
        <i class="nds-icon nds-hgi-cancel-01" aria-hidden="true"></i>
      </button>
    </div>
  </div>
  <div class="nds-panel-body">
    <p>Bring your student card. The hall opens 15 minutes before the exam.</p>
  </div>
</dialog>
</script>
    </div>
  </div>
</section>

<section id="drawer-variants" class="nds-content-section nds-doc-variants" hidden>
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Variants</h2>
    </div>
    <div class="nds-section-body" markdown="1">

The current page's `<li>` carries `data-state="active"`. Screen readers hear its link as the current page. To open a submenu at load, see `data-state="open"` under Data Attributes. Most options go on `.nds-drawer`; the On element column names the rest.

| Group | Option | Markup | On element | Use |
|---|---|---|---|---|
| Structure | Nested menu (default) | — | — | Items with submenus, for a side menu or a menu of service pages |
| Structure | Quick links | canon #drawer-links | — | A flat list of links, each with an arrow, for a side column or a card |
| Structure | Notifications | canon #drawer-rich | — | Rows with an icon, a tag, a title and a description line, for notifications or recent activity |
| Structure | Scrolling list | canon #drawer-scroll | — | A long list held to a set height, with a Show more button. Set the height with `--drawer-max-height` |
| Structure | Panel rows (hint: Each row opens one panel on the page) (id: panel-rows) | canon #drawer-panel-rows | — | Each row is a `<button>` that opens one [Panel](../components/panel) with `data-panel-toggle`, for details the user reads without leaving the page. Your script fills the panel from the row the user clicked. Here each row holds a Date Tile and a Meta line |
| Columns | Columns (hint: The rows in two columns) | `.nds-grid` | `.nds-drawer-list:not(:has(.nds-menu-btn))` | The rows in two columns on desktops and one on phones, as a [Grid](../layout/grid). The rows keep the drawer's spacing, and the columns take the grid's gap. With Divided, the last row draws no line. For flat links or notification rows, not a menu with submenus. Write all three |
| Columns | Columns (hint: The rows in two columns) | `--max-col: 2` | `.nds-drawer-list:not(:has(.nds-menu-btn))` | The rows in two columns on desktops and one on phones, as a [Grid](../layout/grid). The rows keep the drawer's spacing, and the columns take the grid's gap. With Divided, the last row draws no line. For flat links or notification rows, not a menu with submenus. Write all three |
| Columns | Columns (hint: The rows in two columns) | `--min-col: 1` | `.nds-drawer-list:not(:has(.nds-menu-btn))` | The rows in two columns on desktops and one on phones, as a [Grid](../layout/grid). The rows keep the drawer's spacing, and the columns take the grid's gap. With Divided, the last row draws no line. For flat links or notification rows, not a menu with submenus. Write all three |
| Size | MD (default) | — | — | For most lists |
| Size | LG | `.nds-lg` | `.nds-drawer` | Taller items and a deeper submenu indent, for a menu that is the page's main content |
| Indicator | Indicator (hint: A line beside the hovered or current row) | `.nds-indicator` | `.nds-drawer-list .nds-btn` | A line beside the row the pointer is on, and beside the current page's row. The menu writes it on every item, to show the current page. Leave it off a list of links or notices, where the row's fill shows the hover. Write it on each row's button |
| Indicator | Indicator (hint: A line beside the hovered or current row) | — | `.nds-drawer-list:not(:has(.nds-menu-btn))` | |
| Divided | Divided (not: panel-rows) | `.nds-divided` | `.nds-drawer` | A line between the top-level items. Use it when rows have two lines, such as a description or a date |
| Lined | Lined (hint: A line along each submenu shows its depth) | `.nds-lined` | `.nds-drawer:has(.nds-menu-btn)` | A vertical line along each submenu, which shows the depth of a long tree |
| Card | Card | `.nds-card` | `.nds-drawer` | A card background and rounded corners, so the drawer sits in a grid of cards |
| Stroke | Stroke | `.nds-stroke` | `.nds-drawer.nds-card` | A border around the card |
| Loading | Loading (hint: Skeleton placeholders while the data loads) | `.nds-loading` | `.nds-drawer` | Gray bars in place of the titles and descriptions, and fills in place of the icons, tags and date tiles, while the data loads. Remove the class when the data is in |
| Always open | Always open (hint: Several submenus stay open at once) | `[data-state~="always-open"]` | `.nds-drawer:has(.nds-menu-btn)` | Several submenus stay open at once. Without it, opening a submenu closes the open one next to it |
| Search | None (default) | — | — | No search box |
| Search | Darker (hint: A search box with a darker fill) | `[data-search]` | `.nds-drawer` | A search box that filters the items as the user types, with a darker fill and no border. For a long menu. `data-search="20"` adds it only at 20 items or more |
| Search | Lighter (hint: A search box with a light fill) | `[data-search]` | `.nds-drawer` | The search box with a light fill and no border, for a drawer on a white card. Write both attributes |
| Search | Lighter (hint: A search box with a light fill) | `[data-search-style="lighter"]` | `.nds-drawer` | |
| Search | Outline (hint: A search box with a border) | `[data-search]` | `.nds-drawer` | The search box with a border, the plain field look. Write both attributes |
| Search | Outline (hint: A search box with a border) | `[data-search-style="outline"]` | `.nds-drawer` | |
{: #drawer-variants-table .nds-table .nds-responsive}

</div>
  </div>
</section>

<section id="drawer-behavior" class="nds-content-section nds-doc-behavior">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Behavior</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Submenu Toggle
{: .nds-block-title}

An item opens its submenu when its toggle is a `<button>` or a link with `href="#"`. A link to a real page goes to that page on click, so a click does not open its submenu. That submenu opens only on the path to the active item, or when the markup opens it. Use a link when the parent item is also a page.

### One Open Branch
{: .nds-block-title}

By default, one submenu is open at each level. When a person opens a submenu, the open one next to it closes, so the tree stays short. The markup can open several submenus at load. They stay open until a person opens another submenu at the same level.

### Always Open
{: .nds-block-title}

`data-state="always-open"` on `.nds-drawer` lets each submenu open and close on its own, at every level. Submenus stay open until the person closes them. Pick it when people move between the branches of a tree and want to keep them in view.

### Narrow Rows
{: .nds-block-title}

A Notifications row measures its own width, not the screen. The tag floats at the end of the title's first line, and a long title wraps under it. Below 400px, a date tile with no size class steps down to SM, so the text keeps its room. A tile with `nds-sm` or `nds-lg` keeps its size.

### Scrolling List
{: .nds-block-title}

A [Scroll More](../components/scroll-more) wrapper around the list holds the drawer to `--drawer-max-height`. While the list overflows, its end fades and the Show more button shows. The button scrolls the list. At the end, it turns to scroll back up.

### Search
{: .nds-block-title}

`data-search` adds a search box above the list. The list filters as the user types: an item stays when its label matches, and each submenu with a match opens. A match on a submenu's own label keeps every item under it. A message shows when nothing matches. When the box is cleared, the submenus that were open before the search open again, and the rest close. If the current page changed during the search, the submenus above it stay open too. The search ignores case and accents, as the [Dropmenu](../components/dropmenu) search does. `data-search-style` picks the box's field style from [Forms](../components/form): darker (the default), lighter or outline.

</div>
  </div>
</section>

<section id="drawer-features" class="nds-content-section nds-doc-features">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Built-in Features</h2>
    </div>
    <div class="nds-section-body">
      <ul class="nds-list nds-grid nds-flat nds-divided nds-horizontal">
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-plug-socket" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Auto-initialization</span>
              <p class="nds-card-description">Every drawer on the page starts by itself. The script finds each item with a submenu and gives its toggle an arrow.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-layers-01" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Accordion Submenus</span>
              <p class="nds-card-description">Submenus slide open and closed. They nest to any depth, and each level works the same way.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-cursor-move-02" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Active Path</span>
              <p class="nds-card-description">The item marked <code class="nds-inline-code lang-html">data-state="active"</code> shows the line beside it, and every submenu above it opens. This happens before the page shows, so people land with the current page in view.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-inbox" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Empty State</span>
              <p class="nds-card-description">A list that can run out of items takes <code class="nds-inline-code lang-html">nds-empty</code>. The <a href="../components/empty">Empty</a> component shows a placeholder while the list holds no items, and removes it when one arrives.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-access" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Screen Readers</span>
              <p class="nds-card-description">The script keeps <code class="nds-inline-code lang-html">aria-expanded</code> on each toggle in step with its submenu.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-api" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">JavaScript API</span>
              <p class="nds-card-description">Open or close a submenu from code, start and stop a drawer, and listen for an event when a submenu has opened or closed.</p>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</section>

<section id="drawer-practices" class="nds-content-section nds-doc-practices">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Best Practices</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- Give the `<nav>` an `aria-label` that names the menu. A page often has more than one `nav`, and the label tells them apart.
- Put `data-state="active"` only on the current page's `<li>`, never on the items above it.
- Use `nds-indicator` on the items of a menu, where it marks the current page. Leave it off a list of links, notices or dated rows.
- Use a `<button type="button">` for an item that only opens a submenu.
- Keep trees to two or three levels. A deeper tree is hard to scan, and often means the section should be split into pages.
- Keep labels short. A label wraps to a new line when it is too long.
- In a Notifications row, put `data-status` on the `<li>` and on the tag. The status on the `<li>` colors the icon. The tag does not take it from the `<li>`.
- Leave the size class off the tag in a Notifications row. The drawer makes it XS, so it leaves the title its room.
- Leave `nds-truncate` off the title in a Notifications row. A cut title cannot wrap under the tag, so it shows less text.
- Add search to a menu of about 20 items or more. Use `data-search="20"` when the item count changes, so a short menu gets no box.
- Use Divided when rows have two lines. Leave it off a list of short links, where the lines only add noise.
- For rows in columns, put `nds-grid` on the list and set the columns as on a [Grid](../layout/grid). Keep `nds-divided` on the drawer: the last row draws no line.
- Make a row a `<button>` when it opens a panel or a modal on the page, and an `<a>` when it opens a page.
- After you add a drawer to the page, call `NDS.Drawer.init()`. After you change the items of a drawer that started, call `NDS.Drawer.destroy(drawer)`, then `NDS.Drawer.create(drawer)`.

</div>
  </div>
</section>

<section id="drawer-api" class="nds-content-section nds-doc-api">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">API</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Other Classes
{: .nds-block-title}

| Class | Element | Effect |
|---|---|---|
| `nds-grid` | `.nds-drawer-list` | Lays the rows out in columns, with the [Grid](../layout/grid) knobs. The rows keep `--drawer-gap`, and the columns take the grid's gap. On a divided drawer, the Grid script marks the last row, which draws no line |
| `nds-fit` | `.nds-drawer` inside `.nds-grid` | The drawer fills the height of its grid row, and the items share the height. Use it with `nds-card` to match the cards next to it. It has no effect outside `.nds-grid` |
| `nds-oncolor` | `.nds-drawer` | Lighter divider lines, for a drawer on a colored surface. Its buttons take the on-color look too. Inside an on-color area (`data-theme="dark oncolor"`), the drawer already takes this look: skip the class |
| `nds-divided` | a submenu `<ul>` | A line between the items of that submenu |
| `nds-empty` | `.nds-drawer-list` | Shows a placeholder while the list holds no items. Set the text and the icon with `data-empty-message` and `data-empty-icon`. See [Empty](../components/empty) |
| `nds-truncate` | `.nds-label` | Cuts the label to the number of lines in `--drawer-truncate`, with an ellipsis |
| `nds-loading` | `.nds-drawer` | Shows gray placeholders in place of the content while the data loads. Remove it when the data is in |
{: .nds-table .nds-responsive}

### Data Attributes
{: .nds-block-title}

| Attribute | Element | Effect |
|---|---|---|
| `data-state="always-open"` | `.nds-drawer` | Each submenu opens and closes on its own, at every level. Without it, opening a submenu closes the open one beside it |
| `data-search` | `.nds-drawer` | Adds a search box above the list. A number, such as `data-search="20"`, adds it only when the drawer has that many items or more |
| `data-search-empty` | `.nds-drawer` | The text shown when nothing matches. The default is "No results" |
| `data-search-style` | `.nds-drawer` | The search box's field style: `darker` (the default), `lighter` or `outline`, as the Forms field styles |
| `data-state="active"` | `<li>` | Marks the current page. Its line shows, and every submenu above it opens at load. A closed submenu above it keeps its button marked. The script writes `aria-current="page"` on the `<li>`'s link and moves it with the mark. It keeps an `aria-current` you wrote |
| `data-state="open"` | `<li>` and its submenu `<ul>` | Opens the submenu at load, before the script runs. Set it on both, with `aria-expanded="true"` on the toggle button. The script keeps it in step: `opening` and `closing` during the slide, `open` while the submenu is open |
| `data-state="active current"` | A submenu's toggle button | The script sets `active` while the submenu is open, or while it holds the current page. It adds `current` while it holds the current page, which gives the mark the primary color, a lighter primary in dark mode and on color. Leave both to the script |
| `data-status` | `<li>` | `success`, `info`, `warning`, `error` or `neutral`. Colors the featured icon in the row |
| `data-search-value` | `<li>` | More words the item is found by, such as its name in another language |
{: .nds-table .nds-responsive}

### CSS Custom Properties
{: .nds-block-title}

Set them on `.nds-drawer`, in its `style` attribute.

| Property | Default | Controls |
|---|---|---|
| `--drawer-gap` | `0px` | Space between the items |
| `--drawer-indent` | `var(--spacing-xl)`, `var(--spacing-2xl)` with `nds-lg` | Indent of each submenu |
| `--drawer-divider` | `var(--divider-color)` | Color of the `nds-divided` and `nds-lined` lines |
| `--drawer-indicator` | `transparent` | Color of the line on submenu items that are not active or hovered |
| `--drawer-indicator-width` | `5px` | Width of the line beside each item |
| `--drawer-lined-width` | `1px` | Width of the `nds-lined` line |
| `--drawer-lined-block` | `0px` | Space cut from the top and the bottom of the `nds-lined` line |
| `--drawer-truncate` | `1` | Number of lines a `nds-truncate` label shows |
| `--drawer-transition` | `var(--nds-transition)` | Timing of the submenu slide |
| `--drawer-max-height` | `400px` | Height limit of a Scrolling list |
| `--drawer-btn-height` | `fit-content`, `100%` with `nds-fit` | Height of each item |
| `--drawer-btn-gap` | `var(--spacing-md)` | Space between the icon, the label and the end of each item |
{: .nds-table .nds-responsive}

### Tokens
{: .nds-block-title}

It reads these shared tokens. A change to one also changes other components: see [Tokens](../foundations/tokens).

Source: the `var()` reads in `_sass/components/_drawer.scss`.

{{ site.data.tokens.reads.drawer.html }}

### JavaScript
{: .nds-block-title}

| Method | Effect |
|---|---|
| `NDS.Drawer.init()` | Starts every drawer on the page that has not started yet |
| `NDS.Drawer.create(drawer)` | Starts one drawer. It does nothing on a drawer that has started |
| `NDS.Drawer.toggle(button)` | Opens or closes the submenu of this toggle button. Pass the button, not the `<li>` |
| `NDS.Drawer.destroy(drawer)` | Removes the listeners. The markup and the open submenus stay as they are |
{: .nds-table .nds-responsive}

| Event | Fired on | Detail |
|---|---|---|
| `nds:drawer:shown` | `.nds-drawer`, after a submenu opens, and it bubbles | `item` (the `<li>`), `drawer` |
| `nds:drawer:hidden` | `.nds-drawer`, after a submenu closes, and it bubbles | `item` (the `<li>`), `drawer` |
{: .nds-table .nds-responsive}

The events fire when a person or `toggle()` opens or closes a submenu. They do not fire for the submenus that open at load, or for the submenus a search opens and closes.

<script type="text/html" id="drawer-api-js" data-canon data-lang="js">
var drawer = document.querySelector('.nds-drawer');
drawer.addEventListener('nds:drawer:shown', function (e) {
  console.log('Opened', e.detail.item);
});
NDS.Drawer.toggle(drawer.querySelector('.nds-menu-btn'));
</script>

The full API is in the banner of `_js/nds-drawer.js`.

</div>
  </div>
</section>

<section id="drawer-related" class="nds-content-section nds-doc-related">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Related</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- [Table of Contents](../components/toc): holds a lined drawer that the script fills from the page's headings.
- [Side Menu](../ui-shell/sidemenu): the site's side menu is a divided, lined drawer.
- [Main Navigation](../ui-shell/main-nav): the notifications menu uses Notifications rows in a Scrolling list.
- [Content template](../templates/content-template): uses a lined drawer as the page's table of contents.

</div>
  </div>
</section>
