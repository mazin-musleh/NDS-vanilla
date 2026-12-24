---
layout: page
title: Accessibility
hero_title: Accessibility - Platforms Code Template
hero_description: A site-wide panel where visitors turn on accessibility modes, adjust text and pick a color filter, with every choice kept across pages
breadcrumb: [["UI Shell", "/components/?shelf=UI%20Shell"]]
lang: en
direction: ltr
since: "1.0.5"
updated: "2.3.x"
last_edit: "25/12/2026 - 01:42 AM"
---

<section id="accessibility-overview" class="nds-content-section nds-doc-overview">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Overview</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

The accessibility panel is a [Panel](../components/panel) that a [FAB](../components/fab) opens on every page. It has three groups. Quick Settings are switches that turn on several settings at once. Text and Reading holds tiles for text size, spacing, alignment, highlights, motion and the reading mask. Colors and Contrast holds the color filters. Each choice writes a token on `<html>`, and CSS changes the page from that token.

Pick another component when:

- the visitor only switches between light and dark: [Themes](../foundations/themes)
- the setting belongs to one form or page: [Switch](../components/switch)

</div>
  </div>
</section>

<section id="accessibility-markup" class="nds-content-section nds-doc-markup nds-demo-section">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Markup</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

<script type="text/html" id="a11y-preview" data-canon data-code="none" data-screens="none">
<button type="button" class="nds-btn nds-secondary-outline" data-accessibility-toggle data-panel-toggle="nds-accessibility-panel">
  <i class="nds-icon nds-hgi-accessibility" aria-hidden="true"></i>
  <span class="nds-label">Open the accessibility panel</span>
</button>
</script>

<script type="text/html" id="a11y-fab" data-canon data-preview="none">
<!-- On every NDS page, after the footer -->
<button class="nds-btn nds-primary nds-circle nds-icon-only nds-fab nds-accessibility-toggle"
        type="button"
        aria-label="Accessibility settings"
        data-i18n-aria-label="accessibility.panel_label"
        aria-expanded="false"
        data-fab-side="auto"
        data-panel-side="end"
        data-panel-toggle="nds-accessibility-panel"
        data-accessibility-toggle
        hidden>
  <i class="nds-icon nds-hgi-accessibility" aria-hidden="true"></i>
</button>
</script>

The FAB ships `hidden`, and the FAB script shows it once it is docked. A new page needs its own copy, after the footer.

</div>
  </div>
</section>

<section id="accessibility-behavior" class="nds-content-section nds-doc-behavior">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Behavior</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Triggers
{: .nds-block-title}

Any button with `data-accessibility-toggle` and `data-panel-toggle` opens the panel, as the FAB does. The first attribute builds the panel on the first press, with a spinner on the button for about one second. The second opens and closes the panel after that. To open it from your own code, call `NDS.Accessibility.open()`, as in the API.

While settings are on, each trigger shows how many on a badge over its icon, as the Filter button does. The number is the sum of the three group counts, and it is also added to the button's name for screen readers, such as "Accessibility settings (3)". A trigger with no icon shows no badge.

<script type="text/html" id="a11y-trigger" data-canon data-preview="none">
<button type="button" class="nds-btn nds-secondary-outline" data-accessibility-toggle data-panel-toggle="nds-accessibility-panel">
  <i class="nds-icon nds-hgi-accessibility" aria-hidden="true"></i>
  <span class="nds-label">Accessibility settings</span>
</button>
</script>

### Panel Position
{: .nds-block-title}

The panel slides in from the end edge, and the FAB docks there too. To move both, set `data-panel-side` on the FAB: with `data-fab-side="auto"`, the FAB docks on that side too. The first button pressed builds the panel on its own `data-panel-side`, so give every trigger the same value. A custom panel uses the `data-panel-side` on its `<aside>`.

### Help Links
{: .nds-block-title}

The panel can carry your site's own help. Write each address on the FAB, or on any other `data-accessibility-toggle` button. An entry with no address does not show.

<script type="text/html" id="a11y-help" data-canon data-preview="none">
<button type="button" class="nds-btn nds-secondary-outline" data-accessibility-toggle data-panel-toggle="nds-accessibility-panel"
        data-accessibility-statement="/accessibility-statement"
        data-accessibility-report="mailto:accessibility@example.gov.sa"
        data-accessibility-sign-language="/sign-language">
  <i class="nds-icon nds-hgi-accessibility" aria-hidden="true"></i>
  <span class="nds-label">Accessibility settings</span>
</button>
</script>

NDS does not translate to sign language. To open a service that has its own script, write `data-accessibility-sign-language` with no value. The button then closes the panel and fires `nds:accessibility:sign-language`, and your code opens the service.

### Loading
{: .nds-block-title}

The script loads at page load only for a visitor with saved settings, or whose device asks for more contrast, so their modes apply without a press. Its CSS loads with it, so the page can show without the saved modes for a moment. To stop that flash, add `<link rel="stylesheet" href="assets/css/nds-accessibility.min.css">` in `<head>`, after the main stylesheet. A preload does not stop it. The link blocks the first paint for every visitor.

### Custom Panel
{: .nds-block-title}

