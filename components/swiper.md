---
layout: page
title: Swiper
hero_title: Swiper
hero_description: A swiper is a horizontal row of slides that the user swipes, scrolls or pages through with arrows and bullets.
breadcrumb: [["Components", "/components/?shelf=Components"]]
lang: en
direction: ltr
since: "1.0.0"
updated: "2.4.x"
last_edit: "29/12/2026 - 09:20 PM"
---

<section id="swiper-overview" class="nds-content-section nds-doc-overview">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Overview</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

A swiper is a `.nds-swiper-wrapper` of `.nds-swiper-slide` items, which scroll and snap with CSS. A slide holds any content, usually a [Card](../components/card) or an image. The optional navigation row holds the previous and next buttons and the pagination bullets, which the script builds. A hero swiper fills a [Hero](../ui-shell/hero) section, and a spotlight keeps one slide in the middle with smaller slides at its sides.

Pick another component when:

- every item must be visible at once: [Grid](../layout/grid)
- each item is a separate view the user picks by name: [Tabs](../components/tabs)
- the list is long and the user searches or pages through it: [Pagination](../components/pagination)

</div>
  </div>
</section>

<section id="swiper-markup" class="nds-content-section nds-doc-markup nds-demo-section">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Markup</h2>
    </div>
    <div class="nds-section-body">
<script type="text/html" id="swiper-cards" data-canon data-variants="swiper-variants-table">
<div class="nds-swiper" style="--max-slides: 3; --mid-slides: 2; --min-slides: 1">
  <div class="nds-swiper-wrapper">
    <div class="nds-swiper-slide">
      <div class="nds-card nds-stroke">
        <div class="nds-card-content">
          <span class="nds-card-title">Passport Renewal</span>
          <p class="nds-card-description">Renew a passport online and collect it from the nearest office.</p>
        </div>
      </div>
    </div>
    <div class="nds-swiper-slide">
      <div class="nds-card nds-stroke">
        <div class="nds-card-content">
          <span class="nds-card-title">Vehicle Registration</span>
          <p class="nds-card-description">Register a new vehicle or transfer its ownership.</p>
        </div>
      </div>
    </div>
    <div class="nds-swiper-slide">
      <div class="nds-card nds-stroke">
        <div class="nds-card-content">
          <span class="nds-card-title">Business License</span>
          <p class="nds-card-description">Apply for a commercial license and track the request.</p>
        </div>
      </div>
    </div>
    <div class="nds-swiper-slide">
      <div class="nds-card nds-stroke">
        <div class="nds-card-content">
          <span class="nds-card-title">National Address</span>
          <p class="nds-card-description">Register or update the national address of a home.</p>
        </div>
      </div>
    </div>
    <div class="nds-swiper-slide">
      <div class="nds-card nds-stroke">
        <div class="nds-card-content">
          <span class="nds-card-title">Traffic Violations</span>
          <p class="nds-card-description">View traffic violations and pay them in one step.</p>
        </div>
      </div>
    </div>
    <div class="nds-swiper-slide">
      <div class="nds-card nds-stroke">
        <div class="nds-card-content">
          <span class="nds-card-title">Appointments</span>
          <p class="nds-card-description">Book, change or cancel an appointment at a service center.</p>
        </div>
      </div>
    </div>
  </div>
  <div class="nds-swiper-navigation" hidden>
    <div class="nds-swiper-buttons">
      <button type="button" class="nds-btn nds-primary nds-icon-only nds-circle nds-md nds-prev" aria-label="Previous slide" data-i18n-aria-label="swiper.previous_slide"></button>
      <button type="button" class="nds-btn nds-primary nds-icon-only nds-circle nds-md nds-next" aria-label="Next slide" data-i18n-aria-label="swiper.next_slide"></button>
    </div>
    <div class="nds-swiper-pagination"></div>
  </div>
