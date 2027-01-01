---
layout: home

lang: en
direction: ltr
#header_theme: dark over-hero

# Bundle sizes shown in the Architecture section (gzipped KB). Update when bundles change:
# gzip -c <file> | wc -c, divided by 1024: nds-main.min.js, every other bundle but nds-audit, _site/.../nds.critical.min.css
bundle_sizes:
  critical_css: 11 # nds.critical.min.css
  core_js: 72 # nds-main.min.js (loads on every page)
  total_js: 213 # every assets/js/*.min.js except nds-audit (full library, demand-loaded)
---
{%- assign templates = site.data.catalog | where_exp: "e", "e.url contains '/templates/'" %}
{%- assign examples = site.data.catalog | where_exp: "e", "e.url contains '/examples/'" %}
{%- assign events = site.data.catalog | where_exp: "e", "e.url contains '/events/'" %}

<section id="about" class="nds-content-section">
    <div class="nds-section-wrapper">
        <div class="nds-section-head">
            <h2 class="nds-section-title">About The Project</h2>
            <p class="nds-section-description">Why it was built, and what it covers.</p>
        </div>
        <div class="nds-section-body">
            <div class="nds-block nds-prose">
                <p>The Digital Government Authority (DGA) sets one design system for Saudi Arabia's government websites and services. It publishes the specifications on <a href="https://www.figma.com/@sdga" target="_blank">Figma</a>, and its official code is a React and Storybook library of the core UI components.</p>
                <p>This project builds the DGA design system in plain HTML, CSS, and JavaScript. Plain web code works in any stack: static sites, server-rendered pages, or apps built with React or another framework. It brings no framework or dependencies of its own.</p>
                <p>It goes beyond the components, with a layout system, DGA page templates, documentation, and a development environment. A team can build complete pages, not just single parts.</p>
                <p>It is also built for AI-assisted development. <a href="{{ '/guides/integration-quality' | relative_url }}">NDS IQ</a>, a versioned instruction system, gives AI coding agents a consistent way to build with NDS.</p>
            </div>
            <div class="nds-block">
                <div class="nds-alert nds-card nds-inline" data-status="neutral" role="alert">
                    <span class="nds-feedback nds-alert-icon">
                        <span class="nds-feedback-icon">
                            <i class="nds-icon" aria-hidden="true"></i>
                        </span>
                    </span>
                    <div class="nds-alert-content">
                        <div class="nds-alert-text">
                            <span class="nds-alert-title">Disclaimer</span>
                            <p class="nds-alert-description">This is an independent community implementation of the National Design System (<bdi lang="ar">كود المنصات | نظام التصميم الموحد</bdi>), not affiliated
                                with, endorsed by, or maintained by the Digital Government Authority (DGA) or the Government
                                of Saudi Arabia. The government logos and the digital stamp appear on this site only to show the design.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>

<section id="audience" class="nds-content-section">
    <div class="nds-section-wrapper">
        <div class="nds-section-head">
            <h2 class="nds-section-title">Who It's For</h2>
            <p class="nds-section-description">Made for teams and people who build, adapt, or learn government web development.</p>
        </div>
        <div class="nds-section-body">
            <div class="nds-block">
                <ul class="nds-list nds-grid nds-shadow nds-horizontal" style="--max-col: 2; --mid-col: 1; --min-col: 1;">
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-building-06" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Government teams &amp; agencies</span>
                                <p class="nds-card-description">Gives agencies a way to deliver DGA-aligned digital services on the stack they already run.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-briefcase-01" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Freelancers</span>
                                <p class="nds-card-description">Gives freelancers a reusable component library and ready page templates that speed up client sites.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-mortarboard-02" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Students &amp; fresh graduates</span>
                                <p class="nds-card-description">Gives students hands-on practice in core HTML, CSS, and plain JavaScript through a readable, production-grade codebase.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-teaching" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Teachers &amp; trainers</span>
                                <p class="nds-card-description">Gives teachers real components, page templates, and patterns to use in web development courses, bootcamps, and workshops.</p>
                            </div>
                        </div>
                    </li>
                </ul>
            </div>
            <div class="nds-block">
                <div class="nds-alert nds-card nds-inline" data-status="warning" role="alert">
                    <span class="nds-feedback nds-alert-icon">
                        <span class="nds-feedback-icon">
                            <i class="nds-icon" aria-hidden="true"></i>
                        </span>
                    </span>
                    <div class="nds-alert-content">
                        <div class="nds-alert-text">
                            <span class="nds-alert-title">Important</span>
                            <p class="nds-alert-description">The default visual identity is exclusive to Saudi Arabia government entities. It covers the brand colors, look, logos, and the digital-stamp component. Non-government projects must replace these with their own identity before they go live.</p>
                        </div>
                        <div class="nds-alert-actions">
                            <a href="{{ '/foundations/themes' | relative_url }}" class="nds-link">Theming guide</a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>

