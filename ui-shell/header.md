---
layout: page
title: Header
hero_title: Header - Platforms Code Template
hero_description: The top of every page, which holds the top bar, the digital stamp panel and the main navigation.
breadcrumb: [["UI Shell", "/components/?shelf=UI%20Shell"]]
lang: en
direction: ltr
since: "1.0.0"
updated: "2.3.0"
last_edit: "12/12/2026 - 02:43 AM"
---

<section id="header-overview" class="nds-content-section nds-doc-overview">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Overview</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

The header holds three parts: the top bar, the digital stamp panel and the main navigation. It draws no box of its own. `header` has `display: contents`, so its parts sit in the page as if the header were not there.

The links at the end of the page belong in the [Footer](../ui-shell/footer), and the links inside one section in the [Side Menu](../ui-shell/sidemenu).

</div>
  </div>
</section>

<section id="header-markup" class="nds-content-section nds-doc-markup nds-demo-section">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Usage</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

The code shows the outer element of each part. Copy each part whole from its own page.

<script type="text/html" id="header-canon" data-canon data-preview="none">
<header>
  <div class="nds-topbar nds-content-wrapper" role="region" aria-label="Top bar utilities" data-i18n-aria-label="topbar.top_bar_utilities">
    <!-- The stamp tab, today's date, the time or the weather, and the dark mode button: ../ui-shell/topbar -->
  </div>
  <div id="nds-digital-stamp" class="nds-topbar-expander" role="region" aria-label="Digital government stamp" data-i18n-aria-label="digital-stamp.label" hidden>
    <!-- The stamp: ../ui-shell/digital-stamp -->
  </div>
  <nav class="nds-main-nav nds-content-wrapper" id="nds-main-nav" aria-label="Primary navigation" data-i18n-aria-label="main-nav.primary_navigation">
    <!-- The brand, the links and the actions: ../ui-shell/main-nav -->
  </nav>
</header>
</script>

To put the header over the hero, write `over-hero` in its `data-theme`. Add `dark` over a dark photo, video or color, as here. [Over a Hero](#header-behavior) says what changes.

<script type="text/html" id="header-over-hero" data-canon data-preview="none">
<header data-theme="dark over-hero">
  <!-- The top bar, the stamp panel and the main nav, as above -->
</header>
</script>

</div>
  </div>
</section>

<section id="header-parts" class="nds-content-section nds-doc-parts">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Parts</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

| Part | Holds | Required |
|---|---|---|
| `header` | The three parts below | Yes |
| `.nds-topbar` | The top bar: the stamp tab, today's date, the time or the weather, and the dark mode button. See [Top Bar](../ui-shell/topbar) | Yes, on a government site |
| `#nds-digital-stamp` | The stamp, a top bar expander right after the top bar. The stamp tab opens it. See [Digital Stamp](../ui-shell/digital-stamp) | Yes, with the stamp tab |
| `nav.nds-main-nav` | The main navigation: the brand, the links, the dropdowns and the actions. See [Main Navigation](../ui-shell/main-nav) | Yes |
{: .nds-table .nds-responsive}

</div>
  </div>
</section>

<section id="header-behavior" class="nds-content-section nds-doc-behavior">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Behavior</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Over a Hero

At the top of the page, the top bar and the main navigation are see-through over the first `.nds-hero-section`. The hero moves up under them and grows by their height, so its content keeps its place. With `dark`, the bars have light text, and a dark fade at the top of the photo or video sits behind them.

The bars turn solid when the page scrolls, or when the stamp panel or a navigation menu opens. The solid bars take the page's theme: the script removes `dark` from `data-theme`, and writes it back at the top of the page. A header written without `dark` stays light.

The background fades in when the page scrolls, and changes at once when a panel opens. A page with no `.nds-hero-section`, such as one with a hero of your own markup, gets solid bars from the start, and nothing moves under them. A header with no top bar works the same, with the hero under the main navigation alone.

</div>
  </div>
</section>

<section id="header-features" class="nds-content-section nds-doc-features">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Built-in Features</h2>
    </div>
    <div class="nds-section-body">
      <ul class="nds-list nds-grid nds-flat nds-divided nds-horizontal">
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-pin" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Sticky Navigation</span>
              <p class="nds-card-description">The main navigation sticks to the top of the screen while the page scrolls, and the top bar scrolls away. The navigation sticks inside <code class="nds-inline-code lang-html">body</code>, not inside the header, because the header has no box.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-cancel-circle" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">One Panel at a Time</span>
              <p class="nds-card-description">The stamp panel and the main navigation's menu close each other. When one opens, the other closes.</p>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</section>

<section id="header-practices" class="nds-content-section nds-doc-practices">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Best Practices</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- Style the parts, not the header. Background, padding, borders and the sticky position go on `.nds-topbar` and `.nds-main-nav`. Rules on `header` render nothing.
- The `display: contents` rule hits every `header` element on the page, such as an article header in your own markup. Put that header's styles on a child element, or use a `div`.
- Use one header per page: the first element in `body` after the skip link. See [Page Layout](../layout/page-layout).
- Keep the parts in the order of the Parts table. The stamp panel opens right below the top bar, and the main navigation comes last.
- Leave the header out of a minimal page, such as sign in or a one-time code. See [Page Layout](../layout/page-layout).
- Write `dark over-hero` over a dark photo, video or color, and `over-hero` alone over a light hero. Light text on a light hero is hard to read.
- Write `dark` in the markup. The page then loads with light text before the script runs.
- Over a hero, the top bar and the main navigation paint their color on `::before`, which fades in and out. Style that layer to change the color or add a blur, and put your own decoration on `::after`.

</div>
  </div>
</section>

<section id="header-api" class="nds-content-section nds-doc-api">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">API</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Data Attributes
{: .nds-block-title}

| Attribute | Element | Effect |
|---|---|---|
| `data-theme="over-hero"` | `header` | Puts the header over the hero. Add `dark` for light text over a dark hero: the script removes `dark` when the bars turn solid, and writes it back at the top of the page |
| `data-over-hero-solid` | `header` | The script sets `scroll` when the page scrolls or has no hero, and `open` while the stamp panel, a navigation menu or the navigation drawer is open. It removes it at the top of the page with nothing open |
{: .nds-table .nds-responsive}

</div>
  </div>
</section>

<section id="header-related" class="nds-content-section nds-doc-related">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Related</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- [Top Bar](../ui-shell/topbar) and [Main Navigation](../ui-shell/main-nav): the parts of the header, with their options and APIs.
- [Page Layout](../layout/page-layout): where the header sits in `body`, and the page shapes without one.
- [Home Page Template](../templates/home-template): the header in a complete page.
- [Footer](../ui-shell/footer): the other end of the page shell.

</div>
  </div>
</section>