</div>
</script>
<script type="text/html" id="swiper-pause" data-canon>
<button type="button" class="nds-btn nds-secondary nds-icon-only nds-circle nds-md nds-progress nds-pause" aria-label="Pause slides" data-i18n-aria-label="swiper.pause_slides">
  <i class="nds-icon nds-hgi-pause" aria-hidden="true"></i>
  <span class="nds-progress-circle" aria-hidden="true">
    <svg width="100%" height="100%" viewBox="0 0 24 24">
      <circle class="nds-progress-bg" cx="12" cy="12" r="10" fill="none" stroke-width="2"></circle>
      <circle class="nds-progress-track" cx="12" cy="12" r="10" fill="none" stroke-width="2" stroke-dasharray="62.83" stroke-dashoffset="62.83" stroke-linecap="round"></circle>
    </svg>
  </span>
</button>
</script>
<script type="text/html" id="swiper-pause-hero" data-canon>
<button type="button" class="nds-btn nds-secondary nds-icon-only nds-progress nds-pause" aria-label="Pause slides" data-i18n-aria-label="swiper.pause_slides">
  <i class="nds-icon nds-hgi-pause" aria-hidden="true"></i>
  <span class="nds-progress-circle" aria-hidden="true">
    <svg width="100%" height="100%" viewBox="0 0 24 24">
      <circle class="nds-progress-bg" cx="12" cy="12" r="10" fill="none" stroke-width="2"></circle>
      <circle class="nds-progress-track" cx="12" cy="12" r="10" fill="none" stroke-width="2" stroke-dasharray="62.83" stroke-dashoffset="62.83" stroke-linecap="round"></circle>
    </svg>
  </span>
</button>
</script>
<script type="text/html" id="swiper-hero" data-canon>
<section class="nds-hero-section">
  <div class="nds-swiper nds-hero nds-oncolor nds-full-width">
    <div class="nds-swiper-wrapper">
      <div class="nds-swiper-slide nds-content-wrapper">
        <div class="nds-hero-image-wrapper" style="--hero-overlay-opacity: 0.8;">
          <img src="../docs-assets/img/home_hero_bg_md.webp" class="nds-hero-image" alt="" fetchpriority="high">
        </div>
        <div class="nds-section-body">
          <h2 class="nds-section-title">Government Services</h2>
          <p class="nds-section-description">Find a service, apply online and track the request.</p>
          <div class="nds-section-action">
            <a href="#" class="nds-btn nds-primary nds-oncolor nds-md">
              <span class="nds-label">Learn More</span>
            </a>
          </div>
        </div>
      </div>
      <div class="nds-swiper-slide nds-content-wrapper" hidden>
        <div class="nds-hero-image-wrapper" style="--hero-overlay-opacity: 0.5;">
          <img data-src="../docs-assets/events/foundation_day/Hero_bg.webp" class="nds-hero-image" alt="">
        </div>
        <div class="nds-section-body">
          <h2 class="nds-section-title">Our Story</h2>
          <p class="nds-section-description">A founding we cherish, a future we shape.</p>
          <div class="nds-section-action">
            <a href="#" class="nds-btn nds-primary nds-oncolor nds-md">
              <span class="nds-label">Learn More</span>
            </a>
          </div>
        </div>
      </div>
      <div class="nds-swiper-slide nds-content-wrapper" hidden>
        <div class="nds-hero-image-wrapper" style="--hero-overlay-opacity: 0;">
          <img data-src="../docs-assets/events/Hajj/darkhero_ltr.webp" class="nds-hero-image" alt="">
        </div>
        <div class="nds-section-body">
          <h2 class="nds-section-title">Creating a Lasting Spiritual Journey</h2>
          <p class="nds-section-description">Our vision is to create a lasting spiritual journey that exceeds the expectations of the Guests of the Most Merciful.</p>
          <div class="nds-section-action">
            <a href="#" class="nds-btn nds-primary nds-oncolor nds-md">
              <span class="nds-label">Learn More</span>
            </a>
          </div>
        </div>
      </div>
      <div class="nds-swiper-slide nds-content-wrapper" hidden>
        <div class="nds-hero-image-wrapper" style="--hero-overlay-opacity: 0;">
          <img data-src="../docs-assets/events/national_day_96/hero_bg.webp" class="nds-hero-image" alt="">
        </div>
        <div class="nds-section-body">
          <h2 class="nds-section-title">Saudi National Day</h2>
          <p class="nds-section-description">We celebrate the glory and pride of our nation.</p>
          <div class="nds-section-action">
            <a href="#" class="nds-btn nds-primary nds-oncolor nds-md">
              <span class="nds-label">Learn More</span>
            </a>
          </div>
        </div>
      </div>
    </div>
    <div class="nds-swiper-navigation" hidden>
      <div class="nds-swiper-buttons">
        <button type="button" class="nds-btn nds-subtle nds-icon-only nds-prev" aria-label="Previous slide" data-i18n-aria-label="swiper.previous_slide"></button>
        <button type="button" class="nds-btn nds-subtle nds-icon-only nds-next" aria-label="Next slide" data-i18n-aria-label="swiper.next_slide"></button>
      </div>
      <div class="nds-swiper-pagination"></div>
    </div>
  </div>
