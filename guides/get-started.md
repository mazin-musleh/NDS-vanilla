---
layout: page
title: Get Started
since: "1.6.0"
last_edit: "01/01/2027 - 07:07 PM"
lang: en
direction: ltr
hero_title: Get Started with NDS
hero_style: nds-flat
hero_description: "Set up NDS with an AI coding agent, build and verify your pages, and upgrade to new releases."
breadcrumb:
  - ["Guides", "/guides"]
layout_class: nds-has-sideinfo
sidemenu_mode: false
---

<section id="get-started-guide" class="nds-content-section nds-sideinfo-section">
    <div class="nds-section-body">
        <aside class="nds-sideinfo nds-sticky nds-top" aria-label="On this page">
            <nav class="nds-toc" aria-label="Table of contents" style="--toc-skeleton-rows: 20"
                data-toc-source="#get-started-guide article" data-toc-levels="h2, h3">
                <div class="nds-toc-head">
                    <span class="nds-label">On this page</span>
                    <h2 class="nds-toc-title nds-truncate">NDS Integration</h2>
                </div>
                <div class="nds-drawer nds-lined">
                    <ul class="nds-drawer-list"></ul>
                </div>
            </nav>
        </aside>

        <div class="nds-info-content">
            <article class="nds-prose">

                <h2 id="overview">Overview</h2>
                <p>You paste one prompt, and an AI coding agent does the work. It follows <a class="nds-color" href="{{ 'guides/integration-quality' | relative_url }}">NDS IQ</a>, the rules for how to build, port, and verify pages. It builds your pages from the NDS template with a plan, and checks each one in a browser.</p>
                <p>Your part is four steps:</p>
                <ol>
                    <li><a class="nds-color" href="#instructions-block">Paste the setup prompt</a>.</li>
                    <li><a class="nds-color" href="#plan-review">Answer the questions</a> about your project. Your answers approve the plan.</li>
                    <li><a class="nds-color" href="#sessions">Check each page</a> the agent builds, and approve it.</li>
                    <li><a class="nds-color" href="#upgrade">Upgrade</a> with one prompt when a new release ships.</li>
                </ol>

                <div class="nds-alert nds-card nds-color" data-status="info" role="alert">
                    <span class="nds-feedback nds-alert-icon nds-outline">
                        <span class="nds-feedback-icon">
                            <i class="nds-icon" aria-hidden="true"></i>
                        </span>
                    </span>
                    <div class="nds-alert-content">
                        <div class="nds-alert-text">
                            <span class="nds-alert-title">Validated with Claude Code</span>
                            <p class="nds-alert-description">NDS IQ is validated end to end with Claude Code. It is designed to work with other agents too.</p>
                        </div>
                    </div>
                </div>

                <div class="nds-alert nds-card" data-status="info" role="alert">
                    <span class="nds-feedback nds-alert-icon nds-outline">
                        <span class="nds-feedback-icon">
                            <i class="nds-icon" aria-hidden="true"></i>
                        </span>
                    </span>
                    <div class="nds-alert-content">
                        <div class="nds-alert-text">
                            <span class="nds-alert-title">Prerequisites</span>
                            <p class="nds-alert-description"><strong>A local AI coding agent</strong> that can read and edit your files, such as Claude Code, Cursor, or Codex. A chat assistant in the browser cannot reach your project.</p>
                        </div>
                    </div>
                </div>

                <h2 id="setup">1. Setup</h2>
                <p>Setup runs once. The agent installs NDS IQ, downloads the template, writes a plan, and asks you its project-wide questions in one message.</p>

                <h3 id="instructions-block">Setup Prompt</h3>
                <div class="nds-alert nds-card nds-inline" data-status="warning" role="alert">
                    <span class="nds-feedback nds-alert-icon">
                        <span class="nds-feedback-icon">
                            <i class="nds-icon" aria-hidden="true"></i>
                        </span>
                    </span>
                    <div class="nds-alert-content">
                        <div class="nds-alert-text">
                            <span class="nds-alert-title">Before you paste</span>
                            <p class="nds-alert-description">Use a mode that lets the agent edit files. Approve internet access if the agent asks for it.</p>
                        </div>
                    </div>
                </div>

                <p>Open a new agent session and paste this prompt:</p>
                <div class="nds-code">
                    <div class="nds-code-action">
                        <button class="nds-btn nds-subtle nds-copy nds-icon-only" aria-label="Copy prompt">
                            <i class="nds-icon nds-hgi-copy-01"></i>
                        </button>
                    </div>
                    <code class="lang-prompt">
