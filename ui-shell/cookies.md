---
layout: page
title: Cookies
hero_title: Cookies
hero_description: A consent panel that asks the visitor which cookies to allow, stores the choice by category and sends it to your analytics setup
breadcrumb: [["UI Shell", "/components/?shelf=UI%20Shell"]]
lang: en
direction: ltr
since: "1.0.0"
updated: "2.4.x"
last_edit: "29/12/2026 - 09:03 PM"
---

<section id="cookies-overview" class="nds-content-section nds-doc-overview">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Overview</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

The consent panel is a bottom [Panel](../components/panel) on every page. It has three views. The Notice view holds Accept, Reject and Manage. The Manage view holds one switch for each cookie category. The Done view confirms the choice. You add no markup: the script builds the panel when it is first needed. A trigger button with `data-cookies-toggle` opens it again at any time.

Pick another component when:

- the visitor must decide before they can use the page: [Modal](../components/modal)
- the message is a site notice, not a cookie choice: [Alert](../components/alert)

</div>
  </div>
</section>

<section id="cookies-markup" class="nds-content-section nds-doc-markup nds-demo-section">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Markup</h2>
    </div>
    <div class="nds-section-body">
<script type="text/html" id="cookies-trigger" data-canon data-variants="cookies-variants-table">
<!-- Nothing to add: the panel is built on every page -->
<!-- Optional: opens the panel again -->
<button type="button" class="nds-btn nds-secondary-outline" data-cookies-toggle>
  <i class="nds-icon nds-hgi-cookie" aria-hidden="true"></i>
  <span class="nds-label">Cookie settings</span>
