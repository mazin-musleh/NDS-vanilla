---
layout: page
title: Scroll More
hero_title: Scroll More - Platforms Code Template
hero_description: A general-purpose overflow wrapper that auto-detects its scroll axis, fades the edges of clipped content, and shows a sticky button to paginate through the rest.
breadcrumb: [["Components", "/components/?shelf=Components"]]
lang: en
direction: ltr
since: "1.0.0"
updated: "2.3.x"
last_edit: "25/12/2026 - 12:42 AM"
---

<section id="scroll-more-overview" class="nds-content-section nds-doc-overview">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Overview</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

Scroll More fits long content into a set height or width. The wrapper is `nds-scroll-more`, and the part that scrolls is `nds-scroll-more-content`. When the content does not fit, its edges fade, and an optional `nds-show-more` button moves it on one page at a time. The script finds the scroll direction by itself.

Pick another component when:

- the items are tabs: [Tabs](../components/tabs), which scroll their own tab row
- a "Show all" button is enough and paging is not needed: [Expandable Content](../utilities/expandable)
- the content is a menu with levels: [Drawer](../components/drawer)

</div>
  </div>
</section>

<section id="scroll-more-markup" class="nds-content-section nds-doc-markup nds-demo-section">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Markup</h2>
    </div>
    <div class="nds-section-body">
<script type="text/html" id="sm-list" data-canon data-variants="sm-variants-table">
<div class="nds-scroll-more nds-fit">
  <ul class="nds-scroll-more-content">
    <li>Riyadh</li>
    <li>Jeddah</li>
    <li>Makkah</li>
    <li>Madinah</li>
    <li>Dammam</li>
    <li>Khobar</li>
    <li>Taif</li>
    <li>Tabuk</li>
    <li>Abha</li>
    <li>Buraydah</li>
    <li>Khamis Mushait</li>
    <li>Hail</li>
  </ul>
  <button type="button" class="nds-btn nds-subtle nds-md nds-show-more">
    <span class="nds-label" data-i18n="scroll-more.show_more">Show more</span>
    <i class="nds-icon nds-hgi-arrow-down-01" aria-hidden="true"></i>
  </button>
</div>
</script>
<script type="text/html" id="sm-row" data-canon>
<div class="nds-scroll-more" style="--scroll-max-width: 480px;">
  <div class="nds-scroll-more-content nds-flex nds-middle">
    <button type="button" class="nds-btn nds-subtle nds-sm"><span class="nds-label">All</span></button>
    <button type="button" class="nds-btn nds-subtle nds-sm"><span class="nds-label">Healthcare</span></button>
    <button type="button" class="nds-btn nds-subtle nds-sm"><span class="nds-label">Education</span></button>
    <button type="button" class="nds-btn nds-subtle nds-sm"><span class="nds-label">Transport</span></button>
    <button type="button" class="nds-btn nds-subtle nds-sm"><span class="nds-label">Housing</span></button>
    <button type="button" class="nds-btn nds-subtle nds-sm"><span class="nds-label">Employment</span></button>
    <button type="button" class="nds-btn nds-subtle nds-sm"><span class="nds-label">Social support</span></button>
    <button type="button" class="nds-btn nds-subtle nds-sm"><span class="nds-label">Justice</span></button>
    <button type="button" class="nds-btn nds-subtle nds-sm"><span class="nds-label">Business</span></button>
    <button type="button" class="nds-btn nds-subtle nds-sm"><span class="nds-label">Tourism</span></button>
    <button type="button" class="nds-btn nds-subtle nds-sm"><span class="nds-label">Culture</span></button>
    <button type="button" class="nds-btn nds-subtle nds-sm"><span class="nds-label">Sports</span></button>
  </div>
  <button type="button" class="nds-btn nds-subtle nds-md nds-show-more" aria-label="Show more" data-i18n-aria-label="scroll-more.show_more">
    <i class="nds-icon nds-hgi-arrow-down-01" aria-hidden="true"></i>
  </button>