Download the raw file to `NDS-IQ.md` at the project root using `curl` or another direct HTTP client. Do not use a web-fetch tool: it may save a re-rendered copy.
https://raw.githubusercontent.com/mazin-musleh/NDS-vanilla/refs/heads/main/_includes/NDS-IQ.md

Confirm that the file starts with `# NDS IQ`, then read it from top to bottom. This is the project's UI-layer rulebook. All NDS work runs by its rules. Set up NDS IQ in this project as its install section describes, then build the plan.
                    </code>
                </div>

                <p>If the agent cannot download files, see <a class="nds-color" href="#manual-install">Manual Install</a>.</p>

                <p>Setup adds three things:</p>
                <ol>
                    <li><code class="nds-inline-code lang-html">NDS-IQ.md</code> at the project root. This is the rules file. Never edit it; updates replace it as a whole.</li>
                    <li>An <strong>anchor</strong> in <code class="nds-inline-code lang-html">CLAUDE.md</code> (Claude Code) or <code class="nds-inline-code lang-html">AGENTS.md</code> (Cursor, Codex). It holds the project paths and tells the agent to read the rules before NDS work.</li>
                    <li>The <strong>NDS template</strong> in <code class="nds-inline-code lang-html">.nds/</code>. It matches the release your project already runs, or the latest release on a first install.</li>
                </ol>

                <h3 id="plan-review">Plan Review</h3>
                <p>Next, the agent lists your pages, routes, and old UI libraries in <code class="nds-inline-code lang-html">NDS-PLAN.md</code>. Then it stops and asks all project-wide questions in one message. Each one comes with a recommended answer:</p>
                <ul>
                    <li><strong>Assets folder</strong>: which folder does your app serve static files from, and at what URL?</li>
                    <li><strong>Porting</strong>: if the project already has pages, how do they move to NDS?</li>
                    <li><strong>Earlier NDS work</strong>: if there is any, what stays and what is rebuilt?</li>
                    <li><strong>Digital stamp</strong>: does your site hold the verification?</li>
                    <li><strong>Pace</strong>: <a class="nds-color" href="#agent-drives">page by page, or the whole plan</a>?</li>
                    <li><strong>Content Security Policy (CSP)</strong>: asked only if your project has one.</li>
                </ul>
                <p>Your answers approve the plan, and the agent starts building.</p>

                <p>If the agent did not write the plan, paste:</p>
                <div class="nds-code">
                    <div class="nds-code-action">
                        <button class="nds-btn nds-subtle nds-copy nds-icon-only" aria-label="Copy prompt">
                            <i class="nds-icon nds-hgi-copy-01"></i>
                        </button>
                    </div>
                    <code class="lang-prompt">
Inventory the project and write NDS-PLAN.md for my review.
                    </code>
                </div>

                <p>The plan is required for more than one page. It is also the agent's memory from one session to the next. For a one-page trial, you can skip it.</p>

                <h3 id="paths">Paths</h3>
                <p>The anchor holds two paths. The agent works out <code class="nds-inline-code lang-html">NDS_ASSETS</code> and its URL from your project, then confirms both with you in the plan review.</p>
                <table class="nds-table nds-responsive">
                    <thead><tr><th>Variable</th><th>Description</th></tr></thead>
                    <tbody>
                        <tr><td><code class="nds-inline-code lang-html">NDS_ROOT</code></td><td>The template folder. Default: <code class="nds-inline-code lang-html">.nds/</code>.</td></tr>
                        <tr><td><code class="nds-inline-code lang-html">NDS_ASSETS</code></td><td>The folder your app serves static files from, such as <code class="nds-inline-code lang-html">public/assets/</code> or <code class="nds-inline-code lang-html">wwwroot/</code>.</td></tr>
                    </tbody>
                </table>

                <h2 id="sessions">2. Build</h2>
                <p>After the plan review, ask for what you want: the outcome, the content, the data, and any limits. NDS IQ decides how the agent builds it.</p>
                <p>For example:</p>
                <blockquote>Build the contact page. It shows the address and working hours, and a form with name, email, and message. The form posts to /api/contact.</blockquote>

                <h3 id="agent-drives">Pace</h3>
                <p>Pick one:</p>
                <ul>
                    <li><strong>Page by page (default)</strong>: the agent builds one page at a time. For each page it asks its questions, builds, checks the page in a browser, updates the plan, and stops for your approval.</li>
                    <li><strong>Whole plan</strong>: the agent builds every page with the default answers. At the end, it reports its decisions and what still needs your answer.</li>
                </ul>
                <p>Either way, only you can approve a page. When the agent finishes one, it marks it <code class="nds-inline-code lang-html">Awaiting Verification</code>. When you have checked the page and approved it, the mark becomes <code class="nds-inline-code lang-html">Built and Verified</code>. The work is done when every page in the plan has that mark.</p>

                <h3 id="verification">Browser Verification</h3>
                <p>The agent checks every page in a browser, twice:</p>
                <ul>
                    <li><strong>Behavior</strong>: it loads the page, reads the console, runs <code class="nds-inline-code lang-js">NDS.init.audit()</code>, and tries every interaction and form check.</li>
                    <li><strong>Look</strong>: it compares the page with the matching template page at desktop and mobile widths, in light and dark mode.</li>
                </ul>
                <p>Reading the code is not verification.</p>

                <div class="nds-alert nds-card nds-inline" data-status="neutral" role="alert">
                    <span class="nds-feedback nds-alert-icon">
                        <span class="nds-feedback-icon">
                            <i class="nds-icon" aria-hidden="true"></i>
                        </span>
                    </span>
                    <div class="nds-alert-content">
                        <div class="nds-alert-text">
                            <span class="nds-alert-title">No browser?</span>
                            <p class="nds-alert-description">The agent first sets up a headless browser of its own. If that fails, it gives you a checklist and names what it could not check.</p>
                        </div>
                    </div>
                </div>

                <h3 id="resuming">Next Session</h3>
                <p>In a new session, paste:</p>
                <div class="nds-code">
                    <div class="nds-code-action">
                        <button class="nds-btn nds-subtle nds-copy nds-icon-only" aria-label="Copy prompt">
                            <i class="nds-icon nds-hgi-copy-01"></i>
                        </button>
                    </div>
                    <code class="lang-prompt">