To change the panel, put your own copy in a `<template class="nds-panel-template">` on every page that has the FAB. It replaces the panel the script builds. The copy below is that panel, with its English text. NDS still writes the page language's word into every element that keeps a `data-i18n` or `data-i18n-{attribute}` marker. Remove the marker to keep your own text.

<script type="text/html" id="a11y-panel" data-canon data-preview="none">
<template class="nds-panel-template">
  <dialog id="nds-accessibility-panel"
     class="nds-panel nds-accessibility-panel"
     data-panel-side="end"
     aria-label="Accessibility settings"
     data-i18n-aria-label="accessibility.panel_label"
     data-accessibility-panel>

    <div class="nds-panel-header">
      <span class="nds-featured-icon nds-circle">
        <i class="nds-icon nds-hgi-accessibility" aria-hidden="true"></i>
      </span>
      <div class="nds-panel-text">
        <h2 class="nds-panel-title" data-i18n="accessibility.panel_title">Accessibility Tools</h2>
      </div>
      <button class="nds-btn nds-subtle nds-icon-only"
          data-panel-close
          type="button"
          aria-label="Close accessibility panel"
          data-i18n-aria-label="accessibility.close_panel">
        <i class="nds-icon nds-hgi-cancel-01" aria-hidden="true"></i>
      </button>
    </div>

    <div class="nds-panel-body">
      <div class="nds-scroll-more nds-divided">
        <div class="nds-scroll-more-content">

          <div class="nds-sr-only" data-a11y-status role="status" aria-live="polite" aria-atomic="true"></div>

          <!-- Display — quick toggle -->
          <div class="nds-accessibility-quick">
            <button class="nds-btn nds-subtle nds-theme-toggle-wrap"
                data-theme-toggle
                type="button">
              <i class="nds-icon nds-hgi-moon-02" aria-hidden="true"></i>
              <span class="nds-label" data-theme-label="dark" data-i18n="accessibility.dark_mode">Dark mode</span>
              <span class="nds-label" data-theme-label="light" data-i18n="accessibility.light_mode">Light mode</span>
            </button>
            <a class="nds-btn nds-subtle" data-accessibility-link="sign-language" hidden>
              <i class="hgi hgi-stroke hgi-sign-language-c" aria-hidden="true"></i>
              <span class="nds-label" data-i18n="accessibility.sign_language">Sign language</span>
            </a>
            <button class="nds-btn nds-subtle" type="button" data-accessibility-action="sign-language" hidden>
              <i class="hgi hgi-stroke hgi-sign-language-c" aria-hidden="true"></i>
              <span class="nds-label" data-i18n="accessibility.sign_language">Sign language</span>
            </button>
          </div>

      <!-- Accessibility settings — one accordion, three items:
        Quick Settings (switches), Text and Reading (tile grid), Colors
        and Contrast (tile grid). First item open by default; the other
        two collapsed to keep the panel compact on first open. -->
      <div class="nds-accordion nds-lg nds-accessibility-modes" id="a11y-accordion">

        <!-- Item 1: Quick Settings (bundle switches) -->
        <div class="nds-accordion-item">
          <h3 class="nds-accordion-header">
            <button class="nds-btn nds-subtle nds-menu-btn nds-accordion-btn"
                type="button"
                aria-expanded="true"
                data-state="open"
                aria-controls="a11y-modes-collapse">
              <span class="nds-accordion-title"><span data-i18n="accessibility.section_modes">Quick Settings</span> <span class="nds-a11y-count nds-tag nds-green nds-rounded nds-sm" data-a11y-count="modes" aria-hidden="true"></span><span class="nds-sr-only" data-a11y-count-sr="modes"></span></span>
            </button>
          </h3>
          <div class="nds-accordion-collapse" id="a11y-modes-collapse" data-state="open">
            <div class="nds-accordion-content">
              <div class="nds-accordion-body">
                <fieldset class="nds-form-group nds-switch-group" aria-label="Quick Settings" data-i18n-aria-label="accessibility.section_modes">

                  <div class="nds-form-container nds-switch">
                    <div class="nds-form-header">
                      <label for="a11y-mode-epilepsy-safe">
                        <span class="nds-label" data-i18n="accessibility.mode_epilepsy_safe">Less motion and softer colors</span>
                        <span class="nds-info"  data-i18n="accessibility.mode_epilepsy_safe_desc">Can help with epilepsy and motion sensitivity</span>
                      </label>
                    </div>
                    <div class="nds-form-control">
                      <div class="nds-switch-toggle">
                        <input type="checkbox" role="switch" id="a11y-mode-epilepsy-safe" class="nds-switch-input" data-a11y-mode="epilepsy-safe">
                        <div class="nds-switch-track"><div class="nds-switch-thumb"></div></div>
                      </div>
                    </div>
                  </div>

                  <div class="nds-form-container nds-switch">
                    <div class="nds-form-header">
                      <label for="a11y-mode-visually-impaired">
                        <span class="nds-label" data-i18n="accessibility.mode_visually_impaired">Bigger text and strong contrast</span>
                        <span class="nds-info"  data-i18n="accessibility.mode_visually_impaired_desc">Can help with low vision</span>
                      </label>
                    </div>
                    <div class="nds-form-control">
                      <div class="nds-switch-toggle">
                        <input type="checkbox" role="switch" id="a11y-mode-visually-impaired" class="nds-switch-input" data-a11y-mode="visually-impaired">
                        <div class="nds-switch-track"><div class="nds-switch-thumb"></div></div>
                      </div>
                    </div>
                  </div>

                  <div class="nds-form-container nds-switch">
                    <div class="nds-form-header">
                      <label for="a11y-mode-cognitive-disability">
                        <span class="nds-label" data-i18n="accessibility.mode_cognitive_disability">Clear titles, no motion</span>
                        <span class="nds-info"  data-i18n="accessibility.mode_cognitive_disability_desc">Can help with cognitive disabilities</span>
                      </label>
                    </div>
                    <div class="nds-form-control">
                      <div class="nds-switch-toggle">
                        <input type="checkbox" role="switch" id="a11y-mode-cognitive-disability" class="nds-switch-input" data-a11y-mode="cognitive-disability">
                        <div class="nds-switch-track"><div class="nds-switch-thumb"></div></div>
                      </div>
                    </div>
                  </div>

                  <div class="nds-form-container nds-switch">
                    <div class="nds-form-header">
                      <label for="a11y-mode-motor-impaired">
                        <span class="nds-label" data-i18n="accessibility.mode_motor_impaired">Bigger buttons</span>
                        <span class="nds-info"  data-i18n="accessibility.mode_motor_impaired_desc">Can help with motor disabilities or shaky hands</span>
                      </label>
                    </div>
                    <div class="nds-form-control">
                      <div class="nds-switch-toggle">
                        <input type="checkbox" role="switch" id="a11y-mode-motor-impaired" class="nds-switch-input" data-a11y-mode="motor-impaired">
                        <div class="nds-switch-track"><div class="nds-switch-thumb"></div></div>
                      </div>
                    </div>
                  </div>

                  <div class="nds-form-container nds-switch">
                    <div class="nds-form-header">
                      <label for="a11y-mode-colorblind">
                        <span class="nds-label" data-i18n="accessibility.mode_colorblind">Easier red and green</span>
                        <span class="nds-info"  data-i18n="accessibility.mode_colorblind_desc">Can help with color blindness</span>
                      </label>
                    </div>
                    <div class="nds-form-control">
                      <div class="nds-switch-toggle">
                        <input type="checkbox" role="switch" id="a11y-mode-colorblind" class="nds-switch-input" data-a11y-mode="colorblind">
                        <div class="nds-switch-track"><div class="nds-switch-thumb"></div></div>
                      </div>
                    </div>
                  </div>

                  <div class="nds-form-container nds-switch">
                    <div class="nds-form-header">
                      <label for="a11y-mode-dyslexia-friendly">
                        <span class="nds-label" data-i18n="accessibility.mode_dyslexia_friendly">Different letters, more space</span>
                        <span class="nds-info"  data-i18n="accessibility.mode_dyslexia_friendly_desc">Some people with dyslexia prefer this</span>
                      </label>
                    </div>
                    <div class="nds-form-control">
                      <div class="nds-switch-toggle">
                        <input type="checkbox" role="switch" id="a11y-mode-dyslexia-friendly" class="nds-switch-input" data-a11y-mode="dyslexia-friendly">
                        <div class="nds-switch-track"><div class="nds-switch-thumb"></div></div>
                      </div>
                    </div>
                  </div>

                  <div class="nds-form-container nds-switch">
                    <div class="nds-form-header">
                      <label for="a11y-mode-adhd-friendly">
                        <span class="nds-label" data-i18n="accessibility.mode_adhd_friendly">Focus on one part</span>
                        <span class="nds-info"  data-i18n="accessibility.mode_adhd_friendly_desc">Some people with ADHD may like this. Adds a reading mask, clear titles and no motion</span>
                      </label>
                    </div>
                    <div class="nds-form-control">
                      <div class="nds-switch-toggle">
                        <input type="checkbox" role="switch" id="a11y-mode-adhd-friendly" class="nds-switch-input" data-a11y-mode="adhd-friendly">
                        <div class="nds-switch-track"><div class="nds-switch-thumb"></div></div>
                      </div>
                    </div>
                  </div>

                </fieldset>
              </div>
            </div>
          </div>
        </div>

        <!-- Item 2: Text and Reading (tile grid) -->
        <div class="nds-accordion-item">
          <h3 class="nds-accordion-header">
            <button class="nds-btn nds-subtle nds-menu-btn nds-accordion-btn"
                type="button"
                aria-expanded="false"
                aria-controls="a11y-readable-collapse">
              <span class="nds-accordion-title"><span data-i18n="accessibility.section_readable">Text and Reading</span> <span class="nds-a11y-count nds-tag nds-green nds-rounded nds-sm" data-a11y-count="readable" aria-hidden="true"></span><span class="nds-sr-only" data-a11y-count-sr="readable"></span></span>
            </button>
          </h3>
          <div class="nds-accordion-collapse" id="a11y-readable-collapse">
            <div class="nds-accordion-content">
              <div class="nds-accordion-body">
                <div class="nds-grid" role="group" aria-label="Text and reading controls" data-i18n-aria-label="accessibility.aria_readable">

                  <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-setting="font-step" data-a11y-cycle="0,1,2,3,4" aria-pressed="false">
                    <i class="hgi hgi-stroke hgi-text-smallcaps" aria-hidden="true"></i>
                    <span class="nds-label" data-i18n="accessibility.font_sizing">Font Sizing</span>
                    <span class="nds-accessibility-tile-bars" data-a11y-bars aria-hidden="true"></span>
                    <span class="nds-accessibility-tile-value" data-a11y-value>Default</span>
                  </button>

                  <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-setting="line-height" data-a11y-cycle="normal,1.6,1.8,2.0" aria-pressed="false">
                    <i class="hgi hgi-stroke hgi-paragraph-spacing" aria-hidden="true"></i>
                    <span class="nds-label" data-i18n="accessibility.line_height">Line Height</span>
                    <span class="nds-accessibility-tile-bars" data-a11y-bars aria-hidden="true"></span>
                    <span class="nds-accessibility-tile-value" data-a11y-value>Default</span>
                  </button>

                  <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-setting="letter-spacing" data-a11y-cycle="0,0.04em,0.08em,0.12em" data-a11y-exclude-token="letter-spacing" aria-pressed="false">
                    <i class="hgi hgi-stroke hgi-letter-spacing" aria-hidden="true"></i>
                    <span class="nds-label" data-i18n="accessibility.letter_spacing">Letter Spacing</span>
                    <span class="nds-accessibility-tile-bars" data-a11y-bars aria-hidden="true"></span>
                    <span class="nds-accessibility-tile-value" data-a11y-value>Default</span>
                  </button>

                  <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-setting="word-spacing" data-a11y-cycle="0,0.16em,0.32em,0.48em" aria-pressed="false">
                    <i class="hgi hgi-stroke hgi-text-kerning" aria-hidden="true"></i>
                    <span class="nds-label" data-i18n="accessibility.word_spacing">Word Spacing</span>
                    <span class="nds-accessibility-tile-bars" data-a11y-bars aria-hidden="true"></span>
                    <span class="nds-accessibility-tile-value" data-a11y-value>Default</span>
                  </button>

                  <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-setting="text-align" data-a11y-cycle="default,start,end" aria-pressed="false">
                    <i class="hgi hgi-stroke hgi-text-align-left" aria-hidden="true"></i>
                    <span class="nds-label" data-i18n="accessibility.text_align">Text Alignment</span>
                    <span class="nds-accessibility-tile-bars" data-a11y-bars aria-hidden="true"></span>
                    <span class="nds-accessibility-tile-value" data-a11y-value>Default</span>
                  </button>

                  <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-mode="dyslexia" aria-pressed="false">
                    <i class="hgi hgi-stroke hgi-glasses" aria-hidden="true"></i>
                    <span class="nds-label" data-i18n="accessibility.dyslexia">Dyslexia Font</span>
                  </button>

                  <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-mode="highlight-titles" aria-pressed="false">
                    <i class="nds-icon nds-hgi-highlighter" aria-hidden="true"></i>
                    <span class="nds-label" data-i18n="accessibility.highlight_titles">Highlight Titles</span>
                  </button>

                  <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-mode="highlight-links" aria-pressed="false">
                    <i class="hgi hgi-stroke hgi-link-04" aria-hidden="true"></i>
                    <span class="nds-label" data-i18n="accessibility.highlight_links">Highlight Links</span>
                  </button>

                  <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-mode="strong-focus" aria-pressed="false">
                    <i class="hgi hgi-stroke hgi-center-focus" aria-hidden="true"></i>
                    <span class="nds-label" data-i18n="accessibility.strong_focus">Keyboard Outline</span>
                  </button>

                  <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-mode="reading-mask" aria-pressed="false">
                    <i class="hgi hgi-stroke hgi-distribute-vertical-center" aria-hidden="true"></i>
                    <span class="nds-label" data-i18n="accessibility.reading_mask">Reading Mask</span>
                  </button>

                  <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-mode="reduce-motion" aria-pressed="false">
                    <i class="hgi hgi-stroke hgi-pause" aria-hidden="true"></i>
                    <span class="nds-label" data-i18n="accessibility.pause_motion">Pause Motion</span>
                  </button>

                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Item 3: Colors and Contrast (single-pick filters + colorblind primitive) -->
        <div class="nds-accordion-item">
          <h3 class="nds-accordion-header">
            <button class="nds-btn nds-subtle nds-menu-btn nds-accordion-btn"
                type="button"
                aria-expanded="false"
                aria-controls="a11y-visual-collapse">
              <span class="nds-accordion-title"><span data-i18n="accessibility.section_visual">Colors and Contrast</span> <span class="nds-a11y-count nds-tag nds-green nds-rounded nds-sm" data-a11y-count="visual" aria-hidden="true"></span><span class="nds-sr-only" data-a11y-count-sr="visual"></span></span>
            </button>
          </h3>
          <div class="nds-accordion-collapse" id="a11y-visual-collapse">
            <div class="nds-accordion-content">
              <div class="nds-accordion-body">
                <div class="nds-grid" role="group" aria-label="Color and contrast controls" data-i18n-aria-label="accessibility.aria_visual">

                  <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-visual="boost-contrast" aria-pressed="false">
                    <i class="hgi hgi-stroke hgi-flash" aria-hidden="true"></i>
                    <span class="nds-label" data-i18n="accessibility.visual_boost_contrast">Boost Contrast</span>
                  </button>

                  <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-visual="monochrome" aria-pressed="false">
                    <i class="hgi hgi-stroke hgi-color-picker" aria-hidden="true"></i>
                    <span class="nds-label" data-i18n="accessibility.visual_monochrome">Monochrome</span>
                  </button>

                  <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-visual="high-contrast" aria-pressed="false">
                    <i class="hgi hgi-stroke hgi-blur" aria-hidden="true"></i>
                    <span class="nds-label" data-i18n="accessibility.visual_high_contrast">High Contrast</span>
                  </button>

                  <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-visual="high-saturation" aria-pressed="false">
                    <i class="hgi hgi-stroke hgi-sparkles" aria-hidden="true"></i>
                    <span class="nds-label" data-i18n="accessibility.visual_high_saturation">Stronger Colors</span>
                  </button>

                  <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-visual="low-saturation" aria-pressed="false">
                    <i class="hgi hgi-stroke hgi-droplet" aria-hidden="true"></i>
                    <span class="nds-label" data-i18n="accessibility.visual_low_saturation">Softer Colors</span>
                  </button>

                  <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-visual="cvd-deutan" data-a11y-cycle="0,1,2,3" aria-pressed="false">
                    <i class="hgi hgi-stroke hgi-colors" aria-hidden="true"></i>
                    <span class="nds-label" data-i18n="accessibility.visual_cvd_deutan">Green Color Blindness</span>
                    <span class="nds-accessibility-tile-bars" data-a11y-bars aria-hidden="true"></span>
                    <span class="nds-accessibility-tile-value" data-a11y-value>off</span>
                  </button>

                  <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-visual="cvd-protan" data-a11y-cycle="0,1,2,3" aria-pressed="false">
                    <i class="hgi hgi-stroke hgi-colors" aria-hidden="true"></i>
                    <span class="nds-label" data-i18n="accessibility.visual_cvd_protan">Red Color Blindness</span>
                    <span class="nds-accessibility-tile-bars" data-a11y-bars aria-hidden="true"></span>
                    <span class="nds-accessibility-tile-value" data-a11y-value>off</span>
                  </button>

                  <button type="button" class="nds-btn nds-secondary-outline nds-indicator" data-a11y-visual="cvd-tritan" data-a11y-cycle="0,1,2,3" aria-pressed="false">
                    <i class="hgi hgi-stroke hgi-colors" aria-hidden="true"></i>
                    <span class="nds-label" data-i18n="accessibility.visual_cvd_tritan">Blue Color Blindness</span>
                    <span class="nds-accessibility-tile-bars" data-a11y-bars aria-hidden="true"></span>
                    <span class="nds-accessibility-tile-value" data-a11y-value>off</span>
                  </button>

                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

          <div class="nds-accessibility-help" hidden>
            <a class="nds-link" data-accessibility-link="statement" data-i18n="accessibility.statement" hidden>Accessibility statement</a>
            <a class="nds-link" data-accessibility-link="report" data-i18n="accessibility.report" hidden>Report an accessibility problem</a>
          </div>

        </div>
        <button class="nds-btn nds-subtle nds-show-more" type="button" aria-label="Scroll panel" data-i18n-aria-label="accessibility.scroll_panel">
          <i class="nds-icon nds-hgi-arrow-down-01" aria-hidden="true"></i>
        </button>
      </div>
    </div>

    <div class="nds-panel-footer">
      <button class="nds-btn nds-secondary-outline" type="button" data-accessibility-action="reset">
        <span class="nds-label" data-i18n="accessibility.reset">Reset Settings</span>
      </button>
    </div>
  </dialog>
