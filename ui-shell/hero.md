---
layout: page
title: Hero
hero_title: Hero - Platforms Code Template
hero_description: The banner at the top of a page, with the page title, or a slider of full-width images on the home page.
breadcrumb: [["UI Shell", "/components/?shelf=UI%20Shell"]]
lang: en
direction: ltr
since: "1.0.0"
updated: "2.3.x"
last_edit: "17/12/2026 - 07:54 AM"
---

<section id="hero-overview" class="nds-content-section nds-doc-overview">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Overview</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

The hero is the first section in `main`. It comes in two forms. The sub hero is on most pages: a breadcrumb, the page title and a description, on a light tint of the brand primary. A service page and a profile page have their own shape of it. The main hero is on the home page: a [Swiper](../components/swiper) of slides, each with a full-width image under a tint and its own title.

Pick another component when:

- the title belongs to a section of the content, not to the page: [Section](../layout/section)
- the page says that something was not found, sent or failed: [Status Section](../layout/status-section)
- the slides are cards or images inside the content: [Swiper](../components/swiper)

The hero is one region of the page. The other regions are on [Page Layout](../layout/page-layout).

</div>
  </div>
</section>

<section id="hero-markup" class="nds-content-section nds-doc-markup nds-demo-section">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Markup</h2>
    </div>
    <div class="nds-section-body">
<script type="text/html" id="hero-canon" data-canon data-preview="page" data-preview-height="560" data-variants="hero-variants-table">
<section class="nds-hero-section nds-sub">
  <nav class="nds-breadcrumb-nav" aria-label="Breadcrumb" data-i18n-aria-label="breadcrumb.breadcrumb">
    <ol class="nds-breadcrumb">
      <li><a href="#">Home</a></li>
      <li><a href="#">About</a></li>
      <li class="nds-truncate" aria-current="page">About the Authority</li>
    </ol>
  </nav>
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <div class="nds-section-action">
        <div class="nds-share nds-dropmenu">
          <button class="nds-btn nds-secondary-outline nds-dropmenu-trigger" aria-label="Share Page" data-i18n-aria-label="share.share_page">
            <i class="nds-icon nds-hgi-share-01" aria-hidden="true"></i>
            <span class="nds-label" data-hidden="sm sr" data-i18n="share.share_page">Share Page</span>
          </button>
          <div class="nds-dropmenu-menu" hidden>
            <button class="nds-btn nds-subtle nds-dropmenu-item nds-share-x" type="button" aria-label="Share on X" data-i18n-aria-label="share.share_on_x">
              <i class="nds-icon nds-hgi-new-twitter" aria-hidden="true"></i>
              <span class="nds-label">X</span>
            </button>
            <button class="nds-btn nds-subtle nds-dropmenu-item nds-share-linkedin" type="button" aria-label="Share on LinkedIn" data-i18n-aria-label="share.share_on_linkedin">
              <i class="nds-icon nds-hgi-linkedin-02" aria-hidden="true"></i>
              <span class="nds-label">LinkedIn</span>
            </button>
            <button class="nds-btn nds-subtle nds-dropmenu-item nds-share-whatsapp" type="button" aria-label="Share on WhatsApp" data-i18n-aria-label="share.share_on_whatsapp">
              <i class="nds-icon nds-hgi-whatsapp" aria-hidden="true"></i>
              <span class="nds-label">WhatsApp</span>
            </button>
            <button class="nds-btn nds-subtle nds-dropmenu-item nds-share-copy" type="button" aria-label="Copy Link" data-i18n-aria-label="share.copy_link" data-copy-label data-no-auto-close>
              <i class="nds-icon nds-hgi-link-04" aria-hidden="true"></i>
              <span class="nds-label" data-i18n="share.copy_link">Copy Link</span>
            </button>
          </div>
        </div>
      </div>
      <h1 class="nds-section-title">About the Authority</h1>
      <p class="nds-section-description">The Digital Government Authority leads digital transformation across Saudi government services.</p>
    </div>
  </div>
