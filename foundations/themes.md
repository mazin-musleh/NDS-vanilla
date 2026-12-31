---
layout: page
title: Themes
hero_title: Themes
hero_description: Dark mode, a theme menu, and your own brand colors, from a few seed colors or a stylesheet that overrides the color tokens.
breadcrumb: [["Foundations", "/components/?shelf=Foundations"]]
lang: en
direction: ltr
since: "1.1.0"
updated: "2.4.0"
last_edit: "31/12/2026 - 09:34 AM"
---

<section id="themes-overview" class="nds-content-section nds-doc-overview">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Overview</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

The `data-theme` attribute on `<html>` sets the page's colors. It holds a list of words: `dark` for dark mode and a theme name for the palette, as in `data-theme="dark crimson"`. With no attribute, the page shows the DGA palette in light mode. A dark mode toggle and a theme menu write the attribute for the user. Your own brand colors come from a custom palette or a stylesheet theme. Dark mode is experimental: it is not checked against the DGA standards yet.

Pick another component when:

- you need the token names to use in your own CSS: [Tokens](../foundations/tokens)
- one section needs a deep primary or dark background: [Section](../layout/section)

</div>
  </div>
</section>

<section id="themes-markup" class="nds-content-section nds-doc-markup nds-demo-section">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Markup</h2>
    </div>
    <div class="nds-section-body">
<script type="text/html" id="theme-toggle" data-canon data-screens="none" data-variants="themes-variants-table">
<button class="nds-btn nds-subtle nds-icon-only" data-theme-toggle aria-pressed="false" aria-label="Toggle dark mode" data-i18n-aria-label="topbar.toggle_dark_mode">
  <i class="nds-icon nds-hgi-moon-02" aria-hidden="true"></i>
</button>
</script>
<script type="text/html" id="theme-switch" data-canon>
<div class="nds-form-container nds-switch" data-theme-toggle>
  <div class="nds-form-header" data-feedback-target>
    <label for="theme-dark-switch">
      <span class="nds-label">Dark mode</span>
      <span class="nds-info">Switch between light and dark colors</span>
    </label>
  </div>
  <div class="nds-form-control">
    <div class="nds-switch-toggle nds-neutral">
      <input type="checkbox" id="theme-dark-switch" class="nds-switch-input" role="switch">
      <div class="nds-switch-track">
        <div class="nds-switch-thumb"></div>
      </div>
    </div>
  </div>
</div>
</script>
<script type="text/html" id="theme-menu" data-canon>
<div class="nds-dropmenu">
  <button class="nds-btn nds-secondary-outline nds-dropmenu-trigger">
    <span class="nds-label">Theme</span>
  </button>
  <div class="nds-dropmenu-menu nds-theme-menu" hidden>
    <div class="nds-dropmenu-scroll">
      <button class="nds-btn nds-subtle nds-dropmenu-item" data-theme-value="">
        <span class="nds-label">Default (DGA)</span>
      </button>
      <button class="nds-btn nds-subtle nds-dropmenu-item" data-theme-value="crimson">
        <span class="nds-label">Crimson</span>
      </button>
      <button class="nds-btn nds-subtle nds-dropmenu-item" data-theme-value="corporate">
        <span class="nds-label">Corporate</span>
      </button>
      <button class="nds-btn nds-subtle nds-dropmenu-item" data-theme-value="sunset">
        <span class="nds-label">Sunset</span>
      </button>
    </div>
  </div>
</div>
</script>
    </div>
  </div>
</section>

<section id="themes-variants" class="nds-content-section nds-doc-variants" hidden>
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Variants</h2>
    </div>
    <div class="nds-section-body" markdown="1">

The preview controls the real page: a click changes the look of this whole page, as it would on your site.

