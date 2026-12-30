---
layout: page
title: Customizing NDS Vanilla for Your Brand
seo_title: Rebranding the Platforms Code Template
last_edit: "30/12/2026 - 11:09 PM"
lang: en
direction: ltr
hero_title: Customizing NDS Vanilla for Your Brand
hero_style: nds-flat
og_image: docs-assets/img/articles/theming.webp
hero_meta:
  - icon: "hgi-user"
    label: "Mazin Musleh"
  - icon: "hgi-calendar-03"
    label: "30 December 2026"
    datetime: "2026-12-30"
hero_description: "The template is a strong foundation for any project, and you can customize it to fit your brand and needs."
breadcrumb:
  - ["Articles", "/articles"]
layout_class: nds-has-sideinfo
sidemenu_mode: false
---

<section id="theming-article" class="nds-content-section nds-sideinfo-section">
    <div class="nds-section-body">
        <aside class="nds-sideinfo nds-sticky nds-top" aria-label="On this page">
            <nav class="nds-toc" aria-label="Table of contents" style="--toc-skeleton-rows: 7"
                data-toc-source="#theming-article article" data-toc-levels="h2, h3">
                <div class="nds-toc-head">
                    <span class="nds-label">On this page</span>
                    <h2 class="nds-toc-title nds-truncate">Customizing for Your Brand</h2>
                </div>
                <div class="nds-drawer nds-lined">
                    <ul class="nds-drawer-list"></ul>
                </div>
            </nav>
        </aside>

        <div class="nds-info-content">
            <article class="nds-prose">

                <h2 id="who">Is the Template Only for Government?</h2>
                <p>The template was designed to apply Platforms Code for Saudi government entities, but it can be the foundation of any other site, for a company or a personal project. Every site needs buttons, forms, and menus. What sets one apart is its visual identity: the colors, the font, and the logo. All of these can change.</p>
                <div class="nds-alert nds-card nds-inline" data-status="warning" role="alert">
                    <span class="nds-feedback nds-alert-icon">
                        <span class="nds-feedback-icon">
                            <i class="nds-icon" aria-hidden="true"></i>
                        </span>
                    </span>
                    <div class="nds-alert-content">
                        <div class="nds-alert-text">
                            <span class="nds-alert-title">Before launch:</span>
                            <p class="nds-alert-description">A site outside government must replace the default colors and logos, because they belong to government entities.</p>
                        </div>
                    </div>
                </div>

                <h2 id="changes">What Can You Change?</h2>
                <p>You can change almost everything about the look without touching the template's files. Colors, fonts, corners, and spacing are stored as values called design tokens, and every component takes its look from them. Change a value once, and it changes across the site.</p>
                <p>Components also come with options and an API, so you can control how they work and connect them to your project. If you need to go further, the source code is open.</p>
                <div class="nds-alert nds-card" data-status="info" role="alert">
                    <span class="nds-feedback nds-alert-icon nds-outline">
                        <span class="nds-feedback-icon">
                            <i class="nds-icon" aria-hidden="true"></i>
                        </span>
                    </span>
                    <div class="nds-alert-content">
                        <div class="nds-alert-text">
                            <span class="nds-alert-title">Before You Edit the Template's Files</span>
                            <p class="nds-alert-description">Each new release replaces the template's files, so any edits inside them are lost. What you customize through the tokens and the API lives in your project's own files, and stays after an update.</p>
                        </div>
                    </div>
                </div>

                <h2 id="levels">How Do You Apply Your Brand?</h2>
                <p>There are two ways, depending on what you need: a different color, or a full visual identity.</p>

                <h3 id="color">1. Change the Main Color</h3>
                <p>This is the quickest way. Set one color, and the template works out the other shades for buttons, links, and backgrounds, in light and dark mode. Try it on this page:</p>
                <div class="nds-flex nds-col" style="--align: flex-start; --gap: var(--spacing-xl);" id="theme-demo">
                    <div class="nds-btn-group" style="max-width: 100%;" role="group" aria-label="Main color">
                        <button type="button" class="nds-btn nds-primary" data-theme-value="">
                            <span class="nds-label">Green</span>
                        </button>
                        <button type="button" class="nds-btn nds-secondary" data-theme-value="article-blue" data-seed-primary="#1d4ed8">
                            <span class="nds-label">Blue</span>
                        </button>
                        <button type="button" class="nds-btn nds-secondary" data-theme-value="article-orange" data-seed-primary="#b45309">
                            <span class="nds-label">Orange</span>
                        </button>
                        <button type="button" class="nds-btn nds-secondary" data-theme-value="article-violet" data-seed-primary="#7c3aed">
                            <span class="nds-label">Violet</span>
                        </button>
                    </div>
                    <div class="nds-form-container nds-switch" data-theme-toggle>
                        <div class="nds-form-header" data-feedback-target>
                            <label for="article-dark-switch">
                                <span class="nds-label">Dark mode</span>
                            </label>
                        </div>
                        <div class="nds-form-control">
                            <div class="nds-switch-toggle">
                                <input type="checkbox" id="article-dark-switch" class="nds-switch-input" role="switch">
                                <div class="nds-switch-track">
                                    <div class="nds-switch-thumb"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <h3 id="file">2. Add a CSS File for Your Brand</h3>
                <p>If you have a brand guide, write its colors and font in one CSS file and add it to your site. The same file can also change the shape of components, such as cut corners on buttons and cards. The further your brand is from the default look, the more goes into this file.</p>
                <a href="{{ 'foundations/themes' | relative_url }}" class="nds-btn nds-secondary-outline">
                    <span class="nds-label">Set Up Your Brand in Code</span>
                </a>

                <h2 id="elm">Example: Elm's Visual Identity</h2>
                <p>Elm is a Saudi technology company, and its visual identity is far from the template's default look: three main colors, its own font, and cut corners. That made it a good example of the second way, so its home page was rebuilt with the template as <a class="nds-color" href="https://elm.ndsvanilla.dev/">an unofficial demo</a>:</p>
                <figure class="nds-center">
                    <a href="https://elm.ndsvanilla.dev/"><img src="{{ 'docs-assets/img/articles/theming-elm-page.webp' | relative_url }}" width="1800" height="1152" alt="Elm's home page built with the template, on a desktop and a phone: purple colors, Elm's font, and buttons with cut corners" loading="lazy"></a>
                    <figcaption>The menu, buttons, and cards are the template's own components. Elm's colors, font, and corners are in a separate CSS file.</figcaption>
                </figure>

                <h2 id="iq">How Does NDS IQ Help?</h2>
                <p>An AI coding agent can do this work with you. <a class="nds-color" href="{{ 'guides/integration-quality' | relative_url }}">NDS IQ</a> is a set of instructions the agent follows when it works with the template, so it does not have to guess.</p>
                <p>The agent starts with your brand. It puts your logo in place of the template's, and applies your colors and font through design tokens before it writes any extra CSS. Then it connects the components to your project's data, in a new or an existing project, without editing the template's files.</p>
                <p>After it builds a page, the agent opens it in a browser at phone and desktop sizes, and checks how it looks and works, dark mode included. It also checks that text is readable on your new colors, to WCAG level AA.</p>
                <a href="{{ 'guides/get-started' | relative_url }}" class="nds-btn nds-primary">
                    <span class="nds-label">Get Started with NDS IQ</span>
                </a>


            </article>
        </div>
    </div>
</section>

<script>
    // The theme menu's script sets aria-current on the picked color: that button is primary, the others secondary, as in a content switcher.
    document.querySelectorAll('#theme-demo [data-theme-value]').forEach(function (button) {
        function sync() {
            var picked = button.getAttribute('aria-current') === 'true';
            button.classList.toggle('nds-primary', picked);
            button.classList.toggle('nds-secondary', !picked);
        }
        new MutationObserver(sync).observe(button, { attributeFilter: ['aria-current'] });
        if (button.hasAttribute('aria-current')) sync();
    });
</script>