</template>
</script>

### Removal
{: .nds-block-title}

To remove the panel from a page, delete its FAB and every other `data-accessibility-toggle` button. With none on the page, nothing of the panel loads, even for a visitor with saved settings.

### Text
{: .nds-block-title}

The panel reads its English from the script and its Arabic from the `accessibility` section of `assets/i18n/ar.json`. To change some of it, set `window.NDS_I18N.accessibility` before the NDS scripts: each key you set replaces that text, and the rest keep the file's text. See [Internationalization](../core/i18n).

</div>
  </div>
</section>

<section id="accessibility-features" class="nds-content-section nds-doc-features">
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
              <p class="nds-card-description">The page carries only the FAB. The script and the panel load on the first press, so a visitor who never opens the panel downloads none of it.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-package" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Seven Quick Settings</span>
              <p class="nds-card-description">Each switch is named by what it does, such as Bigger buttons, and the text under it names who it can help. A switch changes only the settings the visitor left at default. Turning it off restores each one the visitor did not change since.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-text-font" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Eleven Reading Tiles</span>
              <p class="nds-card-description">Font size, dyslexia font, title and link highlights, keyboard outline, reading mask, motion pause, text alignment, line height, letter spacing and word spacing. A tile with levels shows a bar for each one, and the current level in words.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-color-picker" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">One Color Filter at a Time</span>
              <p class="nds-card-description">Boost contrast, monochrome, high contrast, stronger colors, softer colors, and a correction for each of three types of color blindness: deuteranopia (green), protanopia (red) and tritanopia (blue). A color blindness filter has three strengths: each press steps from low to high, then off. Turning one on turns the others off. A filter covers open modals and menus too. Except High Contrast, the filters do not apply while a Windows contrast theme is on.</p>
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
              <span class="nds-card-title">Reading Mask</span>
              <p class="nds-card-description">Dims the screen except for one band. The band stays put on scroll and moves only by drag or by key. Its toolbar changes the band's height or closes the mask, and moves above the band when there is no room below. The band keeps its place after a reload.</p>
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
              <span class="nds-card-title">Cross-Page Persistence</span>
              <p class="nds-card-description">Every choice is saved in <code class="nds-inline-code lang-js">localStorage['nds-a11y']</code> and applies on every page. When every setting is back at default, the key is removed.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-browser" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">OS Preference Sync</span>
              <p class="nds-card-description">The device's reduced motion and more contrast settings turn on Pause Motion and High Contrast. A change to them during the visit applies at once.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-megaphone-01" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Localized Live Announcements</span>
              <p class="nds-card-description">A screen reader hears every change and reset in the page's language. The text comes from the <code class="nds-inline-code lang-js">accessibility</code> section of the pack.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-refresh" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Two-Press Reset</span>
              <p class="nds-card-description">The first press on Reset Settings asks to press again, with no time limit. The second press resets everything. A press or a Tab to another place cancels it.</p>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</section>

