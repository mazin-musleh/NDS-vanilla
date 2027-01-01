---
name: nds-scripts
description: Use when running or writing NDS check, audit, perf or asset scripts under scripts/ (browser checks, a11y, form, dialog, i18n, date, CSS/JS audits, SVG/PNG/WebP optimizing, svg-render-diff), when nds-audit.min.js is left behind by a commit, or after editing _sass/_fold.scss or _includes/head-inline-scripts.html (head_code doc sync).
---

# NDS scripts

```bash
node scripts/check-area-contrast.mjs            # contrast of every part's canon inside each area fill (text 4.5, UI 3, rest/hover/pressed/selected); DARK=1, ONLY=<fill>, END=<color> tries another gradient end. Known fails are owner-accepted (listed in the script's header)
node scripts/check-part-sizes.mjs               # part sizes: a knob beats the size class, the class a List's step; nested lists; a button's knob stays on the button; the Library's XS tags; ENGINE=webkit, CSS=<old main css> must fail
node scripts/encode-webp.mjs <master>           # WebP at set widths, lowest quality above a PSNR floor — always from the master
node scripts/web-guidance.mjs search|retrieve|scan|update|lock  # Google's modern-web-guidance at the pinned version, telemetry off → tmp/mwg/; the nds-web-audit skill drives it
node scripts/run-audit.mjs [page.html]          # print a built page's NDS.init.audit() warnings
node scripts/check-js-rules.mjs [file …]        # nds-js-audit's mechanical half: `finding` = decided, `verify` = left to read (rules in its header); --self-test; --names = the naming rules (PERSONA 1, 10, 12)
node scripts/rename-bindings.mjs --underscore|--map <json> [--apply]  # rename bindings and their references by the AST (never a property); dry run without --apply
bundle exec ruby scripts/surface-history.rb     # names every release had that today's code lacks → tmp/surface/candidates.json; new rows go in _data/migrations.yml
node scripts/find-unused-icons.mjs              # UI icons nothing references
python scripts/hgi-font-slices.py               # HGI content font → 25-icon slices in assets/fonts/hgi/ + their @font-face list (hgi-font-update.py --apply runs it)
node scripts/check-date.mjs                     # NDS.Date vs Intl: every day 2018–2037 round-trips gregory ↔ hijri; ENGINE=webkit for Safari
node scripts/check-dates.mjs                    # Date Picker + Calendar behavior: keys, bounds, calendar switch, focus, address, Filter writes. ENGINE=webkit; BASE=<ref> runs the ref's bundles
node scripts/check-popups.mjs                   # Dropmenu + Tooltip behavior, alone and together: outside click, Escape, modal, delayed open, nested menu. ENGINE=webkit; BASE=<ref> runs the ref's bundles
node scripts/check-i18n.mjs [--build]           # every _i18n/ pack holds each English word (JS defaults + markers), markers match it, no Arabic in _js/; --build writes assets/i18n/ + _data/i18n.json (js_processor.rb runs it)
node scripts/check-lang-switch.mjs [ALL=1]      # lang + dir switched live on <html> vs a fresh load in that language, both ways: every word NDS wrote (text, marker attributes, svg), open picker panels, Arabic-served markup; default 5 pages, ALL=1 every components/ + examples/ page (~10 min); after any i18n or component word change
python scripts/check-docs.py [page.md]          # one-source doc pages vs the nds-doc rules (no build needed)
python scripts/publish-iq.py [--apply]          # NDS IQ draft → the file installs download: dry run; --apply commits + tags IQvX.Y, never pushes
python scripts/rig.py new|stage|reset|cost ...  # field rigs: a legacy app a fresh agent ports with the draft rules — guide in .claude/skills/nds-iq-eval/RIGS.md
node scripts/ab-pages.mjs snap|diff|behave|serve # before/after proof for a wide change: every page's pixels, DOM and a11y tree, plus every page-driving check, base vs head in tmp/ab/ (usage in its header)
node scripts/doc-check.mjs <page.md>            # clicks every builder option: findings + one contact sheet per theme in tmp/doc-check/ — owner's go-ahead first
node scripts/check-menus-in-modal.mjs           # six menu components in a scrolling Modal: place, follow, close, pick; PHONE=1, ENGINE=webkit
node scripts/check-hero-video.mjs              # hero video (play/pause, slider pause, reduced motion, phone file, failed and swapped files, audit rule), single hero, CLS; writes its pages into _site/check-hero-video/; records a test clip when there is no demo video or VIDEO=<mp4>
node scripts/check-core.mjs                    # core helpers: the DOM bus (add, move, remove in one batch), badge names, an aborted request, the live region under a modal, Ctrl+wheel, scroll position after a reload
node scripts/check-over-hero.mjs              # over-hero header on the built home page: see-through start, scroll, stamp panel, dark page, no hero, destroy
node scripts/check-data-views.mjs               # data that changes on an open page: Sort moves only what is out of place, Filter search skips menus, whole chart ticks
node scripts/check-ipv.mjs                      # Image Popup Viewer: NDS.Ipv methods, no window global, data-ipv-gallery grouping, rebuild after destroy
node scripts/check-dialogs.mjs                  # Modal + Panel on <dialog>: plain/static/modal, stacking, Escape, outside click, lazy panels; ENGINE=webkit, NO_POPOVER=1 (Safari < 17)
node scripts/check-bundle-once.mjs              # a bundle loaded twice runs once: no error, no extra listener, a warning; JS=<dir> for other bundles
node scripts/check-numbers.mjs                  # numbers: Arabic digits stay as typed, a counter reads them with their separators and counts through; ENGINE=webkit
node scripts/check-countdown.mjs                # countdown: server time, targets, kept views, copies, destroy, language, bad dates; ENGINE=webkit
node scripts/check-sideinfo.mjs                 # side info: place beside the title, sticky and strip, hero swaps, hidden views, notices, destroy; ENGINE=webkit
node scripts/check-scroll-more.mjs              # scroll more: the button is there only when content overflows, on resize, rotation, late content; no loop error; ENGINE=webkit
node scripts/check-mainnav-more.mjs            # main nav show-more: same widths when the window shrinks and grows, no blinking, the phone drawer; ENGINE=webkit
node scripts/check-cookies.mjs                  # cookie panel and stored consent: head script, other tabs, focus, countdown, own panel, blocked cookies; ENGINE=webkit
node scripts/check-loader-failures.mjs          # a bundle that fails, arrives late or answers with an HTML page, and initBudgetMs 0; ENGINE=webkit; JS=<dir> for other bundles
node scripts/check-a11y.mjs [page.html …]       # axe (WCAG A/AA) + a Tab walk (visible stop, focus ring, no trap) on every built page, LTR and RTL; --dir, --no-keys, --width 360 (phone), --rules target-size, ENGINE=webkit
node scripts/read-sr.mjs <page.html> --at <selector> [--press <selector> | --key <key>]…  # what a screen reader is given at load and after each step, English and Arabic; `!` = visible text missing from the name. It prints, you judge: skill nds-sr
node scripts/check-forced-colors.mjs [page.html …] # Windows contrast themes, light and dark: icons, dots, lines, checkbox, radio and selected buttons still show; after any new masked icon or fill-only part; SITE=<base url>
node scripts/check-form-reset.mjs               # every form field's doc canon: a reset puts it back (value, message, chips, status), a cancelled one keeps the change; ENGINE=webkit, OLD_JS=<dir of old bundles> for an A/B
node scripts/check-accordion-tabs.mjs           # Accordion and Tabs: keys, repeated calls, destroy(), missing panels, page and strip scrolling, and both plus Filter and Pagination as in Firefox before 119; ENGINE=webkit, OLD_JS=<dir of old bundles> for an A/B
node scripts/check-alert.mjs                    # Alert: buttons in a form, focus after a close, a restored view, toast stacking and offset, a missing target; ENGINE=webkit, OLD_JS=<dir of old bundles> for an A/B
node scripts/check-session-timeout.mjs          # Session Timeout: sleep, long timeouts, Back after a new sign-in, modals around the warning, clock set back, failed extends; ENGINE=webkit, OLD_JS=<dir of old bundles> for an A/B
node scripts/check-base-parts.mjs               # Numbers, Progress, Link, Breadcrumb, Grid: signs, counts, print, badges, trails in a form, last rows; ENGINE=webkit
node scripts/check-copy-share.mjs               # Copy and Share: which text is copied, what the flash gives back, share links, popups and the menu; ENGINE=webkit
node scripts/check-code.mjs                     # Code: colors, the language guess, highlight() after a text change, print; ENGINE=webkit, OLD_JS=<dir of old bundles> for an A/B
node scripts/check-theme.mjs                    # Theme, no server: the user's choice over an authored data-theme, palette or brand link, event packs, Back, quick clicks, blocked storage; ENGINE=webkit, OLD_JS=<dir of old bundles>, OLD_HEAD=1 for the older head script
node scripts/check-expandable.mjs               # Expandable, no server but a built _site (or SITE=<build dir>): forms, nested boxes, links into the hidden part, Show Less, print, groups, media queries, destroy; ENGINE=webkit, OLD=<dir of old bundles, old CSS in css/>
node scripts/check-fab.mjs                      # FAB, no server but a built _site (or SITE=<build dir>): the tuck near the page end and over heroes, keyboard focus, direction changes, dock order, thumbs and their panel, destroy; ENGINE=webkit, OLD=<dir of old bundles, old CSS in css/>
node scripts/check-feedback.mjs                 # Feedback, no server: one message per place, hints, hidden targets, dismiss from onDismiss or late, roles, a filter's and a form's field messages; ENGINE=webkit, OLD_JS=<dir of old bundles>
node scripts/check-rating.mjs                   # Rating, no server: hover preview, keys, disabled groups, re-rendered stars, first scores, the hidden input, reset, the vote menu; ENGINE=webkit, OLD_JS=<dir of old _js files and _rating.scss> for an A/B
node scripts/check-slider.mjs                   # Slider with a real mouse, no server: thumbs that meet, different steps, events, late states, resets, width; ENGINE=webkit, OLD_JS=<dir of old _js files> for an A/B
node scripts/check-user-feedback.mjs            # User Feedback, no server: what Submit sends, Close, late replies, focus, the cookie, return visits, route changes; ENGINE=webkit, OLD_JS=<dir of old _js files> for an A/B
node scripts/check-voice-input.mjs              # Voice Input with a fake speech engine, no server: typing while it listens, what closes the mic, the target, labels, tones; ENGINE=webkit, OLD_JS=<dir of old _js files> for an A/B
node scripts/check-upload.mjs                   # File Upload against a fake server: one request per file, disabled, max files, retry, timeout, reset, destroy; ENGINE=webkit, OLD_JS=<dir of old bundles> for an A/B
node scripts/check-typing.mjs [pattern …]       # shaped typing (date, time) with real keys: written cases + every span deleted and typed back; a new pattern is one PATTERNS entry; ENGINE=webkit
node scripts/check-filter-dates.mjs             # Filter's date group: range, day, month, year, Gregorian and Hijri, in the menu, beside the search box (applies once, never on load), in a server-mode form and a panel with Apply (waits; the request carries it); URL reload, a late Date Picker; a bad item value warns
node scripts/check-scrollbar-copy.mjs           # a wide Table or Code block keeps a sideways scrollbar in view: place, drag, wheel, folded, no page shift, destroy; Chrome only (it skips where scrollbars take no room)
node scripts/check-long-table.mjs               # 961 rows: opens, pages and searches fast, stripes stay right; run it with ENGINE=webkit after a :nth-child(of) rule or a loop that hides rows
node scripts/check-pagination-data.mjs          # data-driven Pagination in a server flow: focus kept, 0/1 page hides, placeholder releases, data-active-page + ?page= current, ?per-page= read before the split; ENGINE=webkit, OLD_JS=<dir>
node scripts/check-footer-overrun.mjs           # content that grows after load (Show more) pushes the footer, Show less pulls it back at once; a short page fills to it; ENGINE=webkit, CSS=<rules> (the old bug must fail)
node scripts/check-mainnav.mjs                  # Main Navigation: menu placement, swap, scroll, outside click, phone drawer; ENGINE=webkit, TIMING=1
node scripts/trace-click.mjs [page] [runs]      # one plain tap traced: every listener on pointer/mouse/click with its cost, and the other main-thread work; TAP=1
node scripts/trace-busy.mjs [page …]            # long frames from load to quiet, with their scripts (LoAF); INITS=1 adds each component's init time
node scripts/check-form-speed.mjs                # Form speed, a past commit (BASE=, default HEAD) vs today, interleaved: init on real pages, create() × 20/50/100, one keystroke and one click; RUNS=, CPU=, TYPE=date,time,phone,iban (per-key cost of each shaped field)
node scripts/check-autocomplete-value.mjs       # data-value-field: the hidden input holds the pick's value only while the text is that pick; typing, clear, setValue, form reset, strict, and the doc's page-code pattern
node scripts/check-autocomplete-error.mjs       # a failed data-url request: the menu says so, nds:autocomplete:error fires (cancelable), the next focus retries, "No results" comes back
node scripts/check-form-required-refresh.mjs    # NDS.Form.refresh() and a form reset keep a field required: before its setup, and with an input nested in its control
node scripts/check-form-validate.mjs             # what NDS.Form.validate says for every field canon in four states (written, required, filled, disabled), a past commit (BASE=) vs today; ONLY=<page>, DUMP=1
node scripts/check-form-interact.mjs             # how every field canon reacts to real clicks and keys (focus, typing, clear, number buttons and hold, password toggle, select, boxes, switch, submit, reset), a past commit (BASE=) vs today; a difference counts only when a rerun repeats it
node scripts/profile-load.mjs [page] [ms]       # V8 CPU profile of a page load: self/total time per function in the NDS bundles
node scripts/release-template/nds-verify.mjs <config.json>  # consumer verify tool, shipped at the zip root: every page and state, both widths, light and dark, audit + console + a sheet beside the reference; to try it here, NDS_SITE=<a release zip's _site>
node scripts/check-verify-plan.mjs              # nds-verify names a page its NDS-PLAN.md marks done that has audit errors, and pictures a "part" state only under project CSS; stub pages, no build needed
node scripts/check-mainnav-keys.mjs             # Main Navigation by keyboard: focus, Enter, Space, Escape, and Show More; ENGINE=webkit
node scripts/check-nav-group.mjs                # Main Navigation, Side Menu, Drawer, TOC: quick taps, stacked layers and shared data-state; ENGINE=webkit
node scripts/check-create-destroy.mjs           # every component the loader lists: destroy then create by element, id and #id; --only=Tabs,Modal (about a minute for all)
node scripts/check-field-values.mjs             # getValue / setValue / clear on every value field: a good value, a refused one, an empty one; --only=Otp,Slider
node scripts/check-init-destroy.mjs             # NDS.init.destroy(container) releases every instance inside, and the markup starts again
node scripts/check-refresh.mjs                  # NDS.init.refresh(container) reaches each live component once and leaves server-driven lists alone
node scripts/check-mount-timing.mjs             # a view mounted before, during or after the bundles load still starts
node scripts/check-frameworks.mjs               # mount, events, teardown and swaps in real React, Vue, Svelte, Angular, htmx and Turbo
node scripts/check-leaks.mjs [--only=x] [--fast] [--vue]  # memory: a React or Vue app opens, uses and closes each component's canons; no old view, instance, node or listener may stay (~2 min)
node scripts/check-set-value.mjs                # NDS.setValue reaches forms and framework bindings, and each picker fires input + change
node scripts/check-dropmenu-placement.mjs       # an open menu lands inside the viewport, whatever container it sits in
node scripts/check-time-picker.mjs              # Time Picker: format, typing, the value field, lazy panel, min/max
node scripts/check-filter-form-assoc.mjs        # Filter's controls outside the form still submit with it
node scripts/check-filter-server-mode.mjs       # Filter in server mode: the request matches the URL, and which calls fetch again
node scripts/check-filter-sort-ownership.mjs    # Filter + Sort in server mode: who orders the rows
node scripts/check-sort-api.mjs                 # every documented NDS.Sort item
node scripts/check-chart-data.mjs               # chart data edge cases: zeros, no values, text numbers, negatives, in every type
node scripts/check-swiper-autoplay.mjs          # autoplay moves, waits and stops when it should
node scripts/check-swiper-loop.mjs              # [/page.html] real touch flicks: a looping row never hits a hard edge; NO_SCROLLEND=1 (Safari)
node scripts/check-swiper-moves.mjs             # clicks, keys, focus, form fields, resize, direction, srcset and destroy; ENGINE=webkit
node scripts/check-print.mjs                    # print one element: from a modal, a panel, a scroller, a closed tab, paper only; a PDF in Chrome, the print layout in ENGINE=webkit
node scripts/check-weather.mjs                  # Weather over time: a changed place, a failed refresh, a tab that comes back, hidden items, a minus in Arabic; ENGINE=webkit
node scripts/check-topbar.mjs                   # top bar: the expander, Today, Clock and Weather; ENGINE=webkit
node scripts/check-a11y-arm.mjs                 # the accessibility panel loads only when pressed or when saved settings exist, and the first press holds
node scripts/editor-fixtures.mjs                # Editor: paste cases, shell guards and history
node scripts/check-scenarios.mjs                # NDS IQ scenario records match their index (no browser); run before a commit that touches them
node scripts/rename-members.mjs                 # <map.json> [--apply]  rename class members by the AST; refuses and lists any site it cannot tell apart
```

