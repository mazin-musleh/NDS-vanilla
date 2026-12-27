# TODO — current cycle

Standing file: it always exists. At every release commit, remove the items that release shipped and carry the open ones forward. Never delete the file itself. This is the one open list.

Cleaned 2026-12-26 at v2.4.0: the version sweep and the size count are done; the rest is carried forward. Git history holds the investigation notes.

## Open

- **Right after v2.5.0 is published, not before: drop the bridge to v2.4.0's `-ar.md` names.** Every `-ar.md` name, `_includes/mainnav.html`, `_includes/sidemenu.html` and `_plugins/docs_canon.rb` in `SITE_FILES`, and every `-ar.md` branch in `_includes/mainnav.html` and `_includes/seo-meta.html`. Earlier, the live build has two files for one URL; later, unreleased nav markup goes live. The IQ step keeps its old name until an IQ tag newer than v4.2.
- **Arabic docs are on trial until v2.5.0** (owner, 2026-12-28): polish the setup page by page. Known limit: `.github/live-pages.py` does not check `#anchors` or new Liquid tags.
  - **After the first push:** watch the Actions run. The deploy steps were rehearsed locally only.
  - **Pages:** Dropmenu is done. Next, the 10 to 15 most visited doc pages; `ar/components/dropmenu.md` is the pattern.
  - **Option words:** fill `_data/ar/options.yml` page by page; the build log names the missing ones. Owner to confirm «البنية» (Structure), «على خلفية ملونة» (On color), «عناصر عند الطلب» (Lazy menu).
  - **Swiper on an Arabic page:** check its arrows and drag in a browser. Only its code was read.
  - **Countdown:** pull its whole Markup section. A script beside the demo moves the date, and `{% en #id %}` leaves it out.
  - **Still English on the demos:** the words inside the code samples, and the Run button of a JS-only demo (`_js/nds-docs.js`).
  - **Templates and examples** have no `updated:` stamp, so their text fixes still wait for a release.
- **Chrome: `nds-cq` by hand on a Side Info section**, as the only section, with content that grows, keeps a stale height (the same in 1.12). `min-height: stretch` is no fix: Safari sticks tall.
- **NDS IQ: next edit, waiting for more field gaps** (owner, 2026-12-15; one badly steered project is not enough to change the rules).
  - Wording clash: "Checks before claims" needs a clean audit, §Verify says "fix or name every finding". An agent named its errors and still marked the pages `Awaiting Verification`. Tested 2026-12-22 on the v4.2 draft (Sonnet 5.6, one run, a kept custom shell with 3 audit errors): the agent did not fall for it. It kept the row `In Progress` with a "Blocked by" item, and named the clash. No edit; reopen if a second project hits it. Not run on v4.1.
  - Ask first if the client is a Saudi government entity. Yes: digital stamp on by default (the dev can opt out), DGA brand as is (event themes excepted), strict canon, the shell most of all. No: own brand, no stamp, canon by default, flag what breaks.
  - Keep a table of the dev's custom choices in `NDS-PLAN.md`, also after the plan is retired. For a custom part nobody recorded, ask once and recommend canon.
- **From rig 10 run 5 (2026-12-22), owner calls:** a line chart cannot show its values without hover (`dataLabels` draws on bar, pie and donut only); a table has no card layout for phones; no organization chart; no option to hide the main navigation on scroll down.
- **DGA icon set, waiting for DGA** (owner, 2026-12-15). Platforms Code 4.0.0 moved to its own set, outline and filled. HugeIcons stays until DGA announces it.
  - License: DGA shares the set on Figma Community under CC BY 4.0, so a copy must credit DGA. The npm package `@platformscode/icons` 0.0.11 still says `UNLICENSED`, and it is older than the Figma file: take names and shapes from Figma.
  - Names: of the 447 HGI font icons NDS uses, 427 have the same name in the DGA set, 15 have another spelling (`cpp` is `c-plus-plus`), and 5 are missing: `accessibility`, `contrast`, `hashtag`, `riyal`, `time-zone`.
  - **Our own UI icons: decide.** Of 103 in `_sass/_icons.scss`, 58 match the free HugeIcons set (4.5.0) exactly (before the drawings were rounded to 2 decimals on 2026-12-24); 17 outlines and 28 filled shapes do not. Confirm their source against the `LICENSE` notice, or swap in the free drawing.

### Parked features (owner calls)

- **Chat component (2026-10-16), later.** Found in the Student Portal with Date Tile and Meta, which shipped. Think it through first: the real uses, how it fits with other components, and what it replaces. The portal's support panel (`dialog#support-panel` in `examples/student-portal.md`) is where it would land.
- **Editable table cells (rig 4, 2026-11-03).** No canon for a field in a table cell (its label, its size). The row alignment is done: `nds-baseline` keeps a row's cells in line when a field's message grows the row, and `form-row-align` names it (2026-11-04).
- **File Upload image preview for a photo picker.** The old catalog card promised one; it never existed.
  - **Selection: a pick limit.** None today; Multiselect's `data-max-checked` only checks on submit. Owner call.
  - Parked: URL state for Multiselect and Tabs, Tabs hash sync (a framework router owns the URL); a compare pattern (an example, not a component).
- **PDF in the image viewer** (phone browsers do not show a PDF inside a page: iPhone shows the first page, Android downloads it) and **QR code** (an encoder is ~300 lines and NDS has no libraries; scanning needs a large decoder outside Chrome on Android).
- **NDS.audit `practice` tips: pilot of 9 shipped 2026-10-10, 14 now; grow only if a behavior run shows agents act on them.** Candidates from the Best Practices sort (36 checkable of 827; generic accessibility left to axe and Lighthouse): `-FS` without its `-LH`; `tel:`/`mailto:` links in RTL text without `dir="ltr"`; `nds-paged-content` on a wrapper instead of the `tbody`; `nds-page-item` inside a `.nds-pagination`; password rule chips without `data-permanent`; a persona photo with a non-empty `alt`; inline `--progress-value` without `data-value`; `aside.nds-card` on the side info; `.nds-ipv-thumbnail` without `data-ipv-full`; mixed `data-sort-mode` on one list; a counter with `data-currency` or `data-unit` but no `nds-number-format`; a Copy item in a menu without `data-no-auto-close`; a tag input with no `data-taginput-name`; a topbar widget without `data-hidden`, or more than two; a second `body > header`, or the main nav before the topbar; `.nds-block` inside `.nds-block`; a grid mixing `-col` and `-track` values; a `--gap` that is not a spacing token; a check group that is not a `fieldset` with a `legend`; an empty `data-nds-audit-ignore`. Near-misses: `lang-*` on every `<code>`, `aria-pressed` on selected chips, hex colors in site CSS, later swiper slides without `data-src`.