</div>
</script>
<script type="text/html" id="sm-cards" data-canon>
<div class="nds-scroll-more">
  <ul class="nds-list nds-scroll-more-content nds-grid nds-stroke" style="--max-col: 6; --min-width: 280px;">
    <li class="nds-card">
      <div class="nds-card-content">
        <div class="nds-card-text">
          <span class="nds-card-title">Renew a passport</span>
          <p class="nds-card-description">Renew it online before it expires.</p>
        </div>
      </div>
    </li>
    <li class="nds-card">
      <div class="nds-card-content">
        <div class="nds-card-text">
          <span class="nds-card-title">Book an appointment</span>
          <p class="nds-card-description">Pick a time at the nearest service center.</p>
        </div>
      </div>
    </li>
    <li class="nds-card">
      <div class="nds-card-content">
        <div class="nds-card-text">
          <span class="nds-card-title">Pay a fine</span>
          <p class="nds-card-description">See your traffic fines and pay them.</p>
        </div>
      </div>
    </li>
    <li class="nds-card">
      <div class="nds-card-content">
        <div class="nds-card-text">
          <span class="nds-card-title">Register a business</span>
          <p class="nds-card-description">Get a commercial registration in one day.</p>
        </div>
      </div>
    </li>
    <li class="nds-card">
      <div class="nds-card-content">
        <div class="nds-card-text">
          <span class="nds-card-title">Apply for housing</span>
          <p class="nds-card-description">Check your eligibility for housing support.</p>
        </div>
      </div>
    </li>
    <li class="nds-card">
      <div class="nds-card-content">
        <div class="nds-card-text">
          <span class="nds-card-title">Report an issue</span>
          <p class="nds-card-description">Tell us about a problem with a service.</p>
        </div>
      </div>
    </li>
  </ul>
  <button type="button" class="nds-btn nds-subtle nds-md nds-show-more">
    <span class="nds-label" data-i18n="scroll-more.show_more">Show more</span>
    <i class="nds-icon nds-hgi-arrow-down-01" aria-hidden="true"></i>
  </button>
</div>
</script>
<script type="text/html" id="sm-grid" data-canon>
<ul class="nds-list nds-grid nds-stroke" style="--max-col: 2; --min-col: 1;">
  <li class="nds-card">
    <div class="nds-card-content">
      <div class="nds-card-text">
        <span class="nds-card-title">Main office</span>
        <p class="nds-card-description">Visit us or get in touch.</p>
      </div>
      <dl class="nds-definition-list">
        <div class="nds-definition-item">
          <dt>
            <i class="hgi hgi-stroke hgi-clock-01" aria-hidden="true"></i>
            <span class="nds-label">Hours</span>
          </dt>
          <dd>Sunday to Thursday, 8 AM to 3 PM</dd>
        </div>
        <div class="nds-definition-item">
          <dt>
            <i class="hgi hgi-stroke hgi-call" aria-hidden="true"></i>
            <span class="nds-label">Phone</span>
          </dt>
          <dd>920 000 000</dd>
        </div>
        <div class="nds-definition-item">
          <dt>
            <i class="hgi hgi-stroke hgi-location-01" aria-hidden="true"></i>
            <span class="nds-label">Address</span>
          </dt>
          <dd>King Fahd Road, Riyadh</dd>
        </div>
        <div class="nds-definition-item">
          <dt>
            <i class="hgi hgi-stroke hgi-mail-01" aria-hidden="true"></i>
            <span class="nds-label">Email</span>
          </dt>
          <dd>info@example.gov.sa</dd>
        </div>
        <div class="nds-definition-item">
          <dt>
            <i class="hgi hgi-stroke hgi-car-parking-01" aria-hidden="true"></i>
            <span class="nds-label">Parking</span>
          </dt>
          <dd>Free for visitors, at the north gate</dd>
        </div>
      </dl>
    </div>
  </li>
  <li class="nds-card">
    <div class="nds-card-header">
      <div class="nds-card-text">
        <span class="nds-card-title">Branches</span>
      </div>
    </div>
    <div class="nds-card-content">
      <div class="nds-scroll-more nds-fit">
        <ul class="nds-scroll-more-content">
          <li>Riyadh</li>
          <li>Jeddah</li>
          <li>Makkah</li>
          <li>Madinah</li>
          <li>Dammam</li>
          <li>Khobar</li>
          <li>Taif</li>
          <li>Tabuk</li>
          <li>Abha</li>
          <li>Buraydah</li>
          <li>Hail</li>
          <li>Jazan</li>
          <li>Najran</li>
          <li>Al Baha</li>
          <li>Arar</li>
          <li>Sakaka</li>
          <li>Yanbu</li>
          <li>AlUla</li>
          <li>Qatif</li>
          <li>Al Kharj</li>
        </ul>
        <button type="button" class="nds-btn nds-subtle nds-show-more">
          <span class="nds-label" data-i18n="scroll-more.show_more">Show more</span>
          <i class="nds-icon nds-hgi-arrow-down-01" aria-hidden="true"></i>
        </button>
      </div>
    </div>
  </li>