</section>
</script>
<script type="text/html" id="hero-service" data-canon>
<section class="nds-hero-section nds-sub">
  <nav class="nds-breadcrumb-nav" aria-label="Breadcrumb" data-i18n-aria-label="breadcrumb.breadcrumb">
    <ol class="nds-breadcrumb">
      <li><a href="#">Home</a></li>
      <li><a href="#">Services</a></li>
      <li class="nds-truncate" aria-current="page">Renew a Passport</li>
    </ol>
  </nav>
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <div class="nds-section-action nds-wrap">
        <a class="nds-btn nds-primary" href="#">
          <span class="nds-label">Start the Service</span>
        </a>
        <div class="nds-share nds-dropmenu">
          <button class="nds-btn nds-secondary-outline nds-dropmenu-trigger" aria-label="Share Page" data-i18n-aria-label="share.share_page">
            <i class="nds-icon nds-hgi-share-01" aria-hidden="true"></i>
            <span class="nds-label" data-i18n="share.share_page">Share Page</span>
          </button>
          <div class="nds-dropmenu-menu" hidden>
            <button class="nds-btn nds-subtle nds-dropmenu-item nds-share-x" type="button" aria-label="Share on X" data-i18n-aria-label="share.share_on_x">
              <i class="nds-icon nds-hgi-new-twitter" aria-hidden="true"></i>
              <span class="nds-label">X</span>
            </button>
            <button class="nds-btn nds-subtle nds-dropmenu-item nds-share-linkedin" type="button" aria-label="Share on LinkedIn" data-i18n-aria-label="share.share_on_linkedin">
              <i class="nds-icon nds-hgi-linkedin-02" aria-hidden="true"></i>
              <span class="nds-label">LinkedIn</span>
            </button>
            <button class="nds-btn nds-subtle nds-dropmenu-item nds-share-whatsapp" type="button" aria-label="Share on WhatsApp" data-i18n-aria-label="share.share_on_whatsapp">
              <i class="nds-icon nds-hgi-whatsapp" aria-hidden="true"></i>
              <span class="nds-label">WhatsApp</span>
            </button>
            <button class="nds-btn nds-subtle nds-dropmenu-item nds-share-copy" type="button" aria-label="Copy Link" data-i18n-aria-label="share.copy_link" data-copy-label data-no-auto-close>
              <i class="nds-icon nds-hgi-link-04" aria-hidden="true"></i>
              <span class="nds-label" data-i18n="share.copy_link">Copy Link</span>
            </button>
          </div>
        </div>
      </div>
      <h1 class="nds-section-title">Renew a Passport</h1>
      <div class="nds-section-meta">
        <div class="nds-section-tags">
          <span class="nds-tag nds-blue nds-sm">
            <span class="nds-label">Individuals</span>
          </span>
          <span class="nds-tag nds-green nds-sm">
            <span class="nds-label">Most Used</span>
          </span>
        </div>
      </div>
      <p class="nds-section-description">Renew your passport online through Absher, with no visit to an office.</p>
    </div>
  </div>
