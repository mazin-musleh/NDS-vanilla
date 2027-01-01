---
layout: page
title: Expandable Content
hero_title: Expandable Content
hero_description: A box that limits long content to a set height, with a Show More button that appears only when the content is taller
breadcrumb: [["Utilities", "/components/?shelf=Utilities"]]
lang: en
direction: ltr
since: "1.0.0"
updated: "2.4.0"
last_edit: "01/01/2027 - 01:33 PM"
---

<section id="expandable-overview" class="nds-content-section nds-doc-overview">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Overview</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

Expandable Content is a box, `nds-expandable`, around the content, `nds-expandable-content`. The script measures the content. When it is taller than the max height, the script adds a Show More button.

Pick another component when:

- the content is a set of sections with headings: [Accordion](../components/accordion)
- one line or a few lines of text must fit: [Truncate Text](../utilities/truncate-text)

</div>
  </div>
</section>

<section id="expandable-markup" class="nds-content-section nds-doc-markup nds-demo-section">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Markup</h2>
    </div>
    <div class="nds-section-body">
<script type="text/html" id="expandable-block" data-canon data-variants="expandable-variants-table">
<div class="nds-expandable">
  <div class="nds-expandable-content nds-prose">
    <p>The National Digital Transformation Strategy sets a framework to modernize government services in all sectors. It has three pillars: the citizen experience, efficient operations, and decisions based on data.</p>
    <p>Each ministry publishes a yearly plan. The plan lists the services that move online, the target dates, and the teams that own each service. Progress is reviewed every quarter.</p>
    <p>Citizens sign in once with their national digital identity. The same account opens every government service, so a citizen does not register again for each portal.</p>
    <p>Service owners measure completion rates, waiting times, and satisfaction scores. They publish the results on a public dashboard that any citizen can read.</p>
    <p>The strategy also sets common standards for accessibility, security, and Arabic content. Every new service must meet them before it goes live.</p>
  </div>
</div>
</script>

<script type="text/html" id="expandable-card" data-canon>
<div class="nds-card nds-stroke nds-expandable">
  <div class="nds-expandable-content">
    <div class="nds-card-content">
      <div class="nds-card-text">
        <span class="nds-card-title">Ministry Services Guide</span>
        <p class="nds-card-description">This guide lists every online service of the ministry, with the documents each one needs. Most services take less than ten minutes to complete. You sign in with your national digital identity, fill in the form, and upload the documents. You can follow the status of each request from your dashboard. For help, call the unified number or open a ticket from the support page. Requests that need a site visit are booked from the same dashboard, and you get a reminder by text message one day before the visit.</p>
      </div>
    </div>
  </div>
</div>
</script>

<script type="text/html" id="expandable-group" data-canon>
<div class="nds-expand-all nds-grid" style="--max-col: 2;">
  <div class="nds-card nds-stroke nds-expandable">
    <div class="nds-expandable-content">
      <div class="nds-card-content">
        <div class="nds-card-text">
          <span class="nds-card-title">Digital Identity Standards</span>
          <p class="nds-card-description">Rules for identity checks on government platforms: biometric sign-in, single sign-on, and two-factor sign-in for every public service. Each platform passes a security review before launch, and again every year. The rules also cover how long a session stays open, how a user recovers a lost account, and how a platform reports a breach. A platform that fails a review gets thirty days to fix the issues before it goes offline.</p>
        </div>
      </div>
    </div>
  </div>
  <div class="nds-card nds-stroke nds-expandable">
    <div class="nds-expandable-content">
      <div class="nds-card-content">
        <div class="nds-card-text">
          <span class="nds-card-title">Data Sharing Policy</span>
          <p class="nds-card-description">Rules for sharing data between government bodies: what data can be shared, who approves a request, and how long the data is kept. Every exchange is logged, and the logs are audited every quarter. Personal data is shared only with the consent of its owner, or when a law requires it. Each body names a data officer who answers requests within ten working days and keeps a public record of every agreement.</p>
        </div>
      </div>
    </div>
  </div>
</div>
</script>

    </div>
  </div>
</section>