</button>
</script>
<script type="text/html" id="cookies-manual" data-canon>
<!-- Your own panel. It replaces the built one -->
<template class="nds-panel-template">
  <dialog id="nds-cookies-panel" class="nds-panel nds-cookies" data-panel-side="bottom" data-panel-static aria-label="Cookie settings">
    <div class="nds-cookies-view" data-cookies-view="notice">
      <div class="nds-panel-header">
        <span class="nds-featured-icon nds-circle"><i class="nds-icon nds-hgi-cookie" aria-hidden="true"></i></span>
        <div class="nds-panel-text"><span class="nds-panel-title">Cookies</span></div>
        <div class="nds-panel-action">
          <button type="button" class="nds-btn nds-subtle nds-icon-only" data-panel-close aria-label="Close">
            <i class="nds-icon nds-hgi-cancel-01" aria-hidden="true"></i>
          </button>
        </div>
      </div>
      <div class="nds-panel-body nds-scroll-more">
        <div class="nds-scroll-more-content nds-flex nds-col">
          <p>This site uses cookies to make it easy to use and to improve your experience. If you continue to browse, you accept the Terms and Conditions of this site and its use of cookies.</p>
        </div>
        <button type="button" class="nds-btn nds-subtle nds-show-more" aria-label="Scroll panel">
          <i class="nds-icon nds-hgi-arrow-down-01" aria-hidden="true"></i>
        </button>
      </div>
      <div class="nds-panel-footer nds-col-sm">
        <button type="button" class="nds-btn nds-primary" data-cookies-action="accept"><span class="nds-label">Accept</span></button>
        <button type="button" class="nds-btn nds-secondary-outline" data-cookies-action="reject"><span class="nds-label">Reject</span></button>
        <button type="button" class="nds-btn nds-subtle" data-cookies-action="manage"><span class="nds-label">Manage</span></button>
      </div>
    </div>
    <div class="nds-cookies-view" data-cookies-view="manage" hidden>
      <div class="nds-panel-header">
        <span class="nds-featured-icon nds-circle"><i class="nds-icon nds-hgi-cookie" aria-hidden="true"></i></span>
        <div class="nds-panel-text"><span class="nds-panel-title">Manage Cookies</span></div>
        <div class="nds-panel-action">
          <button type="button" class="nds-btn nds-subtle nds-icon-only" data-panel-close aria-label="Close">
            <i class="nds-icon nds-hgi-cancel-01" aria-hidden="true"></i>
          </button>
        </div>
      </div>
      <div class="nds-panel-body nds-scroll-more">
        <div class="nds-scroll-more-content nds-flex nds-col">
          <p>This site stores cookies on your browser. They are mostly used to make the site work as you expect. They do not usually identify you. You can turn off some types below, but parts of the site and its services may then not work.</p>
          <fieldset class="nds-form-group nds-switch-group" aria-label="Cookie types">
            <div class="nds-form-container nds-switch">
              <div class="nds-form-header">
                <label for="nds-cookies-necessary"><span class="nds-label">Necessary Cookies</span><span class="nds-info">Always active</span></label>
              </div>
              <div class="nds-form-control">
                <div class="nds-switch-toggle">
                  <input type="checkbox" id="nds-cookies-necessary" class="nds-switch-input" data-cookies-category="necessary" checked disabled>
                  <div class="nds-switch-track"><div class="nds-switch-thumb"></div></div>
                </div>
              </div>
            </div>
            <div class="nds-form-container nds-switch">
              <div class="nds-form-header">
                <label for="nds-cookies-performance"><span class="nds-label">Performance Cookies</span></label>
              </div>
              <div class="nds-form-control">
                <div class="nds-switch-toggle">
                  <input type="checkbox" id="nds-cookies-performance" class="nds-switch-input" data-cookies-category="performance">
                  <div class="nds-switch-track"><div class="nds-switch-thumb"></div></div>
                </div>
              </div>
            </div>
            <div class="nds-form-container nds-switch">
              <div class="nds-form-header">
                <label for="nds-cookies-functional"><span class="nds-label">Functional Cookies</span></label>
              </div>
              <div class="nds-form-control">
                <div class="nds-switch-toggle">
                  <input type="checkbox" id="nds-cookies-functional" class="nds-switch-input" data-cookies-category="functional">
                  <div class="nds-switch-track"><div class="nds-switch-thumb"></div></div>
                </div>
              </div>
            </div>
            <div class="nds-form-container nds-switch">
              <div class="nds-form-header">
                <label for="nds-cookies-targeting"><span class="nds-label">Targeting Cookies</span></label>
              </div>
              <div class="nds-form-control">
                <div class="nds-switch-toggle">
                  <input type="checkbox" id="nds-cookies-targeting" class="nds-switch-input" data-cookies-category="targeting">
                  <div class="nds-switch-track"><div class="nds-switch-thumb"></div></div>
                </div>
              </div>
            </div>
          </fieldset>
        </div>
        <button type="button" class="nds-btn nds-subtle nds-show-more" aria-label="Scroll panel">
          <i class="nds-icon nds-hgi-arrow-down-01" aria-hidden="true"></i>
        </button>
      </div>
      <div class="nds-panel-footer nds-col-sm">
        <button type="button" class="nds-btn nds-primary" data-cookies-action="save"><span class="nds-label">Confirm My Choices</span></button>
        <button type="button" class="nds-btn nds-secondary-outline" data-cookies-action="reject"><span class="nds-label">Reject All</span></button>
      </div>
    </div>
    <div class="nds-cookies-view" data-cookies-view="done" hidden>
      <div class="nds-panel-header">
        <span class="nds-featured-icon nds-circle" data-status="success"><i class="nds-icon nds-hgi-checkmark-circle-02" aria-hidden="true"></i></span>
        <div class="nds-panel-text"><span class="nds-panel-title">Thank you!</span></div>
        <div class="nds-panel-action">
          <button type="button" class="nds-btn nds-subtle nds-icon-only" data-panel-close aria-label="Close">
            <i class="nds-icon nds-hgi-cancel-01" aria-hidden="true"></i>
            <div class="nds-progress-circle">
              <svg width="100%" height="100%" viewBox="0 0 24 24">
                <circle class="nds-progress-bg" cx="12" cy="12" r="10" fill="none" stroke-width="2"></circle>
                <circle class="nds-progress-track" cx="12" cy="12" r="10" fill="none" stroke-width="2" stroke-dasharray="62.83" stroke-dashoffset="62.83" stroke-linecap="round"></circle>
              </svg>
            </div>
          </button>
        </div>
      </div>
      <div class="nds-panel-body nds-scroll-more">
        <div class="nds-scroll-more-content nds-flex nds-col">
          <p role="status">Your choice is saved. To change it, select Undo.</p>
        </div>
        <button type="button" class="nds-btn nds-subtle nds-show-more" aria-label="Scroll panel">
          <i class="nds-icon nds-hgi-arrow-down-01" aria-hidden="true"></i>
        </button>
      </div>
      <div class="nds-panel-footer nds-col-sm">
        <button type="button" class="nds-btn nds-subtle" data-cookies-action="undo"><span class="nds-label">Undo</span></button>
      </div>
    </div>
  </dialog>