<section id="accessibility-practices" class="nds-content-section nds-doc-practices">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Best Practices</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- Keep the FAB on every page. A visitor who set the panel up on one page expects to find it on the next.
- Add a trigger right after the skip link, as this site does: `<button type="button" class="nds-skip-link" data-accessibility-toggle data-panel-toggle="nds-accessibility-panel">Accessibility settings</button>`. It shows on focus, so a keyboard user reaches the panel with the second Tab, not at the end of the page.
- Put a trigger where the visitor reads. Focus goes back to it when the panel closes, and the browser scrolls to it.
- Move the FAB and the panel to the start edge when a chat widget or a sticky button holds the end corner.
- Do not build your own switches for these modes. They would conflict with the saved settings. Link to the panel, or call `NDS.Accessibility.toggleMode()`.
- Write your own `--typo-*` tokens as `calc(value * var(--user-font-scale, 1))`, so Font Sizing scales them too.
- Check your own colors with High Contrast on, in light and dark mode. High Contrast swaps the semantic color tokens, so a color that does not use them stays the same.
- Do not use a color blindness filter to check your design. Each one moves apart the colors its visitor confuses, and does not show what they see. For that, use the vision deficiency emulation in Chrome DevTools.

</div>
  </div>
</section>

<section id="accessibility-api" class="nds-content-section nds-doc-api">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">API</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Classes
{: .nds-block-title}

