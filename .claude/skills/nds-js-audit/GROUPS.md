# nds-js-audit — Group runs (read on demand)

Loaded from SKILL.md when `$1` is `@name` or a comma list. A group run is the single-file deep read on each related file, plus one **seams agent** that reads the joins between them: the contracts a single-file run cannot see, because each side looks correct alone. SKILL.md's contracts govern here (Response style, Auto-drive, the shared rule conventions); this file adds the group procedure and the group definitions.

---

## Procedure

1. **Resolve.** `@name` → the group's `Files` below. A comma list → each entry resolved as a filename, with no listed seams (the seams agent finds them). More than 6 files → Auto-drive pause point 5: print `N files, N+1 agents` and wait for a go.
2. **Mechanical half.** One run over the whole group: `node scripts/check-js-rules.mjs <files>` and `node scripts/check-js-rules.mjs --names <files>`.
3. **Inline greppable pass**, per file, exactly as single-file mode.
4. **Spawn in ONE message, all in the background:** one deep-read agent per file (the single-file brief template, SKILL.md Phase 3), plus the seams agent (brief below). While they run, do nothing that duplicates their reads.
5. **Triage before you accept.** Confirm each claimed defect in the code (read the cited lines), and rule out by-design behavior, before it goes in the report. A finding that changes behavior in a browser is real only once the old code fails the same check.
6. **Report** — one consolidated report (below).

## Seams agent brief

Self-contained; the agent has no audit context. Paste:

1. **Files** — the group's file list. "Read the parts of each file that touch another file in the list; you do not need to re-audit each file alone — per-file agents do that."
2. **Known seams** — the group's `Seams` list below, verbatim (none for a comma list).
3. **Seam kinds to check, in both directions:** events (one file dispatches, another listens) · direct calls (`NDS.X.method`, `el.ndsX`) · shared DOM state (a `data-*`, class or `NDS.state` token one writes and another reads) · order (the loader `components` array in `_js/nds-loader.js`, the `@bundles` lists in `_plugins/js_processor.rb`) · a base helper several files call.
4. **What to look for at each seam:** the two sides disagree today (a name, a value format, a detail field, a timing); one side assumes an order the other does not guarantee (an injected bundle lands in no fixed order — a call between two injected bundles needs the stub check); one side reports a state the other cannot restore (JSA-23 (c) across components); a queued event from one side acts on stale state in the other (JSA-24); an index from one side addresses the other's collection (JSA-17); two files derive the same facts and must agree (JSA-09 third trigger across files — also a JSD-05 candidate).
5. **Rules** — tag a finding with the catalog rule that fits (Read `.claude/skills/nds-js-audit/RULES-JSA.md` for the rows named above); a break no rule names takes the rule cell `SEAM`. Paste the three shared rule conventions from SKILL.md verbatim.
6. **Output contract** — a findings table `| Sev | Rule | Seam (a → b) | Finding → one-line fix | Type |`; every finding names the symbol on BOTH sides and a concrete failure (HIGH needs the scenario step by step). Then `Seams checked:` one line per known seam: `holds` / `changed: …` / `gone`. Then `New seams:` any confirmed seam the list lacks, in the list's format. No prose; a clean result is a real result.

**`SEAM` severity:** HIGH when wrong state reaches a public surface (a documented event, return value, `data-*` a consumer reads, or what the user sees); MEDIUM when a real trigger exists but the harm stays internal or needs an uncommon order; LOW for drift risk only (two copies that agree today). `Type:` follows the observable-change gate like any JSA finding.

## Report

Same template as SKILL.md Phase 4, with these differences:

- Header: `# Code Audit — @name (group: N files, {rule-group})`, or the comma list.
- Under the Summary: a `## Per-file results` table (`| File | Findings |`), and one line `Seams: N checked, M findings, K new`.
- `SEAM` findings sit in their severity section under `### seam: a ↔ b`, after the per-file blocks. Their fix runs as one slot (FIX.md).
- A changed, gone or new seam, and a file with no seam to the rest of its group, is a **bookkeeping** candidate for this file (EVOLVE.md: no quality bar, applied on the `evolve` go).

## Adding or changing a group

