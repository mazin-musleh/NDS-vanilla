---
layout: page
title: Accordion
hero_title: Accordion - Platforms Code Template
hero_description: A stack of headings that each open a panel of content in place
breadcrumb: [["Components", "/components/?shelf=Components"]]
lang: en
direction: ltr
since: "1.0.0"
updated: "2.3.x"
last_edit: "24/12/2026 - 08:09 AM"
---

<section id="accordion-overview" class="nds-content-section nds-doc-overview">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Overview</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

An accordion is a stack of items. Each item has a heading with a button, and a panel under it that the button opens and closes. The panels open in place and push the content below them down.

Pick another component when:

- people switch between views in one space, and see one at a time: [Tabs](../components/tabs)
- people must compare the content side by side: [Cards](../components/card)
- the panel opens over the page, not in it: [Dropmenu](../components/dropmenu)

</div>
  </div>
</section>

<section id="accordion-markup" class="nds-content-section nds-doc-markup nds-demo-section">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Markup</h2>
    </div>
    <div class="nds-section-body">
<script type="text/html" id="accordion-text" data-canon data-variants="accordion-variants-table" data-preview-start>
<div class="nds-accordion" id="service-faq">
  <div class="nds-accordion-item">
    <h3 class="nds-accordion-header" id="faq-heading-1">
      <button type="button" class="nds-btn nds-subtle nds-menu-btn nds-accordion-btn" aria-expanded="true" data-state="open" aria-controls="faq-panel-1">
        <span class="nds-accordion-title">Getting started</span>
      </button>
    </h3>
    <div class="nds-accordion-collapse" id="faq-panel-1" data-state="open">
      <div class="nds-accordion-content">
        <div class="nds-accordion-body">
          <p>An overview of the service and how to begin your application.</p>
        </div>
      </div>
    </div>
  </div>
  <div class="nds-accordion-item">
    <h3 class="nds-accordion-header" id="faq-heading-2">
      <button type="button" class="nds-btn nds-subtle nds-menu-btn nds-accordion-btn" aria-expanded="false" aria-controls="faq-panel-2">
        <span class="nds-accordion-title">Requirements</span>
      </button>
    </h3>
    <div class="nds-accordion-collapse" id="faq-panel-2">
      <div class="nds-accordion-content">
        <div class="nds-accordion-body">
          <p>The documents and the eligibility criteria you need before you apply.</p>
        </div>
      </div>
    </div>
  </div>
  <div class="nds-accordion-item">
    <h3 class="nds-accordion-header" id="faq-heading-3">
      <button type="button" class="nds-btn nds-subtle nds-menu-btn nds-accordion-btn" aria-expanded="false" aria-controls="faq-panel-3">
        <span class="nds-accordion-title">Fees and processing time</span>
      </button>
    </h3>
    <div class="nds-accordion-collapse" id="faq-panel-3">
      <div class="nds-accordion-content">
        <div class="nds-accordion-body">
          <p>The fee schedule and the expected processing time for each request.</p>
        </div>
      </div>
    </div>
  </div>
