---
layout: page
title: NDS IQ
since: "1.7.0"
last_edit: "01/01/2027 - 07:40 PM"
lang: en
direction: ltr
hero_title: NDS IQ
hero_style: nds-flat
hero_description: "The instructions that AI coding agents follow to build with NDS: how they are made, tested, and kept up to date."
breadcrumb:
  - ["Guides", "/guides"]
layout_class: nds-has-sideinfo
sidemenu_mode: false
---

{%- capture _instr %}{% include NDS-IQ.md %}{% endcapture %}
{%- assign _iq_parts = _instr | split: 'instructions v' %}
{%- assign _iq_v = _iq_parts[1] | split: ')' | first %}
<section id="nds-iq-guide" class="nds-content-section nds-sideinfo-section">
    <div class="nds-section-body">
        <aside class="nds-sideinfo nds-sticky nds-top" aria-label="On this page">
            <nav class="nds-toc" aria-label="Table of contents" style="--toc-skeleton-rows: 13"
                data-toc-source="#nds-iq-guide article" data-toc-levels="h2, h3">
                <div class="nds-toc-head">
                    <span class="nds-label">On this page</span>
                    <h2 class="nds-toc-title nds-truncate">NDS IQ</h2>
                </div>
                <div class="nds-drawer nds-lined">
                    <ul class="nds-drawer-list"></ul>
                </div>
            </nav>
        </aside>
        <div class="nds-info-content">
            <article class="nds-prose">

                <h2 id="overview">Overview</h2>
                <p><strong>NDS IQ</strong>, short for Integration Quality, is a set of instructions that AI coding agents follow when they work with NDS. It covers the whole job: adding NDS to your project, building pages, checking them in a browser, moving an existing interface to NDS, and keeping everything up to date.</p>
                <p>To install and use it, follow the <a class="nds-color" href="{{ 'guides/get-started' | relative_url }}">Get Started guide</a>. This page explains how it works.</p>
                <p>It adds two things to your project:</p>
                <ol>
                    <li><strong>The rules file</strong>, <code class="nds-inline-code lang-html">NDS-IQ.md</code> at the project root. It is the same in every project.</li>
                    <li><strong>The anchor</strong>, a short text in <code class="nds-inline-code lang-html">CLAUDE.md</code> or <code class="nds-inline-code lang-html">AGENTS.md</code>. It holds your project paths, and tells the agent to read the rules before NDS work.</li>
                </ol>
                <p>The agent reads the rules once per session, when NDS work starts.</p>

                <h2 id="governs">What It Governs</h2>
                <p>The agent always keeps to seven rules:</p>
                <ol>
                    <li><strong>Read-only template</strong>: it never edits the NDS template folder.</li>
                    <li><strong>Source files only</strong>: it reads the source files the index names, never the minified bundles or a path from memory.</li>
                    <li><strong>Canonical markup</strong>: it copies component markup from the NDS docs and never invents it.</li>
                    <li><strong>Sections and primitives</strong>: it builds every page from NDS sections and layout primitives.</li>
                    <li><strong>Knobs and tokens first</strong>: it styles with NDS custom properties before it writes any CSS override.</li>
                    <li><strong>No legacy libraries</strong>: it uses NDS and plain JavaScript in place of libraries such as jQuery, Bootstrap, and Select2.</li>
                    <li><strong>Approved porting strategy</strong>: it agrees with you on how to replace the existing UI before it changes the first file.</li>
                </ol>
                <h3 id="workflow">Workflow</h3>
                <p>Larger work, such as several new pages or replacing an existing interface, takes four steps:</p>
                <ol>
                    <li><strong>Inventory</strong>: the agent lists your pages, routes, and old UI libraries.</li>
                    <li><strong>Plan</strong>: it writes its decisions and the status of each page in <code class="nds-inline-code lang-html">NDS-PLAN.md</code>, and waits for your approval. The next session continues from this file.</li>
                    <li><strong>Build</strong>: it builds the pages from NDS parts.</li>
                    <li><strong>Verify</strong>: it checks each page in a browser.</li>
                </ol>
                <p>A small job, such as an edit to a finished page, needs no plan, but the agent still verifies the result.</p>

                <h2 id="staying-current">Updates</h2>
                <p>The template and the rules update separately, so you choose what to update:</p>
                <ul>
                    <li><strong>Template upgrade</strong>: the agent upgrades the template and keeps your rules file. If a newer revision of the rules exists, it recommends it and waits for your approval.</li>
                    <li><strong>Rules update</strong>: the agent replaces only the rules file, with the latest published revision.</li>
                    <li><strong>Both</strong>: the agent upgrades the template first, then replaces the rules file.</li>
                </ul>
                <p>If your request does not say which one, the agent checks both and asks you. The prompts for each update are in the <a class="nds-color" href="{{ 'guides/get-started' | relative_url }}#upgrade">Get Started guide</a>.</p>
                <p>To find out if your rules are current, the agent compares the <strong>content</strong> of your file with the published one. If they differ, it replaces the whole file after you approve. Your anchor and paths stay as they are.</p>
                <h3 id="fixed-revision">Staying on One Revision</h3>
                <p>Each published revision from v3.1 on has its own <a class="nds-color" href="https://github.com/mazin-musleh/NDS-vanilla/tags">tag</a>, such as <code class="nds-inline-code lang-html">IQv4.2</code>. To stay on one:</p>
                <ol>
                    <li>Download the rules file from the tag you want, not from <code class="nds-inline-code lang-html">main</code>. For v4.2, the link is <code class="nds-inline-code lang-html">https://raw.githubusercontent.com/mazin-musleh/NDS-vanilla/refs/tags/IQv4.2/_includes/NDS-IQ.md</code>.</li>
                    <li>Save it as <code class="nds-inline-code lang-html">NDS-IQ.md</code> at the project root.</li>
                    <li>Do not ask for a rules update. An update brings the revision on <code class="nds-inline-code lang-html">main</code>.</li>
                </ol>

                <h2 id="compatibility">Compatibility</h2>
                <ul>
                    <li><strong>Agents</strong>: NDS IQ is validated end to end with Claude Code. It is designed for any AI coding agent that runs on your computer, reads files, and runs shell commands.</li>
                    <li><strong>Template 2.0 and newer</strong>: the current rules work with these releases, which ship <code class="nds-inline-code lang-html">NDS-INDEX.md</code>.</li>
                    <li><strong>Older templates</strong>: the agent installs revision v3.2, which was written for them, and tells you. The newer rules come when you upgrade the template.</li>
                </ul>
                <p>The agent works with what your release ships. If a newer release has a feature you need, it tells you and can suggest an upgrade.</p>

                <h2 id="how-built">How It Is Built</h2>
                <h3 id="from-source">Source First</h3>
                <p>The NDS source has the answers an agent needs: component markup, APIs, events, states, and the attributes each component depends on. So the rules tell the agent to look things up, not to guess. Each template release ships <code class="nds-inline-code lang-html">NDS-INDEX.md</code>, which says where to find each answer in that release. The agent reads it first, then works out the rest.</p>
                <p>When an agent gets something wrong, the fix starts in the source: a doc page, an example, or a catalog entry. A new rule is added only when a better source is not enough.</p>
                <h3 id="hardened">Field Evidence</h3>
                <p>Every rule starts from a <strong>real failure</strong>: a mistake an agent made on a real project. The mistake is checked against the NDS source before a rule is added.</p>
                <h3 id="tested">Scenario Tests</h3>
                <p>Each failure gets a test scenario that repeats the real case. A new rule goes through a <strong>fail, fix, pass</strong> loop: the scenario fails without the rule and passes with it. Scenarios that pass stay in the suite, to catch any later edit that breaks an older rule. Each revision is tested on the validated baseline model.</p>

                <div class="nds-alert nds-card nds-color" data-status="success" role="alert">
                    <span class="nds-feedback nds-alert-icon nds-outline">
                        <span class="nds-feedback-icon"><i class="nds-icon" aria-hidden="true"></i></span>
                    </span>
                    <div class="nds-alert-content">
                        <div class="nds-alert-text">
                            <span class="nds-alert-title">Validated baseline</span>
                            <p class="nds-alert-description"><strong>Claude Sonnet</strong> is the validated baseline for NDS IQ. It was chosen for the quality of its results and its cost, so a project does not need a more expensive model to use NDS IQ. More capable models follow the same rules.</p>
                        </div>
                    </div>
                </div>

                <h2 id="feeding-back">Feedback</h2>
                <p>Results from real projects shape each new revision. When the agent finds a gap in NDS, a doc that misleads, or a bug it can repeat, it writes it in <code class="nds-inline-code lang-html">NDS-REPORT.md</code>. This file is optional, and it is designed to hold no private information about your project.</p>
                <p>Review the report, then send what you find to <a class="nds-color" href="https://github.com/mazin-musleh/NDS-vanilla/issues">GitHub Issues</a>. Your findings help fix the source or improve the rules.</p>

                <h2 id="the-instructions">The Instructions</h2>
                <p>This is the complete rules file, taken from its source in the repository.</p>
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

                <h2 id="revisions">Revision History</h2>
                <p>NDS IQ has its own revision number, separate from the template version. The number is in the heading of the rules file and changes with each published revision. The table lists the published revisions only.</p>
                <table class="nds-table nds-responsive">
                    <thead><tr><th data-align="center">Revision</th><th>Highlights</th></tr></thead>
                    <tbody>
                        <tr><td>v4.2</td><td><ul><li>A request such as "update NDS" gets one question: both, the template, or the rules. A template upgrade recommends newer rules and no longer installs them by itself.</li><li>With the whole plan pacing, a blocked page keeps its status and gets a "Blocked by" item, and the agent continues with the next page.</li><li>The agent checks the behavior of every state. It skips the screenshots only for the states that the template's index names.</li><li>The agent reads all the usage advice of each component it matches, not only the limits it records.</li><li>When the existing UI and the backend contract conflict, the agent asks which one wins. It does not ask about two cases: it marks a field required when the backend requires it, and it leaves out an action that the backend does not support. It tells you about both.</li><li>A first install puts the template in place before the agent writes the plan.</li></ul></td></tr>
                        <tr><td>v4.1</td><td><ul><li>Each release's <code class="nds-inline-code lang-html">NDS-INDEX.md</code> now sets how deep the agent re-checks a page after an edit.</li><li>After an edit that changes only behavior, such as an event handler or a request, the agent runs every check again with no new screenshots. The earlier screenshots stay the visual evidence.</li><li>After an edit to a shared file, every page the file reaches gets that light check, and one page per page shape gets a full check.</li><li>On a template whose index names no lighter check, every changed page keeps both browser passes.</li><li>The rules no longer name facts that the docs and index carry, such as the head order, the chrome parts and the filter types.</li></ul></td></tr>
                        <tr><td>v4.0</td><td><ul><li>The rules name no NDS file, class or API. From 2.0 on, each template ships <code class="nds-inline-code lang-html">NDS-INDEX.md</code>, and the agent opens it first.</li><li>The audit flags token overrides without a dark value, project CSS on NDS elements, stretched images, invented classes and missing parts.</li><li>The docs are the only copy source: no markup from a built page, no file path from memory.</li><li>Each state a page can reach, such as signed out, empty, loading or failed, is a part. The agent matches every part after reading the whole catalog and checks every state in the browser.</li><li>One plan review asks every project-wide question, including the asset URL and whether the site holds the digital stamp's verification. The answers start the build.</li><li>Edits to finished pages have their own mode, with no plan.</li><li>A template without the index gets revision v3.2.</li><li>An update check also compares the installed rules file with the published one. A rules update never runs a template upgrade.</li></ul></td></tr>
                        <tr><td>v3.2</td><td><ul><li>The last revision for templates before 2.0, which ship no <code class="nds-inline-code lang-html">NDS-INDEX.md</code>.</li><li>On those templates, a rules update installs nothing, and the agent reports that new rules come with a template upgrade.</li><li>This stops a loop where an older project installs the newest rules, gets sent back, and repeats.</li></ul></td></tr>
                        <tr><td>v3.1</td><td><ul><li>The runtime script tags come from the built page, not a list of file names.</li><li>This works on templates that load the accessibility panel on demand, and on older ones that ship its tag.</li></ul></td></tr>
                        <tr><td>v3.0</td><td><ul><li>A 34% shorter read, organized around the work: a work mode first, then entry and exit checks for each phase.</li><li>A new table sets who decides what: the existing UI owns the content, the backend owns the data rules, and NDS owns the structure.</li><li>A missing search or filter is added by default.</li><li>Mobile checks set the viewport, not the window. A page with an unmet check stays <code class="nds-inline-code lang-html">In Progress</code>.</li></ul></td></tr>
                        <tr><td>v2.2</td><td><ul><li>Better support for apps that render in the browser, such as React or Vue: the mount element and layout classes are correct in the first HTML.</li><li>Every page sets both language and direction.</li><li>The agent reads the rules again after its context is summarized.</li><li>A matched source keeps all its parts.</li></ul></td></tr>
                        <tr><td>v2.1</td><td><ul><li>Fewer questions: the install, the full chrome and the bilingual locale ship as they are.</li><li>The plan review asks every project-wide question in one message, and the plan tracks open items as checkboxes.</li><li>The inventory checks old stylesheets for global rules that would change NDS pages.</li></ul></td></tr>
                        <tr><td>v2.0</td><td><ul><li>Verification runs in a headless browser first, so one run covers desktop and mobile.</li><li>The agent copies the master layout whole from a built page, with Page Shell as its guide.</li><li>For framework views that mount, re-render or unmount, the rules point to the refresh and destroy docs.</li></ul></td></tr>
                        <tr><td>v1.0</td><td><ul><li>Full rewrite, out of beta: the same rules, reordered around the work.</li><li>Tables list the allowed edits, the bans and the stop points. The read is 40% shorter.</li><li>Validated against the full scenario suite on three model tiers.</li></ul></td></tr>
                        <tr><td>v0.10</td><td><ul><li>Field-tested on one production project. <code class="nds-inline-code lang-html">.nds/</code> became the fixed template folder.</li><li>Added a runtime bundle match check, a CSP check at install, a smoke check when no browser is available, forbidden edits to copied markup, and source-first fix proposals.</li></ul></td></tr>
                        <tr><td>v0.9</td><td>Field-tested on three projects. Added safer updates, stable template paths, source-first guidance, chrome in the plan, a one-page waiver for the plan, findings for rule gaps, and CSP guidance.</td></tr>
                        <tr><td>v0.8</td><td>Removed version checks, so the rules work with any release. Added content-based updates, source files from the matching release, download checks, catalog checks, CSP checks, and a changelog review.</td></tr>
                        <tr><td>v0.7</td><td>Moved the rules into their own file, <code class="nds-inline-code lang-html">NDS-IQ.md</code>, with an anchor that names no version. Added source-based guidance for page JavaScript and canonical markup.</td></tr>
                        <tr><td>v0.6</td><td>Added steps to remove old NDS instructions, replaced blocks, conventions, and notes from a project.</td></tr>
                        <tr><td>v0.5</td><td>Added support for release folders, installs that read the runtime version first, a safe download of the raw rules file, legacy UI guidance, clean resets, and image size checks.</td></tr>
                        <tr><td>v0.4</td><td>Introduced the NDS IQ name. Added support for new projects and single-page trials, JavaScript facts, and guidance for menus that move to <code class="nds-inline-code lang-html">&lt;body&gt;</code>.</td></tr>
                        <tr><td>v0.3</td><td>Added a check of earlier NDS work against the current rules, plan status rules, update checks, and a way to refresh the rules.</td></tr>
                        <tr><td>v0.2</td><td>Added the porting strategy, full chrome coverage, plan rules, and the findings report.</td></tr>
                        <tr><td>v0.1</td><td>First release, with template 1.6.0. Revision numbers did not exist yet.</td></tr>
                    </tbody>
                </table>

            </article>
        </div>
    </div>
</section>