| Class | Element | Effect |
|---|---|---|
| `nds-accessibility-toggle` | the FAB | Names the FAB for your own CSS. NDS gives it no styles, and `nds-fab` docks it |
| `nds-accessibility-panel` | the panel `<dialog>` | Sets the panel's own text sizes: Font Sizing enlarges them as it does the page's. On a screen up to 480px high, the panel covers the main nav and scrolls as one. Pair it with `nds-panel` |
| `nds-panel-template` | a `<template>` | Holds your own panel. See [Panels](../components/panel) |
| `nds-accessibility-modes` | the accordion in the panel | Sets the padding of the mode switches |
| `nds-accessibility-quick` | a row in the panel body | The row of quick buttons, such as the theme button |
| `nds-accessibility-tile-value` | a span in a tile with levels | Shows the current level in words |
| `nds-accessibility-tile-bars` | a span in a tile with levels | Holds the level bars. The script adds one `nds-accessibility-tile-bar` for each level |
| `nds-a11y-count` | a tag in an accordion title | Shows the number of controls that are on in that group. It hides while empty |
{: .nds-table .nds-responsive}

### Data Attributes
{: .nds-block-title}

| Attribute | Element | Effect |
|---|---|---|
| `data-accessibility-toggle` | the FAB, or any button outside the panel | The first press loads the script and builds the panel. Pair it with `data-panel-toggle` |
| `data-accessibility-statement`, `data-accessibility-report`, `data-accessibility-sign-language` | the same button | The address of your accessibility statement, your report page or email, and your sign language page. See Help Links |
| `data-accessibility-link` | a link in the panel | `statement`, `report` or `sign-language`. The script writes the address in it, and hides it when there is none |
| `data-theme-label` | the two label spans in the theme button | `dark` or `light`: the words shown while a press gives that mode |
| `data-panel-toggle` | the same button | `="nds-accessibility-panel"`. Opens and closes the built panel and sets `aria-expanded`. The script adds `aria-controls` once it builds the panel, so the markup leaves it out. See [Panels](../components/panel) |
| `data-panel-side` | every `data-accessibility-toggle` button | The edge the panel slides from: `end` (default), `start`, `left` or `right`. `start` and `end` flip with the text direction. The script copies it from the first button pressed onto the panel it builds |
| `data-fab-side` | the FAB | The FAB's edge: `start`, `end`, `left`, `right` or `bottom`. `auto` docks on the FAB's `data-panel-side`. See [FAB](../components/fab) |
| `data-state~="loading"` | the pressed button | The script sets it while the panel loads, and removes it when the panel opens |
| `data-accessibility-panel` | the panel `<dialog>` | Marks the panel. A panel already in the page is used instead of a template |
| `data-armed` | the panel `<dialog>` | The script sets it when it builds the panel |
| `data-a11y-status` | a screen-reader `role="status"` element in the panel | The script writes each announcement in it |
| `data-a11y-count` | the count tag in an accordion title | `modes`, `readable` or `visual`. The script writes the group's count in it. It counts inside `#a11y-modes-collapse`, `#a11y-readable-collapse` and `#a11y-visual-collapse`, so keep those ids |
| `data-a11y-count-sr` | a screen-reader span next to the tag | The same group names. The script writes the count as text for screen readers |
| `data-a11y-mode` | a mode switch input, or a tile button | The mode or token the control turns on and off: a name from Modes or from Tokens on `<html>` |
| `data-a11y-setting` | a tile button with levels | The setting the tile changes. The panel's values: `font-step` `0,1,2,3,4`, `text-align` `default,start,end`, `line-height` `normal,1.6,1.8,2.0`, `letter-spacing` `0,0.04em,0.08em,0.12em`, `word-spacing` `0,0.16em,0.32em,0.48em` |
| `data-a11y-cycle` | the same tile button, or a `cvd-*` filter tile | The values a press steps through, separated by commas. The first value is the default. On a filter tile it is `0,1,2,3`: off, low, medium and high. A filter tile without it only turns on and off |
| `data-a11y-bars` | a span in that tile | The script adds one bar for each value after the first |
| `data-a11y-value` | the `nds-accessibility-tile-value` span in that tile | The script writes the current value in it |
| `data-a11y-visual` | a filter tile button | The filter the tile turns on. Turning it on turns the other filters off |
| `data-a11y-exclude-token` | a tile button | `letter-spacing`: the script removes the tile on a page whose language is written in a script that joins its letters, such as Arabic, Persian or Urdu, because letter spacing breaks them. The browser names the script from `lang` on `<html>`. A saved letter spacing does not apply there either |
| `data-state~="selected"` | a tile button | The script sets it, with `aria-pressed="true"`, while the tile is on, and removes it when the tile turns off |
| `data-accessibility-action` | the reset button | `="reset"`. Two presses in a row reset every setting. `="sign-language"` on the sign language button: fires the event |
| `data-state~="arming"` | the reset button | The script sets it after the first press, and removes it after the second press, or when the visitor goes elsewhere |
| `data-a11y` | `<html>` | The script writes the tokens that are on, separated by spaces. See Tokens on `<html>` |
{: .nds-table .nds-responsive}