Continue: read NDS-PLAN.md and propose the next step.
                    </code>
                </div>

                <h3 id="later-changes">Later Changes</h3>
                <p>When the plan is done, ask for changes in plain words, with no plan. The agent checks each page it changes again, in the states the change touches. A change to a shared file, such as a layout or the project stylesheet, re-checks every page that loads it.</p>

                <h3 id="follow-iq">Back to the Rules</h3>
                <p>In a long session, you can tell the agent to <strong>follow the IQ</strong> at any time. It reads the rules again and continues by them. This also helps when it skips the plan or asks something the rules already answer.</p>

                <h3 id="legacy-cleanup">Legacy Library Removal</h3>
                <p>NDS pages never load old UI libraries such as jQuery or Bootstrap. The agent does not remove them from your project. That decision is yours.</p>

                <h3 id="findings-report">Findings Report</h3>
                <p>When the agent finds an NDS bug or gap, it writes it in <code class="nds-inline-code lang-html">NDS-REPORT.md</code>. Each entry names the NDS version, the rules version, the component, and a small repro. Review the report, then send real findings to <a class="nds-color" href="https://github.com/mazin-musleh/NDS-vanilla/issues">GitHub Issues</a>.</p>

                <h2 id="upgrade">3. Upgrade</h2>
                <p>When a new release ships, paste:</p>
                <div class="nds-code">
                    <div class="nds-code-action">
                        <button class="nds-btn nds-subtle nds-copy nds-icon-only" aria-label="Copy prompt">
                            <i class="nds-icon nds-hgi-copy-01"></i>
                        </button>
                    </div>
                    <code class="lang-prompt">
Upgrade the NDS template and the NDS IQ rules to the latest release of each.
                    </code>
                </div>
                <p>The agent:</p>
                <ul>
                    <li>Replaces the template in <code class="nds-inline-code lang-html">NDS_ROOT</code> and copies the new runtime into <code class="nds-inline-code lang-html">NDS_ASSETS</code>.</li>
                    <li>Reads the changelog's migration notes, runs the audit's migration check on every page, and fixes the affected pages through the plan.</li>
                    <li>Replaces <code class="nds-inline-code lang-html">NDS-IQ.md</code> with the latest revision when the published copy is different.</li>
                    <li>Reports new features you may want.</li>
                </ul>
                <p>If you ask only for "update NDS", the agent checks both, then asks what to update: both, the template, or the rules. If you name only the template, it recommends newer rules and waits for your approval.</p>
                <p>Your anchor and paths do not change. To check a page yourself, see <a class="nds-color" href="{{ 'guides/migration' | relative_url }}">Migration</a>.</p>

                <h3 id="update-rules">Rules Update</h3>
                <p>To update only the rules, paste:</p>
                <div class="nds-code">
                    <div class="nds-code-action">
                        <button class="nds-btn nds-subtle nds-copy nds-icon-only" aria-label="Copy prompt">
                            <i class="nds-icon nds-hgi-copy-01"></i>
                        </button>
                    </div>
                    <code class="lang-prompt">
