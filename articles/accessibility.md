---
layout: page
title: Accessibility
seo_title: Accessibility on Government Sites
last_edit: "01/01/2027 - 09:26 PM"
lang: en
direction: ltr
hero_title: Accessibility
hero_style: nds-flat
og_image: docs-assets/img/articles/accessibility.webp
hero_meta:
  - icon: "hgi-user"
    label: "Mazin Musleh"
  - icon: "hgi-calendar-03"
    label: "25 December 2026"
    datetime: "2026-12-25"
hero_description: "Accessibility lets everyone use a site without barriers. This article explains why it matters on government sites, and how NDS Vanilla, the Platforms Code Template, applies it."
breadcrumb:
  - ["Articles", "/articles"]
layout_class: nds-has-sideinfo
sidemenu_mode: false
---

<section id="accessibility-guide" class="nds-content-section nds-sideinfo-section">
    <div class="nds-section-body">
        <aside class="nds-sideinfo nds-sticky nds-top" aria-label="On this page">
            <nav class="nds-toc" aria-label="Table of contents" style="--toc-skeleton-rows: 10"
                data-toc-source="#accessibility-guide article" data-toc-levels="h2, h3">
                <div class="nds-toc-head">
                    <span class="nds-label">On this page</span>
                    <h2 class="nds-toc-title nds-truncate">Accessibility</h2>
                </div>
                <div class="nds-drawer nds-lined">
                    <ul class="nds-drawer-list"></ul>
                </div>
            </nav>
        </aside>

        <div class="nds-info-content">
            <article class="nds-prose">

                <h2 id="overview">What Is Accessibility?</h2>
                <p>Accessibility lets every visitor use a site on their own, whatever their abilities. A person with low vision needs larger text and clearer colors, a blind person needs a screen reader that reads the page aloud, and a person who cannot use a mouse moves through the page with a keyboard.</p>

                <h2 id="why">Why Does Accessibility Matter?</h2>
                <p>A small mistake on a page can stop a visitor from finishing a request. If the submit button works only with a mouse, a person who uses a keyboard cannot send the form. If a field has no label, a blind visitor does not know what to type in it.</p>
                <p><a class="nds-color" href="https://www.w3.org/WAI/fundamentals/accessibility-intro/">The benefit is not only for people with disabilities</a>. It also reaches older people, a person with a broken arm, and a person who uses a phone in bright sunlight.</p>

                <h3 id="government">Its Importance on Government Sites</h3>
                <p>Government services are for everyone, and there is usually no other place to get them. Every person should be able to complete a request on their own, whatever their abilities or device. Accessibility protects their independence and privacy, because they have less need to ask for help or share their details with someone else.</p>
                <p>Saudi Arabia joined the <a class="nds-color" href="https://treaties.un.org/Pages/ViewDetails.aspx?src=TREATY&amp;mtdsg_no=IV-15&amp;chapter=4">UN Convention on the Rights of Persons with Disabilities</a> in 2008. The Digital Government Authority, in <a class="nds-color" href="https://dga.gov.sa/ar/digital-accessibility-policy">its accessibility policy</a> (in Arabic), aims to apply the international WCAG standard at level AA.</p>

                <h2 id="build">How Does the Platforms Code Template Apply It?</h2>
                <p>Accessibility is part of the design of NDS Vanilla, the Platforms Code Template, and not a later addition. The template is designed to meet WCAG 2.2 at level AA.</p>

                <h3 id="page">How the Standard Is Applied</h3>
                <p>The standard covers both the design and the code of the template:</p>
                <ul>
                    <li><strong>Clarity</strong>: colors with checked contrast in light and dark mode, and text that can be enlarged.</li>
                    <li><strong>Navigation</strong>: a page that works with a keyboard and no mouse, with a clear ring around the focused element.</li>
                    <li><strong>Assistive technology</strong>: ordered HTML and ARIA attributes that describe each element and its state to a screen reader.</li>
                    <li><strong>Device settings</strong>: an automatic response to what the visitor chose on their device, such as less motion or more contrast.</li>
                </ul>

                <h3 id="visitors">The NDS-Accessibility Tool</h3>
                <p>The template includes NDS-Accessibility, a tool that lets visitors adjust how the page looks. It has seven quick settings that they can customize:</p>
                <table class="nds-table nds-responsive">
                    <thead><tr><th>Quick setting</th><th>Who it can help</th></tr></thead>
                    <tbody>
                        <tr><td>Less motion and softer colors</td><td>People with epilepsy or motion sensitivity</td></tr>
                        <tr><td>Bigger text and strong contrast</td><td>People with low vision</td></tr>
                        <tr><td>Clear titles, no motion</td><td>People with cognitive disabilities</td></tr>
                        <tr><td>Bigger buttons</td><td>People with motor disabilities or shaky hands</td></tr>
                        <tr><td>Easier red and green</td><td>People with color blindness</td></tr>
                        <tr><td>Dyslexia font, more space</td><td>Some people with dyslexia</td></tr>
                        <tr><td>Reading mask, no motion</td><td>Some people with ADHD</td></tr>
                    </tbody>
                </table>
                <p>A visitor can also change one option at a time, such as the text size or a color filter. This button opens the tool on this page:</p>
                <button type="button" class="nds-btn nds-primary" data-accessibility-toggle data-panel-toggle="nds-accessibility-panel">
                    <i class="nds-icon nds-hgi-accessibility" aria-hidden="true"></i>
                    <span class="nds-label">Open the accessibility tool</span>
                </button>

                <h2 id="fit">How Is This Tool Different from Others?</h2>
                <p>Other tools are designed to work on any site, so they are not tied to its design or its code. Some of them change the page automatically. In <a class="nds-color" href="https://webaim.org/projects/practitionersurvey3/">the 2021 WebAIM survey</a>, 72% of the respondents with disabilities rated this approach as not very or not at all effective.</p>
                <p>NDS-Accessibility is part of the Platforms Code Template, and it works directly with the template's colors, fonts, and components. When a visitor chooses a setting, the design of the template itself responds: text grows in titles, menus, and buttons together, and colors change to suit light or dark mode, in modals and side menus too. The choice stays from page to page, so the visitor does not set it again.</p>
                <p>Its main advantages are:</p>
                <ul>
                    <li><strong>Clear text</strong>: color shades made for each filter, so the template's text stays readable.</li>
                    <li><strong>Arabic support</strong>: settings that respect joined Arabic letters, so words stay whole.</li>
                    <li><strong>One experience</strong>: settings that apply to the page and to the tool itself.</li>
                    <li><strong>Privacy</strong>: choices saved in the visitor's browser and sent nowhere.</li>
                    <li><strong>Light download</strong>: files of about 16 KB that load only when they are needed.</li>
                    <li><strong>Lower cost</strong>: a free tool inside the template. It saves government entities the subscription fees of paid tools.</li>
                </ul>

                <h2 id="site-setup">What Completes Accessibility on a Site?</h2>
                <p>The template provides the technical base. What is added to the site completes it:</p>
                <ul>
                    <li><strong>Content</strong>: clear titles in order, a description for each important image, and a label for each form field.</li>
                    <li><strong>Colors</strong>: a check that text stays clear with the site's own colors and with the tool's filters.</li>
                    <li><strong>Motion</strong>: a button that stops GIF images and motion added by custom code.</li>
                    <li><strong>Help links</strong>: the accessibility statement, a page to report a problem, and a sign language service. They show inside the tool once they are added.</li>
                </ul>
                <p>The setup is explained on the <a class="nds-color" href="{{ 'ui-shell/accessibility' | relative_url }}">Accessibility Tools</a> page.</p>

                <h2 id="credits">Credits</h2>
                <p><a class="nds-color" href="https://www.omantel.om/en/csr/maqroo">Maqroo</a> is a font that Omantel makes available to use. Omantel describes it as the first Arabic font made for people with dyslexia. The template uses it for Arabic text in the "Dyslexia font" setting. Thanks to everyone who worked on it.</p>

                <h2 id="feedback">Your Experience</h2>
                <p>The template is checked with automated tools and a keyboard, but visitors notice what the tools cannot, most of all people who use a screen reader every day. Try the accessibility tool on this page, then share your feedback in <a class="nds-color" href="https://github.com/mazin-musleh/NDS-vanilla/issues">GitHub Issues</a> or on <a class="nds-color" href="{{ site.author_profile }}">LinkedIn</a>, and name your device and browser. Fixes that come from your feedback will be listed on this page.</p>

            </article>
        </div>
    </div>
</section>