### CSS Custom Properties
{: .nds-block-title}

| Property | Default | Controls |
|---|---|---|
| `--user-font-scale` | `1` | The scale of every `--typo-*` token. Set it on `<html>`: the tokens resolve there, so on another element it changes nothing. The `font-step-*` tokens set it |
| `--user-line-height` | `normal` | The line height of body text. The script writes it on `<html>` |
| `--user-letter-spacing` | `0` | The letter spacing of body text. The script writes it on `<html>` |
| `--user-word-spacing` | `0` | The word spacing of body text. The script writes it on `<html>` |
{: .nds-table .nds-responsive}

The panel's width and top come from [Panels](../components/panel). The FAB's distance from the edge comes from [FAB](../components/fab).

### Modes
{: .nds-block-title}

Pass the mode name to `toggleMode()`. A mode helps one visitor adjust the page. It does not make the page meet a WCAG criterion.

| Mode | Name in the panel | Turns on |
|---|---|---|
| `epilepsy-safe` | Less motion and softer colors | `reduce-motion`, `low-saturation` |
| `visually-impaired` | Bigger text and strong contrast | `high-contrast`, `font-step-2` |
| `cognitive-disability` | Clear titles, no motion | `highlight-titles`, `reduce-motion` |
| `motor-impaired` | Bigger buttons | `motor-impaired` |
| `colorblind` | Easier red and green | `cvd-deutan` |
| `dyslexia-friendly` | Different letters, more space | `dyslexia`, `highlight-links`, line height 1.6, letter spacing 0.12em, word spacing 0.16em |
| `adhd-friendly` | Focus on one part | `reduce-motion`, `highlight-titles`, `reading-mask` |
{: .nds-table .nds-responsive}

