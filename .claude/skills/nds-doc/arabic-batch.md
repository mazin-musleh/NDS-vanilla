# Arabic pages in batches

## Running a batch (main session)
The owner approves each batch first: it costs about 116k tokens a page (measured 2026-12-31, 6 pages, 696k).

1. Pick 6 pages. Start one Opus agent per page, all at once. Give each the English path, the Arabic path, the base canon id, and any term that could clash with a finished page. Tell it to follow "Writing one page" below.
2. Merge `tmp/ar-batch/*.yml` into `_data/ar/options.yml`, skipping keys already there. Build once.
3. Check each page's facts against the English yourself, then fill `read:` with the values from the log.
4. One Sonnet agent reads all the pages' Arabic text and new option words at once, with `EDITORIAL.md` section 6 and never the English. Fix what matters.
5. Read the option panels in place, not as a word list: `python scripts/ar-option-panels.py tmp/ar-build`. A Sonnet agent reads that output and judges each label above its choices. A word that is wrong on one page only goes in that page's `options:`. Give the owner the list of what changed.
6. Open each page at 1280px and 375px: no console error, no sideways scroll, no raw Markdown.
7. Update the page list in `TODO.md`. Give the owner the links and the token count. Commit only after a yes.

**Opus writes every Arabic word, Sonnet only finds problems** (owner, 2026-12-31). A reader's rewrite is a hint: the main session, on Opus, writes the final line and checks it against the English. This covers option words and the descriptions in `_data/ar/catalog.yml` too.

A correction from the owner that fits every page goes into the rules below, in the same commit.

# Writing one page

You write ONE file, `ar/<same path as the English page>.md`, and one small file of option words. Touch nothing else. Do not build, commit, run git, spawn agents, or edit `_data/`, `TODO.md` or the English page. If you find a mistake in the English, report it.

## Read, in this order
1. The English page, for the facts.
2. `EDITORIAL.md`, section 6 only (Arabic). It is binding.
3. `ar/components/alert.md`: the newest page the owner approved. Match its tone, density and shape. For a page in `ui-shell/`, also `ar/ui-shell/main-nav.md`.
4. `_data/ar/options.yml`: the option words that exist, and the terms in use.
5. The component's source in `_js/` or `_sass/` when a behavior in the English is unclear. Never `.min.*` files.

## Shape
- Front matter as in the model page: `layout, title, hero_title, hero_description, breadcrumb, last_edit` (run `date '+%d/%m/%Y - %I:%M %p'`), then `read: {}` (left empty: the main session fills it). No `lang`, no `updated`. Title: the Arabic name of the component; when people know it better in English, add the English in brackets.
- `## العنوان {#overview}` starts a section; the id is the English section id without its prefix. Titles: نظرة عامة `#overview`، الكود `#markup`، طريقة العمل `#behavior`، المزايا `#features`، نصائح الاستخدام `#practices`، صفحات ذات صلة `#related`. Use only ids the English page has; if it has no behavior section, you may still add one.
- `### عنوان` inside a section is followed by a line `{: .nds-block-title}`.
- `{% en #canon-id %}` alone on a line pulls one demo with its options. The markup section holds ONLY the base canon pulls: no text under the title. The base canon is the one with `data-variants`, or the page's main canon.
- `{% en parts "عنوان عربي" %}` pulls a whole English section (use it for a parts table). `{% en api "المرجع التقني" %}` always comes right before the related section.
- Never write or copy a code sample. The hidden Variants section comes along by itself.
- Features: `- {icon} **عنوان:** نص`, one per line; keep the English card's hgi icon name without `hgi-`. A link in a card is `<a href="../../components/x">X</a>`: Markdown links do not render there.
- Links use the English path: `../../components/modal`. Another component keeps its English name; only this page's own subject gets its Arabic name. Template and example titles come from `_data/ar/catalog.yml`.

## Writing
- Write from the meaning, not line by line: read the English, then write what an Arabic writer would say to explain it. Start from the reader's situation, then what happens, then the class or attribute that does it, with the reason when it helps.
- Neutral voice: no «ك», no commands, no «نحن». Use «يمكن» with a verbal noun, or name who acts. No passive that reads as active without vowels. Avoid «يتم», «يقوم بـ», «من خلال», «بشكل».
- One idea leads to the next. General parts come before special ones; related parts sit together. Do not say a fact twice across sections: behavior explains, practices advise.
- Cut tiny details that stay in the pulled API tables. Keep every fact a developer acts on. You may leave out, but never add or change a fact.
- No section on right to left; a direction note goes beside its feature, only when it would surprise.
- «وليس» for "not X" after a comma, never a bare «لا»: «`2027-12-31T23:59`، وليس `2027-12-31`».
- A variant's name comes with its class the first time a section names it.
- Name an element by what the reader sees, not by the English word translated. Prefer everyday words.
- Do not write a sentence that opens with a class name, or a run of clipped notes.
- When done, reread the whole page without the English and fix each line an Arabic writer would not say. Then check each sentence against the English for facts.

## Option words
Write `tmp/ar-batch/<name>.yml` with a `# Component` line, then one `English: "عربي"` line for each word of the Variants table's Group and Option columns, and each `(hint: …)` text, that is NOT already in `_data/ar/options.yml`. Leave out `(default)`, `(hint: …)`, `(demo: …)`, `(any)` and other markers from the key. Quote a key that holds a colon, comma or quotes. A name says what the user sees. If an existing word there is wrong for this page, put `options: { Key: "عربي" }` in the page's front matter instead. No Variants table: write no file.

## Report back, short
The page path, terms you chose for the main parts (English → Arabic), facts you left out on purpose, and any mistake you found in the English. No summary of the text.