<section id="compliance" class="nds-content-section">
    <div class="nds-section-wrapper">
        <div class="nds-section-head">
            <div class="nds-section-action nds-wrap">
                <a href="{{ '/templates/' | relative_url }}" class="nds-btn nds-secondary-outline">
                    <span class="nds-label">View all</span>
                </a>
            </div>
            <h2 class="nds-section-title">DGA Page Templates</h2>
            <p class="nds-section-brief">Page templates built to the DGA specifications, delivered as working code.</p>
            <p class="nds-section-description">Built around DGA design tokens, typography, spacing, and interaction patterns, these templates provide practical starting points for common government service screens. Use them as-is or customize them to fit your project.</p>
        </div>
    </div>
    <div class="nds-section-body nds-breakout">
        <div class="nds-block">
            <div class="nds-swiper" style="--max-slides:3; --mid-slides:2; --min-slides:1; --peek:0px">
                <div class="nds-swiper-wrapper">
                    {% for tpl in templates %}
                    <div class="nds-swiper-slide">
                        <div class="nds-card nds-stroke nds-shadow">
                            <div class="nds-card-header">
                                <div class="nds-card-featured-icon">
                                    <span class="nds-featured-icon nds-circle">
                                        {{ tpl.icon }}
                                    </span>
                                </div>
                            </div>
                            <div class="nds-card-content">
                                <div class="nds-card-text">
                                    {%- if tpl.new %}
                                    <div class="nds-card-corner">
                                        <span class="nds-tag" data-status="info">
                                            <span class="nds-label">New</span>
                                        </span>
                                    </div>
                                    {%- endif %}
                                    <span class="nds-card-title">{{ tpl.title }}</span>
                                    <p class="nds-card-description">{{ tpl.description }}</p>
                                </div>
                            </div>
                            {% if tpl.url %}
                            <div class="nds-card-actions">
                                <a href="{{ tpl.url | remove: '.html' | relative_url }}" class="nds-btn nds-primary">
                                    <span class="nds-label">View Template</span>
                                </a>
                            </div>
                            {% endif %}
                        </div>
                    </div>
                    {% endfor %}
                </div>
                <div class="nds-swiper-navigation" hidden>
                    <div class="nds-swiper-buttons">
                        <button class="nds-btn nds-primary nds-icon-only nds-circle nds-md nds-prev" type="button"
                            aria-label="Previous template"></button>
                        <button class="nds-btn nds-primary nds-icon-only nds-circle nds-md nds-next" type="button"
                            aria-label="Next template"></button>
                    </div>
                    <div class="nds-swiper-pagination"></div>
                </div>
            </div>
        </div>
    </div>
</section>