**`nds-audit.min.js` embeds data from all over the repo, so a commit with no JS change can leave it behind.** It holds every `nds-*` name in the doc pages, includes, `_data` and scripts, the class/attribute/id/property rows of `_data/migrations.yml`, and each banner's Requires lines. The `pre-commit` hook (`scripts/hooks`, installed once per clone with `git config core.hooksPath scripts/hooks`) stops a commit that leaves it behind and names what moved: run `ruby _plugins/js_processor.rb` and stage the bundle in that same commit.

**Browser checks launch through `scripts/lib/browser.mjs` (Playwright)** — `ENGINE=webkit node scripts/<check>.mjs` runs one as Safari. The root ships `playwright-core` only (no browser download; Chromium is your installed Chrome); WebKit lives in Playwright's per-user cache and downloads itself on the first Safari run. CDP calls (throttling, touch, traces) are Chromium-only.

**A new script or check is fast and fails loud, never silent.** Log each step with its elapsed time; give every await a short limit (~10 s) that fails with the step's name, not a library default (30 s, or 180 s for a Chrome launch); print failed requests and page errors as they happen; run independent pages in parallel; wait on a condition (a count that holds across two readings), never a fixed sleep. Then run it once on a broken input and see it stop quickly with a line that names the cause. Import `step()`, `log()` and `STEP_MS` from `scripts/lib/browser.mjs`; model: `scripts/check-bundle-once.mjs`. Its `launch()` already gives up on a launch in 15 s, on every page action, wait and `evaluate()` in `STEP_MS`, and prints page errors and failed requests: a check sets a longer limit only where it means it. On 2026-10-21 its first draft sat 30 s on a wrong path with no clue.

