---
layout: page
title: Switch
hero_title: Switch
hero_description: A switch turns one setting on or off, and the change applies at once
breadcrumb: [["Components", "/components/?shelf=Components"]]
lang: en
direction: ltr
since: "1.0.0"
updated: "2.4.0"
last_edit: "31/12/2026 - 09:03 PM"
---

<section id="switch-overview" class="nds-content-section nds-doc-overview">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Overview</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

A switch turns one setting on or off. The change takes effect at once. It is a checkbox input drawn as a track and a thumb, inside a form field with a label and optional info text. Related switches go in a group under one legend.

Pick another component when:

- the change applies only after the user submits a form: [Checkbox](../components/checkbox)
- the user picks one of three or more options: [Radio buttons](../components/radio)

</div>
  </div>
</section>

<section id="switch-markup" class="nds-content-section nds-doc-markup nds-demo-section">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Markup</h2>
    </div>
    <div class="nds-section-body">
<script type="text/html" id="switch-single" data-canon data-variants="switch-variants-table" data-harness="form">
<div class="nds-form-container nds-switch">
  <div class="nds-form-header" data-feedback-target>
    <label for="switch-1">
      <span class="nds-label">Enable notifications</span>
      <span class="nds-info">Receive push notifications for important updates</span>
    </label>
  </div>
  <div class="nds-form-control">
    <div class="nds-switch-toggle">
      <input type="checkbox" id="switch-1" name="notifications" value="enabled" class="nds-switch-input">
      <div class="nds-switch-track">
        <div class="nds-switch-thumb"></div>
      </div>
    </div>
  </div>
</div>
</script>
<script type="text/html" id="switch-group" data-canon>
<fieldset class="nds-form-group nds-switch-group">
  <legend class="nds-label">Notification preferences</legend>
  <div class="nds-form-container nds-switch">
    <div class="nds-form-header">
      <label for="switch1">
        <span class="nds-label">Email alerts</span>
      </label>
    </div>
    <div class="nds-form-control">
      <div class="nds-switch-toggle">
        <input type="checkbox" id="switch1" name="notifications" value="email" class="nds-switch-input">
        <div class="nds-switch-track">
          <div class="nds-switch-thumb"></div>
        </div>
      </div>
    </div>
  </div>
  <div class="nds-form-container nds-switch">
    <div class="nds-form-header">
      <label for="switch2">
        <span class="nds-label">Push notifications</span>
        <span class="nds-info">Instant alerts on your device</span>
      </label>
    </div>
    <div class="nds-form-control">
      <div class="nds-switch-toggle">
        <input type="checkbox" id="switch2" name="notifications" value="push" class="nds-switch-input">
        <div class="nds-switch-track">
          <div class="nds-switch-thumb"></div>
        </div>
      </div>
    </div>
  </div>
  <div class="nds-form-container nds-switch">
    <div class="nds-form-header">
      <label for="switch3">
        <span class="nds-label">SMS alerts</span>
      </label>
    </div>
    <div class="nds-form-control">
      <div class="nds-switch-toggle">
        <input type="checkbox" id="switch3" name="notifications" value="sms" class="nds-switch-input">
        <div class="nds-switch-track">
          <div class="nds-switch-thumb"></div>
        </div>
      </div>
    </div>
  </div>
</fieldset>
</script>
    </div>
  </div>
</section>

<section id="switch-variants" class="nds-content-section nds-doc-variants" hidden>
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Variants</h2>
    </div>
    <div class="nds-section-body" markdown="1">

Checked goes on one switch: the builder uses `#switch-1` or `#switch1`, but on a page it goes on the switch you mean.