### Tokens on `<html>`
{: .nds-block-title}

CSS reads these tokens with `[data-a11y~="…"]`. A mode writes the tokens of the settings it turns on, not its own name. Only `motor-impaired` writes its own name.

| Token | Set by | Effect |
|---|---|---|
| `reduce-motion` | Pause Motion. The `epilepsy-safe`, `cognitive-disability` and `adhd-friendly` modes. The device's reduced motion setting | Stops animations and transitions. Pauses autoplay media and muted videos, also those that start later. A press on Play still plays them. Progress bars, progress rings and loading spinners keep moving |
| `high-contrast` | High Contrast. The `visually-impaired` mode. The device's more contrast setting, except in a Windows contrast theme | Swaps the semantic color tokens for black on white, or white on black in dark mode |
| `boost-contrast` | Boost Contrast | `filter: contrast(1.15)` on the page |
| `monochrome` | Monochrome | `filter: grayscale(1)` on the page |
| `high-saturation` | Stronger Colors | `filter: saturate(2)` on the page |
| `low-saturation` | Softer Colors. The `epilepsy-safe` mode | `filter: saturate(0.5)` on the page |
| `cvd-deutan` | Green Color Blindness. The `colorblind` mode | Moves red and green apart for a visitor with deuteranopia. Greys stay the same |
| `cvd-protan` | Red Color Blindness | Moves red and green apart for a visitor with protanopia. Greys stay the same |
| `cvd-tritan` | Blue Color Blindness | Moves blue and green, and yellow and pink, apart for a visitor with tritanopia. Greys stay the same |
| `cvd-level-1`, `cvd-level-3` | The strength of a color blindness filter | Low or high strength. With neither, the strength is medium |
| `dyslexia` | Dyslexia Font. The `dyslexia-friendly` mode | Changes the font to OpenDyslexic for Latin text and Maqroo for Arabic text, and sets body text to weight 500 |
| `highlight-titles` | Highlight Titles. The `cognitive-disability` and `adhd-friendly` modes | Outlines every heading in the warning colors |
| `highlight-links` | Highlight Links. The `dyslexia-friendly` mode | Gives every link a dashed outline, and underlines text links. The focused link shows the focus ring instead |
| `reading-mask` | Reading Mask. The `adhd-friendly` mode | Shows the reading mask at `z-index: 850`. A layer below that is dimmed with the page |
| `motor-impaired` | The `motor-impaired` mode | Makes every button at least 48 × 48px, and gives a height of 48px to links that stand alone: breadcrumb, footer, tag and alert links. A checkbox and a radio grow to 24px. A Swiper dot keeps its size and takes presses in a box of 32 × 48px. A link in a sentence does not change |
| `strong-focus` | Keyboard Outline | Draws a thick outline in two tones around the focused element |
| `font-step-1`, `font-step-2`, `font-step-3`, `font-step-4` | Font Sizing. The `visually-impaired` mode sets step 2 | Sets `--user-font-scale` to 1.15, 1.30, 1.50 or 2. The `--typo-display-*` tokens stop at 1.50 |
| `text-align-start`, `text-align-end`, `text-align-justify` | Text Alignment. The panel offers `start` and `end`: justified text is harder to read | Aligns paragraphs and list items |
| `has-line-height`, `has-letter-spacing`, `has-word-spacing` | Line Height, Letter Spacing and Word Spacing. The `dyslexia-friendly` mode sets 1.6, 0.12em and 0.16em, with no letter spacing on a page whose script joins its letters, such as Arabic | Applies the matching `--user-*` value to paragraphs, lists and quotes. With letter spacing and no word spacing, words widen by twice the letter spacing |
{: .nds-table .nds-responsive}