</ul>
</script>
    </div>
  </div>
</section>

<section id="scroll-more-variants" class="nds-content-section nds-doc-variants" hidden>
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Variants</h2>
    </div>
    <div class="nds-section-body" markdown="1">

Every row goes on the wrapper. The wrapper fits its content, but never grows wider than its container, so a wide row scrolls. A list scrolls only once its height is limited: `nds-fit` gives it the height of its parent, or 240px.

| Group | Option | Markup | On element | Use |
|---|---|---|---|---|
| Structure | Vertical list (default) | — | — | A list with `nds-fit`, 240px tall when alone. The button stands under it |
| Structure | Horizontal row | canon `#sm-row` | — | A row of buttons or chips, as wide as its container. The button stands at the row's end, as an arrow with no label |
| Structure | Card track | canon `#sm-cards` | — | A row of cards wider than its container. The wrapper stops at the container's width, and the cards scroll inside it |
| Structure | Fit (hint: A list that fills the height of its row) | canon `#sm-grid` | — | A vertical list with `nds-fit`, in a card beside a taller card. The list fills its card and scrolls in that height |
| Divided | Divided | `.nds-divided` | `.nds-scroll-more` | A hairline between the content and the button, shown while the content overflows |
| Snap | Snap (hint: Each click and drag stops at the start of an item) | `.nds-snap` | `.nds-scroll-more` | Each item's start snaps to the edge of the scrolling area |
| Gap | Gap | `--scroll-gap: var(--spacing-md)` | `.nds-scroll-more` | Space between the content and the button. With Divided, the hairline sits in the gap |
{: #sm-variants-table .nds-table .nds-responsive}

</div>
  </div>
</section>

<section id="scroll-more-features" class="nds-content-section nds-doc-features">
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
              <p class="nds-card-description">Every <code class="nds-inline-code lang-html">.nds-scroll-more</code> on the page starts by itself. It checks the overflow again when the content changes, such as data that arrives late in a panel.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-arrow-data-transfer-vertical" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Axis Auto-detection</span>
              <p class="nds-card-description">The script measures both directions and scrolls the one that overflows. When both do, it scrolls vertically.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-blur" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Edge Fade Mask</span>
              <p class="nds-card-description">An edge fades only while more content lies past it, so there is no fade at the very start or the very end.</p>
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
              <span class="nds-card-title">Item-aware Step</span>
              <p class="nds-card-description">Each click moves one page minus one item, so the last item stays in view as an anchor. The first item's size sets the step.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-repeat" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Loop to Start</span>
              <p class="nds-card-description">At the end, the button's arrow flips, and the next click scrolls back to the start.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-resize-01" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Reactive to Layout</span>
              <p class="nds-card-description">The script checks the overflow again when the content area changes size, so the button shows and hides as needed.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-touch-01" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Free-scroll Friendly</span>
              <p class="nds-card-description">Touch, trackpad and mouse-wheel scrolling work as usual. The scroll listener is passive and runs at most once a frame.</p>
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
              <span class="nds-card-title">Keyboard Scroll</span>
              <p class="nds-card-description">Content that scrolls and holds no link or control gets <code class="nds-inline-code lang-html">tabindex="0"</code>, so a keyboard user can tab to it and scroll it with the arrow keys. A <code class="nds-inline-code lang-html">tabindex</code> in your markup stays as written.</p>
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
              <p class="nds-card-description">Start a new wrapper, check the overflow again or remove the behavior through <code class="nds-inline-code lang-js">NDS.ScrollMore</code>.</p>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</section>

<section id="scroll-more-practices" class="nds-content-section nds-doc-practices">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Best Practices</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- Use Scroll More to fit a long list, a row of chips or a card track into a set area, with every item still in reach.
- Give a vertical list a height limit: `nds-fit`, `--scroll-max-height`, or a flex or grid parent with a set height. Without one, the list never overflows and the button never shows. A plain block parent with a set height does not hold the list: it grows past it.
- For another height, set `--scroll-max-height` in your own stylesheet, not in a `style` attribute: a strict Content Security Policy blocks inline styles.
- In a card beside a taller card, add `nds-fit`, so the list fills its card.
- Keep the items the same size when you want even paging. The first item sets the step.
- Keep the visible "Show more" label on the button. It names the button for screen readers.
- Add `nds-snap` to a card track, so each click stops at the start of a card.
- When items have borders or shadows that the edge clips, add inline padding to `.nds-scroll-more-content`.

</div>
  </div>
</section>

<section id="scroll-more-api" class="nds-content-section nds-doc-api">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">API</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Classes
{: .nds-block-title}

| Class | Element | Effect |
|---|---|---|
| `nds-fit` | A vertical `.nds-scroll-more` | Fills the height its parent gives it, and the items scroll in that height: a grid cell, a flex row, or a card beside a taller card. The parent must be a grid or a flex container. In a card, put the title in `.nds-card-header`: a `.nds-card-text` beside the list grows too and takes part of the height. With no height from the parent, such as stacked cards on a phone, the list takes `--scroll-max-height`. Not for a row or a card track: they already fill their container's width |
{: .nds-table .nds-responsive}

### Data Attributes
{: .nds-block-title}

The script writes these on the wrapper. Read them in your own CSS or script. Do not set them.

| Attribute | Element | Effect |
|---|---|---|
| `data-axis` | `.nds-scroll-more` | `vertical` or `horizontal`: the direction that overflows. Removed when nothing overflows |
| `data-state` | `.nds-scroll-more` | `has-more` while the content overflows, `at-start` at the start of the scroll and `at-end` at the end. They drive the fade and the direction of the button's arrow |
{: .nds-table .nds-responsive}

### CSS Custom Properties
{: .nds-block-title}

Set these on the wrapper.

| Property | Default | Controls |
|---|---|---|
| `--scroll-max-height` | `none` | Height limit of the wrapper, for vertical overflow. With `nds-fit` it is the least height, `240px` when unset: the list grows past it to fill its parent |
| `--scroll-max-width` | `100%` | Width limit of the wrapper, for horizontal overflow. The wrapper never grows past its container, whatever the value |
| `--scroll-fade` | `16px` | Length of the edge fade |
| `--scroll-gap` | `0` | Space between the content and the button |
| `--scroll-divider` | `var(--divider-color)` | Color of the `nds-divided` hairline |
| `--scroll-padding` | `var(--spacing-xs)` | Space at the end of the scroll, so the last item's border and focus ring are not clipped. The start stays flush. Set `0` to remove it |
{: .nds-table .nds-responsive}

### Tokens
{: .nds-block-title}

It reads these shared tokens. A change to one also changes other components: see [Tokens](../foundations/tokens).

Source: the `var()` reads in `_sass/components/_scroll-more.scss`.

{{ site.data.tokens.reads.scroll-more.html }}

### JavaScript
{: .nds-block-title}

| Method | Effect |
|---|---|
| `NDS.ScrollMore.init()` | Starts every `.nds-scroll-more` on the page that has not started yet |
| `NDS.ScrollMore.create(wrapper)` | Starts one wrapper. It does nothing on a wrapper that has started |
| `NDS.ScrollMore.refresh(wrapper)` | Checks the overflow of a wrapper, or of the one with that id, again. Items you add or remove need no call. Call it after a class of yours changes the size of the content |
| `NDS.ScrollMore.destroy(wrapper)` | Removes the listeners, the divider it built, `data-axis` and the overflow states. Call it before you remove the wrapper |
{: .nds-table .nds-responsive}

<script type="text/html" id="sm-js" data-canon data-lang="js">
var wrapper = document.querySelector('.nds-scroll-more');
wrapper.querySelector('.nds-scroll-more-content').classList.add('my-large-rows');
NDS.ScrollMore.refresh(wrapper);
</script>

The full API is in the banner of `_js/nds-scroll-more.js`.

</div>
  </div>
</section>

<section id="scroll-more-related" class="nds-content-section nds-doc-related">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Related</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- [Tabs](../components/tabs): the tab row scrolls through Scroll More.
- [Modal](../components/modal): the Scroll more structure scrolls long content, such as terms, in a Scroll More.
- Every code block on this site: its row of language tabs is a Scroll More.

</div>
  </div>
</section>