</section>
</script>
<script type="text/html" id="hero-profile" data-canon>
<section class="nds-hero-section nds-sub nds-flat">
  <nav class="nds-breadcrumb-nav" aria-label="Breadcrumb" data-i18n-aria-label="breadcrumb.breadcrumb">
    <ol class="nds-breadcrumb">
      <li><a href="#">Home</a></li>
      <li><a href="#">Faculty</a></li>
      <li class="nds-truncate" aria-current="page">Dr. Noura Al-Otaibi</li>
    </ol>
  </nav>
  <div class="nds-section-wrapper">
    <div class="nds-section-image">
      <div class="nds-avatar nds-image-border">
        <img src="../docs-assets/img/avatar2.webp" width="120" height="120" alt="Dr. Noura Al-Otaibi" fetchpriority="high">
      </div>
    </div>
    <div class="nds-section-head">
      <h1 class="nds-section-title">Dr. Noura Al-Otaibi</h1>
      <p class="nds-section-description">Associate Professor, Department of Industrial Engineering.</p>
    </div>
    <div class="nds-section-action">
      <div class="nds-share nds-dropmenu">
        <button class="nds-btn nds-secondary-outline nds-dropmenu-trigger" aria-label="Share Page" data-i18n-aria-label="share.share_page">
          <i class="nds-icon nds-hgi-share-01" aria-hidden="true"></i>
          <span class="nds-label" data-i18n="share.share_page">Share Page</span>
        </button>
        <div class="nds-dropmenu-menu" hidden>
          <button class="nds-btn nds-subtle nds-dropmenu-item nds-share-x" type="button" aria-label="Share on X" data-i18n-aria-label="share.share_on_x">
            <i class="nds-icon nds-hgi-new-twitter" aria-hidden="true"></i>
            <span class="nds-label">X</span>
          </button>
          <button class="nds-btn nds-subtle nds-dropmenu-item nds-share-linkedin" type="button" aria-label="Share on LinkedIn" data-i18n-aria-label="share.share_on_linkedin">
            <i class="nds-icon nds-hgi-linkedin-02" aria-hidden="true"></i>
            <span class="nds-label">LinkedIn</span>
          </button>
          <button class="nds-btn nds-subtle nds-dropmenu-item nds-share-whatsapp" type="button" aria-label="Share on WhatsApp" data-i18n-aria-label="share.share_on_whatsapp">
            <i class="nds-icon nds-hgi-whatsapp" aria-hidden="true"></i>
            <span class="nds-label">WhatsApp</span>
          </button>
          <button class="nds-btn nds-subtle nds-dropmenu-item nds-share-copy" type="button" aria-label="Copy Link" data-i18n-aria-label="share.copy_link" data-copy-label data-no-auto-close>
            <i class="nds-icon nds-hgi-link-04" aria-hidden="true"></i>
            <span class="nds-label" data-i18n="share.copy_link">Copy Link</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</section>
</script>
<script type="text/html" id="hero-main" data-canon>
<section class="nds-hero-section">
  <div class="nds-swiper nds-hero nds-oncolor nds-full-width" data-swiper-loop>
    <div class="nds-swiper-wrapper">
      <div class="nds-swiper-slide nds-content-wrapper">
        <div class="nds-hero-image-wrapper" style="--hero-overlay-opacity: 0.6; --hero-image-position: 50% 50%;">
          <picture>
            <source media="(max-width: 768px)" srcset="../assets/img/riyadhcenter_IQ_sm.webp">
            <source media="(max-width: 1646px)" srcset="../assets/img/riyadhcenter_IQ_md.webp">
            <img src="../assets/img/riyadhcenter_IQ.webp" class="nds-hero-image" alt="" fetchpriority="high">
          </picture>
        </div>
        <div class="nds-section-body">
          <h1 class="nds-section-title">Government Services</h1>
          <p class="nds-section-description">Apply, renew and pay online, at any time.</p>
          <div class="nds-section-action">
            <a href="#" class="nds-btn nds-primary nds-oncolor nds-lg">
              <span class="nds-label">Browse Services</span>
            </a>
          </div>
        </div>
      </div>
      <div class="nds-swiper-slide nds-content-wrapper" hidden>
        <div class="nds-hero-image-wrapper" style="--hero-overlay-opacity: 0.7; --hero-image-position: 50% 50%;">
          <picture>
            <source media="(max-width: 768px)" data-srcset="../docs-assets/img/home_hero_bg_sm.webp">
            <source media="(max-width: 1646px)" data-srcset="../docs-assets/img/home_hero_bg_md.webp">
            <img data-src="../docs-assets/img/home_hero_bg.webp" class="nds-hero-image" alt="">
          </picture>
        </div>
        <div class="nds-section-body">
          <h2 class="nds-section-title">Digital Identity</h2>
          <p class="nds-section-description">One account for every government service.</p>
          <div class="nds-section-action">
            <a href="#" class="nds-btn nds-primary nds-oncolor nds-lg">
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
<script type="text/html" id="hero-main-action" data-canon>
<a href="#" class="nds-btn nds-secondary-outline nds-oncolor nds-lg">
  <span class="nds-label">Contact Us</span>