A group earns its place by its seams: every file needs a confirmed seam to at least one other file in it, or it belongs elsewhere. Format: `## @name`, a `Files:` line, a `Seams:` list anchored by symbol (never by line number), one line per seam, the joins a change is most likely to break first. Keep a group at 6 files or fewer where the seams allow. `nds-core.js` and `nds-loader.js` are never members (SKILL.md, Group resolution); name loader order as a seam instead.

---

## @forms

Files: nds-validation.js, nds-field.js, nds-typing.js, nds-formatted-input.js, nds-form.js, nds-checkbox.js, nds-radio.js, nds-switch.js, nds-otp.js, nds-password.js

Seams:
- formatted-input, form, switch, checkbox → field: register parts with `NDS.field.addType(name, part)`; field runs each part's `on` / `around` / `setupInput` / `create` / `refresh`. Form's `NDS.field.create(document.body)` in `init` is the first-paint pass. While the parts' `setupInput` run (`settingUp`), field's dispatcher skips every event: formatted-input's reshape of a stored value fires `input`, and form's status part would clear the status the page shipped. The DOM event still reaches a framework binding.
- form ↔ validation: form calls `NDS.validation.check` / `checkAll` / `getMessage` / `isOwned` / `rules`; `NDS.validation.onRule(fn)` makes form add one document listener per `rule.on`, re-checking only while `NDS.status.get(holder) !== ''`; `checkAll` returns `pending: true` while a rule's bundle is unloaded (`NDS.init.isPending`).
- checkbox, radio, otp → validation + form: `NDS.validation.addRule(selector, fn, {on, owns})`; checkbox and radio build `answer` through `NDS.validation.answerGroup(group, sel, check)`, which focuses the first enabled box; `validate` routes to `NDS.Form.validateField` with the same function the rule registers (checkbox, radio `answer`; otp `answerField`), so `validate(el)` and submit agree on a disabled group; checkbox uses `checkCount`, radio `isRequired`; otp and form share `NDS.Form.clearStatus`. Validation's native pass skips owned containers, and field skips the required stamp when `NDS.validation.isOwned(container)`; otp's rule passes `owns` for `.nds-otp-container`, so the native pass leaves its boxes to the group rule. A rule's `focus` decides disabled: `isDisabled(el, focus)` passes a field whose focus is disabled, so a group rule hands back an enabled box.
- password → form: form's password part strips Arabic letters on `input:capture` (the prototype setter, no event: the outer `input` carries the cleaned value to every binding; `messagedEvents` WeakSet) before NdsPassword's `check()` runs (formatted-input's `input` part does not check it: a password field is never a formatted one); password uses `NDS.field.onReset(form, fn, {signal})` and `NDS.status` on its rule chips.
- switch, otp → field: switch's `toggle()` calls `NDS.setValue`, and its `around.change` (`report`) runs `NDS.field.refresh(input, {validate:true})` and fires `nds:switch:change` for every change of the input, a header label's native toggle too; otp never refreshes and resyncs its hidden value through `NDS.field.onReset`, after `clearStaleStatus(group)`. Switch's track press asks `NDS.field.isActive(input)` before the `active` state. Field's `create` sweep reaches the input in `.nds-switch-toggle` (as in the slider track), so `sync` copies its disabled, readonly and required to the container; a switch input is no field's own, so form's status part `input` never sees it and `refresh(…, {validate:true})` runs `clearUnruledGroup` instead.
- formatted-input → typing: `stampIdentifier` lays a phone, an IBAN or a `.nds-formatted` field out with `NDS.typing.group(text, caret, format)` (format from `getGroupFormat`: the picked country's `data-format` through `getPhoneSetup(input).source`, `getIbanFormat`, or the container's `data-format`). `shapeSlots` retries with every `0Aa` slot as `*` when `dropped` holds characters the edit did not type; `checkFilled` reads `group()`'s `open` and `dropped`. `group()` consumes a format's fixed letters and digits (`REF-` in `REF-0000`) without filling or dropping; the slot alphabet is typing's `SLOTS`, and formatted keeps two partial copies that must follow it (`formatPhone`'s room `/[^0A*]/`, `isFormatName`'s `[b-z]`); the formatted part's `beforeinput` runs a `dry` stamp first and lets the browser insert when the shape holds, else `preventDefault` + `NDS.setValue(…, {change:false})`. The `formdata:capture` part strips the groups and puts the code first: the picked item's `data-value`, or the hidden input in `.nds-prefix` (`getPhoneSetup`); `reportPhone` fires `nds:phone:change`.
- typing → form: `addTypingListeners` writes through `NDS.setValue(input, value, {change:false})` with no `inputType`, so its own `input` handler skips the write while form's field states still hear it (its end-of-value shaping inside that handler writes through the prototype setter, no event, so a React binding sees it); it sets `inputmode="decimal"`, never `numeric`, because form's digits part blocks every non-digit under `numeric`. A page may still write `numeric` itself: typing's mid-value `beforeinput` prevents and writes, and the digits part returns on `defaultPrevented`, so an Arabic digit goes in once. Its callers sit in other groups: date-picker (@dates) and time-picker (@menus) through `compile` + `addTypingListeners`.
- formatted-input → dropmenu (in @menus): a phone's country picker is the `.nds-dropmenu[data-select-name]` in its control; `getPickedItem` finds the picked item by the value in Dropmenu's hidden input, and before Dropmenu builds that input, Dropmenu's own first pick (`data-select-value` beats `selected`, and a value no item holds falls back to `selected`; `setSelection` never updates `data-select-value`). The item's `data-value` is the code (`readDialCode`) and holds its `data-format` (`getPhoneSetup(input).source`); a fixed code is the hidden input in the prefix. It re-stamps on `nds:dropmenu:select`, and a full number of another listed country (a paste, or the page's own value at setup, before the loader reaches Dropmenu) builds the picker with `NDS.Dropmenu.create` and calls `setSelection(item)` with `pickingCountry` set, so that select event does not re-stamp the old value.
- formatted-input → form digits part: the formatted part registers first, so its `beforeinput` runs before form's numeric tail, which skips a non-composing input whose container is `.nds-formatted`, by class. Not by `defaultPrevented`: the in-shape fast path inserts without it.
- order: main lists validation, field, typing, formatted-input, form, then checkbox / radio / switch / otp: at eval time checkbox calls `NDS.validation` and `NDS.field`, radio and otp `NDS.validation`, switch `NDS.field`; all call `NDS.Form` only when called. Password rides delegated and needs only `NDS.field`; its loader entry carries `rule: 'loaded'`, so `checkAll` holds a submit until its bundle lands (not `true`: a field with no chips and no match never builds `ndsPassword`).
- otp ↔ form digits part: both handle `beforeinput` on one OTP box (`inputmode="numeric"`). OTP's own handler, on the box, runs first: it `preventDefault`s and spreads a paste, and form's document handler returns on `defaultPrevented`. That guard, not `maxlength="1"`, keeps an Arabic paste whose first digit the box already holds from going in twice (two `nds:otp:complete`). OTP's group must be `.nds-form-group` (banner Requires): `NDS.Form`'s status host and OTP's rule selector both need it.
- typing → date-picker / time-picker → form: typing's synthetic blur `change` lets the picker stamp validity before form's `focusout` (`validateInput`) reads it, since `blur` precedes `focusout`.
- form's number part → form's status part: part order is behaviour. The number part's `focusout` clamps and sets the range error, then adds the event to `messagedEvents`, so the later-registered status part's `focusout` leaves the message up (the password strip uses the same set for `input`).
- form `setState(el, 'required', false)` ↔ validation `isRequired`: `data-required` and `.nds-required` are one mark; setState removes both. It also sets or removes `aria-required` on every non-radio input (an owned one too, as field's `setupInput` announces it), and field's `sync` moves `aria-required` with `data-required`.
- validation `checkAll` pending ↔ password (loader `rule: 'loaded'`): a pending field holds the submit when it is required or its own input holds a value, so an optional password's chips still check typed text.
- switch → checkbox rule: a `.nds-form-group[data-required|data-min-checked|data-max-checked]` of switches is answered by checkbox's rule (`input[type="checkbox"]`); there is no switch rule.
- reset order: form-level reset listeners (Dropmenu, Otp, Password through `NDS.field.onReset(form)`) run before the document-level field dispatcher, so their restored values are in place when `field.refresh(form)` runs; an `onReset(document)` registered later restores after it.
- field readonly → formatted-input phone picker: form's CSS gives the action slot back its pointer events under readonly (`--_action-events`), so field's `readonly` and `disabled` toggles disable the country picker's trigger (`PICKER`, `.nds-form-action.nds-dropmenu[data-select-name] > .nds-dropmenu-trigger`): it changes the submitted value.
- formatted-input `setCustomValidity` ↔ validation `getMessage`: a custom error shows ahead of a pattern's and `data-error-message`. Formatted's `setOwnMessage` writes every message it owns (plate, "Incomplete value" from `checkFilled`, a named format's check, IBAN, national ID) and its `ownMessages` WeakMap clears only those, since a barred input reports no `validationMessage`.
- field disabled toggle ↔ field `sync`: leaving `disabled` keeps what a scope around still holds (`input.closest(DISABLED)`), and `sync` never copies a disable a scope around the container holds onto the container; an option kept disabled inside a disabled group carries `data-state="disabled"` on its own container. Readonly is copied: the readonly toggle adds and removes it on every `.nds-form-container` in the scope, whichever of markup or a script set it, because the date, time and select pickers read it from the container.
- form `statusManager.set` / `clear` → field: `NDS.field.findOwnInput` places `aria-invalid` / `aria-describedby` (a group's first enabled input, the one `answerGroup` focuses); `findOwnControl` places the feedback row and the loading slot.
- otp hidden carrier → form recheck: `syncHidden`'s `change` re-checks a required OTP group through the checkbox / radio rules' `on: ['change']` (the shared `.nds-form-group[data-required]` selector), although OTP's rule lists no `on`.
- formatted `pickCountry` → Dropmenu `nds:dropmenu:select` → form `syncShownMessages` (Dropmenu's rule `on`): a document listener outside field's dispatcher, so it returns on `NDS.field.isSettingUp()`.
- form status part `clearUnruledGroup` (on `input`, and on a `refresh` with `validate`) → checkbox / radio / otp rules: a group with none of `data-min-checked`, `data-max-checked`, `NDS.validation.isRequired` counts as having no rule and drops its message. A third hand copy of the rules' selectors: a new rule attribute must land in all three.
- validation `isOwned` → loader `NDS.init.isOwned` (registry `owns`), read by field `setupInput` / `sync` and `Form.setState('required')`.
- form `validateForm` ↔ validation `checkAll` pending: the fields that fail while `NDS.init.isPending` (read before `NDS.init.mount(form)`) go in `waitedOn`; the next submit clears each one its result no longer fails, since a native-pass field never lands in `passed`.
- form clear and autofill parts → `NDS.field.refresh` → formatted `refresh` re-stamp, which may pick a country (form's refresh Gotcha names it).
- core `NDS.setValue` → field `click:capture`: a checkbox or switch write clicks the box; field cancels that click on a readonly box and `setValue` falls through to a plain write, so `Checkbox.setValue` / `Switch.setValue` write a readonly box while Switch's `toggle()` refuses readonly.
- validation `findOwnField` ↔ field `findOwnInput`: two copies of a container's own input; the native pass checks one, `statusManager` puts `aria-invalid` / `aria-describedby` on the other. Validation keeps its copy on purpose (its comment: `NDS.findOwnParts` would give a group one).

## @menus

Files: nds-dropmenu.js, nds-custom-select.js, nds-multiselect.js, nds-taginput.js, nds-autocomplete.js, nds-time-picker.js

Seams:
- custom-select → dropmenu: stamps `nds-dropmenu-trigger` / `nds-dropmenu-item`, then `NDS.Dropmenu.create(formControl, {menu, menuClass:'nds-select-menu'})` (consumed by Dropmenu's `stampField`); mirrors `nds:dropmenu:opened` / `closed` into the `open` state on its container; teardown calls `NDS.Dropmenu.destroy(formControl)`.
- multiselect → dropmenu: writes `data-anchor="start"` only when absent; creates the dropmenu only when `!ndsDropmenu`, and `_ownDropmenu` decides whether its `destroy()` destroys it; reads `NDS.state.has(dropmenu, 'open')` and calls `ndsDropmenu.close()`. Loader: Dropmenu before Multiselect.
- autocomplete → dropmenu: `NDS.Dropmenu.create(formControl, {click:false})`; listens to `nds:dropmenu:opened` / `closed`; picks through its own delegated `.nds-dropmenu-item` click, not `nds:dropmenu:select`.
- autocomplete → taginput: a taginput with `data-url` is also an autocomplete (`.nds-form-container[data-url]`, loader `rule:'loaded'`) on the same input; `nds:autocomplete:select` (`detail.text`) → taginput `addTag`; taginput's Enter / blur reads `NDS.state.has(formControl, 'open')` and `aria-activedescendant`; autocomplete's validation rule returns null for `.nds-taginput`. Taginput is main, autocomplete extras: taginput only listens.
- time-picker → custom-select: `NDS.CustomSelect.init()` synchronously, then `create` / `setValue` / `clear` / `destroy` per unit; listens to `nds:custom-select:change` on each unit's `.nds-form-control`.
- dropmenu template arming: `armTemplateDropmenu` / `stampMenuTemplate` call `NDS.init.refresh(menu)`, so multiselect content inside a template menu starts.

## @popups

Files: nds-popup.js, nds-dropmenu.js, nds-tooltip.js

Seams:
- dropmenu, tooltip → popup (base): `NDS.popup.getSpace(trigger, popup, opts)`; both read `popupRect` / `triggerRect` / `box` / `topEdge` / `spaceBelow` and recompute the space above from `triggerRect`, because `topEdge` is the unclamped visible top. Dropmenu passes `respectNav: false` inside a modal (`_respectNav`). Bundle: popup in main before dropmenu; tooltip rides delegated.
- dropmenu, tooltip → popup, the anchor: `setPosition(el, top, left, trigger)` returns true when anchored; each keeps it in `_anchored` and calls `clearPosition(el, trigger)` on close only when true. Dropmenu passes a `null` anchor once one was refused (`_anchored === false`).
- dropmenu ↔ tooltip, one trigger: a trigger that is both (the topbar theme button, `.nds-dropmenu-trigger.nds-tooltip`) gets one `anchor-name` from `anchorNames`; `anchorUsers` keeps it until the last popup on it clears, so the tooltip closing on a click leaves the menu anchored.
- popup → main-nav (in @nav): `getSpace` makes `.nds-main-nav`'s bottom + `navGap` the top edge only for a trigger below the nav and not inside it.
- dropmenu, tooltip → core `NDS.setTopLayer`: the open popup is in the top layer; `setPosition` measures and corrects against the containing block that gives it.

## @dates

Files: nds-date.js, nds-date-picker.js, nds-clock.js, nds-calendar.js

Seams:
- date → date-picker: `NDS.Date.format` / `parse` / `getToday` / `getCalendar` / `getFormat` / `getMonthNames` / `getWeekdayNames` / `getWeekStart` / `toParts` / `fromParts` / `getMonthLength`; the grid offset and weekday header follow `getWeekStart(container)`; `data-calendar` and `data-date-format` read through `getFormat` / `getCalendar`. Date is main ("right after core"), the picker extras: it reads `NDS.Date` synchronously.
- date → clock: `NDS.Date.format` (the zone's hour and minute) and `NDS.Date.site.timeZone` (`<html data-timezone>`); both skip a band-hidden element through core's `NDS.isBandHidden`. Today is in date itself: `time[data-date-today]` gets its `datetime` in `fill`, and one midnight timer re-fills it.
- date → calendar: `NDS.Date.readDay` (each event's first `time[datetime]`), `getWeekStart` / `getStartOfWeek` (the week, and the month's first row), `toParts` / `fromParts` / `getMonthLength` (the month, in the calendar's calendar), `format` / `getWeekdayNames` / `getCalendar` / `getToday` (title, day buttons, spoken labels). Both are main, date listed first; the calendar's `data-date` / `data-day` round-trip through `format(…, {format:'YYYY-MM-DD'})` and `readDay`.
- date → every caller: `getCalendar` returns the raw `data-calendar`; `toIntlCalendar` turns a name Intl throws on (1.x's `gregorian`) into gregory with a warning, so no caller passes a calendar name to `Intl` itself. Calendar names its day buttons from the shown grid's first day (`getDay()`), never a live `getWeekStart`.
- calendar → filter (in @lists): a Filter on the same list writes `data-filtered`; calendar's `onAttributeChange('.nds-calendar-events > li', ['data-filtered'])` re-runs `_sync`, and the empty state and the announced count skip filtered events; the day buttons' dots and counts include them (owner call 2026-10-27: the dot marks a day that has events). Filter is delegated, so the first sync counts every event.
- calendar ↔ filter, the address: both write `location.search` through `NDS.writeUrlParams`. Calendar's `_writeParam` owns `?date=` (`data-date-param`); Filter's `syncUrlParams` and `_rollbackApplied` touch only `_getUrlKeys()`, so a week moved during an AJAX request survives a failed one.
- date ↔ calendar, the Date Tile: `NDS.Date.fill` sets the `textContent` of a `<time data-calendar|data-date-format>` that is not a `.nds-date-tile`; calendar's `_fillTiles` writes the `.nds-date-tile-*` spans inside an event's tile, and `fill` skips a tile's whole text, so a tile may carry its own `data-calendar`.
- loader: the `Date` entry is `critical:true` with `refresh: root => NDS.Date.fill(root)`; `Calendar` is `critical:true` (it stamps the grid columns before the reveal).
- date-picker, calendar → `NDS.Date` names, the language: each resolves its own. The picker's `getLanguage` reads `data-lang`, then the input's own `lang`, then the page (`NDS.i18n.resolveLang`, documented); calendar's `getLang` reads the nearest `[lang]`. They differ inside a `lang` wrapper.
- date, the pack: `format: 'long'` reads `long_format` from section `date`; `addLangListeners` (armed from `fill()`, so a view the loader's `refresh` mounts gets it) re-fills every `<time>` on a change of `<html lang>`, after `strings.load()` when the pack is not ready.
- clock ↔ date, the turn: Clock's `scheduleTick` and Date's `scheduleMidnight` read the site's wall time the same way (`NDS.Date.format` with `timeZone: NDS.Date.site.timeZone`, `hourCycle: 'h23'`) and fire on the exact boundary (`- now.getMilliseconds()`), so Today and the clock turn over together; both catch up on `visibilitychange`.
- date-picker → filter (in @lists): `_syncValueInputs` writes each `.nds-date-value` through `NDS.Date.format` in that input's own `data-date-format` and `data-calendar`; Filter's date group reads `YYYY-MM-DD` Gregorian from it.

## @lists

Files: nds-filter.js, nds-pagination.js, nds-sort.js, nds-table.js, nds-selection.js, nds-export.js

Seams:
- filter → pagination: Filter writes `data-filtered` (`_applyItem`), Pagination's `getPagedItems` skips it; Filter's `_syncPagination` calls `NDS.Pagination.refresh(content, {keepPage})`. Loader: Filter "MUST stay before Pagination".
- filter → sort: `NDS.Sort.create(target, {items, reorderIn, triggers, accessor, urlSync, onChange})`, whose `onChange` ends in `_syncPagination` + the filter event, except under `_refreshing` / `_resetting`; Sort dedups through `root.ndsSort`, and its own scan skips a claimed list. Loader: Sort after Filter and Tables.
- filter `refresh()` → sort `refresh()`: under `_refreshing`, `_resyncSort` (a new engine replays a URL sort) then `this.sort?.refresh()` put new rows in the sort; `onChange` only takes `orderedItems`, and `syncFilters` pages with `keepPage` and reports once.
- filter `reset()` → sort `reset()`: items are shown first, then `clear()` resets the sort under `_resetting`; `reset()` fires one `nds:filter:change` after `nds:filter:reset`.
- filter `_renderAjaxResponse` → sort: the swapped container gets a new engine through `_resyncSort`, whose `init` replays a URL sort through `onChange`; it runs under `_refreshing`, so the request reports once and the `_syncPagination` after it pages to 1. Any new non-user path into `onChange` needs the same guard.
- filter ↔ sort, the URL: Filter's `urlSync` uses fixed `sort` / `order`. `_readUrlParams` skips a group named `sort` or `order` when `[data-sort]` exists; `_getUrlKeys` does not, so a group with that name collides with Sort's keys. A form-mode picker (`_getPickers`, `data-select-name`) named `sort` or `order` collides the same way, in `_getUrlKeys` and `_readPickerParams` (owner call: who owns the name).
- sort (markup) → pagination: core's DOM bus reports a reorder as a move, so Pagination's `onDomAdd` / `onDomRemove` watchers never see a sort. Sort's markup `init()` passes an `onChange` that calls `NDS.Pagination.refresh(list.closest('.nds-paged-content'), {keepPage: !!list.ndsSort?._refreshing})`; a consumer's own `create()` must do the same.
- table → sort, pagination, selection: `_setupSort` → `NDS.Sort.create(table, {…, a11y:'sort'})`, whose `onChange` runs `repairSubPairing` then `NDS.Pagination.refresh`; `_setupSelectAll` stamps `data-selection-target` and calls `NDS.Selection.init()` + `refresh(tbody)`.
- table sort ↔ `NDS.init.refresh(tbody)`: the loader's `Table` entry has no `refresh` hook on purpose (a server-sorted page would re-order by cell text), and `NDS.Sort.refresh` re-sorts only `hasMarkupTriggers` engines; so added rows reach Pagination and Selection through the DOM bus but stay unsorted under a sorted `<th>`. Table's `onChange` pages without `keepPage`.
- table (Reorder) → sort: `placeRow` moves rows that Sort's `_originalOrder` snapshot (taken at `init()`) never learns of, and a move leaves `aria-sort` / `sorted-*` on the `<th>`; so a sort's 3rd click or `reset()` undoes the hand order with no `nds:table:order-change`. The banner and `table.md` forbid sort buttons on a reorder table.
- table (Reorder) → pagination, filter: `placeRow` re-pages nothing (the DOM bus reports a move as neither add nor remove), so a step across a paged-out or `data-filtered` row leaves Pagination's per-item `hidden` stale; `getOrderRows` (`NDS.findOwnItems`) counts filtered rows that Export and `getPagedItems` skip. The banner and `table.md` forbid Pagination and Filter on a reorder table.
- sort, pagination, filter, table → core `NDS.announce`: one shared polite region, last call in a tick wins. Sort's `_announceSort` runs after `_handleTrigger`, so it replaces Pagination's record-slot announce on a sort that resets the page; Filter's `_announceCount` stays silent on a sort (count unchanged).
- selection ← filter, pagination: `getScope` reads `data-filtered` and Pagination's `item.hidden`, resynced through `NDS.onAttributeChange` on `data-filtered` and on `.nds-page-item` `hidden`. Loader: Selection recounts before Filter.
- export → selection, filter: reads `NDS.Selection.isSelected(row)` behind the `__ndsStub` check (extras and delegated land in no fixed order) and calls `NDS.Selection.init()` at its own init; excludes `data-filtered` rows and ignores `hidden`, so every page exports.
- selection count ↔ export `collect`: two derivations of "the selected rows". Selection's count (`sync`, `getSelected`) includes `data-filtered` picks; Export's adapters drop them before `isSelected` (on purpose, 19f4e88a). Selection's banner and `selection.md` say so; a doc claiming they match is the drift to catch.
- pagination `refresh(content, {keepPage})`: the one entry for Filter, Table, Sort's markup wiring and its own `onDomAdd` / `onDomRemove('.nds-page-item')` watchers. `findContentNav` (content → nav) must agree with `findNavContent` (nav → content): the adjacency fallback prefers the nav whose `findNavContent` is this container.

## @dialogs

Files: nds-dialog.js, nds-modal.js, nds-panel.js, nds-backdrop.js

Seams:
- modal, panel → dialog (base): `NDS.dialog.show(el, signal)` / `close` / `onOutside` / `hideMenus` / `getTop`. Bundle: dialog listed before modal and panel in delegated.
- modal ↔ panel Escape: Modal's `handleEscape` calls `preventDefault()` and closes only when `getTop() === modal`; Panel's keydown returns on `e.defaultPrevented || !isTop(panel)`.
- panel stacking: `opensModal(panel)` decides modal for both the open path and the swap — `data-panel-modal`, or a user-opened panel while `NDS.dialog.getTop()` is set; the swap skips every panel in `modalPanels`; a plain panel's outside click skips `.nds-modal, .nds-backdrop, [data-modal-target]`.
- panel ← modal fade: `openPanel` / `isTop` read `NDS.dialog.getTop()`, which still returns a modal for its whole fade (Modal's `close()` clears `activeModal` first), so a panel opened in that window goes modal. By design (owner call 2026-12-21): a modal still on screen counts as open, so the panel follows the banner's "opens modal too" rule.
- dialog → backdrop: `setBackdropUnder` toggles `data-nds-under` on the `.nds-backdrop` element that Backdrop's `show()` builds, only on the first `show()` and only on an element that exists then: a backdrop built later while a dialog is open gets no stamp. Dialog also writes `data-nds-modal` / `data-nds-under` that CSS reads.
- backdrop ↔ dialog, the `NDS.scrollLock` counter: Backdrop locks from its `showTimer` and unlocks in `hide()`; dialog locks on the first `show()` and unlocks on the last `close()`. A lock either side leaks blocks the other's final unlock.
- backdrop ↔ modal, panel Escape: all are document keydown listeners in registration order, and Backdrop's (registered when its owner shows) can run first. Backdrop's `handleEscape` yields on `e.defaultPrevented` or while a `dialog[data-nds-modal]` exists — dialog's stamp read from the DOM, since Backdrop ships in main and may not call delegated `NDS.dialog`. Backdrop never calls `preventDefault`.
- dialog → backdrop clicks: while a dialog is on top, `show()`'s capture `click` (`isAway`) swallows clicks on `.nds-backdrop`, so Backdrop's `onClick` cannot fire under a dialog.
- dialog `armSync` ← modal, panel `closing`: the post-slide `syncInert` skips a dialog stamped `closing`; Modal stamps it in `close()` and calls `NDS.dialog.close` only after its fade. A dialog re-opened during its fade re-arms the sync.
- dropmenu (in @menus/@popups) → dialog: `_respectNav` reads `dialog[data-nds-modal]` to tell whether its trigger sits in a modal dialog.

## @nav

Files: nds-main-nav.js, nds-sidemenu.js, nds-drawer.js, nds-toc.js

Seams:
- sidemenu → drawer: queries `.nds-drawer` / `.nds-drawer-list`, sets `--drawer-max-height`, and relies on Drawer for expand and collapse (the first open throws without `.nds-drawer`). Loader: Sidemenu then Drawer, both critical.
- toc ← main-nav: `_getNavOffset()` reads `.nds-main-nav` `offsetHeight` as the scroll-spy and click-scroll offset. Not `NDS.getStickyHeaderBottom()`: with the top bar in view that bottom is the pre-scroll edge, and a click lands below the nav once the bar scrolls away.
- main-nav, sidemenu → the shared Backdrop stack (outside the group): `show()` returns a handle; each passes it to `hide(handle)`, so the one that closes first releases only its own turn (a phone resize closes the side menu under an open nav drawer). Main-nav tracks `navBackdropOwner` / `navBackdropHandle` and passes its handle as `replace` for sibling flyouts, swapping its turn where it sits; sidemenu keeps `menuState.backdrop` and sets `preventScroll`.
- main-nav ← modal, panel (outside the group): `nds:modal:opened` and `nds:panel:opened` run `closeForOverlay` (closes the drawer, or clears `state.pendingAction` and runs `dropdown.closeAll()`); the same-page anchor click runs it too.
- toc → drawer: a TOC is `nav.nds-toc > .nds-drawer`. Drawer owns expand and collapse and runs `watchActive` over the TOC's `li[data-state]`; `markCurrent` skips `.nds-toc` (Toc owns `aria-current`). Toc's `_renderList` rewrites `.nds-drawer-list` after Drawer set it up, so built links get no `nds-menu-btn` and `data-search` counts the authored list. Loader: Drawer then Toc, both critical.
- sidemenu ← main-nav: `setupTopOffset` reads `.nds-main-nav` `offsetHeight` and `.nds-topbar`; `syncDrawerMaxHeight` reads `NDS.getStickyHeaderBottom()`.
- sidemenu → drawer search: `fold()` sends a synthetic Escape `keydown` to `.nds-drawer-search .nds-search-input` and relies on Drawer's Escape handler running `filter()` synchronously to restore the branches open before the search. The rail's capture click uses Drawer's toggle test (`.nds-btn:is(button, [href="#"])`).