<section id="examples" class="nds-content-section">
    <div class="nds-section-wrapper">
        <div class="nds-section-head">
            <h2 class="nds-section-title">Real-World Examples</h2>
            <p class="nds-section-description">{{ examples | size }} full pages that show NDS components working together in government services.</p>
        </div>
    </div>
    <div class="nds-section-body nds-breakout">
        <div class="nds-block">
            <div class="nds-swiper" style="--max-slides:3; --mid-slides:2; --min-slides:1; --peek:40px">
                <div class="nds-swiper-wrapper">
                    {% for ex in examples %}
                    <div class="nds-swiper-slide">
                        <div class="nds-card nds-stroke nds-shadow">
                            <div class="nds-card-header">
                                <div class="nds-card-featured-icon">
                                    <span class="nds-featured-icon nds-circle">
                                        {{ ex.icon }}
                                    </span>
                                </div>
                            </div>
                            <div class="nds-card-content">
                                <div class="nds-card-text">
                                    {%- if ex.new %}
                                    <div class="nds-card-corner">
                                        <span class="nds-tag" data-status="info">
                                            <span class="nds-label">New</span>
                                        </span>
                                    </div>
                                    {%- endif %}
                                    <span class="nds-card-title">{{ ex.title }}</span>
                                    <p class="nds-card-description nds-truncate" style="--truncate: 2;">{{ ex.description }}</p>
                                </div>
                                <div class="nds-card-tags">
                                    <span class="nds-tag nds-blue">
                                        <span class="nds-label">{{ ex.category }}</span>
                                    </span>
                                    {% for tag in ex.tags %}
                                    <span class="nds-tag nds-gray">
                                        <span class="nds-label">{{ tag }}</span>
                                    </span>
                                    {% endfor %}
                                </div>
                            </div>
                            {% if ex.url %}
                            <div class="nds-card-actions">
                                <a href="{{ ex.url | remove: '.html' | relative_url }}" class="nds-btn nds-primary">
                                    <span class="nds-label">View Page</span>
                                </a>
                            </div>
                            {% endif %}
                        </div>
                    </div>
                    {% endfor %}
                </div>
                <div class="nds-swiper-navigation" hidden>
                    <div class="nds-swiper-buttons">
                        <button class="nds-btn nds-primary nds-icon-only nds-circle nds-md nds-prev" type="button"
                            aria-label="Previous example"></button>
                        <button class="nds-btn nds-primary nds-icon-only nds-circle nds-md nds-next" type="button"
                            aria-label="Next example"></button>
                    </div>
                    <div class="nds-swiper-pagination"></div>
                </div>
            </div>
        </div>
    </div>
</section>

<section id="events" class="nds-content-section">
    <div class="nds-section-wrapper">
        <div class="nds-section-head">
            <h2 class="nds-section-title">Event Themes</h2>
            <p class="nds-section-description">Theme packs for national occasions. One script tag applies a theme to the whole site. Remove the tag to restore the default.</p>
        </div>
    </div>
    <div class="nds-section-body nds-breakout">
        <div class="nds-block">
            <div class="nds-swiper" style="--max-slides:3; --mid-slides:2; --min-slides:1; --peek:20px">
                <div class="nds-swiper-wrapper">
                    {% for ev in events %}
                    <div class="nds-swiper-slide">
                        <div class="nds-card nds-stroke nds-shadow">
                            <div class="nds-card-header">
                                {% if ev.thumbnail %}
                                <div class="nds-card-image">
                                    <img data-src="{{ ev.thumbnail | relative_url }}" width="400" height="200"
                                        alt="{{ ev.title }} theme preview" decoding="async">
                                </div>
                                {% else %}
                                <div class="nds-card-featured-icon">
                                    <span class="nds-featured-icon nds-circle">
                                        {{ ev.icon }}
                                    </span>
                                </div>
                                {% endif %}
                            </div>
                            <div class="nds-card-content">
                                <div class="nds-card-text">
                                    <span class="nds-card-title">{{ ev.title }}</span>
                                    <p class="nds-card-description">{{ ev.description }}</p>
                                </div>
                                <div class="nds-card-tags">
                                    <span class="nds-tag nds-blue">
                                        <span class="nds-label">{{ ev.category }}</span>
                                    </span>
                                    {% for tag in ev.tags %}
                                    <span class="nds-tag nds-gray">
                                        <span class="nds-label">{{ tag }}</span>
                                    </span>
                                    {% endfor %}
                                </div>
                            </div>
                            {% if ev.theme or ev.url %}
                            <div class="nds-card-actions">
                                {% if ev.theme %}
                                {%- assign _tflat = "" | split: "" -%}
                                {%- for _g in site.data.themes -%}{%- assign _tflat = _tflat | concat: _g.list -%}{%-
                                endfor -%}
                                {%- assign _t = _tflat | where: 'value', ev.theme | first -%}
                                {%- if _t %}
                                <button type="button" class="nds-btn nds-primary" data-theme-value="{{ _t.value }}"
                                    {%- if _t.js %}
                                    data-theme-js="{{ _t.js | relative_url }}?ver={{ site.asset_ver }}"
                                    {% endif %}>
                                    <span class="nds-label">Preview</span>
                                </button>
                                {%- endif %}
                                {% endif %}
                                {% if ev.url %}
                                <a href="{{ ev.url | remove: '.html' | relative_url }}" class="nds-btn nds-secondary-outline">
                                    <span class="nds-label">Details</span>
                                </a>
                                {% endif %}
                            </div>
                            {% endif %}
                        </div>
                    </div>
                    {% endfor %}
                </div>
                <div class="nds-swiper-navigation" hidden>
                    <div class="nds-swiper-buttons">
                        <button class="nds-btn nds-primary nds-icon-only nds-circle nds-md nds-prev" type="button"
                            aria-label="Previous event"></button>
                        <button class="nds-btn nds-primary nds-icon-only nds-circle nds-md nds-next" type="button"
                            aria-label="Next event"></button>
                    </div>
                    <div class="nds-swiper-pagination"></div>
                </div>
            </div>
        </div>
    </div>