</a>
</script>
<script type="text/html" id="hero-single" data-canon>
<section class="nds-hero-section">
  <div class="nds-hero-image-wrapper" style="--hero-overlay-opacity: 0.6; --hero-image-position: 50% 50%;">
    <picture>
      <source media="(max-width: 768px)" srcset="../assets/img/riyadhcenter_IQ_sm.webp">
      <source media="(max-width: 1646px)" srcset="../assets/img/riyadhcenter_IQ_md.webp">
      <img src="../assets/img/riyadhcenter_IQ.webp" class="nds-hero-image" alt="" fetchpriority="high">
    </picture>
  </div>
  <div class="nds-section-body">
    <h1 class="nds-section-title">Government Services</h1>
    <p class="nds-section-description">Apply, renew and pay online, at any time.</p>
    <div class="nds-section-action">
      <a href="#" class="nds-btn nds-primary nds-oncolor nds-lg">
        <span class="nds-label">Browse Services</span>
      </a>
    </div>
  </div>
</section>
</script>
<script type="text/html" id="hero-video" data-canon>
<section class="nds-hero-section">
  <div class="nds-hero-image-wrapper" style="--hero-overlay-opacity: 0.6;">
    <picture>
      <source media="(max-width: 768px)" srcset="../docs-assets/video/hero-poster_sm.webp">
      <img src="../docs-assets/video/hero-poster.webp" class="nds-hero-image" alt="" fetchpriority="high">
    </picture>
    <video class="nds-hero-image nds-hero-video" muted loop playsinline preload="none" aria-hidden="true">
      <source media="(max-width: 768px)" src="../docs-assets/video/hero_sm.mp4" type="video/mp4">
      <source src="../docs-assets/video/hero.mp4" type="video/mp4">
    </video>
  </div>
  <div class="nds-section-body">
    <h1 class="nds-section-title">Government Services</h1>
    <p class="nds-section-description">Apply, renew and pay online, at any time.</p>
    <div class="nds-section-action">
      <a href="#" class="nds-btn nds-primary nds-oncolor nds-lg">
        <span class="nds-label">Browse Services</span>
      </a>
    </div>
  </div>
  <div class="nds-hero-controls">
    <button type="button" class="nds-btn nds-subtle nds-oncolor nds-icon-only nds-hero-video-toggle" aria-label="Pause video" data-i18n-aria-label="hero.pause_video">
      <i class="nds-icon nds-hgi-pause" aria-hidden="true"></i>
    </button>
  </div>
</section>
</script>
    </div>
  </div>
</section>

<section id="hero-parts" class="nds-content-section nds-doc-parts">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Parts</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

The sub hero is a section with a breadcrumb before its wrapper. Its head parts are the parts of a [Section](../layout/section) head, in this order: the title action, the title, the brief, the tags, then the description.

| Part | Holds | Required |
|---|---|---|
| `section.nds-hero-section.nds-sub` | The sub hero | Yes |
| `nav.nds-breadcrumb-nav` | The [Breadcrumb](../components/breadcrumb). The last item is the page, with `nds-truncate` and `aria-current="page"` | Yes |
| `.nds-section-wrapper` | The head, and the action row after it | Yes |
| `.nds-section-image` | A 120px [Avatar](../components/avatar) before the head (80px on phones). For a page about one person or entity | No |
| `.nds-section-head` | The head parts, in the order above | Yes |
| `.nds-section-action` in the head | The title action: written first in the head, it floats on the end side of the title. With `data-hidden="sm sr"` on their labels, its buttons show only their icons on phones, so each one needs an icon. With `nds-wrap`, it moves under the title on phones | No |
| `h1.nds-section-title` | The page title. The sub hero holds the page's `h1` | Yes |
| `.nds-section-brief` | One short line under the title, in semibold | No |
| `.nds-section-meta` | Under the title: a `.nds-section-tags` of small [Tags](../components/tag), a [Meta](../components/meta) line such as an article's dates and author, or both | No |
| `.nds-section-description` | One or two sentences on the page | Yes |
| `.nds-section-action` after the head | The action row. It sits beside the head, on the end side, and moves under the description when the head has a title action | No |
{: .nds-table .nds-responsive}

