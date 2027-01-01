---
layout: page
title: Hidden
hero_title: Hidden
hero_description: CSS utilities that hide an element always, at chosen screen widths, or on screen only while screen readers still read it
breadcrumb: [["Utilities", "/components/?shelf=Utilities"]]
lang: en
direction: ltr
since: "1.4.0"
updated: "2.1.2"
last_edit: "01/01/2027 - 01:45 PM"
---

<section id="hidden-overview" class="nds-content-section nds-doc-overview">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Overview</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

Hidden is a set of CSS tools that remove an element from view. The native `hidden` attribute hides an element at every width. `data-hidden` hides it only inside the screen widths it names. The `sr` token in `data-hidden`, and the `nds-sr-only` class, hide it on screen but keep it for screen readers.

Pick another component when:

- the content shows and hides when the user clicks a heading: [Accordion](../components/accordion)
- the content changes with a tab: [Tabs](../components/tabs)
- actions that do not fit on a phone move into a menu: [Dropmenu](../components/dropmenu)
- long text stops after a number of lines: [Truncate Text](../utilities/truncate-text)

</div>
  </div>
</section>

<section id="hidden-markup" class="nds-content-section nds-doc-markup nds-demo-section">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Markup</h2>
    </div>
    <div class="nds-section-body">
<script type="text/html" id="hidden-button" data-canon data-variants="hidden-variants-table">
<button class="nds-btn nds-neutral" type="button">
  <i class="nds-icon nds-hgi-share-01" aria-hidden="true"></i>
  <span class="nds-label" data-hidden="sm sr">Share</span>
</button>
</script>
    </div>
  </div>
</section>

<section id="hidden-variants" class="nds-content-section nds-doc-variants" hidden>
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Variants</h2>
    </div>
    <div class="nds-section-body" markdown="1">

The canon is a Share button, and every option goes on its label. The label starts hidden on phones (SM) and kept for screen readers, so the button keeps its name. SM, MD and LG add tokens to one `data-hidden` attribute, and any mix can be on: SM and MD together write `data-hidden="sm md"`. Always writes the `hidden` attribute instead, so it is off while a width or Keep for Screen Readers is chosen. Keep for Screen Readers adds the `sr` token to `data-hidden`, so it does nothing without a width.