Update the NDS IQ rules file to the latest revision.
                    </code>
                </div>
                <p>The agent replaces <code class="nds-inline-code lang-html">NDS-IQ.md</code> when the published copy is different. On a template older than 2.0, the agent installs revision v3.2 instead, the last revision for those templates.</p>

                <h2 id="browsers">Browser Support</h2>
                <p>NDS works in every modern browser. The details depend on the age of the browser:</p>
                <ul>
                    <li><strong>Browsers from 2022 and newer</strong> (Safari 15.4, Firefox 98): every NDS component works. In Chrome and Edge, every component works from 2021 (version 88).</li>
                    <li><strong>Safari and Firefox from late 2020 to 2021</strong> (Safari 14 to 15.3, Firefox 79 to 97): Modal and Panel do not open.</li>
                    <li><strong>Browsers before late 2020</strong> (below Chrome 85, Safari 14, Firefox 79): no NDS JavaScript runs.</li>
                </ul>

                <h2 id="manual-install">Manual Install (optional)</h2>
                <p>The setup prompt does all of this. Do it by hand only if the agent cannot download files.</p>

                <h3 id="manual-template">Step 1. Template</h3>
                <ol>
                    <li>Download <code class="nds-inline-code lang-html">nds-vanilla-template-v{{ site.latest_release }}.zip</code> from <a class="nds-color" href="{{ site.repository_url }}/releases/latest">GitHub Releases</a>.</li>
                    <li>Extract it into a <code class="nds-inline-code lang-html">.nds/</code> folder at the project root. <code class="nds-inline-code lang-html">NDS-INDEX.md</code> must sit directly inside <code class="nds-inline-code lang-html">.nds/</code>, with no version folder between them.</li>
                    <li>Add <code class="nds-inline-code lang-html">.nds/</code> to <code class="nds-inline-code lang-html">.gitignore</code>.</li>
                    <li>Download <strong>Source code (zip)</strong> from the same release. Copy the folders and files that the <em>Install</em> section of <code class="nds-inline-code lang-html">NDS-INDEX.md</code> lists into <code class="nds-inline-code lang-html">.nds/_source/</code>. The agent reads them for markup and rules.</li>
                </ol>
                <p>The template is read-only: copy from it, never change it.</p>
                <div class="nds-code">
                    <div class="nds-code-action">
                        <button class="nds-btn nds-subtle nds-copy nds-icon-only" aria-label="Copy code example">
                            <i class="nds-icon nds-hgi-copy-01"></i>
                        </button>
                    </div>
                    <code class="lang-markdown">
.nds/
├── README.md          - Overview and entry-point documentation
├── NDS-INDEX.md       - Map from each need to this release's files
├── nds-verify.mjs     - Script for the browser checks
├── _site/             - Compiled documentation and runtime assets
│   ├── components/    - Built doc pages, the visual reference
│   └── assets/        - Runtime CSS, JS, fonts, and i18n
├── _source/           - Source files and catalogs (you add it, see above)
├── CHANGELOG.md       - Release history and migration notes
└── LICENSE            - License terms
                    </code>
                </div>

                <h3 id="manual-rules">Step 2. Rules</h3>
                <p>Save the rules below as <code class="nds-inline-code lang-html">NDS-IQ.md</code> at the project root. Copy them exactly. Then add the anchor to your agent file and set <code class="nds-inline-code lang-html">NDS_ASSETS</code>. The anchor text is in the rules' <em>This file</em> section.</p>
{%- capture _instr %}{% include NDS-IQ.md %}{% endcapture %}
{%- assign _iq_parts = _instr | split: 'instructions v' %}
{%- assign _iq_v = _iq_parts[1] | split: ')' | first %}
                <div class="nds-code nds-expandable">
                    <span class="nds-code-tags lang-markdown">
                        <span class="nds-tag nds-gray nds-xs nds-code-lang lang-markdown"><span class="nds-label">Markdown</span></span>
                        <span class="nds-tag nds-green nds-xs"><span class="nds-label">IQ v{{ _iq_v }}</span></span>
                    </span>
                    <div class="nds-code-action">
                        <button class="nds-btn nds-subtle nds-copy nds-icon-only" aria-label="Copy NDS IQ instructions">
                            <i class="nds-icon nds-hgi-copy-01"></i>
                        </button>
                    </div>
                    <div class="nds-expandable-content">
                        <code class="lang-markdown">
{{ _instr | strip | escape }}
                        </code>
                    </div>
                </div>

                <h3 id="manual-plan">Step 3. Plan</h3>
                <p>Open a new agent session and paste the prompt from <a class="nds-color" href="#plan-review">Plan Review</a> that asks the agent to write the plan.</p>

            </article>
        </div>
    </div>
</section>