The main hero has one slide, or a slider of two or more. With one slide, the section holds the slide's parts itself, and no slider script runs. With more, it holds one hero swiper, each slide holds the parts, and the navigation row is the [Swiper](../components/swiper)'s.

| Part | Holds | Required |
|---|---|---|
| `section.nds-hero-section` | The main hero, with no `nds-sub` | Yes |
| `.nds-swiper.nds-hero` | The slides. Write `nds-oncolor` and `nds-full-width` with it | With two or more slides |
| `.nds-swiper-slide.nds-content-wrapper` | One slide. Write `hidden` on every slide after the first | With two or more slides |
| `.nds-hero-image-wrapper` | The image and its tint. `--hero-overlay-opacity` in its `style` sets the tint for the slide, and `--hero-image-position` the part of the image in view | Yes, but not with a color background |
| `img.nds-hero-image` | The image, in a `picture` with one `source` for each screen size. Give it `alt=""`: the image is decoration | With its wrapper |
| `.nds-section-body` | The title, the description and a `.nds-section-action` with one or two buttons. The first slide's title is the page's `h1`, the others are `h2` | Yes |
| `video.nds-hero-video` | A video over the image, in the wrapper after the `picture`, in a single hero or in any slide. Write `nds-hero-image` too, `muted loop playsinline preload="none"` and `aria-hidden="true"`, with no `autoplay` and no `poster`. One `source` for each screen size | No |
| `.nds-hero-controls` | The row for the pause button, last in a hero with no slider. In a slider, the button goes in `.nds-swiper-buttons` | With a video and no slider |
| `.nds-hero-video-toggle` | The hero's one pause button, for all its videos: `nds-btn nds-subtle nds-oncolor nds-icon-only`. Leave it out when the slider has autoplay: the slider's pause button stops the videos | With a video and no autoplay |
{: .nds-table .nds-responsive}

</div>
  </div>
</section>

<section id="hero-variants" class="nds-content-section nds-doc-variants" hidden>
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Variants</h2>
    </div>
    <div class="nds-section-body" markdown="1">

The structures are the shapes the site uses. For another mix of the head parts, see Parts. Tint, Image and Flat are for the sub hero, and Center is for the main hero. Primary, Gradient and Neutral work on every hero but Profile. The slider options of the main hero, such as Loop and the arrows at the middle, are on [Swiper](../components/swiper). `nds-aside` is in the API: it works only with a side info column.

