---
layout: page
title: Status Section
hero_title: Status Section - Platforms Code Template
hero_description: A status section reports one outcome, such as a page that was not found or a request that went through
breadcrumb: [["Layout", "/components/?shelf=Layout"]]
lang: en
direction: ltr
since: "1.10.0"
updated: "2.3.0"
last_edit: "07/12/2026 - 03:26 PM"
---

<section id="status-overview" class="nds-content-section nds-doc-overview">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Overview</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

A status section is a content section or a hero section with the `nds-status-section` class. It stacks a feedback chip or an illustration, a title, a description and an action row in one centered column. It is a whole page: the page shows nothing else, apart from its hero, such as an error page or a final confirmation page. Content the page hides while the status shows does not count: a page can swap its form for a status section, as [Job Apply](../examples/job-apply) does. It is also the view a user cannot use: sign in first, no permission, or an item that is not found. It needs no JavaScript.

Pick another component when:

- the message sits inside a form or a region of the page: [Alert](../components/alert)
- the page shows the outcome with other content, such as a booking above its details: a status [Card](../components/card)
- a list or a cart has no items, even when it is all the page shows: [Empty](../components/empty)
- the status needs only an icon and a line of text: [Feedback Icons](../components/feedback)

</div>
  </div>
</section>

<section id="status-markup" class="nds-content-section nds-doc-markup nds-demo-section">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Markup</h2>
    </div>
    <div class="nds-section-body">
<script type="text/html" id="status-icon" data-canon data-preview="page" data-preview-height="fit" data-variants="status-variants-table">
<section class="nds-content-section nds-status-section" data-status="success">
  <div class="nds-section-wrapper">
    <div class="nds-section-icon">
      <span class="nds-feedback nds-ring">
        <span class="nds-feedback-icon">
          <i class="nds-icon" aria-hidden="true"></i>
        </span>
      </span>
    </div>
    <div class="nds-section-head">
      <h1 class="nds-section-title">Request submitted</h1>
      <p class="nds-section-description">We received your request. A confirmation message arrives within three working days.</p>
    </div>
    <div class="nds-section-action">
      <a href="#" class="nds-btn nds-primary">
        <span class="nds-label">Back to Home</span>
      </a>
    </div>
  </div>
</section>
</script>
<script type="text/html" id="status-image" data-canon>
<section class="nds-content-section nds-status-section">
  <div class="nds-section-wrapper">
    <div class="nds-section-image">
      <img src="../assets/img/404.svg" width="458" height="324" alt="">
    </div>
    <div class="nds-section-head">
      <h1 class="nds-section-title">Page not found</h1>
      <p class="nds-section-description">The page you are looking for was moved or does not exist.</p>
    </div>
    <div class="nds-section-action">
      <a href="#" class="nds-btn nds-primary">
        <span class="nds-label">Back to Home</span>
      </a>
    </div>
  </div>
</section>
</script>
<script type="text/html" id="status-second-action" data-canon>
<a href="#" class="nds-btn nds-secondary-outline">
  <i class="nds-icon nds-hgi-refresh" aria-hidden="true"></i>
  <span class="nds-label">Try Again</span>
</a>
</script>
    </div>
  </div>
</section>

<section id="status-variants" class="nds-content-section nds-doc-variants" hidden>
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Variants</h2>
    </div>
    <div class="nds-section-body" markdown="1">