| Group | Option | Markup | On element | Use |
|---|---|---|---|---|
| Hide At (any) | SM (default) (hint: Hidden on phones) | `[data-hidden~="sm"]` | `.nds-label:not([hidden])` | Hides the element on screens narrower than 600px |
| Hide At (any) | MD (hint: Hidden on tablets) | `[data-hidden~="md"]` | `.nds-label:not([hidden])` | Hides the element on screens from 600px to 959px |
| Hide At (any) | LG (hint: Hidden on desktops) | `[data-hidden~="lg"]` | `.nds-label:not([hidden])` | Hides the element on screens 960px and wider |
| Hide At (any) | Always (hint: The hidden attribute: hidden at every width) | `[hidden]` | `.nds-label:not([data-hidden])` | Hides the element at every width and from screen readers. Use it for state your script turns on and off. Never on a button's only label: the button loses its name |
| Screen Readers | Keep for Screen Readers (default) (hint: Hidden on screen only. Screen readers still read it) | `[data-hidden~="sr"]` | `.nds-label[data-hidden]` | Hides the element on screen only, and screen readers still read it. On a button label, the button shows only its icon and keeps its name |
{: #hidden-variants-table .nds-table .nds-responsive}

</div>
  </div>
</section>

<section id="hidden-features" class="nds-content-section nds-doc-features">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Built-in Features</h2>
    </div>
    <div class="nds-section-body">
      <ul class="nds-list nds-grid nds-flat nds-divided nds-horizontal">
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-view-off-slash" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">The hidden Attribute Wins</span>
              <p class="nds-card-description">An element with <code class="nds-inline-code lang-html">hidden</code> stays hidden even when a component or a utility gives it a flex or grid display. The rule uses <code class="nds-inline-code lang-css">display: none !important</code>.</p>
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
              <span class="nds-card-title">Hidden but Searchable</span>
              <p class="nds-card-description">Ctrl+F finds text in an element with <code class="nds-inline-code lang-html">hidden="until-found"</code>, and the browser shows the element. NDS takes away the element's size, padding, border, margin and shadow, so it leaves no empty strip. Tabs and Accordion use it for their closed panels.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-smart-phone-01" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Exact Width Ranges</span>
              <p class="nds-card-description">Each <code class="nds-inline-code lang-html">data-hidden</code> token hides the element only inside its own range. Hiding at MD does not also hide at SM.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-puzzle" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Combined Ranges</span>
              <p class="nds-card-description">Tokens separated by spaces add up. <code class="nds-inline-code lang-html">data-hidden="sm md"</code> hides the element below 960px, and <code class="nds-inline-code lang-html">data-hidden="md lg"</code> shows it on phones only.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-ear" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Screen Reader Text</span>
              <p class="nds-card-description">The <code class="nds-inline-code lang-html">sr</code> token and <code class="nds-inline-code lang-html">nds-sr-only</code> remove the element from the screen, but screen readers still read it. A button that shows only its icon keeps its name.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-flash" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">CSS Only</span>
              <p class="nds-card-description">The <code class="nds-inline-code lang-html">hidden</code> rule loads with the page's first styles, so a hidden element never shows before the main CSS arrives. There is nothing to initialize.</p>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</section>

<section id="hidden-practices" class="nds-content-section nds-doc-practices">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Best Practices</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- Use `hidden` for state: a panel, a menu or a step that your script shows and hides. Use `data-hidden` for an element that has no place at some screen widths, such as a topbar widget or secondary details.
- One element can carry `hidden` and `data-hidden`. Either one hides it.
- Use `hidden="until-found"` for closed content that a reader may search for, such as a collapsed section. Listen for its `beforematch` event to update your own open state when the browser shows it.
- Put `hidden="until-found"` on a block element, such as a `div` or a `section`. On an inline element, such as a `span` or a link, the content stays visible.
- Set `hidden="until-found"` from your script, only where `'onbeforematch' in HTMLElement.prototype` is true. Elsewhere, set plain `hidden`. A browser without the feature does not hide the content of an element that has a `display` value.
- Do not put a `gap` on the parent of a `hidden="until-found"` element. The element keeps a box with no size, and the gap still adds space for it.
- In a script, use `el.checkVisibility()` to test if an element shows. `el.hidden` reads `"until-found"`, not `true`, and the content inside still has a size.
- Use `data-hidden` instead of your own media query. Its ranges match the NDS breakpoints.
- `hidden` and `data-hidden` without `sr` also hide the element from screen readers. Add `sr` when the text must still be read.
- To show only a button's icon on phones, write `data-hidden="sm sr"` on its label. Never hide the label without `sr`: the button loses its name.
- A button whose label `data-hidden` hides is a square icon button in that range, as `nds-icon-only` makes it. A full-width button, `nds-full`, keeps its width.
- Use `nds-sr-only` for text that only screen readers need at every width, such as a word that tells screen readers what a number badge counts.
- Do not hide a main action on phones. Move it into a [Dropmenu](../components/dropmenu), so the user can still reach it.
- A hidden element still loads its images and frames. Leave heavy content out of the markup instead of hiding it.

</div>
  </div>
</section>

<section id="hidden-api" class="nds-content-section nds-doc-api">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">API</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Classes
{: .nds-block-title}

| Class | Element | Effect |
|---|---|---|
| `nds-sr-only` | Any element | Hides the element on screen at every width. Screen readers still read it |
| `nds-hidden` | Any element | Hides the element, the same as `hidden`. NDS scripts write it to match `data-state="hidden"`: write `hidden` or `data-state` yourself, not this class |
{: .nds-table .nds-responsive}

### Data Attributes
{: .nds-block-title}

| Attribute | Element | Effect |
|---|---|---|
| `hidden` | Any element | Hides the element at every width and from screen readers, over any `display` value. Set it yourself, or let a component's script set it |
| `hidden="until-found"` | Block element | Hides the element's content, but find-in-page still finds it and the browser then shows it, firing `beforematch`. Set it from a script only where the browser supports it |
| `data-hidden` | Any element | Hides the element inside each width range it names: `sm` (narrower than 600px), `md` (600px to 959px), `lg` (960px and wider), or `print` (on paper only, see [Print](../utilities/print)). Separate tokens with spaces. Add `sr` to hide it on screen only |
| `data-state` | Any element | The `hidden` token hides the element, the same as `hidden`. Component scripts write it through `NDS.state` |
{: .nds-table .nds-responsive}

</div>
  </div>
</section>

<section id="hidden-related" class="nds-content-section nds-doc-related">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Related</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- [Manage Records](../examples/manage-records): Search and Filter buttons that show only their icons on phones.
- [Search Template](../templates/search-template): the same toolbar buttons above search results.
- [FAQ Template](../templates/faq-template): the same toolbar buttons above the questions.

</div>
  </div>
</section>