</section>

<section id="components" class="nds-content-section">
    <div class="nds-section-wrapper">
{% include library-list.html title="Library" description="Everything NDS ships, from design tokens to the JavaScript API. Filter by type, or search by name." %}
    </div>
</section>

<section id="architecture" class="nds-content-section">
    <div class="nds-section-wrapper">
        <div class="nds-section-head">
            <div class="nds-section-action">
                <div class="nds-progress-circle nds-lg" data-num="100" data-max="100" role="progressbar" aria-labelledby="home-performance-text">
                    <svg width="120" height="120" viewBox="0 0 24 24">
                        <circle class="nds-progress-bg" cx="12" cy="12" r="10" fill="none" stroke-width="2" />
                        <circle class="nds-progress-track" cx="12" cy="12" r="10" fill="none" stroke-width="2"
                            stroke-dasharray="62.83" stroke-dashoffset="62.83" stroke-linecap="round" />
                    </svg>
                    <div class="nds-progress-info">
                        <span class="nds-progress-out-of">
                            <span class="nds-progress-number"></span>
                            <span class="nds-progress-of"></span>
                        </span>
                        <span class="nds-progress-text" id="home-performance-text">Performance</span>
                    </div>
                </div>
            </div>
            <h2 class="nds-section-title">Architecture & Performance</h2>
            <p class="nds-section-description">Built for speed and wide browser support.</p>
        </div>
        <div class="nds-section-body">
            <div class="nds-block">
                <ul class="nds-list nds-grid nds-flat nds-divided nds-horizontal" style="--max-col: 2; --mid-col: 1; --min-col: 1;">
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-plug-socket" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Zero Dependencies</span>
                                <p class="nds-card-description">No Bootstrap, Tailwind, jQuery, or framework runtime. The output is plain HTML, CSS, and JavaScript, so it fits into an existing stack without a framework.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-cpu-charge" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Smart Component Loader</span>
                                <p class="nds-card-description">The loader scans the page once and starts the components it finds: critical ones first, the rest when the browser is idle. Extra bundles load only when their components are on the page, so each page runs only the JavaScript it uses.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-arrow-data-transfer-horizontal" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">RTL/LTR Native</span>
                                <p class="nds-card-description">Built with CSS Logical Properties from the start. Margins, padding, borders, and positioning adapt to direction without a separate RTL stylesheet or directional overrides. Switch between RTL and LTR with a single HTML attribute.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-paint-brush-01" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">4-Tier Design Tokens</span>
                                <p class="nds-card-description">Palette, primitive, semantic, and component tokens are defined as CSS custom properties. Components expose public properties you can set, and keep their internals private.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-paint-board" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Theming & Dark Mode</span>
                                <p class="nds-card-description">Light and dark modes are built in, with support for full re-branding. Generate a palette from a single OKLCH seed color, select a predefined theme, or load a stylesheet theme. Theme selection is controlled through a single HTML attribute and requires no rebuild.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-accessibility" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Accessibility</span>
                                <p class="nds-card-description">Designed to meet WCAG 2.2 at level AA. Visitors also get an <a href="{{ '/ui-shell/accessibility' | relative_url }}">accessibility panel</a> to adjust text size, spacing, contrast, and motion, and their choices stay as they move between pages.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-zap" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">~{{ page.bundle_sizes.critical_css }} KB Critical CSS (gzipped)</span>
                                <p class="nds-card-description">The build splits the CSS in two. Critical styles load first; the rest load later without blocking the page.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-layers-01" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">5-Stage Reveal</span>
                                <p class="nds-card-description">The first paint arrives in five stages: inline critical skeleton → critical stylesheet → main stylesheet → main JavaScript → icons and font. Each stage shows only when it renders correctly, so there is no unstyled flash. Icons load last, so they do not delay the largest paint (LCP).</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-code-circle" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">~{{ page.bundle_sizes.core_js }} KB Core JS (gzipped)</span>
                                <p class="nds-card-description">The full library is ~{{ page.bundle_sizes.total_js }} KB gzipped, but it is not loaded as a single bundle. A lean ~{{ page.bundle_sizes.core_js }} KB core loads on every page. Components that can wait, or that only some pages use, load only when their markup is present. A typical page runs a fraction of the library.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-chart-line-data-01" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Web Vitals</span>
                                <p class="nds-card-description">A Google PageSpeed score of 100, with LCP and CLS passing in the measured test. Performance is tested on desktop and mobile, over fast and slow connections.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-dashboard-speed-01" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Animations</span>
                                <p class="nds-card-description">GPU-accelerated animations and scheduled rendering keep transitions smooth, even on low-end devices. Off-screen elements wait until they are needed.</p>
                            </div>
                        </div>
                    </li>
                </ul>
            </div>
        </div>
    </div>