</template>
<!-- Optional: opens the panel again -->
<button type="button" class="nds-btn nds-secondary-outline" data-cookies-toggle>
  <i class="nds-icon nds-hgi-cookie" aria-hidden="true"></i>
  <span class="nds-label">Cookie settings</span>
</button>
</script>
    </div>
  </div>
</section>

<section id="cookies-variants" class="nds-content-section nds-doc-variants" hidden>
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Variants</h2>
    </div>
    <div class="nds-section-body" markdown="1">

Both structures end with an optional trigger button. The Manual template holds the panel that the script builds, with the English text.

| Group | Option | Markup | On element | Use |
|---|---|---|---|---|
| Structure | Auto (default) | — | — | Add nothing. The script builds the panel on every page, with the text of the page's language |
| Structure | Manual (hint: Your own text, links or categories) | canon `#cookies-manual` | — | Your own text, links or categories. A `#nds-cookies-panel` in a `<template class="nds-panel-template">` replaces the built one. Keep `data-cookies-view`, `data-cookies-action` and `data-cookies-category` |
{: #cookies-variants-table .nds-table .nds-responsive}

</div>
  </div>
</section>

<section id="cookies-behavior" class="nds-content-section nds-doc-behavior">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Behavior</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Auto-open

When no choice is stored, the panel opens on the Notice view after six seconds. It does not move focus, so a keyboard user keeps their place. While it is open, the page gets extra room at its end, so the panel never covers the control that has focus. If a panel, a modal, a menu that dims the page, or the image viewer is open, it waits until that closes. If the user opens a panel while the Notice shows, the Notice hides and comes back when that panel closes.

`data-cookies-no-auto-open` on `<html>` turns the auto-open off for that page, and the page then loads no panel script until a trigger is pressed. A trigger still opens the panel.

### Views

Accept allows every category. Reject and Reject All allow only the necessary cookies. Manage opens the Manage view, where the switches show the stored choice. With no stored choice, every optional switch is off. After a choice, the Done view confirms it and closes itself after 5 seconds, with a countdown ring on the close button. Moving to it with the keyboard pauses the countdown, and a click in the panel keeps it open. Undo goes back to the Notice view, and the stored choice stays until the visitor makes a new one.

### Close

The close button stores no choice. The panel then does not open by itself for 30 minutes. An outside click does not close the panel. When it closes, focus goes back to the trigger that opened it, unless the user has moved to another part of the page.

</div>
  </div>
</section>

<section id="cookies-features" class="nds-content-section nds-doc-features">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Built-in Features</h2>
    </div>
    <div class="nds-section-body">
      <ul class="nds-list nds-grid nds-flat nds-divided nds-horizontal">
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-download-04" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Loaded on Demand</span>
              <p class="nds-card-description">The panel script loads only for a visitor with no stored choice, or on the first trigger press. A returning visitor downloads none of it.</p>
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
              <span class="nds-card-title">Localized Text</span>
              <p class="nds-card-description">The built panel takes its text from the <code class="nds-inline-code lang-js">cookies</code> section of the page language's pack, such as <code class="nds-inline-code lang-js">assets/i18n/ar.json</code>. The text loads before the panel shows, so an Arabic page never shows English first.</p>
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
              <span class="nds-card-title">Consent Signals</span>
              <p class="nds-card-description">Each choice sends <code class="nds-inline-code lang-js">gtag('consent', 'update', …)</code> for every mapped category, so Google tags react without a page reload.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-shield-01" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Denied Until Chosen</span>
              <p class="nds-card-description">On every page load, NDS denies each category the visitor did not allow. A visitor who has not chosen yet counts as declined.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-eraser" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Tracker Cleanup</span>
              <p class="nds-card-description">When a category is denied, NDS clears its common trackers on this host and every parent domain. Performance also disables each registered Google Analytics ID.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-floppy-disk" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Consent Persistence</span>
              <p class="nds-card-description">The choice is saved for 365 days with <code class="nds-inline-code lang-js">SameSite=Lax</code>. On a <code class="nds-inline-code lang-js">file://</code> URL, it is saved in localStorage.</p>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</section>

<section id="cookies-practices" class="nds-content-section nds-doc-practices">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Best Practices</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- Keep the "Cookie settings" trigger in the footer's policy row: the [Footer](../ui-shell/footer) canon has it. Visitors expect to change their choice later.
- Set gtag's consent default to `denied` in `<head>`, before gtag.js loads. NDS only sends signals and cannot block a tracker. Its scripts run later, so that default is what stops the first page view from tracking.
- Register each Google Analytics ID with `window.GA_TRACKING_ID` or `data-ga-tracking-id`, before the NDS scripts. Without it, a denial clears the cookies but Google Analytics keeps running.
- Listen for `nds:cookies:consent` to start or stop a tool that NDS does not know, such as a vendor pixel.
- Do not add a second cookie banner. The consent panel is already on every page.
- On a page that nobody interacts with, such as a kiosk or a TV display, write `data-cookies-no-auto-open` on `<html>`. With no choice stored, NDS counts every optional category as declined there.
- To change the links or categories, use the Manual structure and edit the whole panel. Keep `data-cookies-view`, `data-cookies-action` and `data-cookies-category`.
- To change only the text, set `window.NDS_I18N.cookies`. The built panel then keeps up with future releases.

</div>
  </div>
</section>

<section id="cookies-api" class="nds-content-section nds-doc-api">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">API</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Classes
{: .nds-block-title}

| Class | Element | Effect |
|---|---|---|
| `nds-cookies-view` | a `div` in the panel | One view of the panel: it holds that view's header and body. The script shows one at a time |
| `nds-cookies` | `.nds-panel` | Marks the consent panel. It has no style of its own |
{: .nds-table .nds-responsive}

### Data Attributes
{: .nds-block-title}

| Attribute | Element | Effect |
|---|---|---|
| `data-cookies-no-auto-open` | `<html>` | The panel does not open by itself on this page. On when present; `false`, `0`, `no` or `off` keeps it off. A trigger still opens it |
| `data-cookies-toggle` | any button outside the panel | Opens the panel. `="manage"` opens it on the Manage view |
| `data-cookies-view` | `.nds-cookies-view` | `notice`, `manage` or `done`. The script shows one view at a time |
| `data-cookies-action` | a button in the panel | `accept`, `reject` and `save` store the choice and show the Done view. `manage` shows the Manage view. `undo` goes back to the Notice view |
| `data-cookies-category` | a switch input in the Manage view | The category the switch allows. `necessary` is always allowed |
| `data-ga-tracking-id` | any element | A Google Analytics ID to disable while performance cookies are denied |
| `data-panel-static` | `#nds-cookies-panel` | An outside click does not close the panel. Keep it on your own panel |
{: .nds-table .nds-responsive}

### Text
{: .nds-block-title}

The built panel reads its English from the script and its Arabic from the `cookies` section of `assets/i18n/ar.json`. To change some of it, set `window.NDS_I18N.cookies` before the NDS scripts: each key you set replaces that text, and the rest keep the pack's text. A Manual panel ignores both. See [Internationalization](../core/i18n).

### Consent Mode Mapping
{: .nds-block-title}

| Category | gtag keys | Cookies cleared when denied |
|---|---|---|
| `necessary` | — (always allowed) | — |
| `performance` | `analytics_storage` | Every name that starts with `_ga`, `_gid` or `_gat` (GA4's `_ga_<id>` too), and `window['ga-disable-<id>']` is set |
| `functional` | `functionality_storage`, `personalization_storage` | — |
| `targeting` | `ad_storage`, `ad_user_data`, `ad_personalization` | Every name that starts with `_gcl`, `_gac`, `_fbp` or `_fbc` |
{: .nds-table .nds-responsive}

A category that is not in this table reaches only `isAllowed()` and the event.

### JavaScript
{: .nds-block-title}

The `NDS.Cookies` script loads after the page shows. Until it loads, each call loads it and returns a promise of the result, so `await` a call whose result you use.

| Method | Effect |
|---|---|
| `NDS.Cookies.open(view, opener)` | Opens the panel on `'notice'` (default) or `'manage'`. Focus goes back to `opener` when it closes |
| `NDS.Cookies.close()` | Closes the panel |
| `NDS.consent.get()` | `'accepted'`, `'declined'`, `'custom'` (some categories) or `null` (no choice yet) |
| `NDS.consent.isAllowed(category)` | `true` when the visitor allowed the category. `'necessary'` is always `true` |
| `NDS.consent.set(choice)` | Stores `true` (all), `false` (none) or an array of categories, applies it and fires the event. Use it from your own consent UI |
| `NDS.cookie.set(name, value, days)` | Writes a cookie with `path=/` and `SameSite=Lax`. It does not check consent, so use it for necessary values only |
| `NDS.cookie.get(name)` | Reads a cookie, or `null` |
| `NDS.cookie.delete(name)` | Removes a cookie on this host and every parent domain |
{: .nds-table .nds-responsive}

| Event | Fired on | Detail |
|---|---|---|
| `nds:cookies:consent` | `document` | `{ consent, categories }`. `consent` is the `NDS.consent.get()` value. `categories` maps each category to `true` or `false`. Closing the panel is not a choice, so it fires no event. A page also fires it when the visitor comes back to it after a choice in another tab or on another page |
{: .nds-table .nds-responsive}

The choice is stored in the `nds-consent` cookie as `accepted`, `declined` or the allowed categories joined with commas. The close button writes `nds-cookies-dismissed` for 30 minutes, which is never read as consent. To ask again, call `NDS.cookie.delete('nds-consent')`, then `NDS.Cookies.open()`.

Put this script in `<head>`, before the gtag.js tag and the NDS scripts:

<script type="text/html" id="cookies-gtag" data-canon data-lang="js">
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }

gtag('consent', 'default', {
  analytics_storage: 'denied',
  functionality_storage: 'denied',
  personalization_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied'
});

window.GA_TRACKING_ID = 'G-XXXXXXXXXX'; // or an array of ids

// Apply a stored choice now: gtag.js can send a hit before the NDS scripts run.
(function () {
  var match = document.cookie.match(/(?:^|; )nds-consent=([^;]+)/);
  var stored = match ? decodeURIComponent(match[1]) : '';
  function state(category) {
    return stored === 'accepted' || stored.split(',').indexOf(category) > -1 ? 'granted' : 'denied';
  }
  [].concat(window.GA_TRACKING_ID).forEach(function (id) {
    window['ga-disable-' + id] = state('performance') === 'denied';
  });
  if (stored && stored !== 'declined') {
    gtag('consent', 'update', {
      analytics_storage: state('performance'),
      functionality_storage: state('functional'),
      personalization_storage: state('functional'),
      ad_storage: state('targeting'),
      ad_user_data: state('targeting'),
      ad_personalization: state('targeting')
    });
  }
})();

gtag('js', new Date());
gtag('config', 'G-XXXXXXXXXX');
</script>

Start a tool that NDS does not know only when its category is allowed. Put this in a `defer` script after the NDS scripts:

<script type="text/html" id="cookies-js" data-canon data-lang="js">
if (NDS.consent.isAllowed('performance')) startClarity();

document.addEventListener('nds:cookies:consent', function (e) {
  if (e.detail.categories.performance) {
    startClarity();
  } else {
    NDS.cookie.delete('_clck');
    NDS.cookie.delete('_clsk');
  }
});
</script>

The full API is in the banners of `_js/nds-cookies.js` (the panel), `_js/nds-consent.js` (the stored choice) and `_js/nds-core.js` (`NDS.cookie`).

</div>
  </div>
</section>