| Group | Option | Markup | On element | Use |
|---|---|---|---|---|
| Structure | Button toggle (default) | — | — | The dark mode button. Put it in the [Top Bar](../ui-shell/topbar), so it is on every page |
| Structure | Switch toggle | canon `#theme-switch` | — | Dark mode as a setting, on a settings page |
| Structure | Theme menu | canon `#theme-menu` | — | A menu of themes. Each option names its theme in `data-theme-value`. The empty value is the site's own look |
{: #themes-variants-table .nds-table .nds-responsive}

</div>
  </div>
</section>

<section id="themes-behavior" class="nds-content-section nds-doc-behavior">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Behavior</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Theme Menu
{: .nds-block-title}

NDS ships three themes: `crimson`, `corporate` (Cairo font) and `sunset` (Readex Pro font). A click on an option writes its `data-theme-value` into `data-theme` and keeps the `dark` word. A second click on the chosen option goes back to the site's own look, as the empty option does. That is what the page has without a pick: the DGA palette, or the theme, palette or stylesheet you put on `<html>` and in the `<head>`.

Each pick also writes `?theme=name` in the address bar. A page that opens with that link applies the option, if a menu on the page has it. The Back button does not bring back an older theme: the latest pick stays.

### Custom Palette
{: .nds-block-title}

Set `data-palette` and the seed colors on `<html>`, and NDS builds the whole palette from them, dark mode included. `--brand-primary` is the only seed you must set. The palette needs Chrome 119, Safari 16.4 or Firefox 128. An older browser shows the DGA palette.

<script type="text/html" id="theme-palette-html" data-canon data-preview="none" data-js="theme-palette-css">
<html lang="ar" dir="rtl" data-palette style="--brand-primary: #7c3aed; --brand-secondary: #ec4899; --neutral-tint: 0.4;">
</script>
<script type="text/html" id="theme-palette-css" data-canon data-lang="css" data-tab-label="CSS">
:root[data-palette] {
  --brand-primary: #7c3aed;
  --brand-secondary: #ec4899;
  --neutral-tint: 0.4;
}
</script>

A theme option with `data-seed-*` attributes applies a custom palette on click, and saves it. Click the button to see this page in the palette. Click it again to go back to the DGA default.

<script type="text/html" id="theme-custom-option" data-canon data-screens="none">
<button class="nds-btn nds-primary" data-theme-value="violet" data-seed-primary="#7c3aed" data-seed-secondary="#ec4899" data-seed-tint="0.4">
  <span class="nds-label">Violet palette</span>
</button>
</script>

### Stylesheet Themes
{: .nds-block-title}

A stylesheet theme is your own CSS file that sets the color tokens at `:root`. Load it with a `<link>` in the `<head>`, right after the critical CSS, so it applies before first paint. If the page also has a theme menu, give the link `id="nds-theme-stylesheet"`: a pick then replaces your brand, and the empty option brings it back.

<script type="text/html" id="theme-sheet-html" data-canon data-preview="none" data-js="theme-sheet-css">
<link rel="stylesheet" href="assets/themes/my-brand.css">
</script>
<script type="text/html" id="theme-sheet-css" data-canon data-lang="css" data-tab-label="Theme CSS">
/* DGA values shown: replace them with your brand colors. The status and base colors stay DGA. */
:root {
  /* Primary ramp: your brand color is the 600 step */
  --colors-primary-25:  #f7fdf9;
  --colors-primary-50:  #f3fcf6;
  --colors-primary-100: #dff6e7;
  --colors-primary-200: #b8eacb;
  --colors-primary-300: #88d8ad;
  --colors-primary-400: #54c08a;
  --colors-primary-500: #25935f;
  --colors-primary-600: #1b8354;
  --colors-primary-700: #166a45;
  --colors-primary-800: #14573a;
  --colors-primary-900: #104631;
  --colors-primary-950: #092a1e;
  /* Primary tints: chips, table selection, footer */
  --colors-primary-alpha-10: #1b835419;
  --colors-primary-alpha-20: #1b835433;
  --colors-primary-alpha-30: #1b83544c;
  --colors-primary-alpha-40: #1b835466;
  --colors-primary-alpha-50: #1b83547f;
  --colors-primary-alpha-60: #1b835499;
  --colors-primary-alpha-70: #1b8354b2;
  --colors-primary-alpha-80: #1b8354cc;
  --colors-primary-alpha-90: #1b8354e5;

  /* Set the secondary, tertiary (500 step) and neutral ramps the same way. The names are on the Tokens page */

  /* Deep brand surfaces: hero, footer, image overlay */
  --background-primary-strong: var(--colors-primary-900);
  --background-primary-light:  var(--colors-primary-50);
  --background-image-overlay:  var(--colors-primary-950);
}

/* Dark mode fixes. :root:root wins wherever this sheet loads. The second selector reaches dark areas, and wins only after the critical CSS. */
:root:root[data-theme~="dark"],
[data-theme~="dark"]:not(:root) {
  --background-card:   #1f2a37;
  --background-footer: #0c111b;
}
</script>

A theme option can load a stylesheet theme on click: `data-theme-css` names the CSS file, and `data-theme-js` names a script. The [event themes](../events/) are stylesheet themes that load from one script tag.

A stylesheet theme can also place your brand art, such as a pattern, a divider or a footer graphic. Put it on the root of a section or the footer: a background image on `.nds-content-section` or `.nds-footer`, or an image in their `::before` or `::after`, with `pointer-events: none`. NDS draws nothing in those two pseudo-elements. Never restyle a part inside a component. A banner photo goes in the hero's own image markup. The event themes place their art this way.

### Dark Areas
{: .nds-block-title #dark-areas}

`data-theme="dark"` on any element renders it and everything inside it in dark mode. Put it on a dark surface, such as a deep primary section, the footer or a card on a photo. In the preview, the second card carries it.

<script type="text/html" id="theme-dark-area" data-canon data-preview="page" data-preview-light data-preview-height="260" data-preview-style="body{padding:24px}">
<div class="nds-grid" style="--max-col: 2; --mid-col: 2; --min-col: 1;">
  <div class="nds-card nds-stroke">
    <div class="nds-card-content">
      <div class="nds-card-text">
        <div class="nds-card-corner">
          <span class="nds-tag" data-status="success"><span class="nds-label">Approved</span></span>
        </div>
        <span class="nds-card-title">Building permit</span>
        <p class="nds-card-description">Request 1184, Riyadh. Valid until 30 June 2027.</p>
      </div>
    </div>
    <div class="nds-card-actions">
      <a href="#" class="nds-btn nds-primary"><span class="nds-label">View permit</span></a>
    </div>
  </div>
  <div class="nds-card nds-stroke" data-theme="dark">
    <div class="nds-card-content">
      <div class="nds-card-text">
        <div class="nds-card-corner">
          <span class="nds-tag" data-status="success"><span class="nds-label">Approved</span></span>
        </div>
        <span class="nds-card-title">Building permit</span>
        <p class="nds-card-description">Request 1184, Riyadh. Valid until 30 June 2027.</p>
      </div>
    </div>
    <div class="nds-card-actions">
      <a href="#" class="nds-btn nds-primary"><span class="nds-label">View permit</span></a>
    </div>
  </div>
</div>
</script>

### Color Areas
{: .nds-block-title #oncolor-areas}

Words in `data-theme` make any element a colored area: a section, a hero, a side menu, a card or a plain `div`. Three kinds of word combine:

- **Mode:** `dark` gives the area dark tokens.
- **Look:** `oncolor` makes the parts take their on-color look. A primary button turns white, a field shows the surface through it, and a checked box is white with a primary mark.
- **Fill:** `primary` paints a deep primary surface and `neutral` paints a dark gray one. Add `gradient` to `primary` for a gradient from deep primary to primary. `gradient` does nothing on `neutral`. Without `dark`, `primary` paints a light primary tint instead, and the parts keep their colors.

| Markup | Result |
|---|---|
| `data-theme="dark oncolor primary"` | Deep primary fill, on-color look |
| `data-theme="dark oncolor primary gradient"` | Primary gradient, on-color look |
| `data-theme="dark neutral"` | Dark gray fill, dark look |
| `data-theme="primary"` | Light primary tint, the parts keep their colors |
| `data-theme="dark oncolor"` | Your own fill, on-color look |
{: .nds-table .nds-responsive}

A fill word only paints. It does not set the look, so write `oncolor` yourself on a primary fill. Use `dark oncolor` alone on a fill NDS does not paint, such as your own color or a photo. In the preview, the section carries it.

<script type="text/html" id="theme-oncolor-area" data-canon data-preview="page" data-preview-light data-preview-height="320" data-preview-flush>
<section class="nds-content-section" data-theme="dark oncolor primary">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Track a request</h2>
      <p class="nds-section-description">Enter the number from your confirmation message.</p>
    </div>
    <div class="nds-section-body">
      <div class="nds-flex nds-col" style="--align: flex-start; --gap: var(--spacing-xl)">
        <div class="nds-form-container">
          <div class="nds-form-header">
            <label for="request-number">
              <span class="nds-label">Request number</span>
            </label>
          </div>
          <div class="nds-form-control">
            <input type="text" id="request-number" name="request-number" class="nds-input" placeholder="Enter the request number">
          </div>
        </div>
        <div class="nds-form-container nds-checkbox">
          <div class="nds-form-header">
            <label for="request-notify">
              <span class="nds-label">Send me updates</span>
            </label>
          </div>
          <div class="nds-form-control">
            <input type="checkbox" id="request-notify" name="request-notify" value="on" class="nds-checkbox-input" checked>
          </div>
        </div>
        <button type="button" class="nds-btn nds-primary">
          <span class="nds-label">Track</span>
        </button>
      </div>
    </div>
  </div>
</section>
</script>

Every area word needs `dark`, except `primary`, which paints its light tint without it. Without `dark`, the other words do nothing. Print drops `dark`, so an area prints light: a primary area prints as the tint. A menu, a tooltip or a dialog that opens in the area keeps the dark area's colors, on its own panel. In a neutral area, a darker field takes the neutral-700 fill. `--gradient-angle` sets the gradient direction. The [audit](../core/audit) flags a missing `dark`, a `gradient` without `primary`, two fill words on one element, and a dark primary area without `oncolor`. High contrast flattens every fill.

On a section, `.nds-primary`, `.nds-gradient-primary` and `.nds-neutral` still work but are deprecated and go in v3. Use the words.

</div>
  </div>
</section>

<section id="themes-features" class="nds-content-section nds-doc-features">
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
              <p class="nds-card-description">A toggle or a theme menu works with no setup code. On a page that has none at load, call <code class="nds-inline-code lang-js">NDS.init.refresh()</code> after you add the first one.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-database" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Preference Persistence</span>
              <p class="nds-card-description">The script saves the mode and the theme in <code class="nds-inline-code lang-js">localStorage</code> (<code class="nds-inline-code lang-js">nds-theme</code>, and <code class="nds-inline-code lang-js">nds-palette</code> for a custom palette). Every page restores them.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-paint-bucket" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Zero-Flash</span>
              <p class="nds-card-description">A script in the <a href="../ui-shell/head">head</a> writes the saved mode and theme before first paint. A saved custom palette comes back after first paint, so it can flash on load.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-sparkles" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Circular Reveal Animation</span>
              <p class="nds-card-description">The new colors grow in a circle from the clicked control. Without View Transitions support, or with reduced motion, they change at once.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-moon-02" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Light and Dark</span>
              <p class="nds-card-description">Every theme and custom palette has a dark mode. Dark pages and dark areas print in light colors.</p>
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
              <p class="nds-card-description">Read and change the mode with <code class="nds-inline-code lang-js">NDS.Theme.get()</code>, <code class="nds-inline-code lang-js">set()</code> and <code class="nds-inline-code lang-js">toggle()</code>.</p>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</section>

<section id="themes-practices" class="nds-content-section nds-doc-practices">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Best Practices</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- Use a custom palette for a brand color with dark mode built for you. Use a stylesheet theme for exact colors, older browsers, or styles beyond color.
- Check the contrast of a custom palette: 4.5:1 for text and 3:1 for controls, on white. NDS does not check the steps it builds.
- Change the mode with `NDS.Theme.set()` or `toggle()`, not by writing `data-theme`. They keep the theme name, save the choice and update the toggles.
- Use semantic tokens in your own CSS, such as `--background-card`. A hard-coded color follows neither dark mode nor the theme.
- Write your own dark rules with `[data-theme~="dark"]`, never `[data-theme="dark"]`. The attribute can hold a theme name too.
- Put `data-theme="dark"` on the dark surface, not on each component inside it. For a deep primary surface, write `data-theme="dark oncolor primary"`: the fill words paint, and `oncolor` sets the look.

</div>
  </div>
</section>

<section id="themes-api" class="nds-content-section nds-doc-api">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">API</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Data Attributes
{: .nds-block-title}

| Attribute | Element | Effect |
|---|---|---|
| `data-theme` | `<html>` | The mode and the theme, as words: `dark`, a theme name, or both. Light mode has no word. The script writes it on each pick, and the head script writes the saved value before first paint |
| `data-palette` | `<html>` | Builds the palette from the `--brand-*` seeds. The script sets it when the user picks an option with `data-seed-primary`, and removes it when the user picks another option |
| `data-theme="dark"` | any element except `<html>` | Renders the element and everything inside it in dark mode. A theme name does nothing here |
| `data-theme="dark oncolor"` | any element except `<html>` | Makes a dark area whose parts take their on-color look, on a fill you paint yourself. `oncolor` without `dark` does nothing |
| `data-theme="dark oncolor primary"`, `"dark oncolor primary gradient"`, `"dark neutral"` | any element except `<html>` | The fill words paint the surface: deep primary, a primary gradient, or dark gray. They need `dark`, and they do not set the look. `gradient` needs `primary`. `data-theme="primary"` without `dark` paints a light primary tint |
| `data-theme-toggle` | a button, or a `.nds-switch` | Makes it a dark mode toggle |
| `aria-pressed` | a dark mode toggle | Write `false` in the markup. The script sets `true` in dark mode and `false` in light mode. It also swaps the moon and sun icons, and checks the switch in dark mode |
| `data-theme-value` | a theme option: a button, or a `.nds-switch` | The theme name the option applies. Leave it empty for the site's own look |
| `aria-current` | a theme option | The script sets `true` on the chosen option and `false` on the others. It also checks the switch of the chosen option |
| `data-seed-primary` | a theme option | Makes it a custom palette option, with this primary seed |
| `data-seed-secondary`, `-tertiary`, `-tint`, `-font`, `-weight-regular`, `-weight-medium`, `-weight-semibold`, `-weight-bold` | a theme option with `data-seed-primary` | Set `--brand-secondary`, `--brand-tertiary`, `--neutral-tint`, `--nds-font-brand` and the four `--font-weight-*` values, in that order |
| `data-theme-css` | a theme option | A stylesheet URL. The script adds it as `<link id="nds-theme-stylesheet">` when the user picks the option, and removes it when the user picks another one |
| `data-theme-js` | a theme option | A script URL. The script loads it once: on the first pick, or at load when it is the saved theme |
{: .nds-table .nds-responsive}

A `<meta name="theme-color">` sets the color of the browser bar on a phone. The script writes the top bar's background color into it, unless the meta has a `media` attribute.

### CSS Custom Properties
{: .nds-block-title}

Set the `--brand-*` seeds and `--neutral-tint` on `<html>` with `data-palette`. Set the others on `<html>`, or at `:root` in a stylesheet theme.

| Property | Default | Controls |
|---|---|---|
| `--brand-primary` | — | The primary seed: the 600 step of the primary colors |
| `--brand-secondary` | the primary hue + 150° | The secondary seed: the 600 step of the secondary colors |
| `--brand-tertiary` | the primary hue − 30° | The tertiary seed: the 500 step of the tertiary colors |
| `--neutral-tint` | `1` | How much of the primary hue the gray scale takes. `0` is a true gray |
| `--nds-font-brand` | `'IBM Plex Sans Arabic', sans-serif` | The typeface, such as `'Cairo', sans-serif`. Your page loads the font |
| `--font-weight-regular`, `-medium`, `-semibold`, `-bold` | `400`, `500`, `600`, `700` | The four font weights. Corporate and Sunset set `300`, `400`, `500`, `600` |
| `--background-primary-strong` | `var(--colors-primary-900)` | The deep primary surface of the hero and the footer |
| `--background-primary-light` | `var(--colors-primary-50)` | The light primary surface, such as the sub hero. A custom palette sets it to `--background-primary-faint` |
| `--background-image-overlay` | `var(--colors-primary-950)` | The overlay color on hero images. A custom palette sets it to `--colors-neutral-950` |
| `--colors-*` | the DGA palette | The color ramps: primary, secondary, tertiary, neutral and status. Set them in a stylesheet theme for exact colors |
{: .nds-table .nds-responsive}

### JavaScript
{: .nds-block-title}

`NDS.Theme` controls the mode on every page, with or without a toggle. It fires no events.

| Method | Effect |
|---|---|
| `NDS.Theme.get()` | Returns `'dark'` or `'light'` |
| `NDS.Theme.set(mode, el)` | Sets `'dark'` or `'light'`, keeps the theme name, and saves the choice. The reveal grows from the center of `el`, or from the center of the screen without it |
| `NDS.Theme.toggle(el)` | Switches between dark and light, like `set()` |
| `NDS.Theme.init()` | Syncs the toggles and the theme menu, and loads the saved theme. The loader calls it when the page has a toggle or a theme option. A later call syncs a toggle or a menu you add after load |
{: .nds-table .nds-responsive}

There is no method to pick a theme. To set a palette from code, set the seeds and `data-palette` yourself. NDS does not save it.

<script type="text/html" id="theme-js" data-canon data-lang="js">
NDS.Theme.set('dark');

// A custom palette
var root = document.documentElement;
root.style.setProperty('--brand-primary', '#7c3aed');
root.style.setProperty('--neutral-tint', '0.4');
root.setAttribute('data-palette', '');

// Back to the DGA palette
['--brand-primary', '--brand-secondary', '--brand-tertiary', '--neutral-tint'].forEach(function (p) {
  root.style.removeProperty(p);
});
root.removeAttribute('data-palette');
</script>

The full API is in the banner of `_js/nds-theme.js`.

</div>
  </div>
</section>

<section id="themes-related" class="nds-content-section nds-doc-related">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Related</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- [Top Bar](../ui-shell/topbar): the dark mode button, on every page.
- [Section](../layout/section): the Primary, Gradient and Neutral colors write the fill words.
- [Side Menu](../ui-shell/sidemenu): the Primary, Gradient and Neutral colors write the fill words.
- [Head](../ui-shell/head): the script that writes the saved theme before first paint.
- [Event themes](../events/): stylesheet themes for national days and seasons.

</div>
  </div>
</section>