</section>

<section id="frameworks" class="nds-content-section">
    <div class="nds-section-wrapper">
        <div class="nds-section-head">
            <div class="nds-section-action nds-wrap">
                <a href="{{ '/core/init#init-frameworks' | relative_url }}" class="nds-btn nds-secondary-outline">
                    <span class="nds-label">Frameworks guide</span>
                </a>
            </div>
            <h2 class="nds-section-title">Framework Support</h2>
            <p class="nds-section-description">NDS is designed to work with any framework, with no change to your stack.</p>
        </div>
        <div class="nds-section-body">
            <div class="nds-block">
                <ul class="nds-list nds-grid nds-shadow" style="--max-col: 2; --mid-col: 1; --min-col: 1;">
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-checkmark-badge-01" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Tested Frameworks</span>
                                <p class="nds-card-description">NDS is browser-tested with React 18 and 19, Vue 3.4 and 3.5, Svelte 4 and 5, and Angular 17 and 19. The tests also cover server-rendered React and Vue pages, and htmx and Turbo swaps and morphs.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-layers-02" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Mount and Destroy</span>
                                <p class="nds-card-description">Call <code class="nds-inline-code lang-js">NDS.init.mount()</code> when a framework renders a view, and <code class="nds-inline-code lang-js">NDS.init.destroy()</code> before it removes one. Destroy clears the view's listeners, open menus and modal backdrops.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-refresh" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">HTML Swaps</span>
                                <p class="nds-card-description">Turbo, htmx and Livewire swap part of the page without a reload. To keep components working, call <code class="nds-inline-code lang-js">NDS.init.destroy()</code> on the old part before the swap, then <code class="nds-inline-code lang-js">NDS.init.mount()</code> on the new part after it.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-server-stack-01" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Server Rendering and Hydration</span>
                                <p class="nds-card-description">NDS works with server-rendered apps in Next.js and Nuxt. Set <code class="nds-inline-code lang-html">data-no-auto-init</code> on <code class="nds-inline-code lang-html">&lt;html&gt;</code> so NDS waits until hydration ends.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-link-04" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Two-Way Binding</span>
                                <p class="nds-card-description">NDS fields fire native <code class="nds-inline-code lang-js">input</code> and <code class="nds-inline-code lang-js">change</code> events when their value changes, so React <code class="nds-inline-code lang-js">onChange</code>, Vue <code class="nds-inline-code lang-html">v-model</code>, Angular <code class="nds-inline-code lang-html">ngModel</code> and Svelte <code class="nds-inline-code lang-html">bind:value</code> stay in sync.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-translate" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Framework-Native Translations</span>
                                <p class="nds-card-description">NDS changes only the text inside existing text nodes, so the framework's DOM stays as it rendered it. <code class="nds-inline-code lang-html">data-i18n</code> markers in JSX, Vue and Angular templates keep working after the framework renders again.</p>
                            </div>
                        </div>
                    </li>
                </ul>
            </div>
        </div>
    </div>
