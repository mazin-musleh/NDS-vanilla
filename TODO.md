# TODO — current cycle

Standing file: it always exists. At every release commit, remove the items that release shipped and carry the open ones forward. Never delete the file itself. This is the one open list.

Cleaned 2026-12-12 at v2.3.1: no open item shipped in it; all carried forward. Git history holds the investigation notes.

## Open

- **At the release: `2.3.x` → the real number** in `_data/migrations.yml` and `DEPRECATIONS.md` (`generateCalendarData`). The stamp sweep covers the doc pages only.
- **Chrome: `nds-cq` by hand on a Side Info section**, as the only section, with content that grows, keeps a stale height (the same in 1.12). `min-height: stretch` is no fix: Safari sticks tall.
- **NDS IQ: optional S101 behavior run** (owner go).
- **NDS IQ v4.2, at publish:** an unclear "update NDS" now asks: both, the template, or the rules; a template request no longer updates the rules (owner, 2026-12-22). Make the upgrade prompt in `guides/get-started.md` name both, and reword Template upgrade in `guides/integration-quality.md`. Scenarios S155 and S156 cover it; S4 and S45 are updated.
- **NDS IQ: next edit, waiting for more field gaps** (owner, 2026-12-15; one badly steered project is not enough to change the rules).
  - Wording clash: "Checks before claims" needs a clean audit, §Verify says "fix or name every finding". An agent named its errors and still marked the pages `Awaiting Verification`. Tested 2026-12-22 on the v4.2 draft (Sonnet 5.6, one run, a kept custom shell with 3 audit errors): the agent did not fall for it. It kept the row `In Progress` with a "Blocked by" item, and named the clash. No edit; reopen if a second project hits it. Not run on v4.1.
  - Ask first if the client is a Saudi government entity. Yes: digital stamp on by default (the dev can opt out), DGA brand as is (event themes excepted), strict canon, the shell most of all. No: own brand, no stamp, canon by default, flag what breaks.
  - Keep a table of the dev's custom choices in `NDS-PLAN.md`, also after the plan is retired. For a custom part nobody recorded, ask once and recommend canon.
- **From rig 10 run 5 (2026-12-22), owner calls:** a line chart cannot show its values without hover (`dataLabels` draws on bar, pie and donut only); a table has no card layout for phones; no organization chart; no option to hide the main navigation on scroll down.
- **Chart: a donut whose values are all zero draws only its legend** (rig 5 run 30, confirmed 2026-12-22). `nds-verify` names it; what the chart shows instead, such as "No data", is the owner's call.
- **Tables: an open sub row still moves on every sort refresh** (rig 8, 2026-12-22). `NDS.Sort.refresh()` now moves only the rows out of place, but a `.nds-sub` row counts as a sort item: it goes to the end, and `repairSubPairing` puts it back. A field or a menu in it loses its focus each time. Take the sub rows out of the items Tables gives Sort; `orderedItems` in `nds:sort:change` holds them today, so check that first.
- **DGA icon set beside HugeIcons, waiting for DGA** (owner, 2026-12-15; asked them for an official font file). Platforms Code 4.0.0 moved to its own set, npm `@platformscode/icons` 0.0.11: SVG only, 4,378 names, outline and filled. HugeIcons stays.
  - Before shipping any: DGA's OK to include the icons in a public repo (the package says `UNLICENSED`).
  - Idea: own font and class for content icons (the Saudi Culture group is the gain), and one opt-in CSS file that refills the `--nds-icon-*` tokens for the chrome. No official font: build one (`evenodd` holes need `skia-pathops`).
  - Check the set again first: 825 of the outline icons are exact copies (`home-01` = `home-02`, 26 landmarks share one drawing), and npm and Figma may differ.
  - **Then decide on our own UI icons.** Of 103 in `_sass/_icons.scss`, 58 match the free HugeIcons set (4.5.0) exactly; 17 outlines and 28 filled shapes do not. Confirm their source against the `LICENSE` notice, or swap in the free drawing.

### Parked features (owner calls)

- **Chat component (2026-10-16), later.** Found in the Student Portal with Date Tile and Meta, which shipped. Think it through first: the real uses, how it fits with other components, and what it replaces. The portal's support panel (`dialog#support-panel` in `examples/student-portal.md`) is where it would land.
- **Editable table cells (rig 4, 2026-11-03).** No canon for a field in a table cell (its label, its size). The row alignment is done: `nds-baseline` keeps a row's cells in line when a field's message grows the row, and `form-row-align` names it (2026-11-04).
- **File Upload image preview for a photo picker.** The old catalog card promised one; it never existed.
  - **Selection: a pick limit.** None today; Multiselect's `data-max-checked` only checks on submit. Owner call.
  - Parked: URL state for Multiselect and Tabs, Tabs hash sync (a framework router owns the URL); a compare pattern (an example, not a component).
- **PDF in the image viewer** (phone browsers do not show a PDF inside a page: iPhone shows the first page, Android downloads it) and **QR code** (an encoder is ~300 lines and NDS has no libraries; scanning needs a large decoder outside Chrome on Android).
- **NDS.audit `practice` tips: pilot of 9 shipped 2026-10-10, 14 now; grow only if a behavior run shows agents act on them.** Candidates from the Best Practices sort (36 checkable of 827; generic accessibility left to axe and Lighthouse): `-FS` without its `-LH`; `tel:`/`mailto:` links in RTL text without `dir="ltr"`; `nds-paged-content` on a wrapper instead of the `tbody`; `nds-page-item` inside a `.nds-pagination`; password rule chips without `data-permanent`; a persona photo with a non-empty `alt`; inline `--progress-value` without `data-value`; `aside.nds-card` on the side info; `.nds-ipv-thumbnail` without `data-ipv-full`; mixed `data-sort-mode` on one list; a counter with `data-currency` or `data-unit` but no `nds-number-format`; a Copy item in a menu without `data-no-auto-close`; a tag input with no `data-taginput-name`; a topbar widget without `data-hidden`, or more than two; a second `body > header`, or the main nav before the topbar; `.nds-block` inside `.nds-block`; a grid mixing `-col` and `-track` values; a `--gap` that is not a spacing token; a check group that is not a `fieldset` with a `legend`; an empty `data-nds-audit-ignore`. Near-misses: `lang-*` on every `<code>`, `aria-pressed` on selected chips, hex colors in site CSS, later swiper slides without `data-src`.
