# NDS index

The NDS IQ rules name no files. This index maps each need to this release's files. Paths are relative to `NDS_ROOT`: `_source/` holds the doc and code sources, and `_site/` is the built site.

## Install

- **Version:** the opening comment of `_site/assets/js/nds-main.min.js` and `_site/assets/css/nds-main.min.css` reads `Version:`.
- **Runtime:** copy `_site/assets/` into `NDS_ASSETS` whole, every subfolder included. Never copy `_site/docs-assets/`: it serves the docs site. The one exception is an event skin the dev wants, with its script.
- **Images:** a template's photos are in `_site/docs-assets/`, which serves the docs site, so they are not in `NDS_ASSETS`. A main hero the project has no photo for takes the Gradient background from the Variants table in `_source/ui-shell/hero.md`: `data-theme="dark oncolor primary gradient"` on the section, and no `.nds-hero-image-wrapper` in its slides. Never a stock or placeholder photo there. Any other photo slot the project has no image for takes `img/placeholder.svg` from `NDS_ASSETS`, with a plan checkbox for the dev's photo. A signed-in person's avatar with no photo takes initials, never the placeholder: the avatar icon marks the guest. A project with no logo keeps the Main Navigation and Footer canons' `img/palm_swords.svg`, with the project's name in `.nds-brand-name` and a plan checkbox for the dev's logo. Never use the photo placeholder as a logo, and never draw one.
- **Demo data:** a `docs-assets/data/` URL in a canon or template is demo data for the docs site. Point it at the project's endpoint, with a plan checkbox when the project has none yet.
- **Sources:** from this release tag's source zip, copy these into `_source/`: the folders `_js`, `_sass`, `foundations`, `components`, `utilities`, `layout`, `ui-shell`, `core`, `templates`, `examples`, `_data/content`, and the files `_data/catalog.yml` and `_data/migrations.yml`.
- **Arabic docs:** `_site/ar/` holds Arabic copies of some doc pages for human readers. Never read or copy from it: the English page is the source.
- **Release notes:** `CHANGELOG.md`.

## Read a doc page

Foundation, component, layout, shell, utility and core docs live in `_source/<folder>/<name>.md`. Each page has these sections, in this order, and leaves out a section it has nothing for: Overview, Markup, Variants, Behavior, Built-in Features, Best Practices, API, Related.

- **Canon:** each `<script type="text/html" data-canon>` block. Copy the block's body. The `<script>` tag around it is doc packaging and never ships. A block with `data-lang="js"` or `data-lang="css"` holds code for a real script or stylesheet.
- **Escaped canon:** a block with `data-escaped` holds Liquid output. Copy its code from the capture block just above it.
- **Options:** the Variants table (Group, Option, Markup, On element, Use). Add an option's Markup on the element it names. The table is hidden on the site and visible in the `.md`.
- **Live demos:** the demo card and the builder preview on a doc page.
- **JS API:** the banner at the top of the file in the catalog entry's `js` key, under `_source/`: Rides, Methods, Events, Hooks, Gotchas. Call only the methods and listen only for the events it lists. An entry with no `js` key has no JS. Most components load after the page shows: until then a call loads the component and returns a Promise of its result, so `await` a call whose result you use.
- **Whole pages:** `_source/examples/*.md` and `_source/templates/*.md` hold a page's content as plain HTML. Their front matter builds the rest: the Front Matter table in `_source/layout/page-layout.md` maps each key to its markup, and the hero's keys are in `_source/ui-shell/hero.md`. A Liquid loop repeats one block: its body is the markup, and its fields take the project's content.

## Need → file

