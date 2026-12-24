---
layout: page
title: Feedback Icons
hero_title: Feedback Icons - Platforms Code Template
hero_description: A feedback icon shows a status as a colored icon, alone or before a short message.
breadcrumb: [["Components", "/components/?shelf=Components"]]
lang: en
direction: ltr
since: "1.0.0"
updated: "2.3.x"
last_edit: "24/12/2026 - 02:05 PM"
---

<section id="feedback-overview" class="nds-content-section nds-doc-overview">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Overview</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

Feedback is a `nds-feedback` element with a `data-status`. It holds a status icon (`nds-feedback-icon`) and an optional short message (`nds-feedback-message`).

Pick another component when:

- the message is about a form field: `NDS.Form.setStatus()` in [Forms](../components/form), which also marks the field
- the message is for the whole page or needs a title or actions: [Alert](../components/alert)
- the status is a label on an item, such as "Approved": [Tags](../components/tag)

</div>
  </div>
</section>

<section id="feedback-markup" class="nds-content-section nds-doc-markup nds-demo-section">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Markup</h2>
    </div>
    <div class="nds-section-body">
<script type="text/html" id="fb-message" data-canon data-variants="fb-variants-table" data-js="fb-js">
<span class="nds-feedback nds-outline" data-status="error">
  <span class="nds-feedback-icon">
    <i class="nds-icon" aria-hidden="true"></i>
  </span>
  <span class="nds-feedback-message">Enter a valid email address</span>
</span>
</script>
<script type="text/html" id="fb-icon" data-canon>
<span class="nds-feedback nds-outline" data-status="error">
  <span class="nds-feedback-icon">
    <i class="nds-icon" aria-hidden="true"></i>
  </span>
</span>
</script>
<script type="text/html" id="fb-js" data-canon data-lang="js">
NDS.Feedback.create({
  message: 'Enter a valid email address',
  status: 'error',
  target: '#email-hint'
});
</script>
    </div>
  </div>
</section>

<section id="feedback-variants" class="nds-content-section nds-doc-variants" hidden>
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Variants</h2>
    </div>
    <div class="nds-section-body" markdown="1">

`#fb-js` is the same message as one `NDS.Feedback.create()` call (`data-js` on the base canon). A row whose On element is `create()` sets an option of that call. The call's defaults match the canon: no size class, so SM, and `style: 'outline'`.

