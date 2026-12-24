---
layout: page
title: Tabs
hero_title: Tabs - Platforms Code Template
hero_description: Group related content into a single surface where users switch between views without leaving the page
breadcrumb: [["Components", "/components/?shelf=Components"]]
lang: en
direction: ltr
since: "1.0.0"
updated: "2.3.x"
last_edit: "24/12/2026 - 08:09 AM"
---

<section id="tabs-overview" class="nds-content-section nds-doc-overview">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Overview</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

Tabs show one panel of related content at a time. A tab set is `nds-tabs`: a list of `nds-tab` buttons and an `nds-tab-content` area with one `nds-tab-panel` for each tab. Tab one opens panel one, tab two opens panel two, and so on, by their order in the markup.

Pick another component when:

- the user must finish steps in order: [Stepper](../components/stepper)
- a few short views show the same data, such as a date range or a status filter: [Content Switcher](../components/content-switcher)
- the sections can all be open at once, one under another: [Accordion](../components/accordion)

</div>
  </div>
</section>

<section id="tabs-markup" class="nds-content-section nds-doc-markup nds-demo-section">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Markup</h2>
    </div>
    <div class="nds-section-body">
<script type="text/html" id="tabs-standard" data-canon data-variants="tabs-variants-table">
<div class="nds-tabs">
  <div class="nds-tab-list-container nds-scroll-more">
    <nav class="nds-tab-list nds-scroll-more-content" role="tablist" aria-label="Service details">
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="true" aria-controls="panel-overview" id="tab-overview" tabindex="0">
        <span class="nds-label">Overview</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="panel-requirements" id="tab-requirements" tabindex="-1">
        <span class="nds-label">Requirements</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="panel-fees" id="tab-fees" tabindex="-1">
        <span class="nds-label">Fees</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="panel-contact" id="tab-contact" tabindex="-1">
        <span class="nds-label">Contact</span>
      </button>
    </nav>
    <button type="button" class="nds-btn nds-subtle nds-tab nds-show-more" aria-label="Show more" data-i18n-aria-label="scroll-more.show_more">
      <i class="nds-icon nds-hgi-arrow-down-01" aria-hidden="true"></i>
    </button>
  </div>
  <div class="nds-tab-content">
    <div class="nds-tab-panel" role="tabpanel" id="panel-overview" aria-labelledby="tab-overview" tabindex="0">
      <p>Apply for the service online in three steps.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="panel-requirements" aria-labelledby="tab-requirements" tabindex="-1" hidden>
      <p>A valid national ID and a recent photo.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="panel-fees" aria-labelledby="tab-fees" tabindex="-1" hidden>
      <p>The service fee is 100 riyals, paid online.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="panel-contact" aria-labelledby="tab-contact" tabindex="-1" hidden>
      <p>Call 19911 from Sunday to Thursday.</p>
    </div>
  </div>
</div>
</script>
<script type="text/html" id="tabs-icons" data-canon>
<div class="nds-tabs">
  <div class="nds-tab-list-container nds-scroll-more">
    <nav class="nds-tab-list nds-scroll-more-content" role="tablist" aria-label="Account">
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="true" aria-controls="i-panel-overview" id="i-tab-overview" tabindex="0">
        <i class="nds-icon nds-hgi-home-01" aria-hidden="true"></i>
        <span class="nds-label">Overview</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="i-panel-documents" id="i-tab-documents" tabindex="-1">
        <i class="nds-icon nds-hgi-file-01" aria-hidden="true"></i>
        <span class="nds-label">Documents</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="i-panel-messages" id="i-tab-messages" tabindex="-1">
        <i class="hgi hgi-stroke hgi-mail-01" aria-hidden="true"></i>
        <span class="nds-label">Messages</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="i-panel-help" id="i-tab-help" tabindex="-1">
        <i class="hgi hgi-stroke hgi-help-circle" aria-hidden="true"></i>
        <span class="nds-label">Help</span>
      </button>
    </nav>
    <button type="button" class="nds-btn nds-subtle nds-tab nds-show-more" aria-label="Show more" data-i18n-aria-label="scroll-more.show_more">
      <i class="nds-icon nds-hgi-arrow-down-01" aria-hidden="true"></i>
    </button>
  </div>
  <div class="nds-tab-content">
    <div class="nds-tab-panel" role="tabpanel" id="i-panel-overview" aria-labelledby="i-tab-overview" tabindex="0">
      <p>Apply for the service online in three steps.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="i-panel-documents" aria-labelledby="i-tab-documents" tabindex="-1" hidden>
      <p>Upload the documents as PDF files.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="i-panel-messages" aria-labelledby="i-tab-messages" tabindex="-1" hidden>
      <p>You have no new messages.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="i-panel-help" aria-labelledby="i-tab-help" tabindex="-1" hidden>
      <p>Read the answers to common questions.</p>
    </div>
  </div>