</div>
</script>
<script type="text/html" id="accordion-icons" data-canon>
<div class="nds-accordion" id="service-topics">
  <div class="nds-accordion-item">
    <h3 class="nds-accordion-header" id="topic-heading-1">
      <button type="button" class="nds-btn nds-subtle nds-menu-btn nds-accordion-btn" aria-expanded="true" data-state="open" aria-controls="topic-panel-1">
        <i class="nds-icon nds-hgi-home-01" aria-hidden="true"></i>
        <span class="nds-accordion-title">Housing</span>
      </button>
    </h3>
    <div class="nds-accordion-collapse" id="topic-panel-1" data-state="open">
      <div class="nds-accordion-content">
        <div class="nds-accordion-body">
          <p>Browse the housing programs and check your eligibility.</p>
        </div>
      </div>
    </div>
  </div>
  <div class="nds-accordion-item">
    <h3 class="nds-accordion-header" id="topic-heading-2">
      <button type="button" class="nds-btn nds-subtle nds-menu-btn nds-accordion-btn" aria-expanded="false" aria-controls="topic-panel-2">
        <i class="hgi hgi-stroke hgi-graduation-scroll" aria-hidden="true"></i>
        <span class="nds-accordion-title">Education</span>
      </button>
    </h3>
    <div class="nds-accordion-collapse" id="topic-panel-2">
      <div class="nds-accordion-content">
        <div class="nds-accordion-body">
          <p>Scholarships, transcripts and certification exams.</p>
        </div>
      </div>
    </div>
  </div>
  <div class="nds-accordion-item">
    <h3 class="nds-accordion-header" id="topic-heading-3">
      <button type="button" class="nds-btn nds-subtle nds-menu-btn nds-accordion-btn" aria-expanded="false" aria-controls="topic-panel-3">
        <i class="hgi hgi-stroke hgi-car-01" aria-hidden="true"></i>
        <span class="nds-accordion-title">Vehicles</span>
      </button>
    </h3>
    <div class="nds-accordion-collapse" id="topic-panel-3">
      <div class="nds-accordion-content">
        <div class="nds-accordion-body">
          <p>Registration renewal, traffic fines and driving tests.</p>
        </div>
      </div>
    </div>
  </div>
</div>
</script>
    </div>
  </div>
</section>

<section id="accordion-variants" class="nds-content-section nds-doc-variants" hidden>
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Variants</h2>
    </div>
    <div class="nds-section-body" markdown="1">

The first item is open in the markup: its button has `aria-expanded="true"` and `data-state="open"`, and its `nds-accordion-collapse` has `data-state="open"`. Keep all three, so the item shows open before the script runs. To open another item first, move the three to it. To start with all items closed, remove both `data-state="open"` and set `aria-expanded="false"`. Stroke and Shadow need Card. Minimal and Card do not combine.