</section>
</script>
<script type="text/html" id="swiper-spotlight" data-canon>
<div class="nds-swiper nds-spotlight">
  <div class="nds-swiper-wrapper">
    <div class="nds-swiper-slide">
      <img src="../docs-assets/events/national_day_96/card_heritage.webp" width="491" height="491" alt="Heritage" fetchpriority="high">
    </div>
    <div class="nds-swiper-slide">
      <img data-src="../docs-assets/events/national_day_96/card_courage.webp" width="491" height="491" alt="Courage">
    </div>
    <div class="nds-swiper-slide">
      <img data-src="../docs-assets/events/national_day_96/card_ambition.webp" width="491" height="491" alt="Ambition">
    </div>
    <div class="nds-swiper-slide">
      <img data-src="../docs-assets/events/national_day_96/card_generosity.webp" width="491" height="491" alt="Generosity">
    </div>
    <div class="nds-swiper-slide">
      <img data-src="../docs-assets/events/national_day_96/card_kindness.webp" width="491" height="491" alt="Kindness">
    </div>
    <div class="nds-swiper-slide">
      <img data-src="../docs-assets/events/national_day_96/card_vision.webp" width="491" height="491" alt="Vision">
    </div>
  </div>
  <div class="nds-swiper-navigation" hidden>
    <div class="nds-swiper-buttons">
      <button type="button" class="nds-btn nds-primary nds-icon-only nds-circle nds-md nds-prev" aria-label="Previous slide" data-i18n-aria-label="swiper.previous_slide"></button>
      <button type="button" class="nds-btn nds-primary nds-icon-only nds-circle nds-md nds-next" aria-label="Next slide" data-i18n-aria-label="swiper.next_slide"></button>
    </div>
    <div class="nds-swiper-pagination"></div>
  </div>
</div>
</script>
    </div>
  </div>
</section>

<section id="swiper-variants" class="nds-content-section nds-doc-variants" hidden>
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Variants</h2>
    </div>
    <div class="nds-section-body" markdown="1">

A Per view choice has one row for each knob it changes: write them all in the swiper's `style`. The Hero and Spotlight structures always show one slide, so Per view stays at 1 on them. Peek and Loading are off on a hero. Peek, Loop and Loading are off on a spotlight, which sizes and loops itself.