</div>
</script>
<script type="text/html" id="tabs-many" data-canon>
<div class="nds-tabs">
  <div class="nds-tab-list-container nds-scroll-more">
    <nav class="nds-tab-list nds-scroll-more-content" role="tablist" aria-label="Service sections">
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="true" aria-controls="m-panel-overview" id="m-tab-overview" tabindex="0">
        <span class="nds-label">Overview</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="m-panel-requirements" id="m-tab-requirements" tabindex="-1">
        <span class="nds-label">Requirements</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="m-panel-fees" id="m-tab-fees" tabindex="-1">
        <span class="nds-label">Fees</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="m-panel-documents" id="m-tab-documents" tabindex="-1">
        <span class="nds-label">Documents</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="m-panel-appointments" id="m-tab-appointments" tabindex="-1">
        <span class="nds-label">Appointments</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="m-panel-messages" id="m-tab-messages" tabindex="-1">
        <span class="nds-label">Messages</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="m-panel-reports" id="m-tab-reports" tabindex="-1">
        <span class="nds-label">Reports</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="m-panel-service-centers" id="m-tab-service-centers" tabindex="-1">
        <span class="nds-label">Service centers</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="m-panel-payment-history" id="m-tab-payment-history" tabindex="-1">
        <span class="nds-label">Payment history</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="m-panel-notifications" id="m-tab-notifications" tabindex="-1">
        <span class="nds-label">Notifications</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="m-panel-feedback" id="m-tab-feedback" tabindex="-1">
        <span class="nds-label">Feedback</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="m-panel-help" id="m-tab-help" tabindex="-1">
        <span class="nds-label">Help</span>
      </button>
    </nav>
    <button type="button" class="nds-btn nds-subtle nds-tab nds-show-more" aria-label="Show more" data-i18n-aria-label="scroll-more.show_more">
      <i class="nds-icon nds-hgi-arrow-down-01" aria-hidden="true"></i>
    </button>
  </div>
  <div class="nds-tab-content">
    <div class="nds-tab-panel" role="tabpanel" id="m-panel-overview" aria-labelledby="m-tab-overview" tabindex="0">
      <p>Apply for the service online in three steps.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="m-panel-requirements" aria-labelledby="m-tab-requirements" tabindex="-1" hidden>
      <p>A valid national ID and a recent photo.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="m-panel-fees" aria-labelledby="m-tab-fees" tabindex="-1" hidden>
      <p>The service fee is 100 riyals, paid online.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="m-panel-documents" aria-labelledby="m-tab-documents" tabindex="-1" hidden>
      <p>Upload the documents as PDF files.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="m-panel-appointments" aria-labelledby="m-tab-appointments" tabindex="-1" hidden>
      <p>Book a visit to a service center.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="m-panel-messages" aria-labelledby="m-tab-messages" tabindex="-1" hidden>
      <p>You have no new messages.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="m-panel-reports" aria-labelledby="m-tab-reports" tabindex="-1" hidden>
      <p>Download your monthly reports.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="m-panel-service-centers" aria-labelledby="m-tab-service-centers" tabindex="-1" hidden>
      <p>Find the nearest service center.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="m-panel-payment-history" aria-labelledby="m-tab-payment-history" tabindex="-1" hidden>
      <p>See every payment you made.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="m-panel-notifications" aria-labelledby="m-tab-notifications" tabindex="-1" hidden>
      <p>Choose how we contact you.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="m-panel-feedback" aria-labelledby="m-tab-feedback" tabindex="-1" hidden>
      <p>Tell us how we can improve.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="m-panel-help" aria-labelledby="m-tab-help" tabindex="-1" hidden>
      <p>Read the answers to common questions.</p>
    </div>
  </div>