| Group | Option | Markup | On element | Use |
|---|---|---|---|---|
| Structure | Message (default) | — | — | The icon and a short message |
| Structure | Icon only | canon `#fb-icon` | — | The icon alone, where the text around it already says the status |
| Structure | Icon only | `message: ''` | `create()` | The same, in JavaScript: leave out `message` |
| Status | Error (default) | `[data-status="error"]` | `.nds-feedback` | Something failed or is wrong |
| Status | Error (default) | `status: 'error'` | `create()` | The same, in JavaScript |
| Status | Critical (hint: Error colors with an exclamation mark) | `[data-status="critical"]` | `.nds-feedback` | A severe error. Error colors with an exclamation mark |
| Status | Critical (hint: Error colors with an exclamation mark) | `status: 'critical'` | `create()` | The same, in JavaScript |
| Status | Success | `[data-status="success"]` | `.nds-feedback` | A confirmation |
| Status | Success | `status: 'success'` | `create()` | The same, in JavaScript |
| Status | Warning | `[data-status="warning"]` | `.nds-feedback` | A risk the user should know about |
| Status | Warning | `status: 'warning'` | `create()` | The same, in JavaScript |
| Status | Info | `[data-status="info"]` | `.nds-feedback` | News or a tip |
| Status | Info | `status: 'info'` | `create()` | The same, in JavaScript |
| Status | Neutral | `[data-status="neutral"]` | `.nds-feedback` | A general hint. Gray, with an "i" |
| Status | Neutral | `status: 'neutral'` | `create()` | The same, in JavaScript |
| Status | Help | `[data-status="help"]` | `.nds-feedback` | Help text. Gray, with a question mark |
| Status | Help | `status: 'help'` | `create()` | The same, in JavaScript |
| Status | Loading (hint: A spinner in place of the icon) | `[data-status="loading"]` | `.nds-feedback` | Work that is still running. The icon turns into a spinner |
| Status | Loading (hint: A spinner in place of the icon) | `status: 'loading'` | `create()` | The same, in JavaScript |
| Size | SM (default) | — | — | A 16px icon, for a message in a form or in text |
| Size | MD | `.nds-md` | `.nds-feedback` | A 24px icon and larger text, for a status that stands alone |
| Size | MD | `size: 'md'` | `create()` | The same, in JavaScript |
| Size | LG | `.nds-lg` | `.nds-feedback` | A 32px icon and large text, for the main status of a page or a panel |
| Size | LG | `size: 'lg'` | `create()` | The same, in JavaScript |
| Style | Outline (default) | `.nds-outline` | `.nds-feedback` | The icon drawn as a line in the status color |
| Style | Solid | — | — | A filled disc in the status color, with a white symbol. On color, a light disc with a dark symbol, and in dark mode the neutral one too. It is the look with no style class, and it is stronger than outline |
| Style | Solid | `style: ''` | `create()` | The same, in JavaScript |
| Style | Ring (hint: A light halo around the disc) | `.nds-ring` | `.nds-feedback` | A solid disc with a light halo around it, for a status that must stand out |
| Style | Ring (hint: A light halo around the disc) | `style: 'ring'` | `create()` | The same, in JavaScript |
{: #fb-variants-table .nds-table .nds-responsive}

</div>
  </div>
</section>

<section id="feedback-behavior" class="nds-content-section nds-doc-behavior">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Behavior</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Permanent Message
{: .nds-block-title}

A permanent message is a hint that stays in place, such as "Use 8 characters or more". Mark it with `data-permanent`, or `permanent: true` in `create()`. When a newer message arrives in the same place, the hint hides instead of being removed. When that newer message is dismissed, the hint shows again.

</div>
  </div>
</section>

<section id="feedback-features" class="nds-content-section nds-doc-features">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Built-in Features</h2>
    </div>
    <div class="nds-section-body">
      <ul class="nds-list nds-grid nds-flat nds-divided nds-horizontal">
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-checkmark-circle-02" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Auto Icon by Status</span>
              <p class="nds-card-description">The status picks the icon: a check for success, an exclamation mark for warning and critical, a cross for error, "i" for info and neutral, and a question mark for help. The icon element stays empty in the markup.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-hierarchy" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Parent Status Inheritance</span>
              <p class="nds-card-description">A feedback icon inside any element with a <code class="nds-inline-code lang-html">data-status</code> takes that status, with no attribute of its own. This is how an alert, a form field and a progress bar color their icons.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-volume-high" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Screen Reader Announcement</span>
              <p class="nds-card-description"><code class="nds-inline-code lang-js">create()</code> marks the message so that a screen reader reads it when it appears. An error or a critical message is read at once, and any other status after the screen reader finishes what it is reading.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-arrow-reload-horizontal" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">One Message per Place</span>
              <p class="nds-card-description">A new message replaces the one already in the same place, so messages never pile up. A group's message leaves the messages of the fields inside the group, and a message beside one element leaves the message beside another. A target with <code class="nds-inline-code lang-html">hidden</code> shows while a message is in it, and hides again when the last one is dismissed.</p>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</section>

<section id="feedback-practices" class="nds-content-section nds-doc-practices">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Best Practices</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- Match the status to the message: error for a failure, success for a confirmation, warning for a risk, info for news, neutral for a general hint and help for help text.
- Keep the message to one short sentence.
- Use an icon alone only where the text around it already says the status. The icon has no text for screen readers.
- Add a message from a script with `NDS.Feedback.create()`, not with your own markup, so a screen reader reads it.
- Use SM in forms and in text. Use MD for a status that stands alone, and LG for the main status of a page or a panel.
- Keep Solid and Ring for a status that must stand out. Outline suits most messages.

</div>
  </div>
</section>

<section id="feedback-api" class="nds-content-section nds-doc-api">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">API</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Data Attributes
{: .nds-block-title}

| Attribute | Element | Effect |
|---|---|---|
| `data-status` | `.nds-feedback`, or any parent | `error`, `critical`, `success`, `warning`, `info`, `neutral`, `help` or `loading`. Sets the icon and the colors |
| `data-permanent` | `.nds-feedback` | Makes the message permanent. See Behavior |
{: .nds-table .nds-responsive}

### CSS Custom Properties
{: .nds-block-title}

Set these on the `.nds-feedback-icon`, on the `.nds-feedback`, or on a parent. Each status sets its own colors and shapes.

| Property | Default | Controls |
|---|---|---|
| `--feedback-size` | `16px`, `24px` with `nds-md`, `32px` with `nds-lg` | Size of the icon. It wins over a size class wherever you set it. A message with no size class takes its parent's size, such as 20px in a tooltip |
| `--feedback-color` | `var(--icon-neutral)` | Color of the outline icon. It changes in dark mode |
| `--feedback-icon-color` | `var(--feedback-icon-fill-neutral)` | Fill of the solid disc. On color it takes the light status shade. In dark mode it stays, except neutral, which turns white |
| `--feedback-ring` | `var(--icon-neutral-ring)` | Color of the ring halo |
| `--feedback-symbol-color` | The status's `--feedback-icon-symbol-*` token: white, black on a light disc | Color of the symbol on the solid disc |
| `--feedback-icon-symbol` | the "i" in a `.nds-feedback`, none elsewhere | Shape of the symbol, as an icon mask |
| `--feedback-icon-stroke` | `var(--nds-icon-information-circle)` | Shape of the outline icon, as an icon mask |
| `--feedback-icon-disc` | `var(--nds-icon-disc)` | Shape of the solid disc, as an icon mask |
| `--feedback-ring-inset` | 6% of the size | Inner edge of the ring, which closes the gap between the disc and the halo. `0` with `nds-outline` |
{: .nds-table .nds-responsive}

### Tokens
{: .nds-block-title}

Set a token at `:root`, or on a wrapper to reach every feedback icon inside it. Give a token with a Dark mode value a dark override too: see [Tokens](../foundations/tokens).

Source: the `feedback` group in `_sass/tokens/_components.scss`.

{{ site.data.tokens.components.feedback.html }}

It also reads these shared tokens. A change to one also changes other components.

Source: the `var()` reads in `_sass/components/_feedback.scss`.

{{ site.data.tokens.reads.feedback.html }}

### JavaScript
{: .nds-block-title}

There is no `init()`: nothing scans the page for feedback. The script only builds messages.

| Method | Effect |
|---|---|
| `NDS.Feedback.create(options)` | Builds a message, puts it in place and returns the element. It replaces the message already in the same place, but not a message that belongs to a field inside it |
| `NDS.Feedback.dismiss(elOrSelector)` | Removes one message, and shows again a permanent message it hid. Returns `false` when the message is not on the page |
| `NDS.Feedback.dismissAll(container, options)` | Removes every message in a container except the permanent ones, which show again. With `{ own: true }`, it leaves the messages of fields nested in the container. A message has a `.nds-feedback-message` or a `role`: a bare status icon, such as an Upload row's check mark, stays |
{: .nds-table .nds-responsive}

| Option | Default | Effect |
|---|---|---|
| `message` | `''` | The message text. Leave it out for an icon alone |
| `status` | `'neutral'` | The status, as in `data-status` |
| `target` | `null` | The element or selector the message goes to |
| `position` | `'append'` | `'append'` or `'prepend'` puts it inside the target, `'before'` or `'after'` beside it. This is where the message goes in the page, unlike Alert's `position`, which is the toast's screen corner |
| `size` | none | `'sm'`, `'md'` or `'lg'`. With none, the message takes no class: SM, or its parent's size |
| `style` | `'outline'` | `'outline'`, `''` for solid, or `'ring'` |
| `showIcon` | `true` | `false` leaves out the icon |
| `permanent` | `false` | Makes the message permanent |
| `ariaLive` | from the status | `'assertive'` for error and critical, else `'polite'` |
| `id`, `className` | none | An id and more classes for the message |
| `onCreate(el)`, `onDismiss()` | none | Run after the message is built, and when it is dismissed |
{: .nds-table .nds-responsive}

| Event | Fired on | Detail |
|---|---|---|
| `nds:feedback:created` | `document` | `{ feedback, options }`, after the message is in place |
| `nds:feedback:dismiss` | `document` | `{ feedback }`, before the message is removed |
{: .nds-table .nds-responsive}

<script type="text/html" id="fb-js-example" data-canon data-lang="js">
var hint = NDS.Feedback.create({
  message: 'Use 8 characters or more',
  status: 'help',
  target: '#password-hint',
  permanent: true
});
NDS.Feedback.create({
  message: 'The password is too short',
  status: 'error',
  target: '#password-hint'
});
// Later: the error goes, and the hint shows again
NDS.Feedback.dismissAll('#password-hint');
</script>

The full API is in the banner of `_js/nds-feedback.js`.

</div>
  </div>
</section>

<section id="feedback-related" class="nds-content-section nds-doc-related">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Related</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- [Forms](../components/form): `NDS.Form.setStatus()` shows field messages with it.
- [Alert](../components/alert): the status icon at the start of every alert.
- [User Feedback](../components/user-feedback): the thank-you message after a vote.
- [Upload](../components/upload): the status of each file.

</div>
  </div>
</section>