| Group | Option | Markup | On element | Use |
|---|---|---|---|---|
| Structure | Text (default) | — | — | A title on each button. For most lists, such as questions and answers |
| Structure | Leading icons | canon `#accordion-icons` | — | An icon before each title, for topics that people find faster by picture. Give every item an icon, or none |
| Size | LG (default) | — | — | 56px headings, for page content. It needs no class |
| Size | MD | `.nds-md` | `.nds-accordion` | 48px headings, for a side column or a card |
| Size | SM | `.nds-sm` | `.nds-accordion` | 40px headings, for a dense list in a panel or a filter |
| Minimal | Minimal | `.nds-minimal` | `.nds-accordion:not(.nds-card)` | Each heading is a short button in neutral link colors, as wide as its title, with no lines between items and no side padding. The headings take the button sizes: 40px, 32px with MD, 24px with SM. For a short list inside other content, such as a step or a card. Not with Card |
| Card | Card | `.nds-card` | `.nds-accordion:not(.nds-minimal)` | A card background and rounded corners around the whole list. The first item loses its top line |
| Stroke | Stroke | `.nds-stroke` | `.nds-accordion.nds-card` | A border around the card |
| Shadow | Shadow | `.nds-shadow` | `.nds-accordion.nds-card` | A shadow under the card, to lift it off a colored background |
| Always open | Always open (hint: Several items stay open at once) | `[data-state~="always-open"]` | `.nds-accordion` | Several items stay open at once. Without it, opening one item closes the others |
| Loading | Loading | `.nds-loading` | `.nds-accordion` | Gray bars in place of the titles, the icons and the open panel while the content loads |
{: #accordion-variants-table .nds-table .nds-responsive}

</div>
  </div>
</section>

<section id="accordion-behavior" class="nds-content-section nds-doc-behavior">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Behavior</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### One Open Item
{: .nds-block-title}

By default, one item is open at a time. When a person opens an item, the open one closes, so the list stays short. Pick it for questions and answers, where people read one answer and move on.

When a long item above closes, the page moves up. If the heading of the item that opened is then above the screen, the page scrolls back to it.

### Always Open
{: .nds-block-title}

`data-state="always-open"` on `.nds-accordion` lets each item open and close on its own. Items stay open until the person closes them. Pick it when people compare two answers, or keep one panel open while they work in another.

</div>
  </div>
</section>

<section id="accordion-features" class="nds-content-section nds-doc-features">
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
              <p class="nds-card-description">Every accordion on the page starts by itself. Opening, closing and the keyboard need no call.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-motion-01" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Animations</span>
              <p class="nds-card-description">Panels slide open and closed. The motion stops when the user prefers reduced motion, and an item that is open at load does not animate.</p>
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
              <span class="nds-card-title">Keyboard Navigation</span>
              <p class="nds-card-description">The up and down arrows move between the headings and wrap at the ends. Home and End jump to the first and the last heading. Enter or Space opens or closes the focused item.</p>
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
              <p class="nds-card-description">Ctrl+F finds text in a closed item and opens it. A browser without this feature leaves closed items out of the search. Closed items use <code class="nds-inline-code lang-html">hidden="until-found"</code>: see <a href="../utilities/hidden">Hidden</a> for what it changes.</p>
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
              <p class="nds-card-description">Gray bars stand in for the titles and the open panel until the script starts. In a list that a filter controls, they stay until the filter has applied the choices in the URL.</p>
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
              <span class="nds-card-title">Nested Accordions</span>
              <p class="nds-card-description">A panel can hold another accordion. Each accordion runs its own items and ignores the items of the one inside it.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-printer" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Print</span>
              <p class="nds-card-description">Every panel prints open, so no content is lost on paper.</p>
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
              <span class="nds-card-title">Screen Readers and High Contrast</span>
              <p class="nds-card-description">The script keeps <code class="nds-inline-code lang-html">aria-expanded</code> on each button in step with its panel. In high-contrast mode, the lines between items get stronger and the focus ring gets wider.</p>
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
              <span class="nds-card-title">Open and Close Events</span>
              <p class="nds-card-description">An event fires when a panel has finished opening or closing, for analytics or for content that loads on open.</p>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</section>

<section id="accordion-practices" class="nds-content-section nds-doc-practices">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Best Practices</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- Use an accordion when people scan the headings and open only what they need: questions and answers, services grouped by topic, settings.
- Keep titles short. People decide to open an item from its title alone.
- Put the item people open most first, and open it at load when most visitors need it.
- Pick the heading level that fits the page outline. The markup above uses `h3`, under an `h2` section title.
- Keep one button and one `nds-accordion-collapse` in each item. The script pairs them by their order in the markup.
- Give each button `aria-controls` with the `id` of its collapse.
- Do not add `role="region"`, `aria-label` or `aria-labelledby` to `nds-accordion-collapse`. On a long list, every panel becomes a landmark. On a plain `div`, the two labels are not allowed, so an accessibility audit fails.
- Use `nds-minimal` for one or two items inside other content, such as the requirements of a step. On a page section, keep the full-width headings: they are easier to find and to tap.
- Do not hide content that people must see to finish a task, such as a required step or a warning.
- After you add items to a live accordion, call `NDS.Accordion.init()`. The new items start working, and the open items stay open.

</div>
  </div>
</section>

<section id="accordion-api" class="nds-content-section nds-doc-api">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">API</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Data Attributes
{: .nds-block-title}

| Attribute | Element | Effect |
|---|---|---|
| `aria-expanded="true"` and `data-state="open"` | `.nds-accordion-btn` | Opens the item at load. The script reads `aria-expanded`. `data-state` turns the arrow before the script runs |
| `data-state="open"` | `.nds-accordion-collapse` | Shows the panel at load, before the script runs. Set it with the two attributes above |
| `data-state="always-open"` | `.nds-accordion` | Several items can stay open at once. Without it, opening one item closes the others. Set it yourself |
| `data-state="loading"` | `.nds-accordion` | The same as `nds-loading`, for a script that already sets states |
{: .nds-table .nds-responsive}

### CSS Custom Properties
{: .nds-block-title}

Set them on `.nds-accordion`, in its `style` attribute.

| Property | Default | Controls |
|---|---|---|
| `--accordion-header-height` | `56px`, `48px` with `nds-md`, `40px` with `nds-sm` | Minimum height of each heading button. Not used with `nds-minimal` |
| `--accordion-header-padding` | `var(--spacing-xl)`, `var(--spacing-lg)` with `nds-md`, `var(--spacing-md)` with `nds-sm` | Padding above and below the title in each heading button. With `nds-minimal`, padding above and below each panel instead |
| `--accordion-scroll-offset` | `120px` | Space between the main navigation and an opened item's heading, when the page scrolls back to it |
{: .nds-table .nds-responsive}

### Tokens
{: .nds-block-title}

It reads these shared tokens. A change to one also changes other components: see [Tokens](../foundations/tokens).

Source: the `var()` reads in `_sass/components/_accordion.scss`.

{{ site.data.tokens.reads.accordion.html }}

### JavaScript
{: .nds-block-title}

The `NDS.Accordion` script loads after the page shows. Until it loads, each call loads it and returns a promise of the result, so `await` a call whose result you use.

The instance lives on `.nds-accordion` as `ndsAccordion`. It is there once the component starts: code that runs at page load waits for [`NDS.init.ready`](../core/init#instance-lookup). Item positions start at 0.

| Method | Effect |
|---|---|
| `NDS.Accordion.init()` | Starts every accordion on the page that has not started yet. On an accordion that already started, it picks up the new items |
| `NDS.Accordion.create(element)` | Starts one accordion and returns its instance, or the instance it already has. Returns `null` when it has no buttons |
| `NDS.Accordion.destroy(container)` | The same as `instance.destroy()`. The open items stay open |
| `instance.openItem(index)`, `instance.closeItem(index)`, `instance.toggleItem(index)` | Open, close or toggle an item by its position. Opening an open item, or closing a closed one, sends no event |
| `instance.openAll()` | Opens every item, also in an accordion without `always-open`. The page does not scroll |
| `instance.closeAll()` | Closes every open item |
| `instance.getOpenItems()` | Returns the open items, each as `{ index, button, collapse, isOpen }` |
| `instance.refresh()` | Picks up the items put into this accordion after it started |
| `instance.destroy()` | Removes the listeners. The markup stays as it is, and the open items stay open |
{: .nds-table .nds-responsive}

| Event | Fired on | Detail |
|---|---|---|
| `nds:accordion:opened` | `.nds-accordion`, after the panel opens, and it bubbles | `index`, `button`, `collapse`, `accordion` |
| `nds:accordion:closed` | `.nds-accordion`, after the panel closes, and it bubbles | `index`, `button`, `collapse`, `accordion` |
{: .nds-table .nds-responsive}

<script type="text/html" id="accordion-api-js" data-canon data-lang="js">
var faq = document.querySelector('#service-faq');
faq.addEventListener('nds:accordion:opened', function (e) {
  console.log('Opened item', e.detail.index);
});
faq.ndsAccordion.openItem(2);
</script>

The full API is in the banner of `_js/nds-accordion.js`.

</div>
  </div>
</section>

<section id="accordion-related" class="nds-content-section nds-doc-related">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Related</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- [FAQ template](../templates/faq-template): questions and answers in an accordion, with a search filter and pages.
- [Filter](../components/filter): `data-filter-accordion` shows a filter group as an accordion item.

</div>
  </div>
</section>