| Group | Option | Markup | On element | Use |
|---|---|---|---|---|
| Structure | Sub hero (default) | — | — | The top of most pages: the breadcrumb, Share beside the title, the title and a description |
| Structure | Service (hint: A service page: a main button, Share and tags) | `canon #hero-service` | — | A service page: a main button and Share beside the title, and tags under it. Write `nds-aside` too when the page has a side info column |
| Structure | Profile (id: profile) (hint: A page about one person, with an avatar) | `canon #hero-profile` | — | A page about one person or entity: a flat hero with an [Avatar](../components/avatar) before the name, and Share beside the head |
| Structure | Main hero (hint: The home page slider of full-width images) | `canon #hero-main` | — | The home page: a slider of two or more full-width images, each with a title and a button |
| Structure | Single hero (hint: The home page hero with one image and no slider) | `canon #hero-single` | — | The home page with one image: no slider markup, and no slider script runs. Use it, not a slider of one slide |
| Structure | Video hero (hint: A home page hero with a video over its image) | `canon #hero-video` | — | The home page, with a short silent video that plays over the image. In a slider, any slide can hold a video: give it the same `picture` and `video`, and put the toggle in `.nds-swiper-buttons`, or leave it out when the slider has autoplay |
| Second action | Second action (hint: An outline button beside each slide's button) | `canon #hero-main-action` | `.nds-hero .nds-section-action` | A second, lesser action on a slide, after its main button. Write it as `nds-secondary-outline nds-oncolor nds-lg` |
| Alignment | Center (hint: The title, text and buttons in the middle) | `.nds-center` | `.nds-hero-section:not(.nds-sub)` | The main hero, with the title, the description and the buttons in the middle of each slide. For one slide only, write `nds-center` on that `.nds-swiper-slide` |
| Background | Tint (default) (not: profile) (hint: A light brand tint with an inner shadow) | — | `.nds-hero-section.nds-sub` | A light tint of the brand primary, with a shadow inside its edges |
| Background | Image (not: profile) | `--hero-image: url('../assets/img/riyadhcenter_ai.webp')` | `.nds-hero-section.nds-sub` | A photo on the end side, which fades into the tint toward the title. For a page with its own photo |
| Background | Flat (not: profile) (hint: The page background, with no tint, shadow or image) | `.nds-flat` | `.nds-hero-section.nds-sub` | The page background, with no tint, shadow or image. For an article or a form, where the content starts right under the title |
| Background | Primary (not: profile) | `[data-theme="dark oncolor primary"]` | `.nds-hero-section` | A deep primary background. The text and buttons take their on-color looks. On the main hero, the slides lose their photos. See [Color Areas](../foundations/themes#oncolor-areas) |
| Background | Primary (not: profile) | `remove` | `.nds-hero-image-wrapper` | A deep primary background. The text and buttons take their on-color looks. On the main hero, the slides lose their photos. See [Color Areas](../foundations/themes#oncolor-areas) |
| Background | Gradient (not: profile) | `[data-theme="dark oncolor primary gradient"]` | `.nds-hero-section` | A gradient from deep primary to primary. The text and buttons take their on-color looks. On the main hero, the slides lose their photos |
| Background | Gradient (not: profile) | `remove` | `.nds-hero-image-wrapper` | A gradient from deep primary to primary. The text and buttons take their on-color looks. On the main hero, the slides lose their photos |
| Background | Neutral (not: profile) | `[data-theme="dark neutral"]` | `.nds-hero-section` | A dark neutral background. The text and buttons take their dark-mode colors. On the main hero, the slides lose their photos |
| Background | Neutral (not: profile) | `remove` | `.nds-hero-image-wrapper` | A dark neutral background. The text and buttons take their dark-mode colors. On the main hero, the slides lose their photos |
| No share | No share (hint: A page with no Share menu) | `remove` | `.nds-section-action:not(.nds-wrap):has(> .nds-share)` | Leave out Share, for a page with no public link, such as a console. Where Share is alone in its `.nds-section-action`, remove that element too |
| No share | No share (hint: A page with no Share menu) | `remove` | `.nds-share` | Leave out Share, for a page with no public link, such as a console. Where Share is alone in its `.nds-section-action`, remove that element too |
{: #hero-variants-table .nds-table .nds-responsive}

</div>
  </div>
</section>

<section id="hero-behavior" class="nds-content-section nds-doc-behavior">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Behavior</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Hero Slider
{: .nds-block-title}

The main hero shows one slide at a time, and the Swiper script moves between them. Before the script starts, only the first slide shows, so the page paints with its image. The later slides load their images from `data-src` and `data-srcset` when they come near the screen. The slider options are on [Swiper](../components/swiper).

### Hero Video
{: .nds-block-title}

A `video.nds-hero-video` lies over its image. The image paints first, and the video loads after the page has loaded, when the browser is idle. It fades in once its first frame is in. In a slider, a video loads before its slide shows, so the slide comes in with the video already on it. The video loads one file: the first `source` whose `media` matches the screen. If that file fails, the image stays and the other videos of the hero play on. With no video left to play, the hero's own button offers Play, which loads the failed files again. The tint covers the video too.

The video does not start with reduced motion or with the browser's data saver: the image stays, and the button offers Play. Reduced motion turned on during the visit pauses it. A video plays only while it is on the screen: it pauses when the page scrolls past it, and in a slider when another slide shows. It plays again from the start when it comes back, unless the visitor paused it.

A hero has one pause button, for all its videos. With autoplay, the slider's pause button stops the slides and the videos, and its Play starts both. A slide with a video waits for its whole clip, and Play on that slide goes on with its video: see [Swiper autoplay](../components/swiper#autoplay). With no autoplay, the hero has its own button: in `.nds-hero-controls` in a hero with no slider, or in the slider's navigation row. A loop copies the slides, but not their videos: the one video moves to the copy on the screen, so it plays on through the loop.

### Background Image
{: .nds-block-title}

`--hero-image` on the sub hero puts a photo behind it. The photo is solid at the end side and fades out toward the title, so the tint shows under the text. The fade turns with the text direction. The tint also covers half of the photo. Knobs in the API change the fade, the part in view and the tint. `nds-flat` hides the photo.

### Background Color
{: .nds-block-title}

The `data-theme` words of a section paint the hero too: see [Section](../layout/section). `dark oncolor primary` paints deep primary, `dark oncolor primary gradient` the gradient, and `dark neutral` dark neutral. The text and buttons take the colors of that area. A main hero with a color has no photos: leave out `.nds-hero-image-wrapper` in each slide.

</div>
  </div>
</section>

<section id="hero-features" class="nds-content-section nds-doc-features">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Built-in Features</h2>
    </div>
    <div class="nds-section-body">
      <ul class="nds-list nds-grid nds-flat nds-divided nds-horizontal">
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-flash" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">First Paint</span>
              <p class="nds-card-description">The title, the description and the breadcrumb paint with the critical CSS, before the rest of the page. The buttons keep their height while they load, so nothing moves.</p>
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
              <span class="nds-card-title">Height</span>
              <p class="nds-card-description">The main hero is 550px high on every screen, and each image covers it. <code class="nds-inline-code lang-css">--hero-height</code> changes it. The sub hero is as high as its content, at least 220px.</p>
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
              <span class="nds-card-title">Title Sizes</span>
              <p class="nds-card-description">The main hero's title is a large display size, and the sub hero's is one size smaller. Both scale with the screen width.</p>
            </div>
          </div>
        </li>
        <li class="nds-card">
          <div class="nds-card-header">
            <div class="nds-card-featured-icon">
              <span class="nds-featured-icon nds-subtle"><i class="hgi hgi-stroke hgi-paint-board" aria-hidden="true"></i></span>
            </div>
          </div>
          <div class="nds-card-content">
            <div class="nds-card-text">
              <span class="nds-card-title">Brand Tint</span>
              <p class="nds-card-description">The tint over a slide image and the sub hero background come from theme tokens, so they follow a brand change.</p>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</section>

<section id="hero-practices" class="nds-content-section nds-doc-practices">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Best Practices</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- Use the main hero on the home page and on the home page of a sub-site. Every other page uses the sub hero.
- Use the Single hero for one image or one video. The slider is for two or more slides: a slider of one slide runs a script for nothing.
- Keep the description to one or two sentences. The hero says where the reader is. The content comes after it.
- Put one or two buttons in the action row. In the title action, put Share and at most one main button, such as the start of a service. Share is optional: leave it out on a page with no public link, such as a console.
- Give the first slide's image `fetchpriority="high"`. It is the largest paint on the home page.
- Preload the first slide's image in the `<head>`, with one `<link rel="preload" as="image">` for each `source`. Copy the `media` of each `source` exactly, or the browser loads one file and paints another. Each page preloads only its own hero image. See [Head](../ui-shell/head).
- Give each later slide's `img` a `data-src`, and each of its `source` elements a `data-srcset`. A plain `srcset` loads at once.
- Give the main hero a photo of the site's own, or the Gradient background. Never a stock or placeholder photo.
- Set `--hero-overlay-opacity` on each slide for its image: about 0.4 to 0.5 for a dark image, and 0.6 to 0.8 for a bright one.
- Do not set `--background-image-overlay`. It follows the brand, and a fixed value stops that.
- Keep a hero video short and silent: 10 to 20 seconds that loop, about 2 to 4 MB at 1080p in H.264 MP4, and a smaller file for phones. Keep the slide's `picture` and its preloads: the image is the first paint, and the video is not.
- Use the video's first frame as the slide's image, so the fade from image to video does not show.
- Give every hero video a pause button: the toggle, or the slider's pause button with autoplay. Never both.
- For a photo in the sub hero, pick one with its subject on one side. The fade keeps the end side and hides the side of the title.
- Do not write `nds-oncolor` on text in a flat hero: it shows white on a light page.

</div>
  </div>
</section>

<section id="hero-api" class="nds-content-section nds-doc-api">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">API</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

### Other Classes
{: .nds-block-title}

| Class | Element | Effect |
|---|---|---|
| `nds-aside` | `section.nds-hero-section.nds-sub` | At 960px and wider, narrows the breadcrumb, the title and the description by the width of the side info column. The column then moves up beside the title. Write it only on a page with a side info column: see [Side Info](../ui-shell/sideinfo) |
{: .nds-table .nds-responsive}

### CSS Custom Properties
{: .nds-block-title}

| Property | Default | Controls |
|---|---|---|
| `--hero-height` | `550px` | The height of the main hero. Set it in the `style` of the section |
| `--hero-image` | None | The photo of the sub hero, as `url('…')`. Set it in the `style` of the section |
| `--hero-image-position` | `50% 50%` on a slide, `left center` on the sub hero | The part of the image that stays in view, such as `50% 30%`. On the main hero, set it in the `style` of each `.nds-hero-image-wrapper`. On the sub hero, set it in the `style` of the section, with `--hero-image` |
| `--hero-video-position` | `50% 50%` | The part of the video that stays in view. Set it in the `style` of the video. The picture's `--hero-image-position` does not move the video |
| `--hero-image-fade-angle` | `90deg`, or `270deg` on a left-to-right page | The direction of the photo's fade. Another angle fades it from the top or a corner |
| `--hero-image-fade-from` | `0%` | Where the fade starts. Up to this point, the photo is solid |
| `--hero-image-fade-to` | `70%` | Where the photo is gone |
| `--hero-overlay-opacity` | `0.7` on a slide, `0.5` on the sub hero | The strength of the tint over the image, from `0` (none) to `1` (solid). On the main hero, set it in the `style` of each `.nds-hero-image-wrapper`. On the sub hero, set it in the `style` of the section, with `--hero-image` |
| `--hero-overlay-color` | `var(--background-image-overlay)` | The color of the tint on a main hero slide, for one slide that needs another color. On the sub hero, the tint is the section's own background |
| `--background-image-overlay` | `var(--colors-primary-950)` | The default tint color, a theme token. A custom brand sets it to `var(--colors-neutral-950)`. Do not set it |
| `--background-hero` | `var(--background-primary-strong)` | The color behind the main hero, a theme token. It shows until the first image loads |
| `--background-sub-hero` | `var(--background-primary-light)` | The color of the sub hero, a theme token. High contrast mode changes it |
{: .nds-table .nds-responsive}

### JavaScript
{: .nds-block-title}

The Swiper script runs the main hero, and the Share script runs the Share menu: see [Swiper](../components/swiper) and [Share](../components/share). The Hero script runs only a hero video.

| Method | Does |
|---|---|
| `NDS.Hero.play(el)` | Plays the hero's videos, as the visitor's Play does: with autoplay, the slides too. `el` is the hero or anything in it |
| `NDS.Hero.pause(el)` | Pauses the hero's videos, as the visitor's Pause does: with autoplay, the slides too |
| `NDS.Hero.create(el)` | Starts a hero with a video that was added after the page loaded. Returns its instance |
| `NDS.Hero.destroy(el)` | Stops the script on one hero |
{: .nds-table .nds-responsive}

Each video writes `data-state="ready"` on itself once its first frame has loaded. The video's own `play` and `pause` events say when it starts and stops.

</div>
  </div>
</section>

<section id="hero-related" class="nds-content-section nds-doc-related">
  <div class="nds-section-wrapper">
    <div class="nds-section-head">
      <h2 class="nds-section-title">Related</h2>
    </div>
    <div class="nds-section-body nds-prose" markdown="1">

- [Home Page Template](../templates/home-template): the main hero.
- [Service Page Template](../templates/service-template): the Service shape, beside a side info column.
- [Content Template](../templates/content-template): a flat sub hero with a brief.
- [Faculty CV](../examples/faculty-cv): the Profile shape.
- [Page Layout](../layout/page-layout): where the hero sits on each page shape.

</div>
  </div>
</section>