| Group | Option | Markup | On element | Use |
|---|---|---|---|---|
| Structure | Cards (default) | — | — | A row of cards or images, several on a page. The usual swiper |
| Structure | Hero (demo: + per-1) | canon `#swiper-hero` | — | Full-width slides with a background image, one at a time, at the top of a page |
| Structure | Spotlight (demo: + per-1) (hint: One slide at full size, smaller ones at its sides) | canon `#swiper-spotlight` | — | One slide in the middle at full size, with smaller slides at its sides. For a set of images or cards the user looks at one by one |
| Per view | 3 · 2 · 1 (default) (hint: Slides on desktop, tablet and phone) | — | `.nds-swiper:not(.nds-hero):not(.nds-spotlight)` | 3 slides on a desktop, 2 on a tablet, 1 on a phone |
| Per view | 4 · 3 · 2 (hint: Slides on desktop, tablet and phone) | `--max-slides: 4` | `.nds-swiper:not(.nds-hero):not(.nds-spotlight)` | Smaller items, such as logos or short cards |
| Per view | 4 · 3 · 2 (hint: Slides on desktop, tablet and phone) | `--mid-slides: 3` | `.nds-swiper:not(.nds-hero):not(.nds-spotlight)` | The same, on a tablet |
| Per view | 4 · 3 · 2 (hint: Slides on desktop, tablet and phone) | `--min-slides: 2` | `.nds-swiper:not(.nds-hero):not(.nds-spotlight)` | The same, on a phone |
| Per view | 1 (id: per-1) | `--max-slides: 1` | `.nds-swiper:not(.nds-hero):not(.nds-spotlight)` | One slide at every width, such as an image gallery |
| Per view | 1 (id: per-1) | `--mid-slides: 1` | `.nds-swiper:not(.nds-hero):not(.nds-spotlight)` | The same, on a tablet |
| Per view | 1 (id: per-1) | — | `.nds-swiper.nds-hero` | A hero always shows one slide. It needs no knob |
| Per view | 1 (id: per-1) | — | `.nds-swiper.nds-spotlight` | A spotlight always shows one slide in the middle. It needs no knob |
| Arrows | Beside bullets (default) | — | — | The arrows at the start of the navigation row and the bullets at its end |
| Arrows | Split (hint: Bullets in the middle, an arrow at each end) | `.nds-center` | `.nds-swiper-navigation` | The bullets in the middle of the row and one arrow at each end |
| Arrows | Middle (hint: An arrow on each side of the slides, no bullets) | `.nds-middle` | `.nds-swiper` | One arrow on each side of the slides, at their middle, and no bullets, so the Bullets size has no effect (not on a hero). Tablet and wider: a phone shows the navigation row |
| Bullets | LG (default) | — | — | 16px bullets. It needs no class |
| Bullets | MD | `.nds-md` | `.nds-swiper-pagination` | 12px bullets |
| Bullets | SM | `.nds-sm` | `.nds-swiper-pagination` | 8px bullets |
| Peek | Peek (hint: Shows the edge of the next slide) | `--peek: 40px` | `.nds-swiper:not(.nds-hero):not(.nds-spotlight)` | Shows 40px of the next slide, so the user sees there is more. Any length in pixels works |
| Loop | Loop | `[data-swiper-loop]` | `.nds-swiper:not(.nds-spotlight)` | An endless row: the first slide follows the last |
| Autoplay | Autoplay | `[data-swiper-autoplay="5000"]` | `.nds-swiper:is([data-swiper-loop], .nds-spotlight)` | The row moves by itself every 5000 ms. It needs Loop, or a spotlight, which always loops |
| Pause button | Pause button | canon #swiper-pause | `.nds-swiper:not(.nds-hero) .nds-swiper-buttons` | A secondary button that pauses and plays the row, with a ring that counts down to the next move. It needs Autoplay |
| Pause button | Pause button | canon #swiper-pause-hero | `.nds-hero .nds-swiper-buttons` | The same button at the size of the hero arrows |
| Pause button | Pause button | — | `.nds-swiper[data-swiper-autoplay]` | Only on a row with autoplay |
| Loading | Loading (hint: Skeleton placeholders) | `.nds-loading` | `.nds-swiper:not(.nds-hero):not(.nds-spotlight)` | Every card shows as a skeleton while its data loads. Remove the class when the data is in |
{: #swiper-variants-table .nds-table .nds-responsive}

</div>
  </div>
</section>

<section id="swiper-behavior" class="nds-content-section nds-doc-behavior">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Behavior</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Slides per View
{: .nds-block-title}

`--max-slides`, `--mid-slides` and `--min-slides` set how many slides show on a desktop, a tablet and a phone. CSS sizes the slides from them before the script runs, so the row does not move when the script starts. The arrows and the bullets move one page, and a page is that many slides. The last page ends at the last slide, so it can share slides with the page before it.

### Peek
{: .nds-block-title}

`--peek` leaves that length of the next slide showing at the end of each page. The slides shrink to make room for it. When all the slides fit on one page, the script turns the peek off, since there is nothing to show.

### Loop
{: .nds-block-title}

`data-swiper-loop` makes the row endless in both directions. The script copies slides to both ends. Screen readers skip the copies and Tab never lands on them, but a click on one works. When the row stops on a copy, it jumps to the real slide with no visible move. The swiper ignores the attribute unless it has more slides than its largest slides per view. A loop never turns its arrows off, and it has no `at-start` or `at-end` state.

### Autoplay
{: .nds-block-title}

`data-swiper-autoplay` moves a looping row one page at a time by itself. Its value is the wait in milliseconds, 5000 if you leave it empty. It needs `data-swiper-loop`, or a spotlight, which always loops. With no loop the row does not move, so a swiper with too few slides to loop has no autoplay. The row waits while the pointer is on it, a finger touches it, keyboard focus is in it, the tab is hidden or it is off screen. A user who asks for reduced motion gets a paused row. The optional `nds-pause` button stops and starts the row, and its pause icon turns to play while the row is paused. With `nds-progress` its ring counts down to the next move and stops whenever the row waits. The wait then goes on from where it stopped. Each new slide gets the full wait, half a second after it moves in. Pause empties the ring, and play goes on to the next slide at once. After a press on play, the row moves even with the pointer or the focus still on the button. It waits again the next time the pointer or the focus comes in. A slide with a video waits for its whole clip, if that is longer than the wait. Its ring follows the video: it starts with the clip and waits while the video loads. Its video plays on under the pointer and while keyboard focus is on the row's buttons, so the ring goes on too. Focus in the slide still stops it. Off screen a playing video starts over, and so does its wait. A paused one keeps its place, and so does the ring. On a slide with a video, pause stops the ring where it is, and play stays on that slide: the video and the ring go on.

### Middle Arrows
{: .nds-block-title}

`nds-middle` moves the arrows out of the navigation row to each side of the slides, at their middle, and hides the bullets. The swiper makes room for the arrows, so they never cover a slide. Use it for a wide strip the user scans, such as a row of partner logos. On a phone the navigation row comes back, since the user swipes there. On a hero, the arrows sit over the slide and the bullets stay.

### Hero
{: .nds-block-title}

`nds-hero` shows one full-width slide at a time, with no gap, inside a [Hero](../ui-shell/hero) section. Put `nds-full-width` on the swiper, so the slides reach the edges of the screen. The navigation row sits over the bottom of the slides. Write `hidden` on every slide after the first. The script shows those slides when the hero first comes into view, so the browser does not decode their images before then.

### Spotlight
{: .nds-block-title}

`nds-spotlight` keeps the open slide in the middle at full size. The slides at its sides are smaller and sit close to it, and they grow as they move to the middle. It always loops, and each arrow, bullet or swipe moves one slide. On a wide row a whole slide shows at each side. On a narrow row the open slide stays at least 240px wide, and less of the side slides shows. Content wider than that makes its slide wider, and the slide still stops in the middle. It needs three slides to loop. It ignores the slides per view, `--peek`, `--padding` and `data-swiper-loop`.

</div>
  </div>
</section>

<section id="swiper-features" class="nds-content-section nds-doc-features">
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
              <p class="nds-card-description">The script starts every <code class="nds-inline-code lang-html">nds-swiper</code> on the page. There is nothing to call.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-scroll-horizontal" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Native Scroll Snap</span>
              <p class="nds-card-description">The row scrolls and snaps with CSS, so a swipe, a drag and a trackpad feel native. The row still scrolls when the script has not loaded.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-layout-01" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Stable First Paint</span>
              <p class="nds-card-description">The slides have their final width before the script runs, and the navigation row keeps its space. Nothing on the page moves when the swiper starts.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-dashboard-square-01" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Page-Count Navigation</span>
              <p class="nds-card-description">The script makes one bullet for each page, and makes them again when a new screen width changes the page count. When all the slides fit on one page, it hides the arrows and the bullets.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-image-02" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Lazy Images</span>
              <p class="nds-card-description">An image with <code class="nds-inline-code lang-html">data-src</code> or <code class="nds-inline-code lang-html">data-srcset</code> loads when its slide comes within 200px of the screen. When the images on screen finish loading, the slides one page before and after them load ahead at low priority, so the next slide is ready before it moves in. Until then, its box shows a skeleton.</p>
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
              <p class="nds-card-description">The swiper takes focus. The arrow keys move one page, in the reading direction. Home goes to the first page and End to the last. Tab stops only at the slides on screen, then at the buttons, and once at the bullets. On a bullet, the arrow keys go to the next one. A screen reader still finds every slide.</p>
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
              <span class="nds-card-title">Nested Swipers</span>
              <p class="nds-card-description">A slide can hold another swiper. Each swiper uses only its own arrows and bullets, and the keys move the one that has focus.</p>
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
              <p class="nds-card-description">A script can move a swiper to any slide, and the swiper fires <code class="nds-inline-code lang-js">nds:swiper:change</code> after every move.</p>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</section>

<section id="swiper-practices" class="nds-content-section nds-doc-practices">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Best Practices</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- Use a swiper for a set the user browses, such as featured services or a gallery. Put content the user must see all at once in a [Grid](../layout/grid).
- Write `hidden` on `.nds-swiper-navigation`. The script shows the row only when there is more than one page.
- Set the slides per view in the swiper's `style`, not in a stylesheet. The script reads them from `style`.
- Slides that arrive after the swiper started: call `NDS.init.destroy(swiper)`, append the slides, then `NDS.init.mount(swiper)`. A refresh does not add slides to a running swiper.
- Give the slides in one swiper the same height. The tallest slide sets the height of the row.
- Load the images of later slides with `data-src` and `data-srcset`, not `src`. Give the first image `fetchpriority="high"`.
- Give a lazy image a width and a height, or an `aspect-ratio`. Before it loads it has no size of its own, so its skeleton does not show.
- In a section, put the swiper in a breakout body: a section body with `nds-breakout`, after the wrapper. The row then runs to the edges of the page. See [Section](../layout/section#section-breakout-behavior).
- Add `--peek` when the slides do not fit on one page, so the user sees there is more.
- Write `--peek` in pixels, never in percent. A percent that suits a phone shows far too much of the next slide on a desktop.
- Keep a hero to four slides or fewer. Few users reach the later ones.
- Put one element in each spotlight slide, such as an image or a card. The spotlight shrinks and grows that one element.
- With `nds-middle` on a hero, keep the slide text away from the sides, or center it. The arrows sit over the edges of the slide.
- Give each arrow an `aria-label` that names its direction.
- Always write `data-swiper-loop` with `data-swiper-autoplay`.
- Do not use a loop on slides with form fields. The form sends the real slides only, not what the user enters in a copy.
- WCAG asks for a way to stop content that moves by itself. Add the `nds-pause` button if your site must meet it.
- Keep the autoplay wait at 5000 ms or more, so the user can read a slide before it moves.
- Do not use autoplay on a row the user must read in order, such as steps or a form.

</div>
  </div>
</section>

<section id="swiper-api" class="nds-content-section nds-doc-api">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">API</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Other Classes
{: .nds-block-title}

| Class | Element | Effect |
|---|---|---|
| `nds-oncolor` | `.nds-swiper` | Light bullets, arrows and section text, for a dark or image background. The Hero structure has it. Every part inside takes its on-color look, the arrows included. Inside an on-color area (`data-theme="dark oncolor"`), the swiper already takes this look: skip the class |
| `nds-swiper-buttons` | `div` in `.nds-swiper-navigation` | Holds the previous and next buttons |
| `nds-pause` | `.nds-btn` | Makes the button pause and play an autoplay row. Write the pause icon in it: it turns to play while paused. Add `nds-progress` and the ring for the countdown. Style it as any button. It can sit anywhere in the swiper. The script hides it when the row has no autoplay. In a hero, it stops the hero's videos too: see [Hero](../ui-shell/hero) |
| `nds-prev`, `nds-next` | `.nds-btn` | Makes the button move one page, and gives it its arrow icon. Style it as any button. The buttons can sit anywhere in the swiper |
| `nds-bullet` | `button` | A bullet. The script makes them in `.nds-swiper-pagination` |
| `nds-swiper-clone` | `.nds-swiper-slide` | The script writes it on each copy it makes for a loop |
{: .nds-table .nds-responsive}

### Data Attributes
{: .nds-block-title}

| Attribute | Element | Effect |
|---|---|---|
| `data-swiper-loop` | `.nds-swiper` | An endless row. `false` turns it off. See Loop under Behavior |
| `data-swiper-autoplay` | `.nds-swiper` | The wait between moves in milliseconds, 5000 when empty. `0` or `false` turns it off. It needs a loop. See Autoplay under Behavior |
| `data-src`, `data-srcset` | `img`, `source` in a slide | The image source, loaded when the slide comes near the screen |
| `hidden` | `.nds-swiper-navigation`, hero slides after the first | Hides them until the script shows them |
| `aria-pressed` | `.nds-pause` | The script writes `true` when the row is paused by the button, `pause()` or reduced motion, and `false` on play |
| `data-state` | `.nds-swiper` | The script writes `at-start` on the first page and `at-end` on the last, and both when there is one page. Use them to style the ends: `.nds-swiper[data-state~="at-end"]` |
| `data-swiper-clone` | `.nds-swiper-clone` | The index of the real slide the copy repeats. Use it to update the copies of a slide you change at runtime |
| `data-state` | `.nds-bullet`, spotlight `.nds-swiper-slide` | The script writes `active` on the current bullet. In a spotlight it also writes `active` on the open slide and its loop copies, and `after` on the slides after it |
| `data-swiper-peek` | `.nds-swiper` | The script writes it while the peek shows |
{: .nds-table .nds-responsive}

### CSS Custom Properties
{: .nds-block-title}

Set these in the `style` of `.nds-swiper`. Set the bullet colors on the swiper or on a parent. Do not set the `--swiper-gap`, `--swiper-padding`, `--swiper-peek`, `--swiper-slides` or `--swiper-total` values: the swiper computes them from these.

| Property | Default | Controls |
|---|---|---|
| `--max-slides` | `1` | Slides per view on a desktop: 960px and wider |
| `--mid-slides` | `1` | Slides per view on a tablet: 600px to 959px |
| `--min-slides` | `1` | Slides per view on a phone: narrower than 600px |
| `--peek` | unset | Length of the next slide left showing, such as `40px`. `0px` is no peek |
| `--gap` | `var(--spacing-xl)` | Space between slides |
| `--padding` | `0px` | Space at each end of the row. In a breakout body it is the page padding, so the row runs to the screen edge and its first slide lines up with the content above it |
| `--total` | `1` | Number of slides. The script writes it |
| `--progress-duration` | the autoplay wait | Length of the ring on `.nds-pause`. The script writes it from `data-swiper-autoplay` |
| `--swiper-bullet-default` | `var(--swiper-bullet-background-default)` | Bullet color |
| `--swiper-bullet-default-hovered` | `var(--swiper-bullet-background-hovered)` | Bullet color on hover |
| `--swiper-bullet-active` | `var(--swiper-bullet-background-active)` | Color of the current bullet |
| `--swiper-bullet-active-hovered` | `var(--swiper-bullet-background-active-hovered)` | Color of the current bullet on hover |
| `--swiper-bullet-border` | `transparent` | Bullet border color |
{: .nds-table .nds-responsive}

### Tokens
{: .nds-block-title}

Set a token at `:root`, or on a wrapper to reach every swiper inside it. Give a token with a Dark mode value a dark override too: see [Tokens](../foundations/tokens).

Source: the `swiper` group in `_sass/tokens/_components.scss`.

{{ site.data.tokens.components.swiper.html }}

It also reads these shared tokens. A change to one also changes other components.

Source: the `var()` reads in `_sass/components/_swiper.scss`.

{{ site.data.tokens.reads.swiper.html }}

### JavaScript
{: .nds-block-title}

The `NDS.Swiper` script loads after the page shows. Until it loads, each call loads it and returns a promise of the result, so `await` a call whose result you use.

A swiper in the page starts by itself. The instance is on the element as `el.ndsSwiper`. Indexes count real slides only, never loop copies.

A swiper far down the page sets up when its section is about to show, so the page loads faster. Until then it has no dots and no `data-nds-swiper-initialized`. A method call sets it up at once.

| Method | Effect |
|---|---|
| `NDS.Swiper.init()` | Starts every `.nds-swiper` that has not started |
| `NDS.Swiper.create(el)` | Starts one swiper and returns its instance, or the instance it already has. Returns `null` when the swiper has no wrapper or no slides |
| `NDS.Swiper.destroy(el)` | Stops one swiper and puts its markup back as written. `NDS.init.destroy()` calls it |
| `instance.next()`, `instance.prev()` | Moves one page |
| `instance.goTo(index, { instant })` | Moves to a slide, no further than the last page. A looping swiper has no last page, so it moves to any slide. `instant: true` moves at once. In a hidden swiper, the slide is there when the swiper shows |
| `instance.play()`, `instance.pause()` | Starts and stops an autoplay row, as the `nds-pause` button does. They do nothing on a row with no autoplay |
| `instance.realIndex` | The current slide. Loop copies are not counted |
| `instance.wrapper`, `instance.currentIndex`, `instance.lastIndex`, `instance.slidesPerView` | Read-only state. `currentIndex` counts loop copies |
| `instance.toRealIndex(index)` | Returns the slide of a row index. A row index counts loop copies |
| `instance.syncState()` | Updates the buttons, bullets and classes to the current slide |
| `instance.goToFull(index, { instant })` | Moves to a row index, which counts loop copies. `instant: true` moves at once. Every move runs through it |
| `instance.destroy()` | The same as `NDS.Swiper.destroy(el)` |
{: .nds-table .nds-responsive}

| Event | Fired on | Detail |
|---|---|---|
| `nds:swiper:change` | `.nds-swiper`, and bubbles | `index`: the slide at the start of the page, or the open slide in a spotlight. A resize that changes the slide fires it too. A move past several slides can fire on its way, and a loop can repeat an index |
| `nds:swiper:pause` | `.nds-swiper`, and bubbles | None. Autoplay paused: by the `nds-pause` button, `pause()` or reduced motion |
| `nds:swiper:play` | `.nds-swiper`, and bubbles | None. Autoplay plays again after a pause |
{: .nds-table .nds-responsive}

<script type="text/html" id="swiper-js" data-canon data-lang="js">
var el = document.querySelector('.nds-swiper');
var swiper = el.ndsSwiper;

swiper.goTo(3);        // animated
swiper.goTo(0, { instant: true }); // at once

// Change something outside the swiper with the slide
el.addEventListener('nds:swiper:change', function (e) {
  console.log('slide', e.detail.index);
});
</script>

The full API is in the banner of `_js/nds-swiper.js`.

</div>
  </div>
</section>

<section id="swiper-related" class="nds-content-section nds-doc-related">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Related</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- [Home Template](../templates/home-template): a hero swiper at the top of the page.
- [Service Template](../templates/service-template): a row of service cards.
- [Hero](../ui-shell/hero): the hero section a hero swiper sits in.

</div>
  </div>
</section>