| Need | Read |
|---|---|
| Which component, example, or template fits | `use_when` in `_source/_data/catalog.yml`: every library page, template, example and event pack. Each entry's `url` names its folder, and the folder is its shelf (the file's header gives the rule). |
| The head, CSP | `_source/ui-shell/head.md`: Usage, Parts, and the API's Content Security Policy and Inline Knobs sections |
| Page shapes, layout classes, framework apps | `_source/layout/page-layout.md`: the Overview table, Best Practices, and the API's Front Matter section |
| Sections and spacing | `_source/layout/section.md`, `_source/layout/grid.md`, `_source/layout/flex.md`, `_source/layout/block.md` |
| Chrome parts | the pages in `_source/ui-shell/` |
| Forms and validation | `_source/components/form.md` |
| Tokens, knobs, dark mode | `_source/foundations/tokens.md` (Override Scope), `_source/_sass/tokens/_semantic.scss`, `_source/_sass/tokens/_components.scss`, the palette in `_source/_sass/themes/_dga.scss`. A component's knobs: its doc's API, CSS Custom Properties. |
| Dark areas and color areas: a deep primary, gradient or neutral surface, the brand tint | `_source/foundations/themes.md`: Dark Areas and Color Areas. A surface's own rows: its doc's Variants |
| Icons (the icon catalog) | `_source/foundations/icons.md`. The inline names: `_source/_data/content/icons.yml`. Font icon names have no list: the audit names one the font lacks |
| Page code that waits for components at load, content that changes after load, framework views | `_source/core/init.md`. In a framework app, read its whole Framework Views section before you write any code |
| Requests, dates, text and languages | `_source/core/request.md`, `_source/components/date.md`, `_source/core/i18n.md`, and the banners of `_source/_js/nds-core.js` and `_source/_js/nds-date.js` |
| Shared helpers: `data-state` and ARIA writes, observers, timers, scroll, focus, text, validation rules | `_source/core/helpers.md` |
| Renamed, removed and deprecated names | `_source/_data/migrations.yml`: one row per name, with its fix. The file's header explains the columns |

## Page shapes

- **Head:** the canon in `_source/ui-shell/head.md`. Its asset URLs end in `?ver=` and the Liquid value `site.asset_ver`: write the runtime's `Version:` there, such as `?ver=2.0.0`, so an upgrade fetches the new files.
- **Body:** each shape is a canon in `_source/layout/page-layout.md`: standard page, home, article, minimal, console, side menu, side info. The comments in a shape's header and footer name where those parts come from.
- **Cookies:** the runtime opens a consent panel by itself about six seconds after load, on every page, until the visitor chooses. No canon shows its markup. The footer's `Cookie settings` button opens the same panel, so it is a real control: keep it. To stop the panel opening by itself, write `data-cookies-no-auto-open` on `<html>`. Read `_source/ui-shell/cookies.md`.
- **Digital stamp:** the canon's registration number and its `href="#"` are samples. When the site holds the stamp, ask the dev for its DGA registration number and link in the same question. Until the dev gives them, write `[DGA registration number]` in place of the number, with a plan checkbox. Never invent a number.
- The Overview table there names the chrome of each shape (`full`, `minimal`, `console`) and a live page that uses it.

## View the built site

Each doc, example and template has a built page at the same path under `_site/`, such as `_site/components/card.html`: the visual reference for a page you build. Serve `_site/` with a static HTTP server and open its pages by URL.

## Verify

