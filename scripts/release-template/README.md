# NDS Vanilla — Template

A versioned, read-only build of the National Design System (Saudi Arabia). Keep this folder's contents in a gitignored `.nds/` folder at your project root as a source reference — don't edit it, don't build inside it. Upgrades replace the folder's contents.

**Start here:** open the adoption guide at `_site/guides/get-started.html` (or hosted: https://ndsvanilla.dev/guides/get-started.html). It carries the setup prompt that installs NDS IQ, and the session playbook for building page by page.

## Layout

- NDS IQ (the rules your agent reads before any NDS work) is not in this zip — it versions independently. The guide's setup prompt installs the latest published copy at your project root.
- `NDS-INDEX.md` — the map your agent opens first: which file in this release answers each need.
- `_site/` — the built documentation site + all assets. Component docs (`_site/components/`) carry the canonical copy-ready markup; `_site/templates/` and `_site/examples/` are full pages to copy. Their header and footer are this site's own: replace them with the samples in `_site/ui-shell/`.
- `_source/` — not in this zip; your agent populates it here on install, from this release tag's "Source code" zip (`NDS-INDEX.md`, Install, says how). It holds the readable JS/SCSS behind the minified bundles, the raw doc/template/example page sources, the machine-readable catalog `_source/_data/catalog.yml`, and the demo data in `_source/_data/content/`.
- `nds-verify.mjs` — screenshots, audit and console check for every page and state of your app, beside this release's built pages: `node nds-verify.mjs <config.json>` (the config is in its header).
- `CHANGELOG.md` — release history. Read the "Migrating from" sections when upgrading.
- `LICENSE` — license terms.

## Best practices

- Copy what you need OUT of this folder into your project; never point production pages at files in here.
- Never read or edit `*.min.js` / `*.min.css` — the readable source is in `_source/`, once populated.
- Copy component markup verbatim from the doc pages; don't invent or adapt it from memory.
- To upgrade: replace this folder's contents with the new release's (the declared `NDS_ROOT` path stays the same), then paste the upgrade prompt from the guide — your agent compares the bundle version banners, replaces the assets under `NDS_ASSETS`, and sweeps your pages per the CHANGELOG's "Migrating from" sections.