</div>
</script>
<script type="text/html" id="tabs-rail" data-canon>
<div class="nds-tabs nds-vertical nds-rail nds-divided">
  <div class="nds-tab-list-container nds-scroll-more">
    <nav class="nds-tab-list nds-scroll-more-content" role="tablist" aria-label="Messages">
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="true" aria-controls="r-panel-inbox" id="r-tab-inbox" tabindex="0" aria-label="Inbox (2)">
        <i class="nds-icon nds-hgi-mail-01" aria-hidden="true"><span class="nds-badge" data-count="2"></span></i>
        <span class="nds-label">Inbox</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="r-panel-sent" id="r-tab-sent" tabindex="-1">
        <i class="hgi hgi-stroke hgi-cursor-magic-selection-02" aria-hidden="true"></i>
        <span class="nds-label">Sent</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="r-panel-drafts" id="r-tab-drafts" tabindex="-1">
        <i class="hgi hgi-stroke hgi-license-draft" aria-hidden="true"></i>
        <span class="nds-label">Drafts</span>
      </button>
      <button type="button" class="nds-btn nds-subtle nds-tab" role="tab" aria-selected="false" aria-controls="r-panel-deleted" id="r-tab-deleted" tabindex="-1">
        <i class="nds-icon nds-hgi-delete-02" aria-hidden="true"></i>
        <span class="nds-label">Deleted</span>
      </button>
    </nav>
  </div>
  <div class="nds-tab-content">
    <div class="nds-tab-panel" role="tabpanel" id="r-panel-inbox" aria-labelledby="r-tab-inbox" tabindex="0">
      <p>Request 2026-118204 needs a clearer copy of your national ID. Upload it by 1 November.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="r-panel-sent" aria-labelledby="r-tab-sent" tabindex="-1" hidden>
      <p>You sent 3 messages this month.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="r-panel-drafts" aria-labelledby="r-tab-drafts" tabindex="-1" hidden>
      <p>You have no drafts.</p>
    </div>
    <div class="nds-tab-panel" role="tabpanel" id="r-panel-deleted" aria-labelledby="r-tab-deleted" tabindex="-1" hidden>
      <p>Deleted messages stay here for 30 days.</p>
    </div>
  </div>
</div>
</script>
    </div>
  </div>
</section>

<section id="tabs-variants" class="nds-content-section nds-doc-variants" hidden>
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Variants</h2>
    </div>
    <div class="nds-section-body" markdown="1">

The first tab is open in the markup: its `aria-selected` is `true`, and every other panel has `hidden`. Keep that state in your markup, so the right panel shows before the script runs. To open another tab first, give that tab `aria-selected="true"` and `tabindex="0"`, and remove `hidden` from its panel. Then set the first tab and panel like the others. The three Card rows of one option are one choice: add all three classes. The show-more button shows only when the tabs do not fit.