</section>

<section id="dev-environment" class="nds-content-section">
    <div class="nds-section-wrapper">
        <div class="nds-section-head">
            <h2 class="nds-section-title">Development Environment</h2>
            <p class="nds-section-description">Everything needed to build, modify, and extend the system.</p>
        </div>
        <div class="nds-section-body">
            <div class="nds-block nds-prose">
                <p>The project uses <a href="https://jekyllrb.com/" target="_blank">Jekyll</a>, a static site generator supported by GitHub Pages. It compiles templates, stylesheets, and data files into static pages. The build runs on Ruby, and only changes to the JavaScript source need Node.js.</p>
            </div>
            <div class="nds-block">
                <ul class="nds-list nds-grid nds-flat nds-divided nds-horizontal" style="--max-col: 2; --mid-col: 1; --min-col: 1;">
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-artificial-intelligence-04" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">AI Integration</span>
                                <p class="nds-card-description">The NDS source is built to be worked on with AI coding agents. The repo includes its project rules and step-by-step workflows for common jobs, so an agent follows the same standards and runs the same checks as a developer.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-paint-brush-01" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Sass Architecture</span>
                                <p class="nds-card-description">Sass uses a modular file structure with one stylesheet per component. Shared variables, mixins, and design tokens are available across the system. Jekyll compiles and minifies the styles into the final CSS output.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-code" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Modular JavaScript</span>
                                <p class="nds-card-description">Vanilla JavaScript uses one source file per component and is controlled by the component loader. Only components present on a page initialize. A Ruby processor bundles and minifies with <a href="https://terser.org/" target="_blank">Terser</a> into tiered outputs: a lean core plus deferred and page-specific bundles loaded on demand.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-layout-03" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Liquid Templates</span>
                                <p class="nds-card-description">Jekyll's built-in template engine supports layouts, includes, partials, loops, conditions, and data binding. Pages are composed from reusable blocks rather than duplicated markup.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-database" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">YAML-Driven Data</span>
                                <p class="nds-card-description">YAML files provide structured project data. Menus, navigation, hero content, and site configuration are stored as data and supplied to templates at build time.</p>
                            </div>
                        </div>
                    </li>
                    <li class="nds-card">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle"><i class="hgi hgi-stroke hgi-puzzle" aria-hidden="true"></i></span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Custom Plugins</span>
                                <p class="nds-card-description">Custom Ruby scripts extend Jekyll's build process for tasks such as JavaScript bundling, HTML formatting, and base URL resolution. Each plugin is project-specific and editable.</p>
                            </div>
                        </div>
                    </li>
                </ul>
            </div>
        </div>
    </div>
</section>

<section id="support" class="nds-content-section nds-brand">
    <div class="nds-section-wrapper">
        <div class="nds-section-head">
            <h2 class="nds-section-title">Consulting &amp; Development</h2>
            <p class="nds-section-description">Consulting and development services for applying Platforms Code to government websites and services: reviewing existing interfaces against DGA standards, building custom components, or delivering a complete website or portal.</p>
        </div>
        <div class="nds-section-body">
            <div class="nds-persona">
                <div class="nds-avatar nds-image-border">
                    <img src="{{ '/docs-assets/img/mazin-musleh.webp' | relative_url }}" alt="" width="240" height="240" loading="lazy">
                </div>
                <div class="nds-persona-info">
                    <span class="nds-persona-name">{{ site.author }}</span>
                    <span class="nds-persona-role nds-truncate">Senior Frontend Consultant</span>
                </div>
            </div>
            <div class="nds-section-action">
                <a href="{{ site.author_profile }}" target="_blank" rel="noopener" class="nds-btn nds-primary">
                    <span class="nds-label">Message Me on LinkedIn</span>
                </a>
                <a href="{{ site.repository_url }}/issues/new/choose" target="_blank" rel="noopener" class="nds-btn nds-secondary-outline">
                    <span class="nds-label">Report an Issue</span>
                </a>
            </div>
        </div>
    </div>
</section>