| Group | Option | Markup | On element | Use |
|---|---|---|---|---|
| Structure | Icon (default) | — | — | A feedback chip above the title. Most outcome messages |
| Structure | Illustration (id: illustration) | canon `#status-image` | — | A page with its own artwork, such as the 404 page. It takes no status |
| Status | Success (default) (not: illustration) | — | `.nds-status-section` | The work completed. Green check mark |
| Status | Info (not: illustration) | `[data-status="info"]` | `.nds-status-section` | A plain notice. Blue "i" |
| Status | Warning (not: illustration) | `[data-status="warning"]` | `.nds-status-section` | The work needs attention. Yellow exclamation mark |
| Status | Error (not: illustration) | `[data-status="error"]` | `.nds-status-section` | The work failed. Red cross |
| Status | Critical (not: illustration) | `[data-status="critical"]` | `.nds-status-section` | A failure the user must act on now. Red exclamation mark |
| Status | Help (not: illustration) | `[data-status="help"]` | `.nds-status-section` | A pointer to help. The chip shows a question mark |
| Status | Loading (not: illustration) | `[data-status="loading"]` | `.nds-status-section` | The work is still running, such as a payment that waits for the bank. The chip turns into a spinner. Set the final status when the work ends |
| Chip | Outline | `.nds-outline` | `.nds-feedback` | The chip shows an outlined icon instead of a solid disc, with no ring |
| Second action | Second action | canon `#status-second-action` | `.nds-section-action` | A second way out beside the main one, such as Try Again |
{: #status-variants-table .nds-table .nds-responsive}

</div>
  </div>
</section>

<section id="status-features" class="nds-content-section nds-doc-features">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Built-in Features</h2>
    </div>
    <div class="nds-section-body">
      <ul class="nds-list nds-grid nds-flat nds-divided nds-horizontal">
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-text-align-center" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Centered Parts</span>
              <p class="nds-card-description">The section centers its parts with the same rules as a section with <code class="nds-inline-code lang-html">nds-center</code>. It needs no extra class.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-arrow-expand" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Height Fill</span>
              <p class="nds-card-description">In the page layout, the section grows to fill the height the other sections leave, and it centers its content in that height. A short message on its own page sits in the middle of the screen.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-align-box-middle-center" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Chip Size</span>
              <p class="nds-card-description">A feedback chip in the section is 56px wide, with no size class.</p>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</section>

<section id="status-practices" class="nds-content-section nds-doc-practices">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Best Practices</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- Put a status section in the [page layout](../layout/page-layout), as the only section after the page hero. When the page also shows other content, such as the details of a request, use a status [Card](../components/card) instead.
- On a page with tabs, a status section replaces the whole tabs section only when no tab can show its content, such as before sign-in. When one tab fails, put an [Alert](../components/alert) or [Empty](../components/empty) in its panel, so the user can still open the other tabs. A section never goes inside a tab panel.
- With no page hero, the title is the page heading: use `h1`. Below a page hero, use `h2`.
- Write the outcome in the title and what happens next in the description. Keep both short.
- Pick the status by meaning, not by color: `success` for work that completed, `error` for work that failed, `critical` for a failure the user must act on now, `warning` for work that needs attention, `info` for a plain notice.
- Use an illustration only on a page with its own artwork, and a chip everywhere else. Never use both.
- Put the feedback chip in `nds-section-icon` and an illustration in `nds-section-image`, both before the head.
- Give an illustration an empty `alt` when the title says the same thing.
- Give the user a way out in the action row: back to the home page, back to the service, or try again. Never ship a status page with no link.
- Make one action primary. A second action takes a secondary style.

</div>
  </div>
</section>

<section id="status-api" class="nds-content-section nds-doc-api">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">API</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Data Attributes
{: .nds-block-title}

| Attribute | Element | Effect |
|---|---|---|
| `data-status` | the `.nds-status-section` element | `success`, `info`, `warning`, `error`, `critical`, `help` or `loading`. Sets the icon and colors of the feedback chip inside the section; the title keeps its own color. The chip carries no status of its own. Leave it out on a section with an illustration |
{: .nds-table .nds-responsive}

### CSS Custom Properties
{: .nds-block-title}

| Property | Default | Controls |
|---|---|---|
| `--feedback-size` | `56px` | The diameter of the feedback chip. Set it in the `style` of the section or of the chip. See [Feedback Icons](../components/feedback) |
{: .nds-table .nds-responsive}

</div>
  </div>
</section>

<section id="status-related" class="nds-content-section nds-doc-related">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Related</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- [404 Template](../templates/404-template): a whole page with the illustration structure.

</div>
  </div>
</section>