- `node nds-verify.mjs <config.json>`, at this folder's root, runs both browser passes on your pages. It needs Node 18 or later and Chrome, Edge or Chromium, and installs nothing. For a browser in another place, set `CHROME_PATH` to its executable. Its header gives the config: each page, its built reference page, and each state's setup.
- Each state, at desktop and mobile width: it checks `window.innerWidth`, runs the audit and collects console errors. It also names text below WCAG AA contrast against the solid color behind it, a part cut off past the screen edge, a button, link or field another part lies over, a part still loading after the page settled, a section, card, chart or table that shows nothing, a chart whose main color is below 3:1 against its background, a sample link or value left from a canon, a data request that no state fails, and a dialog open at load that hides the page: give that page a state whose `run` closes it. Each audit finding names its element and its fix. It exits 1 on any finding.
- **States that need no look.** Mark a state `"part": true` when all it shows is a part NDS draws from its canon (an open date picker, menu or filter, the stamp, the cookie panel), what an NDS control does to a list already pictured (sorted, filtered, page 2, another calendar view), or chrome that another page's state already shows. The tool runs every check on it at the narrowest width and takes no picture. When the project's own CSS moves or sizes that part, the tool takes the pictures after all. A brand made of tokens, colors, corners and typefaces does not count. Never mark a state the page's own data or code draws: empty, failed, success, signed out, not found. The tool ignores the mark on a state with `fail` or `respond`.
- It writes one sheet per other state to `tmp/nds-verify/`, and more for a long page, one slice each. The first state in each language shows its reference above it, and the page's first state also shows dark mode, at desktop width. Inspect every sheet and exercise the behavior: the script cannot judge the look.
- It names each NDS part still alive on an element that left the page: its view left without `NDS.init.destroy(view)`. For a framework view, add a state whose script leaves the view and comes back. Give a kept-alive view's state `"kept": true`: its parts are listed, never failed.
- **Lighter re-checks after an edit.** A page that passed and has not changed since needs no second run. After a run with problems, the tool prints the command that re-checks only the states that failed. `--text` runs every check in every state of the config, new states included, with no shots and no sheets, and keeps the last run's sheets: they stay the visual evidence. `--only` limits a run to the pages named, and `--states` to the states named: the other states keep their sheets.
  - A behavior-only edit (an event handler, a request, or data handling that changes no markup, class, style, image or text the page shows): `--text` on each changed page. A fix that sends the page to a state it already ships is behavior-only too, such as a status check that makes a failed request show its error.
  - An edit to a shared file (a layout, partial, stylesheet, or script): `--text` on every page that loads it, plus the full run on one of those pages per page shape (the shapes above), one whose states show the changed part (a signed-in menu, the other language, the mobile menu). A behavior-only edit to a shared file takes `--text` alone.
  - A runtime upgrade is a shared-file edit: `--text` on every page, the full run on one page per page shape, and the full run on each page that uses a component a Changed or Fixed entry of the new `CHANGELOG.md` names, or that the migration sweep hit. Record which entry sent each page to the full run.
  - Any other edit: the full run on each changed page, with `--states` naming the states the edit shows in.
- If it cannot run (no Node 18, no Chrome, Edge or Chromium), run both passes as the rules' Verify section says.

## Audit

- `NDS.init.audit()`, in the browser console of a loaded page, runs every check and prints each finding with its fix. `NDS.audit.run({ group: 'migration' })` runs one group.
- `window.NDS_INIT_CONFIG = { enableLogging: true }`, set before the NDS scripts, runs the audit after load.
- The checks and what they cannot see: `_source/core/audit.md`, the API's Rules section and the Behavior's Limits section.

## Upgrade

- **Migration notes:** the `### Migrating from` sections in `CHANGELOG.md`.
- **Migration check:** the audit's `migration` group, `NDS.audit.run({ group: 'migration' })`.
- **Script calls:** the audit reads a page's markup and CSS, never your scripts. Search the project's scripts for the `name` of each `api` and `event` row in `_source/_data/migrations.yml` whose `since` is newer than your old version.
- **Re-verify:** the runtime upgrade case in Verify's lighter re-checks.

## Legacy libraries

Examples, not a complete list: any other UI library is legacy too. Find its replacement by its job in the catalog's `use_when` lines.

| Legacy | NDS |
|---|---|
| Select2 | Custom Select, Autocomplete, Multiselect |
| Summernote, TinyMCE, CKEditor, Quill | Editor |
| jTable, DataTables | Tables, with Sort, Filter, Pagination, Export |
| Font Awesome | Icons (HGI) |
| Bootstrap | the layout primitives: Grid, Flex, Block |
| jQuery | vanilla JS and the NDS APIs |