| Group | Option | Markup | On element | Use |
|---|---|---|---|---|
| Structure | Single (default) | — | — | One setting on its own |
| Structure | Group | canon `#switch-group` | — | Related settings under one legend |
| Size | SM | `.nds-sm` | `.nds-switch` | 36×18px track, 12px thumb. Dense forms and tables |
| Size | MD (default) | — | — | 48×24px track, 16px thumb. Most forms |
| Size | LG | `.nds-lg` | `.nds-switch` | 56×28px track, 20px thumb. Touch-first screens |
| Color | Neutral (demo: + checked) | `.nds-neutral` | `.nds-switch-toggle` | The on state uses the neutral color, not the primary color. Use it when the setting is not a brand action. The color shows only when the switch is on, so the demo also turns on Checked |
| Checked | Checked (id: checked) | `[checked]` | `#switch-1` | The switch is on when the page loads |
| Checked | Checked (id: checked) | `[checked]` | `#switch1` | The same, on the first switch of a group |
| Validation (any) | Required (hint: Press Validate with every switch off) | `[data-required]` | `.nds-switch-group` | At least one switch must be on before the form submits. Group only |
| Validation (any) | At least 2 (hint: Press Validate with one switch on) | `[data-min-checked="2"]` | `.nds-switch-group` | At least 2 switches must be on. Group only. Say the rule in the legend |
| Validation (any) | At most 2 (hint: Turn on all three switches, then press Validate) | `[data-max-checked="2"]` | `.nds-switch-group` | No more than 2 switches may be on. Group only. Say the rule in the legend |
| Disabled | Disabled | `[disabled]` | `.nds-switch-input` | The user cannot change the setting now |
| Label first | Label first (hint: The label before the switch. Single only) | `.nds-reverse` | `.nds-switch:not(.nds-switch-group > *)` | The label before the switch. At the end of a line, such as a section action, the switch stays in place when the label changes. Single only: a switch in a group ignores it |
| Stacked | Stacked (hint: The label above the switch. Single only) | `.nds-stacked` | `.nds-switch:not(.nds-switch-group > *)` | The label above the switch, not beside it. For a narrow column, such as a page header action. Single only: a switch in a group ignores it |
| Layout | Row | `.nds-horizontal` | `.nds-switch-group` | Group only. The switches sit side by side and wrap |
| Field states | Label, info, feedback, required | — | — | Shared by every form field. See [Forms](../components/form) |
{: #switch-variants-table .nds-table .nds-responsive}

</div>
  </div>
</section>

<section id="switch-features" class="nds-content-section nds-doc-features">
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
              <span class="nds-card-title">Form Integration</span>
              <p class="nds-card-description">Every switch starts on its own. No init call is needed.</p>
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
              <span class="nds-card-title">Toggle Input</span>
              <p class="nds-card-description">A click on the track, on a label inside the control or on the label in the field header toggles the switch. Space and Enter toggle it from the keyboard, and screen readers announce it as a switch. Every change of the input, including <code class="nds-inline-code lang-js">NDS.setValue()</code>, checks the field again and fires <code class="nds-inline-code lang-js">nds:switch:change</code>.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-square-lock-02" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Disabled Sync</span>
              <p class="nds-card-description"><code class="nds-inline-code lang-html">disabled</code> on the input and <code class="nds-inline-code lang-html">data-state="disabled"</code> on the container stay in sync, in both directions.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-cursor-02" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Visual Feedback</span>
              <p class="nds-card-description">A ripple grows around the track on hover. The thumb widens while the track is pressed, and slides to the other end when the switch toggles. In Windows contrast themes the thumb and the on track take system colors, so on and off stay clear.</p>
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
              <span class="nds-card-title">Mobile Spacing</span>
              <p class="nds-card-description">On phones, the gap between a switch and its label is smaller, and so is the gap between rows in a group.</p>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</section>

<section id="switch-practices" class="nds-content-section nds-doc-practices">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Best Practices</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- Write the label as the setting, not the action: "Email alerts", not "Turn on email alerts".
- Apply the change as soon as the switch moves. Do not add a Save button for a switch.
- Use `nds-sm` in dense forms and tables, and `nds-lg` on touch-first screens.
- Use `nds-neutral` when the setting is not a brand action.
- Use `nds-reverse` for a switch at the end of a line, such as a section action, so the switch stays in place when its label changes. `NDS.init.audit()` flags one without it in `.nds-section-action` and `.nds-toolbar-end`.
- For the label, info text, feedback and the required mark, see [Forms](../components/form). They work the same on every field.
- If the change fails, turn the switch back and show feedback on the field.

</div>
  </div>
</section>

<section id="switch-api" class="nds-content-section nds-doc-api">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">API</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Data Attributes
{: .nds-block-title}

| Attribute | Element | Effect |
|---|---|---|
| `data-state~="disabled"` | `.nds-switch` | Not-allowed cursor and muted track and thumb. Also disables the input |
| `data-state~="disabled"` | `.nds-switch-group` | Disables every input in the group, and turns off pointer events. The group's title takes the disabled color |
| `data-required` | `.nds-switch-group` | At least one switch must be on before the form submits. It adds the required mark to the legend |
| `data-min-checked`, `data-max-checked` | `.nds-switch-group` | The fewest and the most switches that may be on. The same rules as a [checkbox group](../components/checkbox) |
| `data-error-message` | `.nds-switch-group` | Replaces the message when no switch is on. The `data-min-checked` and `data-max-checked` messages stay |
| `data-feedback-target` | `.nds-form-header` | Receives the feedback message of the field |
{: .nds-table .nds-responsive}

### CSS Custom Properties
{: .nds-block-title}

Set these on `.nds-switch`. The size classes set the first five.

| Property | Default | Controls |
|---|---|---|
| `--switch-width` | `48px` | Track width |
| `--switch-height` | `24px` | Track height |
| `--switch-thumb-size` | `16px` | Thumb diameter |
| `--switch-thumb-offset` | `4px` | Gap between the thumb and the track edge |
| `--nds-input-size` | `20px` | Label line height |
| `--switch-track-bg` | `var(--background-default)` | Track background when off |
| `--switch-track-border` | `var(--switch-neutral-default)` | Track border when off |
| `--switch-thumb-bg` | `var(--switch-neutral-default)` | Thumb color when off |
{: .nds-table .nds-responsive}

### Tokens
{: .nds-block-title}

Set a token at `:root`, or on a wrapper to reach every switch inside it. Give a token with a Dark mode value a dark override too: see [Tokens](../foundations/tokens).

Source: the `switch` group in `_sass/tokens/_components.scss`.

{{ site.data.tokens.components.switch.html }}

It also reads these shared tokens. A change to one also changes other components.

Source: the `var()` reads in `_sass/components/_switch.scss`.

{{ site.data.tokens.reads.switch.html }}

### JavaScript
{: .nds-block-title}

| Method | Effect |
|---|---|
| `NDS.Switch.getValue(el)` | Returns `true` when the switch is on and `false` when it is off, or `''` when the switch is not found. `el` is the `.nds-switch`, its input, its `id` or a selector |
| `NDS.Switch.setValue(el, value)` | Turns the switch on or off as a user does, and returns `true`. It returns `false`, and changes nothing, when `value` is not `true` or `false` |
| `NDS.Switch.clear(el)` | Turns the switch off |
{: .nds-table .nds-responsive}

| Event | Fired on | Detail |
|---|---|---|
| `nds:switch:change` | `.nds-switch-toggle` (bubbles) | `{ checked, value, input }` |
{: .nds-table .nds-responsive}

The full API is in the banner of `_js/nds-switch.js`.

<script type="text/html" id="switch-js" data-canon data-lang="js">
document.querySelector('.nds-switch-toggle').addEventListener('nds:switch:change', function (e) {
  console.log(e.detail.checked, e.detail.value);
});

var input = document.querySelector('.nds-switch-input');
input.checked = !input.checked;
input.dispatchEvent(new Event('change'));
</script>

</div>
  </div>
</section>