| Group | Option | Markup | On element | Use |
|---|---|---|---|---|
| Structure | Standard (default) | — | — | Text-only tabs |
| Structure | With icons | canon `#tabs-icons` | — | An icon before each label, for tabs that name distinct categories |
| Structure | Many tabs (hint: Scrolls when the tabs do not fit) | canon `#tabs-many` | — | More tabs than fit in one row. The row scrolls. The show-more button moves it on by about one screen width, and back to the start at the end |
| Structure | Rail (hint: Only the icons show on a phone) (id: rail) | canon `#tabs-rail` | — | Vertical tabs with an icon on each and a line beside them, for a short list beside content that needs the width, such as an inbox. Pick icons people know. On a phone the labels hide, the tabs turn square, and the panels get less padding at the sides. Screen readers still read each label. The open tab is filled |
| Layout | Horizontal (default) (not: rail) | — | — | Tabs in a row above the panels |
| Layout | Vertical (not: rail) | `.nds-vertical` | `.nds-tabs` | Tabs stacked beside the panels, for a long list or long labels. The open tab's bar runs beside it, and the list stays in view while the page scrolls |
| Size | SM | `.nds-sm` | `.nds-tabs` | 32px tabs with a small label |
| Size | MD (default) | — | — | 40px tabs. It needs no class |
| Size | LG | `.nds-lg` | `.nds-tabs` | 48px tabs, for a larger touch target |
| Card | None (default) | — | — | No container |
| Card | Whole set (hint: Tabs and panels in one card) | `.nds-card` | `.nds-tabs` | The tabs and the panels in one card, for a page area that already has a background |
| Card | Whole set (hint: Tabs and panels in one card) | `.nds-stroke` | `.nds-tabs` | The same: gives the card its border |
| Card | Whole set (hint: Tabs and panels in one card) | `.nds-shadow` | `.nds-tabs` | The same: gives the card its shadow |
| Card | Panel only (hint: Only the panels in a card) | `.nds-card` | `.nds-tab-content` | Only the panels in a card, under a plain tab row |
| Card | Panel only (hint: Only the panels in a card) | `.nds-stroke` | `.nds-tab-content` | The same: gives the card its border |
| Card | Panel only (hint: Only the panels in a card) | `.nds-shadow` | `.nds-tab-content` | The same: gives the card its shadow |
| Divided | None (default) | — | — | No line between the tabs and the panels |
| Divided | Divided (hint: A line between the tabs and the panels) (not: rail) | `.nds-divided` | `.nds-tabs` | A line between the tabs and the panels: under the row, or beside a vertical list |
| Divided | Lined (hint: A line under the tabs only, as wide as the tabs) (limit: 1 row width) | `.nds-lined` | `.nds-tabs:not(.nds-vertical)` | Horizontal only. A line under the tab row that ends after the last tab, instead of a divider across the full width. The row still scrolls when the tabs do not fit. Not with Center |
| Center | Center (limit: 1 row width) | `.nds-center` | `.nds-tab-list:not(.nds-vertical .nds-tab-list)` | Horizontal only. Centers a horizontal tab row while every tab fits. A row that scrolls starts at the edge |
| Loading | Loading | `.nds-loading` | `.nds-tabs` | Gray bars in place of the labels and the panel content while the data loads. On `.nds-tab-list` it bars the labels only |
{: #tabs-variants-table .nds-table .nds-responsive}

</div>
  </div>
</section>

<section id="tabs-features" class="nds-content-section nds-doc-features">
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
              <p class="nds-card-description">Every <code class="nds-inline-code lang-html">.nds-tabs</code> on the page starts by itself. Tab changes, the keys and the scroll need no call.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-keyboard" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Full Keyboard Navigation</span>
              <p class="nds-card-description">The arrow keys move between tabs, and left and right follow the reading direction. Home and End jump to the first and the last tab. Enter or Space opens the focused tab.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-mouse-scroll-01" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Overflow Scrolling</span>
              <p class="nds-card-description">A tab row that does not fit scrolls, with a fade at its edges. It takes a drag, the mouse wheel and a show-more button.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-layout-left" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Vertical Layout</span>
              <p class="nds-card-description"><code class="nds-inline-code lang-html">nds-vertical</code> stacks the tabs beside the panels, and the list stays in view while the page scrolls.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-loading-03" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Loading Skeleton</span>
              <p class="nds-card-description">Gray bars stand in for the labels and the open panel until the script starts, so the tab row is never bare. The panels marked <code class="nds-inline-code lang-html">hidden</code> stay hidden.</p>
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
              <span class="nds-card-title">High Contrast and Reduced Motion</span>
              <p class="nds-card-description">The open tab gets a border in high-contrast mode, and its line stays visible in Windows contrast themes. The transitions stop when the user prefers reduced motion.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-search-01" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Find in Page</span>
              <p class="nds-card-description">Ctrl+F finds text in a closed panel and opens its tab. A browser without this feature leaves closed panels out of the search. Closed panels use <code class="nds-inline-code lang-html">hidden="until-found"</code>: see <a href="../utilities/hidden">Hidden</a> for what it changes.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-notification-square" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Tab Change Events</span>
              <p class="nds-card-description">Every switch fires <code class="nds-inline-code lang-js">nds:tabs:change</code> with the new and the previous tab and panel.</p>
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
              <span class="nds-card-title">Programmatic Control</span>
              <p class="nds-card-description">Open a tab, read the open panel or remove the behavior through <code class="nds-inline-code lang-js">NDS.Tabs</code> or the element's <code class="nds-inline-code lang-js">ndsTabs</code> property.</p>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</section>

<section id="tabs-practices" class="nds-content-section nds-doc-practices">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Best Practices</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- Use tabs for related content that people read one part at a time, such as the details of a service, or to compare options without leaving the page.
- Leave content that fits on one page as one page. Tabs add a click to reach each part.
- Keep labels to one to three words. Long labels make the row scroll sooner.
- Aim for three to seven tabs. The row scrolls past that, but people may miss the hidden tabs.
- Put the tab people open most first. It opens when the page loads.
- Add icons only when the tabs name distinct categories, and leave them off long labels. Give each icon `aria-hidden="true"`.
- Pick Vertical when the labels must show at every width. Pick Rail when icons people know can stand in for the labels on a phone.
- To show a count on a tab with an icon, such as new messages, call `NDS.setBadge(tab, count)`. It draws the count on the icon and adds it to the tab's name ("Inbox (2)").
- Keep the tabs and the panels in the same order and the same number: tab one opens panel one.
- To keep the open tab in the address, as a hash route does, set `location.hash` on `nds:tabs:change`, and on `hashchange` open the matching tab with `el.ndsTabs.goTo(index)`. Each switch is then a history entry, so Back opens the tab before it. `history.replaceState` drops the entry, and Back leaves the page.
- Give the tab list an `aria-label`, and pair each tab and panel with `aria-controls` and `aria-labelledby`.
- Build a long panel from `nds-block` parts with `nds-block-title` headings, so it reads in sections.
- When one panel cannot show its content (not found, a failed load), put an [Alert](../components/alert) or [Empty](../components/empty) in it, never a [Status Section](../layout/status-section). The other tabs stay open to the user.
- When the tabs sit in a box with its own padding, such as a [Panel](../components/panel), a [Modal](../components/modal) or a card, add `nds-flush-inline` to each panel. The content then lines up with the rest of the box, not inset again.
- When a panel holds content with its own edge, such as a grid of cards, add a flush helper to each panel. `nds-flush-inline` lines the content up with the tab row, `nds-flush-block` removes the space above and below, and `nds-flush` removes both. See [Helper Classes](../utilities/helpers).

</div>
  </div>
</section>

<section id="tabs-api" class="nds-content-section nds-doc-api">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">API</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Data Attributes
{: .nds-block-title}

| Attribute | Element | Effect |
|---|---|---|
| `aria-selected="true"` | `.nds-tab` | Marks the tab that opens when the page loads. With none, the first tab opens |
| `data-state="loading"` | `.nds-tabs` or `.nds-tab-list` | The same as `nds-loading`, for a script that already sets states |
{: .nds-table .nds-responsive}

### CSS Custom Properties
{: .nds-block-title}

| Property | Default | Controls |
|---|---|---|
| `--btn-indicator-size` | `3px` | Thickness of the open tab's bar and of the divided line |
| `--tab-button-gap` | `var(--spacing-xs)` | Gap between a tab's icon and its label |
| `--tab-button-padding-block` | `0` | Padding above and below a tab's label |
| `--tab-button-padding-inline` | the button padding | Padding at the start and the end of a tab: 12px with `nds-sm`, 16px at MD, 20px with `nds-lg`. A Rail on a phone makes each tab square: 8px at MD |
| `--tab-panel-padding` | `var(--spacing-2xl)` | Padding of a panel on both axes. A card sets `0`, because the card holds the padding. Vertical tabs set 8px at the top, so the first line meets the first tab. A panel-only card keeps its own padding |
| `--tab-panel-padding-inline`, `--tab-panel-padding-block` | `--tab-panel-padding` | Padding of a panel on one axis. A Rail on a phone sets 8px at the sides |
| `--scroll-fade` | `48px` | Width of the fade at the edges of a tab row that scrolls. Set it on `.nds-scroll-more` |
{: .nds-table .nds-responsive}

### Tokens
{: .nds-block-title}

It reads these shared tokens. A change to one also changes other components: see [Tokens](../foundations/tokens).

Source: the `var()` reads in `_sass/components/_tabs.scss`.

{{ site.data.tokens.reads.tabs.html }}

### JavaScript
{: .nds-block-title}

The `NDS.Tabs` script loads after the page shows. Until it loads, each call loads it and returns a promise of the result, so `await` a call whose result you use.

The instance lives on the element as `ndsTabs`. It is there once the component starts: code that runs at page load waits for [`NDS.init.ready`](../core/init#instance-lookup). The same controller runs the [Content Switcher](../components/content-switcher).

| Method | Effect |
|---|---|
| `NDS.Tabs.init()` | Starts every `.nds-tabs` on the page that has not started yet |
| `NDS.Tabs.create(element)` | Starts one tab set and returns its instance, or the instance it already has. Returns `null` when the tab set has no tab list, tabs or panels |
| `NDS.Tabs.destroy(element)` | The same as `instance.destroy()` |
| `instance.goTo(index)` | Opens a tab by its position, from 0, and scrolls the tab row to it. A position with no tab or no panel does nothing |
| `instance.getActiveTabIndex()` | Returns the position of the open tab |
| `instance.getActiveTab()`, `instance.getActivePanel()` | Return the open tab and its panel |
| `instance.destroy()` | Removes the listeners. The markup stays as it is |
{: .nds-table .nds-responsive}

| Event | Fired on | Detail |
|---|---|---|
| `nds:tabs:change` | `.nds-tabs`, and it bubbles | `tabIndex`, `tab`, `panel`, `previousTab`, `previousPanel` |
{: .nds-table .nds-responsive}

<script type="text/html" id="tabs-js" data-canon data-lang="js">
var tabs = document.querySelector('#service-tabs');
tabs.addEventListener('nds:tabs:change', function (e) {
  console.log('Opened tab', e.detail.tabIndex);
});
tabs.ndsTabs.goTo(2);
</script>

The full API is in the banner of `_js/nds-tabs.js`.

</div>
  </div>
</section>

<section id="tabs-related" class="nds-content-section nds-doc-related">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Related</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- [Service Page Template](../templates/service-template): the sections of a service in tabs.
- [FAQ Template](../templates/faq-template): questions grouped by topic in tabs.
- [Academic Program](../examples/program): program details in tabs.
- [Support Inbox](../examples/support-inbox): a Rail beside the message list.
- [Content Switcher](../components/content-switcher): the same controller, drawn as one segmented control.
- [Scroll More](../components/scroll-more): the overflow scrolling of the tab row.

</div>
  </div>
</section>