**Judge an SVG by its GZIP size, not its bytes on disk** — Pages serves SVG compressed, so a 331 KB Figma export is 113 KB on the wire and disk numbers send you optimizing the wrong file. `optimize-assets.py` reports both. It also always encodes raster BOTH lossless and lossy and keeps whichever is smaller: flat-colour artwork (logos, UI graphics, hard edges) goes smaller AND pixel-perfect lossless, while photos and gradients want lossy — a 201 KB PNG here landed at 74 KB lossless vs 102 KB at q95. Never pick from the file extension.

**After optimizing any SVG, run `svg-render-diff.mjs` — byte checks cannot replace it.** It rasterizes the new file against its `tmp/asset-backups/` copy in headless Chrome at 64/256/1024px and erodes the diff mask by 1px: hairline outlines are anti-aliasing and vanish, a colour shift or moved shape survives as `solid`. On 2026-08-28 `dga-logo-icon.svg` passed every static check — viewBox identical, no dangling `url(#…)`, every gradient and mask kept — yet rendered 3.5% of its pixels differently at every size (mean ink `[48,136,179] → [90,156,192]`); it was reverted. SVGO rewrites a file completely, so only a render comparison proves the drawing survived. Whatever tests this, **make the SVG fill its test box (`width:100%`, never `max-width`)** — a file with intrinsic `width`/`height` otherwise paints at native size in every box and the large runs silently test nothing. That flaw gave a false all-clear on the very run that missed the regression above; identical pixel counts across sizes is the tell.

**After editing `_sass/_fold.scss` or `_includes/head-inline-scripts.html`** — copy the rendered `<style>` and head `<script>` from a built page into the `head_code` capture in `ui-shell/head.md`. That block is canonical markup a consumer copies into their own `<head>`, and it is a hand-maintained copy of what `_includes/critical-inline.html` compiles, so it drifts silently: `61763016` added the dark-mode brand rule to the fold and the doc went five weeks without it. `verify()` compares both and fails the release when they diverge.