<section id="expandable-variants" class="nds-content-section nds-doc-variants" hidden>
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Variants</h2>
    </div>
    <div class="nds-section-body" markdown="1">

Max Height goes on `.nds-expandable-content`, and Fade on `.nds-expandable`, each in a `style` attribute. In a group, write Fade on every box. Max Height can go once on the group.

| Group | Option | Markup | On element | Use |
|---|---|---|---|---|
| Structure | Block (default) | — | — | Long text in a page section: a description, legal text, a specification |
| Structure | Card (demo: + h150) | canon `#expandable-card` | — | A card with a long description. `nds-expandable` goes on the card itself |
| Structure | Group (hint: Show More on one card opens both) (demo: + h150) | canon `#expandable-group` | — | Related items that a user compares side by side, such as policy summaries |
| Max Height | 300px (default) | — | `.nds-expandable-content` | A text block in a page section |
| Max Height | 150px (id: h150) | `--max-height: 150px` | `.nds-expandable-content` | A short preview, for cards |
| Fade | 35% (default) | — | `.nds-expandable` | The fade is 35% of the max height, and ends above the button |
| Fade | 60% | `--mask-fade-percentage: 60%` | `.nds-expandable` | A longer fade |
{: #expandable-variants-table .nds-table .nds-responsive}

</div>
  </div>
</section>

<section id="expandable-behavior" class="nds-content-section nds-doc-behavior">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Behavior</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Group
{: #expandable-group-behavior}

Put `nds-expand-all` on the parent of several expandable boxes. Show More on one box then opens every box in the group, and Show Less closes them all. A box whose content fits does not change. Only the boxes in the group itself follow: an expandable box inside a box's content opens and closes by itself.

</div>
  </div>
</section>

<section id="expandable-features" class="nds-content-section nds-doc-features">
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
              <span class="nds-card-title">Automatic Start</span>
              <p class="nds-card-description">The loader starts the script on every <code class="nds-inline-code lang-html">.nds-expandable</code>. You write no script.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-ruler" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">No Layout Shift</span>
              <p class="nds-card-description">CSS limits the content to the max height before the script runs. The page does not jump when the script starts.</p>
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
              <span class="nds-card-title">Height Check</span>
              <p class="nds-card-description">The script measures the content again when its size changes. When the content fits, the script removes the limit and hides the button.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-transition-bottom" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Fade</span>
              <p class="nds-card-description">Limited content fades out above the button. No text shows behind the button.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-link-01" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Links to Hidden Text</span>
              <p class="nds-card-description">The box opens when a link, the Tab key or a search in the page reaches its hidden part.</p>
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
              <p class="nds-card-description">The printed page has the whole text, without the button.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-translate" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Bilingual Labels</span>
              <p class="nds-card-description">The button reads "Show More" and "Show Less" in English, and «عرض المزيد» and «عرض أقل» in Arabic, from the <code class="nds-inline-code lang-html">lang</code> of the page.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-view" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Hidden Panels</span>
              <p class="nds-card-description">A box in a hidden panel stays limited until the panel shows. The script measures it then.</p>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</section>

<section id="expandable-practices" class="nds-content-section nds-doc-practices">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Best Practices</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- Use it for long text that most users do not read in full: descriptions, legal text, specifications, long lists.
- Do not hide main actions or information that the user must read.
- Do not write the button. The script builds it.
- Write `--max-height` in px. The script cannot read other units, such as `rem`, and shows the button on content that fits.
- Set a max height that shows enough text for the user to decide whether to read more. Below 80px, the first paragraph can be hidden.
- Use a group for related items that the user compares, such as a comparison grid or a set of policy summaries.
- After you add expandable boxes to the page, call `NDS.Expandable.init()`.
- After your script changes `--max-height`, call `NDS.Expandable.refresh()`. A hidden box measures itself again when it is shown.

</div>
  </div>
</section>

<section id="expandable-api" class="nds-content-section nds-doc-api">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">API</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Other Classes
{: .nds-block-title}

| Class | Element | Effect |
|---|---|---|
| `nds-expand-btn` | the button the script builds | Places the button at the bottom end of the box. Use it to style the button |
| `nds-expandable-clip` | an element between `.nds-expandable` and `.nds-expandable-content` | The script adds it, and CSS clips the element while the content is taller than the max height, open or closed. Do not write it |
{: .nds-table .nds-responsive}

### Data Attributes
{: .nds-block-title}

| Attribute | Element | Effect |
|---|---|---|
| `data-nds-expandable-content` | `.nds-expandable-content` | The script writes `closed` or `open` while the content is taller than the max height, and CSS styles the content by it. Do not write it |
| `data-state~="expandable"` | `.nds-expandable` | The script sets it when the content is taller than the max height, and removes it when the content fits. `destroy()` removes it. CSS adds the fade and places the button while it is set |
| `data-state~="expanded"` | `.nds-expandable` | The script sets it when the box opens, and removes it when the box closes or the content fits. Write it in the markup to start with an open box. `destroy()` removes it |
{: .nds-table .nds-responsive}

### CSS Custom Properties
{: .nds-block-title}

| Property | Default | Controls |
|---|---|---|
| `--max-height` | `300px` | The height of the content while it is limited. Set it on `.nds-expandable-content` or on a parent, in px only. A media query can change it. After a script changes it, call `refresh()` |
| `--mask-fade-percentage` | `35%` | The length of the fade, as a share of the max height. The fade ends above the button. Set it on `.nds-expandable` |
{: .nds-table .nds-responsive}

### JavaScript
{: .nds-block-title}

The `NDS.Expandable` script loads after the page shows. Until it loads, each call loads it and returns a promise of the result, so `await` a call whose result you use.

The instance is on the box as `el.ndsExpandable`. It is there once the component starts: code that runs at page load waits for [`NDS.init.ready`](../core/init#instance-lookup).

| Method | Effect |
|---|---|
| `NDS.Expandable.init()` | Starts every `.nds-expandable` on the page that has no instance. The loader calls it. Call it after you add boxes to the page |
| `NDS.Expandable.refresh()` | Measures every box again. Call it after you change `--max-height` |
| `NDS.Expandable.create(el)` | Starts one box and returns its instance. Returns the running one when the box already has one, and `null` when it has no `.nds-expandable-content` |
| `NDS.Expandable.destroy(el)` | The same as `instance.destroy()` |
| `instance.expand()` | Opens the box. Does nothing on an open box, or when the content fits |
| `instance.collapse()` | Closes the box. Does nothing on a closed box |
| `instance.toggle()` | Opens a closed box and closes an open one |
| `instance.refresh()` | Reads `--max-height` and measures the box again |
| `instance.getState()` | Returns `isExpanded`, `hasButton` (the script built the button, shown or hidden), `maxHeight` (px) and `actualHeight` (the full content height in px) |
| `instance.destroy()` | Removes the button, the states, the size watch and all that the script wrote on the box |
{: .nds-table .nds-responsive}

| Event | Fired on | Detail |
|---|---|---|
| `nds:expandable:expanded` | `.nds-expandable`, after it opens | `container`, `content`, `button`, `isExpanded` |
| `nds:expandable:collapsed` | `.nds-expandable`, after it closes, also when its content shrinks and fits | `container`, `content`, `button`, `isExpanded` |
{: .nds-table .nds-responsive}

Both events bubble. In a group, each box that opens or closes fires its own event. `button` is `null` when you call `expand()` right after `create()`: the script builds the button after it measures the content.

<script type="text/html" id="expandable-api-js" data-canon data-lang="js">
var box = document.querySelector('#policy-summary');
var expandable = NDS.Expandable.create(box);
expandable.expand();

box.addEventListener('nds:expandable:collapsed', function (e) {
  console.log('Closed:', e.detail.content);
});
</script>

The full API is in the banner of `_js/nds-expandable.js`.

</div>
  </div>
</section>

<section id="expandable-related" class="nds-content-section nds-doc-related">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Related</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- [Program](../examples/program): a long program description in a page section.
- [Code](../components/code): a long code block with a Show More button.

</div>
  </div>
</section>