While a color filter is on, NDS uses a stronger shade for its links, status colors, code, and primary and danger buttons, so the filter does not make them pale. A color of your own does not change: check it with each filter on.

The text and highlight rules reach the page's `header`, `main` and `footer`, and every modal and panel, the accessibility panel too. The cookie panel and the FAB keep their look.

### Reading Mask Keyboard
{: .nds-block-title}

| Key | Effect |
|---|---|
| `Arrow Up`, `Arrow Down` | Moves the band 20px. Focus must be on the move button in the mask toolbar |
| `Page Up`, `Page Down` | Moves the band 100px |
| `Home`, `End` | Moves the band to the top or the bottom of the screen |
| `Escape` | Turns the reading mask off, when the panel is closed. If focus was in the mask toolbar, it goes back where it was before |
{: .nds-table .nds-responsive}

The toolbar's size buttons change the band's height in 40px steps, from 40px to 320px. The edge beside the toolbar stays in place, so the buttons do not move while there is room on the other side.

### JavaScript
{: .nds-block-title}

| Method | Effect |
|---|---|
| `NDS.Accessibility.open(trigger)` | Opens the panel. The first call builds it and shows the spinner on `trigger` |
| `NDS.Accessibility.close()` | Closes the panel |
| `NDS.Accessibility.toggle(trigger)` | Opens or closes the panel |
| `NDS.Accessibility.toggleMode(name)` | Turns a mode or a token on or off |
| `NDS.Accessibility.setVisualFilter(name, level)` | Turns on one filter and turns off the others. The same name again turns it off. With a `cvd-*` filter, `level` is optional: `1`, `2` or `3` sets the strength, and `0` turns the filter off |
| `NDS.Accessibility.cycleSetting(key, values)` | Sets `key` to the value after its current one in `values` |
| `NDS.Accessibility.reset()` | Resets every setting at once, with no second press |
| `NDS.Accessibility.state` | A copy of the saved settings. Changing it changes nothing |
| `NDS.Accessibility.isReady` | `true` once the panel is built and wired |
| `NDS.Accessibility.isStarted` | `true` once `init()` has run, from a press or from the loader |
| `NDS.Accessibility.init(trigger)` | Builds and wires the panel. The first press calls it, so you rarely need it |
{: .nds-table .nds-responsive}

Before the script loads, `NDS.Accessibility` is a stub. A call to it loads the script, then runs. The one event is `nds:accessibility:sign-language`, on the panel. It bubbles, and its detail is empty. Open the panel from a menu link:

<script type="text/html" id="a11y-js" data-canon data-lang="js">
document.getElementById('menu-a11y').addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation(); // the panel closes on an outside click
  NDS.Accessibility.open(e.currentTarget);
});
</script>

The full API is in the banner of `_js/nds-accessibility.js`.

</div>
  </div>
</section>
