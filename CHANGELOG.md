# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- **Table, Code** — While the end of a wide table or code block is out of view, a second sideways scrollbar stays in view, so a mouse user no longer scrolls down to find it. No markup change.

### Changed
- **Code** — A block with Show More no longer scrolls inside itself: the wheel moves the page, and the open block shows all its code. Set `--code-max-height` to keep the inner scroll.
- **Prose, Editor** — Headings from `h2` to `h6` are larger on small screens, so an `h4` no longer has the size of the text. Desktop sizes stay the same.
- **Prose, Editor** — An image or a figure has 32px of space above and below, up from 16px, so it stands apart from the text. The new `--prose-gap` sets the space between paragraphs, and images take twice that.
- **Dark mode** — Headings and titles are pure white, so they stand out more from the text (`--text-display`).

### Fixed
- **Helpers** — `nds-center` on a `figure` centers its image too, not only the caption.
- **Custom Select** — The description of a picked or hovered option is easier to read, in light and dark.
- **Code, Copy** — In Arabic, the copy button and the language tag say «الكود», the word the docs use.
- **Cookies** — The notice no longer says that browsing on means you accept: a visitor who has not chosen counts as declined. If you wrote your own panel, remove that sentence from it.
- **Cookies, Panel** — An open bottom panel, such as the cookie notice, no longer covers the control that has keyboard focus.
- **Date Picker** — The Arabic day name «الخميس» stays on one line in the calendar.
- **Drawer, Dropmenu, Pagination** — The search and page number fields they add have an `id`, so Chrome no longer lists an issue for them.
- **FAB** — A button with keyboard focus shows above the cookie notice.
- **Main Navigation** — While the phone menu or a dropdown is open, Tab stays in the navigation and no longer goes to the dimmed page behind it.
- **Numbers** — A counter reads the Arabic decimal and thousands marks, so `٩٨٫٦%` counts to `98.6%`.
- **Pagination** — When the "…" button shows the current page, a screen reader now reads its number, in English and Arabic.
- **Prose** — A divider inside a component, such as a Dropmenu, keeps the spacing its component or parent sets.
- **Swiper** — Tab stops only at the slides on screen and once at the dots, so a keyboard user gets past a long row quickly. The arrow keys move the row, and a screen reader still finds every slide. A control that gets focus in a partly hidden slide brings the whole slide into view.
- **Table** — In Safari before 16.4 and Firefox before 101, a table with `data-align` shows its text again.
- **Tags, Chips** — A tag or chip that is a link keeps its color and size when hovered, focused or visited.
- **Templates** — The 404 page title now says "Page not found", and its picture has an empty `alt`.
- **Tooltip** — A click on a text term with a hover tooltip shows the balloon at once. Before, a click during the wait canceled it. Enter and Space show it too.
- **Tooltip** — A screen reader now reads a text term with a hover tooltip as a button, reads its help once, and reads it again when a press opens the balloon. An icon button whose tooltip repeats its name is read once too, and a `title` that says more than the name is read before the balloon opens.

## [2.4.0] - 2026-12-26

### Added
- **Accessibility** — The panel has color filters for red and for blue color blindness, three strengths for each color blindness filter, text up to 200%, and a thick outline around the focused element. It can show your accessibility statement, a report link and a sign language button. A button after the skip link opens it.
- **Button** — `nds-levels` cuts the indicator bar into parts and lights some of them, for a button that steps through values.
- **Filter** — The search also finds words you give an item in `data-search-value`, and skips text you mark `data-filter-ignore`. It no longer cares about accents or Arabic spelling, such as ة and ه.
- **Core** — `NDS.onReducedMotion(fn)` calls your function each time reduced motion turns on.
- **Image Popup Viewer** — The open image shows its caption.
- **Trusted Types** — Components work on a site that enforces the browser's Trusted Types rule: see [Head](https://ndsvanilla.dev/ui-shell/head.html#trusted-types). The event theme packs do not support it.
- **Verify** — The check finds pages marked done that still have errors, parts that show nothing, sample content left from a canon, and data requests whose failure was never tested. It takes fewer pictures, and can check again only what failed.
- **NDS IQ v4.2** — Asked only to "update NDS", an agent now asks which: the template, the rules, or both. It reads a component's usage advice before it builds with it. See [NDS IQ](https://ndsvanilla.dev/guides/integration-quality.html).

### Changed
- **Accessibility** — Quick settings are named by what they do, tiles show their level in words, and Reset has no time limit.
- **Accordion** — Opening all items from code no longer scrolls the page.
- **Audit** — More long modals without Scroll more are found, and so are long panels. A new check, `table-align`, finds a column of tags or short numbers with no alignment.
- **Chart** — An option set to 0 now counts, such as square bar corners or no dots. Before, the default took its place.
- **Date Picker** — The calendar is wider, so the Arabic weekday names no longer run together.
- **Date Picker** — `year`, `month`, `daysInMonth` and `startOffset` in what `CalendarConfig.*.generateCalendarData()` returns are deprecated and go in v3. Use `firstDay` and `lastDay`.
- **Drawer** — The way to the current page stays open when a search is cleared.
- **Event themes** — The Foundation Day pack is now called Founding Day, the official English name. Its files and theme value keep their names.
- **Footer** — Spacing, headings and logos follow the DGA design. The canon drops the divider line above the bottom bar; a footer that keeps it still works.
- **Image Popup Viewer** — The arrows sit at the bottom, away from the middle of the image, and every button shows on any image.
- **Panel** — [Panel](https://ndsvanilla.dev/components/panel.html) has a Scroll more structure for long content, as Modal has.
- **Performance** — Pages answer a tap faster on phones, long lists filter and page with less work, and the swiper's countdown ring uses far less battery. The icon stylesheet is 44% smaller: 17 KB gzipped, down from 31 KB.
- **Side Menu** — Below 960px, opening a panel or the main navigation's drawer closes the side menu. The peek button follows the mouse only there.
- **Table of Contents** — A parent link in a written-out list shows medium weight. A list built from headings is empty when there are none to show.

### Fixed
- **Editor (security)** — The HTML cleaning is stricter: it now blocks crafted HTML with a `<form>` that could run a script when loaded or pasted. Affects 1.4.0 to 2.3.1. Clean what users send on your server too.
- **Accessibility** — In a Windows contrast theme, icons, checkboxes, charts and selected items show again.
- **Accessibility** — Colorblind mode moves red and green apart; before, it showed the page as a colorblind visitor sees it. Settings work on every page and reach modals, panels and the accessibility panel itself, which also works when the page is zoomed. Pause Motion stops videos that start later.
- **Accordion and Tabs** — Arrow keys step over disabled items, and browser shortcuts work on a heading or a tab. A long accordion title stays inside its header. A tab opened by a script scrolls into view.
- **Alert** — A button in an alert no longer sends the form around it. Closing with the keyboard gives focus back, and toasts at the same corner stack.
- **Audit and Verify** — Fewer false reports: forms on a layout element, your own CSS for names that are still right, and charts under an open dialog.
- **Autocomplete and Tag Input** — The menu no longer opens again after Escape or a pick. Enter or Tab right after the suggestions close adds the typed tag.
- **Breadcrumb** — In a form that wraps the page, Enter sends the form; before, it opened the menu of a long breadcrumb. An empty breadcrumb no longer stops the ones after it.
- **Browser support** — Pages adapt to the screen size again in Safari before 16.4 and Chrome before 104, and icons and hover colors show in browsers from 2022. Accordion and Pagination work in Firefox before 119.
- **Button** — Small and icon-only buttons keep their shape when a visitor enlarges the text.
- **Calendar** — A date and a view set together show the right week or month, a shared link opens on its own date, and the today mark moves on at midnight.
- **Chart** — Negative bars, zeros, charts with no values and numbers sent as text draw right. Whole numbers get no ticks between them.
- **Code** — A long block prints whole, and text highlighted again gets the right language and colors.
- **Cookies** — A refusal reaches the pages already open in other tabs. The panel no longer closes or changes while someone uses it, and the notice waits while a modal, a menu or the image viewer is open.
- **Cooldown, Empty and OTP** — They work on a page that had none when it loaded.
- **Copy** — A copy button copies what a form field holds now, and the right code in a block inside a tab. A disabled button copies nothing.
- **Core** — NDS starts in a sandboxed iframe. A reload with a modal or a drawer open keeps the scroll position, and a screen reader hears messages while a modal is open.
- **Countdown** — A countdown added late, moved or copied shows the right time and keeps running.
- **Date and Date Picker** — Arrow keys go to the next day at the edge of the grid and stop at the allowed dates. One typed day fills a range, a two-digit Hijri year reads as 14xx, and a date that does not exist stays as written.
- **Digital Stamp** — The address card shows the site's own domain; before, it could stay on `.gov.sa`.
- **Drawer** — A closed parent opens when the current page moves inside it, and the slide no longer jumps.
- **Dropmenu** — The keyboard works in a menu whose items load on the first open and in a field that opens its own menu.
- **Editor** — Text in a link keeps its formatting, a read-only editor takes no paste or cut, and an empty heading or list no longer counts as an answer.
- **Expandable** — A box no longer stops Enter from sending the form. A link, the Tab key or a search that reaches hidden text opens the box, and print shows all of it.
- **Export** — A long file name keeps its full date.
- **FAB** — It no longer stays hidden on a short page, comes back when the Tab key reaches it, and follows an open panel.
- **Feedback** — Dismissing one message no longer hides the block around it or the message of the field beside it. A screen reader reads a `critical` message at once.
- **File Upload** — A file is never sent twice, a disabled field takes no changes, and a file that fails a check takes no place in the limit.
- **Filter** — A row menu no longer makes every row match the search. Reset clears a field's error too, a menu with Apply drops ticks that were not applied, and sub-rows stay under their row.
- **Form** — A field shows one message at a time, and an optional field is no longer read out as required. An empty required phone field shows its error.
- **Formatted Input** — A phone number typed with its country code no longer sends the code twice, and typing in a full field no longer pushes out the last character. An IBAN pasted with its label is read in full.
- **Grid** — A divided grid finds its last row when the items of a row have different heights.
- **Header** — An over-hero header stays solid when a modal, a panel or the side menu opens over a scrolled page.
- **Hero** — A missing or failed video no longer stops the slider or the other videos. Lighthouse no longer reports the hero images as having no width and height.
- **Image Popup Viewer and Stepper** — The viewer closes only its own overlay, and a stepper counts only its own steps.
- **Link** — In Safari, the external icon no longer has a line above and below it. A link that holds only an SVG or a `<picture>` gets no icon, a link with text above an image gets it beside the text, and app links are left alone.
- **Loader** — A script file that failed and loads later starts its components, and a form no longer stays at "Still loading". A page with `data-no-init-all` shows its content. A view removed while it starts no longer stays in memory.
- **Main Navigation** — After quick taps, the page no longer stays dimmed or locked with nothing open. Links to a section of the same page work from an open drawer. The site name is no longer cut on a phone with large text, and the menus and tooltips show whole in Safari 16.
- **Modal and Panel** — One Escape closes one layer, a quick close no longer leaves the page locked, and closing gives focus back only when the user has not moved on.
- **Multiselect** — The search shows "No results" again after the options are rebuilt.
- **Numbers** — On Arabic pages, a minus or plus sign stays on the left of its number, in Slider and Weather too. A counter keeps the space before its unit, counts right between negative values, and prints its end value.
- **Page Layout** — With `nds-stripe`, a hidden section no longer counts.
- **Pagination** — The menu behind the three dots lists every page, and a page set from code shows its items.
- **Password** — The confirm field drops its mismatch error when the user corrects the first password.
- **Print** — A target in a modal, a panel, a box that scrolls or a closed tab prints whole; from a modal, the sheet was gray and empty.
- **Progress** — An indicator nobody scrolled to prints with its value.
- **Rating** — The keyboard reaches the stars of the vote menu. The score follows a value your code writes, and a disabled group turns the stars off.
- **Scroll More** — The button appears when content arrives late, and leaves the tabs and the main navigation as soon as everything fits.
- **Session Timeout** — A click after the computer slept past the deadline ends the session; before, it could start a new one. Back to an ended page no longer signs out a newer sign-in, and Stay signed in works in the last moment too.
- **Share** — A page opened in the share popup can no longer change the address of your page. A menu opened again stays open, and Device Share sends mail and phone links.
- **Side Info** — The column keeps its place when the hero changes or content appears above it. In Chrome, content that grows pushes the footer down. The strip on small screens sticks again after the phone turns back.
- **Side Menu** — The list keeps the right height when the top bar opens, and a rail keeps the group of the current page open.
- **Slider** — In Safari, a range thumb stops at the other one; before, it pushed it along. An error clears when the user moves the thumb, and a slider disabled later locks.
- **Sort** — New rows no longer take the focus from the others or close their menus, and an open sub-row stays with its row.
- **Stepper** — A step your code asks for before the script loads shows, and Back works at once after the number of steps gets smaller.
- **Swiper** — Quick clicks on the arrows all count, and the row keeps its slide when its size or direction changes. At the last slide, Tab goes on to the next control. A looping row in a form sends each field once. The dots are easier to press, and a row with one slide loads its image.
- **Switch** — A disabled switch shows the disabled look again.
- **Table of Contents** — The mark stays on the right link after a click and when the reader scrolls back up. Every heading is listed, links with an encoded Arabic address work, and an address with an `id` the script made opens at its heading.
- **Tables** — In Safari, a page with a long paged table opens fast: 961 rows took 23 seconds, now under 2.
- **Themes** — In Chrome 158, a second click on the dark mode toggle or a theme option could crash the tab. The user's choice holds after a reload on a page with its own theme, and one theme no longer leaves its colors in the next.
- **Time Picker** — The hour, minute and second boxes show their full words, and AM and PM are no longer cut off on a phone.
- **Top Bar** — A button of your own closes an open expander too. A panel or a modal opened from an expander takes its own clicks and Escape. The buttons stay on screen with large text.
- **Tooltip** — Escape closes the balloon only, not the modal or menu around it, and the balloon no longer covers its trigger's open menu.
- **User Feedback** — Inside a form that wraps the page, Submit sends the data; before, it showed success and sent nothing. Close clears every field and error.
- **Values set early** — Date Picker, Time Picker and Editor keep a value your code sets before their script loads.
- **Voice Input** — Text typed while the mic is open stays, and the mic closes when focus leaves its button or the page is hidden.
- **Weather** — A failed refresh keeps the last reading for up to an hour; before, it hid the item. The weather is fresh when the user comes back to the tab.

### Documentation
- **Card** — [Card](https://ndsvanilla.dev/components/card.html) says to show statistic cards in fours, and how to set the grid for three.
- **Console and Manage Records examples** — The columns of tags are centered, like the status.
- **Export** — [Selection](https://ndsvanilla.dev/components/selection.html) says that Export sends only the selected items that the filter shows.
- **Init** — [Init](https://ndsvanilla.dev/core/init.html) names the eight components that keep their init marker after `destroy()`.
- **Link** — [Link](https://ndsvanilla.dev/components/link.html) says to write `target="_blank"` yourself on a link that holds only an icon or an image.
- **NDS-INDEX.md** — Says that the cookie panel opens by itself, and to ask for the digital stamp's real number and link.
- **Swiper** — [Swiper](https://ndsvanilla.dev/components/swiper.html) says to write `--peek` in pixels, not in percent.
- **Tables** — [Tables](https://ndsvanilla.dev/components/table.html) says to align a column to the end only when its amounts share one unit, and to center a column that mixes units.
- **Tooltip** — [Tooltip](https://ndsvanilla.dev/components/tooltip.html) no longer says that the open balloon moves to `<body>`. It stays inside its `.nds-tooltip`.

### Migrating from v2.3.1
- Replace the runtime: copy `_site/assets/` over your assets folder.
- **Switch** — A single switch marked required on its field, with `data-required` or `nds-required`, now blocks submit until it is on. If off is a valid answer, remove the mark.
- **Formatted Input** — A phone field with a code now fails a full number of a country it does not take, such as `+44 7911 123456` in a `+966` field. In `nds:phone:change`, `value` is then the number as written, and `countryCode` and `nationalNumber` are `null`. To take the country, add it to the field's country picker. A Saudi IBAN that does not have 24 characters always fails, in an `iban` field and in `NDS.FormattedInput.isIban()`.
- **Loader** — `NDS.init.destroy(null)` does nothing and returns `0`; before, it released every component on the page. To release the whole page, call `NDS.init.destroy()` with no argument.
- **Editor, Table of Contents and Tabs** — `data-nds-*-initialized` stays after `destroy()`. To check that one is live, read `el.ndsEditor`, `el.ndsToc` or `el.ndsTabs`.
- **Copy** — `data-copy-target` on a `textarea` now copies the current text, not the text in the markup, and on a `select` the selected options, not all of them. To copy something else, write it in `data-copy`.
- **Side Menu** — A rail needs a `nav.nds-drawer` inside it. Without one, it now stops at setup.
- **Alert** — Action buttons no longer have `data-action-index`. If your code selects by it, use the action's `onClick`.
- **Accordion and Tabs** — If your code tracks both `click` and `keydown` on a heading or a tab, count one of them: a key press now sends a `click` too.
- **Sort** — If your code reads `orderedItems` on a table with sub-rows, it now gets the main rows only. A sub-row is the `tr.nds-sub` right after its row.
- **Rating** — A disabled rating no longer posts its score: its hidden input is disabled too. `isDisabled()` is `true` inside a disabled group or fieldset. Without `data-rating`, the score starts at the hidden input's value, not at 0. On a rating with no group, the `rating` in what `validate()` returns is its score, not 0.
- **Slider** — A thumb held against the other fires `change` once, on release, with no extra `input` on each step. `NDS.Slider.destroy(null)` and `refresh(null)` do nothing; for every slider, call them with no argument. A move clears the status and message on the slider's field, as typing does in a text field: set yours again from an `input` listener if it must stay. The text of a negative value starts with an invisible left-to-right mark: read the number with `getValue()`, or `getValues()` for a range, not from the `<output>`.
- **User Feedback** — Submit no longer sends the reasons for the other answer, when the visitor ticked some and then switched. If your server guesses the answer from the reasons, give both answer buttons a `name`, such as `name="useful"`. If a widget sits in a `<div class="nds-form">` inside a page-wide `<form>` with an `action`, Submit now sends that form's data there; to stop it, cancel `nds:user-feedback:submit`.
- **Head** — If your pages have their own `data-theme` on `<html>`, copy the inline script again from the [Head](https://ndsvanilla.dev/ui-shell/head.html) page, so a dark page no longer flashes dark for a user who chose light. If your Content Security Policy lists the hash of that script, compute it again. Other sites can keep the script they have.
- **Themes** — The empty theme option now shows the site's own look: the `data-theme`, palette or `nds-theme-stylesheet` link the page came with. Before, it showed the DGA palette until a reload. If your code reads `nds-theme` from `localStorage`, it now holds only what the user chose, and `light` is a value too. A theme pick removes every other word from `data-theme` on `<html>`: put your own marks in another attribute.
- **Weather** — On an Arabic page, the text of a temperature below zero starts with an invisible left-to-right mark: remove it before you read the number.
- **Voice Input** — If a page dictates into a read-only field, remove `readonly`: the mic no longer opens for it. If two forms have a field with the same name, `data-voice-target` now fills the one in the button's form; to fill the other, use its `id`.
- **FAB** — `NDS.Fab.destroy()` removes a FAB that your script made; before, it stayed on screen. To use it again, pass the same element to `NDS.Fab.register()`. In Arabic, a horizontal group shows its first button on the right, and a count badge sits on the left corner.
- **Feedback** — `create()` with `position: 'before'` or `'after'` leaves `hidden` on the element beside the message; before, it removed it. To show that element, remove `hidden` in your code. If your code calls `dismiss()` twice, the second call no longer fires `nds:feedback:dismiss`.
- **Countdown** — An impossible date, such as `2027-02-31`, now logs a warning and does not start; before, it counted to 3 March. `nds:countdown:warn` no longer fires at zero, for a deadline that is already over: use `nds:countdown:end`.
- **Cookies** — If your `<head>` has the consent script, copy it again from [Cookies](https://ndsvanilla.dev/ui-shell/cookies.html), so it also reads a list of categories that an older version stored. `nds:cookies:consent` can now also fire when the visitor comes back to a page after a choice in another tab. `NDS.cookie.set()` writes a comma as it is, not as `%2C`: check any server code that reads the raw value.
- **Swiper** — `data-swiper-loop` and `data-swiper-autoplay` with `false`, `0`, `no` or `off` are now off; before, any value turned them on. For the default wait of 5000 ms, leave `data-swiper-autoplay` empty. If your code counts `nds:swiper:change`, it can now also come from a resize or from a move in a hidden swiper. If your own CSS or script changes the `.nds-progress-track` of the pause button's ring, set `--progress-color` and `--progress-track-color` instead: the swiper now draws that ring itself.
- **Expandable** — If your code listens to `nds:expandable:expanded` or reads `isExpanded`, note that a box whose content fits no longer opens, by `expand()` or with its group. A box also opens when a link leads to its hidden text. Copy the CSS and the JS together: the open and closed styles need both.
- **Table of Contents** — A click on a link now moves the focus to the heading, which has `tabindex="-1"` while it holds the focus. If your code reads `document.activeElement` after a click, expect the heading, not the link. `data-toc-levels` takes `h1` to `h6` only; it skips any other selector.
- **Numbers** — On an Arabic page, the text of a negative number starts with an invisible left-to-right mark: remove it before you read the number, or read it with `NDS.getCellText()`.
- **Link** — A link to another website that holds only an SVG, a `<picture>` or an `nds-icon` no longer gets `nds-external` and `target="_blank"`. To keep the new tab, write `target="_blank"` on the link.
- **Grid** — `NDS.Grid.destroy(null)` and `refresh(null)` do nothing; for every grid, call them with no argument.
- **Accessibility** — If your pages hold a copy of the accessibility panel, delete its `nds-accessibility-tile-bars` spans: the tile shows its levels on its indicator line.

## [2.3.1] - 2026-12-12

### Changed
- **Hero** — The shade behind an over-hero header is darker, so the bars read better over a bright photo.
- **Swiper** — On a slide with a video, the autoplay ring follows the video: it starts with the clip and waits while the video loads.

### Fixed
- **Hero** — When a hero video's file fails on a phone, the page no longer downloads the large desktop file too, and the button offers Play. A paused hero video keeps its frame when you scroll away and back, instead of going dark. Scrolling past a hero video's bottom no longer stutters in Chrome on Windows.
- **Header** — A dark over-hero header no longer flashes dark when you switch quickly between menus, and fades out again when the page scrolls back to the top.

## [2.3.0] - 2026-12-12

### Added
- **Hero** — Color backgrounds, as on a section; a home page hero with no photo of its own gets the gradient. A single hero with no slider, a silent hero video that plays only while on screen, and content in the middle.
- **Side Info** — Works beside a side menu, on a console too. The column moves under the content when its section is narrower than 900px. Below 960px, the side menu opens over the sticky strip, and the strip sticks under a side menu bar.
- **Feedback Icons** — A loading status: `data-status="loading"` turns the chip into a spinner, in a status section and a status card too.
- **Examples** — Console Form: a form in steps on a console, with the stepper in the side info.
- **Swiper** — `nds:swiper:pause` and `nds:swiper:play` events when autoplay pauses and plays again.
- **Header** — An over-hero header: the top bar and main navigation sit see-through over the hero at the top of the page, and turn solid when the page scrolls or a panel opens.

### Changed
- **Status Section** — An outline chip shows no ring.
- **Main Navigation** — A menu column title keeps one size on every screen.
- **Modal** — The guidance allows a modal for a few read-only details of an item.

### Fixed
- **Form Template** — The stepper card is white again, so its upcoming steps keep enough contrast in dark mode.

## [2.2.0] - 2026-12-01

### Added
- **Stepper** — Color options, as in the side menu: a primary, gradient or neutral background through `data-theme`.
- **Table** — Users can put the rows in their own order: they drag a row by its handle, or move it with the keyboard, and the other rows slide out of the way. A button turns the handles on and off, and an event gives the new order.
- **Icons** — A drag handle UI icon, `nds-hgi-drag-drop-vertical`.
- **Audit** — Two main navigation checks: `nav-pinned` warns when more than two actions are pinned, and `nav-actions-max` warns when the navigation has more than four actions, the most DGA compliance allows.
- **Audit** — A form check, `form-gap`: it warns when two fields stand less than 16px apart.

### Changed
- **Sort** — A screen reader hears the new order after each sort.
- **Stepper** — In dark mode, the current and upcoming circles are easier to see, and hover lightens them. On color, the steps to come are easier to read, and the circles have no white wash.

### Fixed
- **Main Navigation** — Links added after the page loads show the show-more button when they no longer fit. A current link, a current menu item and its dropdown's trigger look the same as in a drawer, and the trigger is marked by itself, as in a drawer.
- **Sign-in example** — The sign-up and dashboard links open the form and console pages.
- **Side Info** — A tinted card in the side column keeps its color. `nds-card` on the `aside` keeps the column width, not the full row.

### Documentation
- **Variants** — In the Tabs, Tooltip, Calendar and Chart builders, a chip that is on turns off when it is tapped again.
- **Card** — The gray color is named Gray, as the other colors are; `.nds-neutral` still works.

## [2.1.2] - 2026-11-27

### Added
- **Tabs** — Ctrl+F finds text in a closed panel and opens its tab.
- **Editor** — The toolbar is one Tab stop: the arrow keys, Home and End move between its buttons, and screen readers announce it as a toolbar.
- **Helpers** — `NDS.isComposing(e)` tells a key that an input method still owns, Safari included.
- **Accordion** — Ctrl+F finds text in a closed item and opens it.
- **Hidden** — `hidden="until-found"` works on any block element: Ctrl+F finds its text, and it leaves no empty strip.

### Fixed
- **Link** — The external link icon stays with the last word, instead of wrapping to the next line alone.
- **Code** — Inline code reads left to right on an Arabic page: `.nds/` no longer shows as `/.nds`.
- **Chinese, Japanese and Korean typing** — Enter that confirms a word no longer acts early: in the Editor, Filter search, menu search, Tag Input on Safari and the page-number box.
- **Switch** — Screen readers announce it as a switch, not a checkbox.
- **Windows contrast themes** — The switch thumb, the open tab's line and the selected mark in the side menu, main navigation and drawer stay visible.

### Documentation
- **NDS-INDEX** — The source copy leaves out the guides folder: the migration list explains itself.

## [2.1.1] - 2026-11-26

### Added
- **Date Picker** — `data-disabled-dates` takes ranges, written as the range field's value: `01/10/2026 - 05/10/2026`.

### Fixed
- **Calendar** — In an on-color area, the Grid event cards take the on-color look and the event dot takes a lighter primary.
- **Cards** — In a row card, the image keeps its ratio beside long text, and `--image-ratio` works there.
- **Date Picker** — The field reads left to right on an Arabic page: a typed 4 showed as `/04`, and a range showed its end first.
- **Date Tile** — The default fill is clearer in dark mode and in an on-color area.
- **Panel** — A panel the page opens on its own, such as the cookie notice, no longer takes focus for a moment, so a date typed while it opens no longer shows a false error.

### Migrating from v2.1.0
- Replace the runtime: copy `_site/assets/` over your assets folder. Nothing else changes.

## [2.1.0] - 2026-11-21

### Added
- **Audit** — Flags a calendar with no empty message, a modal whose content holds more than its title and description with no Scroll More, and an area word in `data-theme` without `dark`, `gradient` without `primary`, two fill words, or a dark primary area without `oncolor`. A deprecated name is a soft note that names its replacement.
- **Cookies** — After a choice, the panel closes itself in 5 seconds, with a countdown ring on its close button. Keyboard focus pauses it; a click in the panel keeps it open.
- **Side Menu** — Rail mode: on a desktop, `nds-rail` on the layout folds the menu to its icons, and the browser keeps the choice. Below 960px it is the slide-in menu. Primary, Gradient and Neutral colors, from the `data-theme` fill words. `--sidemenu-bg` sets any background.
- **Tooltip** — `data-position="start"` or `"end"` opens the balloon beside the trigger.
- **Themes** — Color areas: words in `data-theme` paint any element. `primary`, `neutral` and `primary gradient` are fills, as in `dark oncolor primary` and `dark neutral`; `primary` without `dark` is the light brand tint. `dark oncolor` alone works on a fill you paint yourself. With `oncolor`, the parts inside take their on-color looks: primary buttons turn white, button indicators turn white, fields show the surface through them, checked controls are white with a primary mark, and status colors step to their 200 shade. Cards, tables, steppers, timelines, content switchers, spinners, swipers and drawers take their `nds-oncolor` look with no class. A part inside an `nds-oncolor` part (a card on a photo) takes its on-color look too: buttons, tags, avatars, progress rings, filled icons and status icons. A menu, tooltip or dialog that opens inside keeps the dark area's colors.
- **Autocomplete** — `nds:autocomplete:error` fires when a `data-url` request fails, with `{ query, error }`. `preventDefault()` stops the built-in message, for a page that shows its own.

### Changed
- **Feedback** — In dark mode, the neutral and help icon is a mid grey disc, and its ring is a white wash, as on color.
- **Section** — Primary, Gradient and Neutral write the `data-theme` fill words, so the components inside take their on-color or dark looks. A section that still writes `data-theme="dark"` keeps its dark-mode look.
- **Section, Hero** — The color classes `nds-primary`, `nds-gradient-primary`, `nds-neutral` and `nds-brand` are deprecated and go in v3. Use the `data-theme` words.
- **Footer** — The brand surface is `data-theme="dark oncolor primary"`, deep primary in light and dark mode, and every part inside takes its on-color look. `nds-brand` is deprecated and goes in v3.
- **Verify** — The browser check shoots dark mode once per page, at desktop width, so a run is faster. It names text below WCAG AA contrast, a part cut off past the screen edge, a control another part lies over, a part still loading after the page settled, and a dialog open at load that hides the page. `--text` runs every check with no shots or sheets; the index names when an edit can take it: a behavior-only edit, and every page a shared file reaches, with the full run on one page per shape. `--states` re-checks only the states an edit touches. The shots and `report.txt` name the page's NDS version and the run date. It finds a Chrome installed for one user, and Chromium.
- **Page layout** — On a desktop, the side menu has its shadow and side padding again on a side menu page. The sections stay flat; `nds-compact` still raises them.
- **Cookies** — On a desktop the buttons share one row; a phone still stacks them. The Notice view's third button reads "Manage". A page's own panel keeps its stack until its footers take `nds-col-sm` for `nds-col`.
- **Calendar** — In Rows, a line separates the days from the events.
- **Slider** — In dark mode, the bar's fill and the thumb take a lighter primary.
- **Progress** — In dark mode, the ring and the bar take a lighter primary.
- **Stepper** — In dark mode, a completed step's line and a current step's Date Tile take the circle's lighter primary.
- **Radio** — In dark mode, a checked radio takes a lighter primary.
- **Drawer, Side Menu** — An open group's mark is neutral. Only the groups that hold the current page take the primary color. In dark mode the marks take the lighter primary, as on color, and so do a table of contents, the selected tab and Pagination's current page.
- **Scroll More** — The edge fade is 16px, not 48px, so less of a small area fades. Tabs and the side menu keep 48px; `--scroll-fade` still sets it.
- **Modal** — Content beyond the title and description goes in a Scroll More: its edge fades while more is below, and the header and the actions stay in view.
- **Status Section, Card** — A status colors the icon and the card number, not the title.
- **Docs** — Filter, Forms and Main Navigation say which group a yes-or-no or a number field takes, when a form ends with a review step, and when to leave out the language action. The Student Portal catalog entry names its profile head: the avatar and the name. Each full page shape in Page Layout points to the accessibility FAB after the footer. Every preview card has an On color toggle beside Dark mode.

### Fixed
- **Forms** — A readonly or disabled Lighter or Darker field keeps its fill, so the box still shows. Fields in a Scroll More inside a form keep their 16px gap.
- **Side Menu** — The list fits the screen while part of the top bar still shows. The top bar's toggle no longer takes `nds-peek`.
- **Drawer, Side Menu** — A closed group that holds the current page keeps its mark when another group opens. In dark mode, the current page's mark takes the primary color too.
- **Verify** — The browser check names the element of each audit finding, with its fix. A page that stops answering, or opens an alert, no longer holds the run forever: the run stops after 60 s with a report (`NDS_CALL_MS` raises the limit). The whole-plan reminder fires only when the plan's Pacing value is `whole plan`, not when a page-by-page plan mentions an earlier whole-plan batch. Run from inside the template folder, the check writes its shots to the project's `tmp/`, not into the template.
- **Cards** — While a card loads, a row card with an image stays a row, a drawer in the card shows its own skeleton rows, a status card's icon turns grey, and a progress ring shows only its empty track. When the card content is a Scroll More, Show more sits right under the content, not a card gap below it; the parts inside keep the card gap.
- **Panel** — A control at the side of a Scroll More body, as in Cookies and Accessibility, keeps its whole halo and focus ring.
- **Autocomplete** — A request that fails shows "Could not load suggestions" in the menu, not only to a screen reader. The next focus on the field tries again.
- **Prose** — A video or an embedded frame is never wider than the text, and a long line in a `pre` scrolls sideways.
- **Filter** — A group that builds its options from the items, and finds none, hides with its divider, so the menu no longer shows bare lines. A menu with no group left says "No options to filter by". A list with no items gives no console warning.
- **Images** — The placeholder image fits dark mode: its box is see-through grey, not light grey.
- **Calendar** — A switch from Month to Grid or Rows and back keeps the same month. It no longer moves back a month, and the address no longer gets a new date.
- **Scroll More** — When the screen grows and the content fits again, Show more goes away. It had stayed when the content fit only without the button, as in a modal after a phone-to-desktop resize. Show more appears when a slide inside, such as a drawer group, makes the content taller. `--scroll-max-width` caps the width the way a max width does: on a screen narrower than the value, the row stays inside its container. Your own `--scroll-fade` wins over the fade the side menu, Tabs and Accessibility set.
- **File Upload** — With no upload address, a file that passes the checks shows the success check, as attached; its status stays `ready`. On a right-to-left page, a Latin file name keeps its extension last (`report-file.pdf`, not `pdf.report-file`).
- **Swiper** — In Safari before 16.4 and Firefox before 128, a Swiper inside another no longer takes the outer one's slides per view and peek.
- **Slider** — While it loads, a slider shows only its skeleton, not a spinner too.
- **Link** — In light mode, a link turns darker on hover and press, not lighter, so it stays readable. In dark mode, a visited link stays readable too.
- **Drawer** — With the side line (`nds-lined`), a sub-item's indicator shows whole. It was cut in half.
- **Audit** — Reports the removed Side Info size classes `nds-sm`, `nds-md` and `nds-lg`. A missing icon style sheet gives one finding, not one per icon.

### Migrating from v2.0.0
- Replace the runtime: copy `_site/assets/` over your assets folder.
- Nothing breaks. The color classes below still work, but they are deprecated and go in v3. `NDS.init.audit()` names each one on a page, with its replacement:
  - **Section, Hero** — `nds-primary` → `data-theme="dark oncolor primary"`; `nds-gradient-primary` → `data-theme="dark oncolor primary gradient"`; `nds-neutral` → `data-theme="dark neutral"`; `nds-brand` → `data-theme="primary"`.
  - **Footer** — `nds-brand` → `data-theme="dark oncolor primary"`.

## [2.0.0] - 2026-11-12

### Added
- **Audit** — Checks a page for silent failures and for names a release renamed or removed. See the [Audit](https://mazin-musleh.github.io/NDS-vanilla/core/audit.html) page.
- **Calendar** — Events by week or month, with Gregorian or Hijri dates. See the [Calendar](https://mazin-musleh.github.io/NDS-vanilla/components/calendar.html) page.
- **Cards** — Status cards, a flat look, and a corner slot for a tag or a small button.
- **Clock** — Shows the current time in the site's timezone. See the [Clock](https://mazin-musleh.github.io/NDS-vanilla/components/clock.html) page.
- **Cookies** — A Manage view with one switch per category, and a consent API for your own UI.
- **Countdown** — The time left until a deadline, as text or statistic cards. See the [Countdown](https://mazin-musleh.github.io/NDS-vanilla/components/countdown.html) page.
- **Dark areas** — Show any element and its content in dark mode.
- **Date** — Date tools for Gregorian and Hijri dates, with a site timezone, format and first day of the week. See the [Date](https://mazin-musleh.github.io/NDS-vanilla/components/date.html) page.
- **Date Picker** — Limits relative to today, disabled days, typing in the field's format, and a date value for the server.
- **Date Tile** — A date in a small box at the start of a list row. See the [Date Tile](https://mazin-musleh.github.io/NDS-vanilla/components/date-tile.html) page.
- **Examples** — Nine new pages, such as Student Portal, Events Calendar and Open Data.
- **Formatted Input** — Fields with a set shape and a check: phone, national ID, IBAN, VAT and vehicle plate. See the [Formatted Input](https://mazin-musleh.github.io/NDS-vanilla/components/formatted-input.html) page.
- **Forms** — A reset restores every NDS field, a sent form cannot submit twice, and a label can carry a Help tooltip.
- **Icons** — 20 more UI icons that paint with no font wait. See the [Icons](https://mazin-musleh.github.io/NDS-vanilla/foundations/icons.html) page.
- **Image** — Crops a photo to a set shape. See the [Image](https://mazin-musleh.github.io/NDS-vanilla/components/image.html) page.
- **Internationalization** — NDS words follow the page language, and change with it without a reload. See the [Internationalization](https://mazin-musleh.github.io/NDS-vanilla/core/i18n.html) page.
- **JavaScript API** — One set of methods to read, write and clear a field's value, and to destroy a component.
- **List** — A set of like items, each a card, as a grid or as rows. See the [List](https://mazin-musleh.github.io/NDS-vanilla/components/list.html) page.
- **Meta** — A line of short facts with icons under a title. See the [Meta](https://mazin-musleh.github.io/NDS-vanilla/components/meta.html) page.
- **National Day 96** — The official campaign hero for the event pack. See the [National Day 96](https://mazin-musleh.github.io/NDS-vanilla/events/national-day-96.html) page.
- **NDS IQ v4.0** — Rules for AI coding agents. See [NDS IQ](https://mazin-musleh.github.io/NDS-vanilla/guides/integration-quality.html).
- **NDS-INDEX.md** — Ships in the template zip and maps each need to this release's files.
- **Print** — A printed page keeps its content and drops the page chrome. See the [Print](https://mazin-musleh.github.io/NDS-vanilla/utilities/print.html) page.
- **Selection** — Select-all works on any list: table rows, cards or checkboxes.
- **Session Timeout** — A warning modal with a countdown before an idle session ends. See the [Session Timeout](https://mazin-musleh.github.io/NDS-vanilla/ui-shell/session-timeout.html) page.
- **Swiper** — Autoplay on a looping row, with an optional pause button. See the [Swiper](https://mazin-musleh.github.io/NDS-vanilla/components/swiper.html) page.
- **Template zip** — A script runs browser checks on your own pages.
- **Templates** — A Life Journeys hub for the services around a life event. See the [Life Journeys Template](https://mazin-musleh.github.io/NDS-vanilla/templates/life-journey-template.html).
- **Time Picker** — A time field the user types into or picks from. See the [Time Picker](https://mazin-musleh.github.io/NDS-vanilla/components/time-picker.html) page.
- **Timeline** — Dated events built on Stepper. See the [Timeline](https://mazin-musleh.github.io/NDS-vanilla/components/timeline.html) page.
- **Top Bar** — Expanders: a strip that slides open below the bar. The digital stamp is one.
- **Weather** — Shows the current weather for one place. See the [Weather](https://mazin-musleh.github.io/NDS-vanilla/components/weather.html) page.

### Changed
- **Accessibility** — The panel loads on first use, and follows the page's language.
- **Action rows** — Button rows in Card, Modal, Panel, Forms and Dropmenu wrap to the next line.
- **Browser support** — Filter and the Digital Stamp work in browsers from 2021.
- **Button** — Buttons fit their content, keep a minimum height, take the sizes you set, destructive buttons match the design and have their own dark look, and neutral buttons take the on-color look in dark mode.
- **Cards** — Cards fill their container, row cards stack when narrow, and default text colors and phone spacing changed.
- **Date Picker** — The calendar opens from its button and follows the language around it.
- **Definition List** — The default size is the side info look, and LG is gone.
- **Dropmenu and Tooltip** — They open in the browser's top layer, so nothing clips them.
- **Filter** — The URL and the request use one plain query, and a Date Picker group filters by date.
- **Flex** — The default gap is 8px.
- **Forms** — Clearer error messages, phone numbers submit in a standard form, and group spacing is tighter.
- **Icons** — The content icon font is the current Hugeicons set, and a page loads only the parts it uses.
- **JavaScript API** — Methods take an element, an id or a selector.
- **Link** — Links are primary by default everywhere.
- **Main Navigation** — The search box shows suggestion chips, and a click on one runs the search.
- **Modal and Panels** — Both use the browser's native dialog, and panels stack.
- **Page Layout** — A side menu page is flat on desktop, and the raised look is opt-in.
- **Persona** — Less space between the name, role and description.
- **Performance** — Faster start and response on busy phones, and sections far from the screen draw later.
- **Section** — On phones, a section action's buttons are full width anywhere in the body.
- **Tokens** — The secondary text color is darker, for better contrast.
- **Top Bar** — The date, clock and weather follow the site's timezone and use Meta lines.
- **Toolbar** — Less space below the bar.

### Fixed
- **Accessibility and Digital Stamp** — Fixes to the panel's settings, reduced motion and contrast.
- **Alert, Modal, Panels and Image Popup Viewer** — Fixes to focus, stacked layers and repeated open and close.
- **Buttons, Cards, Chips and Tags** — Fixes to colors, sizes, loading, print, and button group corners when some buttons are hidden.
- **Chart** — Fixes to resizing, labels, curves and pie label colors in dark mode.
- **Core and JavaScript API** — Fixes to starting and destroying components, framework use, history state and security.
- **Dates, Top Bar and Weather** — Fixes to Hijri dates, the site timezone and refresh time.
- **Document Head and Loader** — Fixes to stylesheet order and startup.
- **Dropmenu and Tooltip** — Fixes to placement, search and cleanup on destroy.
- **Editor, Code, Copy and Export** — Fixes to paste, the toolbar, copy and exported files.
- **Filter and Pagination** — Fixes to shared links, URLs, results that load by AJAX, and the current page color.
- **Form fields** — Fixes to validation, keyboard use, suggestion chips, read-only and disabled states, and screen reader names.
- **Main Navigation and Side Menu** — Fixes to closing, focus and the phone layout.
- **Page layout and content** — Fixes to Page Layout, Section, Prose and Table of Contents.
- **Swiper, Tabs, Accordion and Stepper** — Fixes to layout, looping and loading.
- **Tables, Sort and Selection** — Fixes to hidden columns, sorting and cleanup on destroy.

### Documentation
- **Every doc page** — Rewritten in one format, with copy-ready markup, a live builder and the same sections on every page.
- **Library shelves** — Pages sit on shelves by one rule, and old links still open.
- **Init** — Now covers how NDS starts, including in a framework view.
- **Examples and templates** — Registration, Faculty and Saudi Cities are removed, and the others are tidied.
- **Get Started** — A Browser Support section.
- **Component pages** — Clearer markup and rules for Filter, Tables, Toolbar, Hero and Modal.

### Migrating from v1.12.0
- Replace the runtime: copy `_site/assets/` over your assets folder.
- Run `NDS.init.audit()` on every page. It lists each old name the page still uses, with its replacement. The full list by release is on the [Migration](https://mazin-musleh.github.io/NDS-vanilla/guides/migration.html) page.
- **Accessibility** — `NDS.Accessibility.state.settings['font-step']` is always a number, 0 to 3. A Font Sizing tile press stored it as text (`'2'`), and the Visually Impaired mode as a number (`2`). A visitor's saved settings are read back as a number. Compare with `===` against a number.
- **Action rows** — A modal's `.nds-card-actions` no longer stack on a phone by themselves: add `nds-col-sm` to keep the stack. A panel or form footer whose buttons do not fit now wraps onto a second line: add `nds-col` to stack them instead.
- **Alert** — the `variant` option of `NDS.Alert.create()` is `status`, with no alias. An alert created with `variant` shows the default `info` status. An action's `variant` is unchanged.
- **Autocomplete** — With `data-strict`, text already in the field when it builds counts as a pick, so a server-filled value passes after the user tabs through the field. Check a value the server fills on the server, if it can be out of date.
- **Autocomplete** — `data-name` is `data-display-field`, the result field each row shows. With the old name, rows show the `Title` field.
- **Button** — A button no longer stretches to fill a column. Add `.nds-full` to one that should fill its container.
- **Button** — A `hidden` attribute on the `.nds-progress-circle` inside a button now keeps the circle hidden: remove it, since the button's `nds-progress` class shows the circle.
- **Button** — A badge you write by hand takes its count in `data-count`: `<span class="nds-badge">3</span>` becomes `<span class="nds-badge" data-count="3"></span>`. A text count still shows, but an accessibility checker reports it on a button with a label. `NDS.init.audit()` names each one (`badge-text`).
- **Button** — A `--btn-size`, `--btn-gap` or `--btn-indicator-size` in your stylesheet on a button with `nds-sm` or `nds-md` now wins over the class. Remove it where the class should set the size.
- **Button** — Nine on-color tokens put `oncolor` before the state, with no aliases: `--button-label-danger-primary-{state}-oncolor` is `--button-label-danger-oncolor-{state}`, `--button-label-transparent-{state}-oncolor` is `--button-label-transparent-oncolor-{state}`, and `--button-background-disabled-oncolor` is `--button-background-oncolor-disabled`. `NDS.init.audit()` names each one.
- **camelCase names** — every camelCase class, id and event is renamed to kebab case, with no aliases: `nds-wSideMenu` is `nds-has-sidemenu`, `ndsAccessibilityPanel` is `nds-accessibility-panel`, and so on. The [Migration](https://mazin-musleh.github.io/NDS-vanilla/guides/migration.html) page and `NDS.init.audit()` list each one. A few are more than a respelling: `nds-rowView` and `nds-colView` are `nds-horizontal` and `nds-vertical`, `showZoom` is `nds-zoom-badge`, `id="ndsThemeToggle"` is the `data-theme-toggle` attribute, and `nds-cardView` on a stepper is removed (see Stepper). A custom accessibility panel needs the new collapse ids for its active counts. In `_source/`, `nds-timeDate.js` and `nds-cityWeather.js` are replaced by `nds-clock.js`, `nds-date.js` and `nds-weather.js`, and the Digital Stamp files are `_digital-stamp.scss` and `nds-digital-stamp.js`.
- **Cards** — `.nds-card-status` and `.nds-card-checkbox` are removed: put the tag or the checkbox in `.nds-card-corner`, written first in `.nds-card-text`, the checkbox last; `.nds-full-width` on a card is removed, since a card now fills its container; `.nds-user` was removed (user cards went from 224px to 360px); centred cards lost the 1.5× block padding.
- **Cards** — A card fills its container. To keep the 1.x width, set `--card-width-max: 360px` on the card or its container. Put a row of cards in a [List](https://mazin-musleh.github.io/NDS-vanilla/components/list.html).
- **Cards** — `--img-ratio`, `--img-pos-x`, `--img-pos-y` and `--overlay` are now `--image-ratio`, `--image-pos-x`, `--image-pos-y` and `--image-overlay-opacity`, the names Image uses. Rename them where you set them on a card image.
- **Cards** — The color knobs name the property, with no aliases: `--card-title` is `--card-title-color`, and the same for `--card-subtitle`, `--card-text`, `--card-number` and `--card-rating`. `--card-border`, `--card-border-hover` and `--card-border-active` are `--card-border-color`, `--card-border-color-hover` and `--card-border-color-active`.
- **Chart** — `NDS.Chart.create(el, options)` on an element that has a chart no longer replaces it: it returns the chart unchanged. Call `el.ndsChart.setOptions(options)`, or `destroy()` and then `create()`.
- **Checkbox and Radio** — the field classes take the component names, with no aliases: `.nds-check-container` → `.nds-checkbox`, `.nds-radio-container` → `.nds-radio`, `.nds-check-group` → `.nds-checkbox-group`. The inputs take part names: `input.nds-check` → `.nds-checkbox-input`, `input.nds-radio` → `.nds-radio-input`. `.nds-radio` on an input now does nothing; it is the class of the field around it. `NDS.init.audit()` names each one.
- **Code** — the `code-example` class on a code tab panel does nothing: a panel in `.nds-tabs.nds-code` has no padding by itself. Component scripts still skip anything inside `<code>`, but no longer skip an element only because it is inside `.code-example`.
- **Code** — `data-nds-code-processed` is now `data-nds-code-highlighted`. To highlight a block again after you change its text, call `NDS.Code.highlight(code)`.
- **Core** — `NDS.triggerEvents(el)` is replaced by `NDS.setValue(el, value)`, with no alias. It writes the value and fires `input` and `change` (a checkbox or radio flips with a click, which fires them too); `{ change: false }` fires `input` only. `el.value = x; NDS.triggerEvents(el);` becomes `NDS.setValue(el, x);`. A controlled React field now sees the values NDS writes.
- **Core** — `NDS.cache` keys start with `nds-cache:` (they started with `nds_`). Old entries are not read again; they refill.
- **Cookies** — The cookie popup markup and `#ndsCookiesPopup` are removed: the script builds the panel, and a page's own `#nds-cookies-panel` in a `<template class="nds-panel-template">` replaces it. `#ndsCookiesAcceptBtn` and `#ndsCookiesDeclineBtn` become `data-cookies-action="accept|reject"`, and close is `data-panel-close`. `.nds-cookie-popup`, `.nds-cookie-popup-links` and `.nds-compact` are removed. `data-accept-title`, `data-accept-message`, `data-decline-title` and `data-decline-message` are removed: the Done view text is the `done_title` and `done` i18n keys. `NDS.consent.get()` may return `'custom'`. `nds:cookies:consent` fires on `document`, and a listener on the old popup never runs. The panel is `data-panel-static`, so an outside click does not close it.
- **Cookies** — If you copied the Google Analytics consent snippet, copy it again from the [Cookies](https://mazin-musleh.github.io/NDS-vanilla/ui-shell/cookies.html) page. It now sets all six consent keys, denies functionality and personalization storage by default, and applies a returning visitor's stored choice. The snippet reads the `nds-consent` cookie, which was `cookieConsent`. The dismissed notice is `nds-cookies-dismissed` (it was `cookieConsentDismissed`). Visitors see the consent notice once more.
- **Cookies** — the cookie helpers move out of `NDS.Cookies`, with no aliases: `NDS.Cookies.get`, `set` and `delete` are `NDS.cookie.get`, `set` and `delete`, `NDS.Cookies.getConsent()` is `NDS.consent.get()`, and `NDS.Cookies.show(view)` is `NDS.Cookies.open(view)`. `NDS.Cookies` is now the panel only: `init()`, `open()` and `close()`. Search your scripts for the old names: the audit cannot see script calls.
- **Copy** — on a copy button, `data-label` is renamed `data-copy-label` and `data-message` is renamed `data-copy-announce`. No aliases. Multiselect keeps its own `data-label`.
- **Date Picker** — "today" follows the visitor's timezone, or `data-timezone` on `<html>`. Before, it was always Riyadh: set `data-timezone="Asia/Riyadh"` to keep that. A picker with no `data-format` uses the nearest `data-date-format`, then `DD/MM/YYYY` as before.
- **Date Picker** — `CalendarConfig.hijri.gregorianToHijri(d)` → `NDS.Date.format(d, { calendar: 'hijri', format: 'DD/MM/YYYY' })`. `CalendarConfig.hijri.hijriToGregorian(y, m, d)` → `NDS.Date.parse(text, { calendar: 'hijri', format: … })`. `NDS.DatePicker.createHijriDate()` → no replacement: write a `{ day, month, year }` object.
- **Date Picker** — Only `data-calendar` picks the calendar (the nearest one, else Gregorian). A date in the other calendar is converted to the field's, whether the user types or pastes it or the page ships it in the field's `value`: `15/09/1447` in a field with no `data-calendar` becomes `04/03/2026`. A date the user writes converts when they leave the field, and a message under it names the date they wrote. Before, a year up to 1500 switched the field to Hijri. A Hijri form needs `data-calendar="hijri"` on the picker or on `<html>`. `NDS.DatePicker.Calendar` no longer has `detectCalendarTypeFromValue` or `detectCalendarTypeFromSingleValue`.
- **Date Picker** — Without `data-lang`, the calendar's words follow the nearest `lang`, not only the input's own: set `data-lang` on the input to keep one language. On `el.ndsDatePicker`, only `destroy()` stays public; its other methods and fields (`state`, `elements`, `render()` and the rest) are internal and start with `_`. Use `NDS.DatePicker.create(input)` and `destroy(input)`, the input's value and its `change` event.
- **Date Picker** — The calendar button's class is `nds-date-picker-toggle`, not `date-picker-toggle`. A button with the old class no longer opens the calendar.
- **Dates** — one `data-calendar="hijri|gregory"` sets the calendar for the content inside it, like `data-date-format`: on `<html>` for the site, or on any element. Date Picker, the top bar date and Sort read it. `.nds-hijri` on a Date Picker is removed: write `data-calendar="hijri"`. On the top bar date, `data-calendar="gregorian"` becomes `gregory`. No aliases; `NDS.init.audit()` names both.
- **Definition List** — `nds-item-title` and `nds-item-desc` are removed, and the Feature list structure with them. A list of features is a List: `ul.nds-list.nds-grid.nds-flat` with an `li.nds-card` for each item, the title in `.nds-card-title` and the text in `.nds-card-description`. A name and its value stay a Definition List, with `dt` and `dd`. See the [List](https://mazin-musleh.github.io/NDS-vanilla/components/list.html) page.
- **Definition List** — `nds-item-action` is `nds-definition-action`.
- **Definition List** — A transparent button in a side info value keeps its padding and height, as it does everywhere else. For a link that reads as text, write a plain link: `<a href="…">FAQ</a>`, with no button classes and no `nds-label`.
- **Deprecations** — v2.0.0 removes every name 1.x deprecated, with no alias: in Swiper, Cards, Numbers, Slider, Toolbar, Section and Footer, Forms, Filter, Drawer, the menus and the icons. The [Migration](https://mazin-musleh.github.io/NDS-vanilla/guides/migration.html) page and `NDS.init.audit()` list each one with its fix. Three need more than a new name. A Filter reset button needs `data-filter-action="reset"`: a refresh icon no longer makes one. A drawer no longer opens or locks by screen width: write `data-state="open"` on an item to start it open. A counter or number format in a card takes `.nds-card-number` for the number's look.
- **Docs site** — The showcase layer is removed: `docs-assets/js/nds-showcase.min.js`, `docs-assets/css/nds-showcase.min.css` and the `exclude_showcase` front matter key, which no longer does anything. Delete both files from a template copy, and the key from your pages.
- **Drawer** — the `--drawer-indicator-active` and `--drawer-indicator-hover` knobs, with no alias. The drawer's buttons draw the button indicator: set `--btn-indicator-selected` or `--btn-indicator-color` on `.nds-drawer .nds-btn`.
- **Source files** — each component has one name, from its class, for its files in `_source/`: `nds-tables.js` → `nds-table.js`, `nds-panels.js` → `nds-panel.js`, `nds-mainnav.js` → `nds-main-nav.js`, `nds-customselect.js` → `nds-custom-select.js`, `nds-forms.js` → `nds-form.js`, `nds-cooldown-button.js` → `nds-cooldown.js`, and the SCSS partials `_tables`, `_panels`, `_cards`, `_tags`, `_featured-icons`, `_feedback-icons`, `_mainnav`, `_cookie`, `_forms` and `_cooldown-button` → `_table`, `_panel`, `_card`, `_tag`, `_featured-icon`, `_feedback`, `_main-nav`, `_cookies`, `_form` and `_cooldown`. The built bundles keep their names: only a site that builds from these sources changes its paths. Doc pages take the same names, and an old link still opens the page.
- **Flex** — `.nds-flex` puts 8px between its children, not 16px. A column of cards or sections that should stay 16px apart takes `style="--gap: var(--spacing-xl);"`, or `--gap` in a class of your own. A form's field stack and a List of cards keep 16px with no change.
- **JavaScript names** — each namespace is its component's class name in PascalCase, with no aliases: `NDS.Forms` → `NDS.Form`, `NDS.Tables` → `NDS.Table`, `NDS.Mainnav` → `NDS.MainNav`, `NDS.CooldownButton` → `NDS.Cooldown`, `NDS.TagInput` → `NDS.Taginput`, `NDS.OTP` → `NDS.Otp`. Instances: `el.ndsTagInput` → `el.ndsTaginput`, `el._ndsSwiper` → `el.ndsSwiper`, `el._ndsDatePicker` → `el.ndsDatePicker`, `el._ndsToc` → `el.ndsToc`, `el._ndsSideInfo` → `el.ndsSideinfo`. The init stamps `data-nds-tables-initialized` and `data-nds-cooldown-button-initialized` are `data-nds-table-initialized` and `data-nds-cooldown-initialized`. Core modules are lowercase: `NDS.Init` → `NDS.init`, `NDS.State` → `NDS.state`, `NDS.Status` → `NDS.status`, `NDS.Audit` → `NDS.audit`. Search your scripts for the old names: the audit cannot see script calls.
- **JavaScript methods** — methods use one verb per meaning, with no aliases. A re-measure or re-read is `refresh()`, such as Selection `recount(list)` → `refresh(list)`. Form `validateForm(el)` → `validate(el)`, and the field checks moved to their components, such as `validateRadioGroup(group)` → `NDS.Radio.validate(group)`. `setStatus` takes `(el, status, { message, permanent })`. Swiper `slideTo(i, animate)` → `goTo(i, { instant })`. The [Migration](https://mazin-musleh.github.io/NDS-vanilla/guides/migration.html) page lists each one. Search your scripts for the old names: the audit cannot see script calls.
- **JavaScript methods** — public names read verb first, in whole words, with no aliases, such as `NDS.isRTL` → `NDS.isRtl`, `NDS.rafThrottle` → `NDS.throttleToFrame` and Chart `update()` → `setOptions()`. The [Migration](https://mazin-musleh.github.io/NDS-vanilla/guides/migration.html) page lists each one. Search your scripts for the old names: the audit cannot see script calls.
- **Events** — every event follows `nds:component:action`, with no aliases, such as `nds:formValid` → `nds:form:valid`, `nds:upload:beforeUpload` → `nds:upload:start` and `nds:tab:change` → `nds:tabs:change`. The `detail` of each event is the same. The [Migration](https://mazin-musleh.github.io/NDS-vanilla/guides/migration.html) page lists each one. `NDS.init.audit()` cannot find them, because a page cannot see its listeners: search your scripts for the old names.
- **FAB** — `data-fab-pos` is `data-fab-side`, and `data-fab-dock-pos` on a dock you write is `data-fab-dock-side`: the word Panel uses in `data-panel-side`. With the old name, a FAB docks on its panel's edge.
- **Feedback** — A message with no size class has a 16px icon, not 24px: add `nds-md` where you want the old size. `NDS.Feedback.create()` with no `size` writes no size class, so CSS that selects its `nds-sm` no longer matches.
- **File Upload** — `.nds-file-upload` is renamed `.nds-upload`, with no alias.
- **File Upload** — `nds:upload:removed` now also fires for `clearAllFiles()`, a form reset and Single replacing a file, so a listener that deletes server copies sees each of them; a form reset empties the list; code that waits on `status === 'uploading'` at the end of an upload sees `processing` first; file rows no longer carry `data-index`.
- **File Upload** — The parts take the `nds-upload-` prefix: `nds-file-input` is `nds-upload-input`, `nds-browse-btn` `nds-upload-browse`, `nds-drop-hint` `nds-upload-drop-hint`, `nds-remove-file` `nds-upload-remove` and `nds-error-message` `nds-upload-error`. Rename them in your file row template too: a remove button with the old class does nothing. The `nds-file-*` row parts stay.
- **File Upload** — `NDS.Upload.create(el, options)` on a field that has started no longer merges the options: it returns the field unchanged. Call `el.ndsUpload.setOptions(options)`.
- **Filter** — `criteria.search` keeps `& " ' < >` and its full length when it comes from the URL, and its letter case as typed: lowercase it yourself if you compare it. Escape it if you print it as HTML. After a client-mode sort, `nds:filter:change` carries numbers in `totalItems`, `visibleItems` and `hiddenItems`, so a check for `null` there never matches. `detail.criteria` on `nds:filter:submit` and `nds:filter:request` is a copy: add request data through `hiddenInputsContainer`.
- **Filter** — A server that reads `filter-{name}` reads `{name}`. A checkbox or switch group's values arrive as repeated keys, in the request and the URL, not comma-joined. A slider or date range arrives as two keys, `{name}-min` and `{name}-max`, or the names you give each end; read them in place of `fee=200-1500` and `updated=2026-10-06..2026-10-18`.
- **Filter** — `nds:filter:change` fires after the URL, the chips and the page update, on every path. When a filter applied, it fired before them, so a listener that reads `location.search` or the current page saw the old values.
- **Filter** — events name the filter by its element, as other components do. `detail.filter` on `nds:filter:change`, `nds:filter:reset` and `nds:filter:clear` is the element the event fires on: read the instance from `detail.filter.ndsFilter`. `nds:filter:ready` carries `{ instance }`: read `e.detail.instance` where you read `e.detail`. `NDS.Filter.whenReady()` still passes the instance.
- **Flex and Grid** — `--gap`, `--row-gap`, `--col-gap`, `--justify` and `--align` do not pass down: each one styles only the element it is set on. Before, a value on a Flex or Grid also reached every Flex, Grid, Stepper, Swiper and Definition list inside it. A layout that relied on that sets it on each inner element. A horizontal Section and a Definition list still take `--gap` from their own root.
- **Forms** — A `method="post"` form answered by a download or a `204` keeps its button spinning and takes no second submit until the page reloads: add `data-no-pending` to it.
- **Forms** — Remove `nds-phone` from the `<input>`. Write `nds-formatted` and `data-format="phone"` on its `.nds-form-container`: `<div class="nds-form-container nds-formatted" data-format="phone">`. With the class, the field no longer takes its shape. The audit names each one left.
- **Forms** — A phone field with a code submits `+966551234567`, not `551234567`. A field with a country picker whose items' `data-value` is the code (`+966`) needs no change. Add `<input type="hidden" value="+966">` to the prefix of a field with a fixed code: without it, the field keeps the leading zero and sends `0551234567`. Update a server that adds the country code itself, or that joins the picker's `data-select-name` field to the number: the phone field now holds the whole number. The picker's field still submits.
- **Forms** — Mark your own spinner slot in a field's `.nds-form-action` with `data-loading-slot`. `.nds-loading` there no longer marks it. `.nds-loading` on the field is unchanged.
- **Forms** — The show-password toggle carries `data-state="shown"` while the password shows, not the `show` class. Key your CSS on `.nds-toggle-password[data-state~="shown"]`.
- **Grid** — `NDS.gridLastRow.update(el)` is `NDS.Grid.refresh(el)`, with no alias. A `.nds-grid.nds-divided` that is not a Definition List now draws lines between its items: remove `nds-divided` from it if you do not want them.
- **Head** — Copy the head's inline style and script again from the [Head](https://mazin-musleh.github.io/NDS-vanilla/ui-shell/head.html) page: a browser that blocks storage no longer blanks the page, the hero overlay reads `--background-image-overlay`, and a theme stylesheet right after the critical CSS applies. Update its CSP hash. `data-nds-fonts-loaded` and `data-nds-icons-loaded` on `<html>` are removed: icons hold their box from the first paint, so remove any rule keyed on them.
- **Hero** — `--overlay` on a hero slide is now `--hero-overlay-opacity`. Rename it in each `.nds-hero-image-wrapper` style. `--hero-overlay-color` is new: it changes one slide's tint color.
- **Helper Classes** — `.nds-required-notice` is removed: use `.nds-note` with `data-status="error"`. The note has no space below it; add `nds-block` for a 32px gap.
- **Hero** — the sub hero's image knob `--hero_image` is renamed `--hero-image`, and `--hero-mask-angle`, `--hero-mask-from` and `--hero-mask-to` are renamed `--hero-image-fade-angle`, `--hero-image-fade-from` and `--hero-image-fade-to`. No aliases.
- **Hidden** — the `data-hidden` tokens `mobile`, `tablet` and `desktop` are removed: use `sm`, `md` and `lg`. `.sr-only` is removed: use `.nds-sr-only`.
- **Image Popup Viewer** — `.nds-ipv-thumbnail` no longer gives the image a 200px size and a crop: it only sets the pointer. Size the image with your own styles.
- **Image Popup Viewer** — `window.ndsIPV` and `NDS.Ipv.create()` are removed, with no alias: the viewer is driven from its namespace, like Backdrop. `viewer.open(img)` → `NDS.Ipv.open(img)`, `viewer.close()` → `NDS.Ipv.close()`, `viewer.showPrev()` and `showNext()` → `NDS.Ipv.prev()` and `next()`, `viewer.resetTransform()` → `NDS.Ipv.resetZoom()`, `viewer.toggleUI()` → `NDS.Ipv.toggleControls()`, `viewer.destroy()` → `NDS.Ipv.destroy()`.
- **Internationalization** — `NDS.langKey` is removed: use `NDS.lang`. `NDS.i18n.load(component, scopes)` and `NDS.i18n.apply()` are removed: markers translate themselves, and `await NDS.i18n.getStrings(section, {}).load()` waits for a section's words. `assets/i18n/accessibility/` and `assets/i18n/ipv/` moved into the `accessibility` and `ipv` sections of `assets/i18n/{lang}.json`: a site that edited a file there moves its words into `window.NDS_I18N`. `window.NDS_I18N.<section>` now replaces only the keys it sets. A custom Accessibility panel renames its markers to `data-i18n="accessibility.key"`, and `NDS.init.audit()` names each one. Filter finds a search box's clear button by `.nds-clear` only.
- **JavaScript API** — `create()` on Accordion, Autocomplete, Breadcrumb, Dropmenu, Expandable and Toc returns `null` when the markup is incomplete; check the result before calling a method on it.
- **JavaScript API** — `reinit()` is removed from every component, with no alias. Call `init()`: it does the same.
- **Loader** — `window.NDSAssetBase` and `window.NDS_ASSETS_BASE` are replaced by `window.NDS_ASSETS_PATH`, with no alias. Set it to the `assets/` folder: the value `NDS_ASSETS_BASE` took, one level above the `js/` folder `NDSAssetBase` named. It sets where the bundles and the language files load from, and it wins over the folder of `nds-main.min.js`. The name matches `NDS_I18N_PATH`. `window.NDSInitConfig` is renamed `window.NDS_INIT_CONFIG`, with the same value.
- **Loader** — `NDS.loadExtras()` is removed: use `NDS.init.mount(el)`, or `NDS.loadBundle(name)`. Editor, Chart and Code left the extras bundle for their own (`nds-editor.min.js`, `nds-chart.min.js`, `nds-code.min.js`): ship the three new files beside the others, and change `NDS.loadBundle('extras')` before a Chart call to `NDS.loadBundle('chart')`. A registry entry in `NDS.init.components` may now leave out `init` (it defaults to `NDS[name].init()`); `universal` is gone, and `selector: null` means every page.
- **Loader** — The `<html>` switches take no value and no `nds-` prefix: `data-nds-auto-init="false"` is `data-no-auto-init`, and `data-nds-disable-all="true"` is `data-no-init-all`. The old names are not read, so every component starts at load. `NDS.init.audit()` names them.
- **Main Navigation** — its classes and ids are renamed, with no aliases, such as `nds-dropdown` → `nds-has-menu`, `nds-PAB` → `nds-pinned` and `ndsMainNav` → `nds-main-nav` (the menu button's `aria-controls` too). `NDS.init.audit()` names every old class or id still in a page's nav, and the [Migration](https://mazin-musleh.github.io/NDS-vanilla/guides/migration.html) page lists each one. A menu trigger writes `data-state="open"` while its menu is open, not `active`. `NDS.Mainnav.toggleNavbar()` and `toggleDropdown(event)` are removed: use `open()`, `close()`, `toggle()`, `openMenu(trigger)` and `closeMenus()`.
- **Modal** — Make each modal a `<dialog class="nds-modal">`, and drop its `role="dialog"`, `aria-modal`, `aria-hidden` and `hidden`. `NDS.init.audit()` flags a modal that is a `<div>`.
- **Multiselect** — `instance.getSelected()` is `getValues()` and `instance.reset()` is `clear()`, with no aliases. `NDS.Multiselect.getValues(el)` and `NDS.Multiselect.clear(el)` do the same without an instance.
- **National Day 96** — Type 2 is the pack's new default hero. To keep the single slide, add `data-type="1"` to the pack's `<script>` tag.
- **Numbers** — numbers follow the `lang` of the page, in Latin digits (0 to 9) (before, the browser's language, so an Arabic browser showed Arabic-Indic digits on an English page). This covers `NDS.formatNumber`, so Pagination, Selection, Slider and Filter numbers change with it. `nds-number-format` no longer formats a `nds-counter-value`: the counter formats its own number.
- **Numbers** — `data-decimals` on a counter: write `data-target` with the decimals you want.
- **Panels** — Make each panel a `<dialog class="nds-panel">` and drop its `hidden` attribute. A modal panel now covers the main navigation. `NDS.init.audit()` flags a panel on any other element.
- **Part sizes** — A size knob on a wrapper now wins over a size class inside it. With `--avatar-size: 80px` on a list, an avatar with `nds-sm` in it is 80px, not 32px. Move the knob onto the parts it should change. The same holds for `--featuredicon-size`, `--star-size`, `--progress-size`, `--chip-size` and `--feedback-size`.
- **Persona** — `nds-persona-desc` is `nds-persona-description`, and its knobs `--persona-desc-FS`, `--persona-desc-LH` and `--persona-desc-color` are `--persona-description-FS`, `-LH` and `-color`.
- **Popups** — `data-portal`, `data-no-portal` and `data-dropmenu-portal` are removed, with no alias: an open menu sits in the top layer and stays inside its wrapper. `NDS.portal()`, `unportal()`, `needsPortal()`, `stackingZ()`, `closest()`, `queryAll()` and `querySelector()` are removed: use the DOM's own `closest()` and `querySelectorAll()`, which now reach an open menu. The `ndsDropmenuItem` event is removed: in a click listener, read `e.target.closest('.nds-dropmenu-item')`.
- **Page Layout** — `nds-full-width` on `body` is removed, with no alias: put it on `.nds-content-layout` (`layout_class` in page front matter). The header and the footer follow it.
- **Page Layout** — `.nds-main-content` is renamed `.nds-content`, and its knobs `--main-padding-block`, `--main-padding-inline` and `--main-gap` are renamed `--content-padding-block`, `--content-padding-inline` and `--content-gap`. No aliases.
- **Section** — `nds-noBg` on a section is removed, with no alias: use `nds-ghost`. On a page with no side column, `nds-noBg` also added space above and below a run of such sections; `nds-ghost` does not, so set `--section-margin-block-start` and `--section-margin-block-end` where you need it.
- **Section** — `.nds-section-shape` is removed: put an `.nds-section-icon` inside `.nds-section-title`. Its knob `--section-shape-size` is renamed `--section-icon-size`. No aliases.
- **Section** — `nds-minimal` on a float action or a button is removed. Write `data-hidden="sm sr"` on each button's label: on phones the button shows only its icon, square.
- **Section** — `nds-max-width` on a section body is `nds-breakout`, the name Cards use for a part that runs to their edges. No alias. It works only on a body that is a direct child of the section. It runs one page gutter past the content, so on a screen wider than the max width it stops short of the screen edge. Beside a side menu it stays in the content column.
- **Selection** — the `nds:table:selection` event. Listen for `nds:selection:change` on the list: its `detail` is `{ list, items, count, total }` (it was `{ selectedCount, totalCount, selectedRows, selectedIndexes }`).
- **Selection** — `NDS.Selection.reinit()` is removed. `NDS.Selection.init()` does not count every list again: call `NDS.Selection.refresh()` for that.
- **Side Info** — `nds-sm`, `nds-md` and `nds-lg` on `.nds-sideinfo` are removed, with no alias. The column is 400px wide, or 300px when it holds a table of contents: set `--nds-sideinfo-width` for another width. `--nds-sideinfo-width` is no longer set on `:root`. Below 960px the column is always full width. `nds-sticky-sm` and `nds-sticky-md` work without `nds-sticky`. Fixed: a sticky column beside the title stayed sticky only while short. Added: several cards in one column stack with a gap, set by the new `--nds-sideinfo-gap` knob (default `--spacing-4xl`).
- **Side Info** — `nds-card` on the `aside` itself is removed. Move `nds-card`, with `nds-stroke` and `nds-shadow`, to a `div` inside the `aside`: the aside is the column, and the card sits in it. Set `--card-width` on the element with `.nds-card`, not on the aside: on the aside it no longer reaches nested cards.
- **Side Info** — `instance.updatePosition()` and `instance.updateStickyState()` are removed, with no alias: the column re-measures itself when the hero resizes or the fonts load. Remove the calls.
- **Side Menu** — the `--toggle-height` knob is renamed `--nds-sidemenu-toggle-height`, and `--toggle-transform` is removed. No aliases. The side menu no longer styles `li.redirect.external`: remove the `redirect` class.
- **Slider** — `NDS.Slider.reinit(el)` is `NDS.Slider.refresh(el)`. `NDS.Slider.init()` does not measure again.
- **Sort** — `data-sort-dir` is renamed `data-sort-order`, and `dir` is `order` everywhere: `initialState: { key, order }`, `urlSync: { keyParam, orderParam }` (was `dirParam`), `apply(key, order)`, and the `getState()`, `onChange` and `nds:sort:change` results. Tables' `getSortDirection()` → `getSortOrder()`. No aliases. A Filter's sort writes `?sort=price&order=desc`: read `order` on the server. A link with `dir=desc` opens ascending. A sort in the URL now wins over `initialState` and over a sorted state written in the markup, and the markup follows it; before, `initialState` won and a shared link opened in the server's order.
- **Sort** — `detail.sort` on `nds:sort:change` is the root element: read the instance from `detail.sort.ndsSort`.
- **Status Section** — `.nds-404` is removed: use `.nds-status-section`.
- **Stepper** — `NDS.Stepper.setFallback()` and `getFallback()` are removed: write `nds-vertical` or `nds-radial` on the stepper instead. The `nds-horizontal-lg`, `nds-vertical-lg` and `nds-radial-lg` classes are removed: the layout class is the desktop layout, and `-sm` / `-md` set phones and tablets. `nds-radial nds-vertical-lg` becomes `nds-vertical nds-radial-sm nds-radial-md`. The deprecated `NDS.Stepper._applyLayout()` and `NDS.Stepper._stamp()` are removed: call `NDS.Stepper.init()`.
- **Stepper** — `nds-cardView` on a stepper is removed, with no `nds-card-view` in its place: put `nds-card` on the stepper, on every step or on every step's content.
- **Stepper** — `next()` on the last step moves the stepper one past it, the same state a `data-current` past the last step gives. `data-current`, `instance.currentStep` and `detail.currentStep` of `nds:stepper:change` are the step count plus one once the flow is completed (they stayed at the last step). A further `next()` returns `false` (it returned `true`). `NDS.Stepper.get(id)` finds only a stepper that is in the page. A listener that compares `currentStep` to the step count must also test the count plus one. These are behavior changes, so `NDS.init.audit()` does not flag them.
- **Swiper** — A swiper far down the page has no `data-nds-swiper-initialized` and no `slidesPerView` at load, even after `NDS.init.ready`. Code that reads its state at load calls a method first, such as `goTo()`, or waits for the attribute.
- **Swiper** — The current bullet carries `data-state="active"`, not `data-status`. Key your CSS on `.nds-bullet[data-state~="active"]`.
- **Switch** — `.nds-switch-container` is renamed `.nds-switch`, and the element that held the input and the track is renamed `.nds-switch-toggle`, with no aliases. `nds:switch:change` now fires from `.nds-switch-toggle`. `NDS.init.audit()` names each one.
- **Tables** — the `nds:table:sort` event. Listen for `nds:sort:change` on the table: `detail.key` is the column index and `detail.order` the order.
- **Tables** — `table-actions`, `actions-column` and `checkbox-column` are renamed `nds-table-actions`, `nds-actions-column` and `nds-checkbox-column`. No aliases.
- **Tables** — `nds-mask` (the scroll-edge fade) and its `--mask-fade-distance` knob are removed, with no replacement: delete the class. The scroll box still writes `has-more`, `at-start` and `at-end` in its `data-state`.
- **Tabs** — The unprefixed `center` class is removed. Use `nds-center` on the tab list.
- **Tags** — a status tag's solid look `nds-inverted` is `nds-dark`, as on Featured Icon. Normal tags no longer take a solid look (`nds-inverted`) or `nds-ghost`, and status tags no longer take `nds-outline`. An icon-only tag now keeps its `.nds-label` readable by screen readers; existing icon-only markup renders the same, and adding a label to it is recommended, not required.
- **Tokens** — `--img-overlay-color` is renamed `--background-image-overlay`. `--colors-tertiary-alpha-10` and `--colors-tertiary-alpha-20` are removed: use `color-mix(in srgb, var(--colors-tertiary-500) 10%, transparent)` (and `20%`). No aliases. `NDS.init.audit()` names each (rows in `_data/migrations.yml`). Copy the Hajj pack again: the old one sets the old overlay name.
- **Toolbar** — `nds-bar-row`, `nds-bar-start`, `nds-bar-end` and `nds-bar-text` are renamed `nds-toolbar-row`, `nds-toolbar-start`, `nds-toolbar-end` and `nds-toolbar-text`. No aliases; `NDS.init.audit()` names each, and its new `toolbar-part` check flags a part outside a `.nds-toolbar`.
- **Top Bar** — Today, the clock and the weather are no longer ids, and the script no longer writes their icons. `#nds-date` is a `<time data-date-today data-calendar="hijri" data-date-format="long" data-date-era>`, and `#nds-real-time-clock` a `<time class="nds-clock">`, each in a `.nds-meta-item` with its own icon. `#nds-weather-info` and `#nds-city-name` are one `.nds-weather`, with `data-latitude` and `data-longitude`, and the city's name as text in a `.nds-weather-city` inside it. `data-city` and `data-city-en` are removed: write the name in the page's language, or mark it with `data-i18n`. Copy the markup from the [Top Bar](https://mazin-musleh.github.io/NDS-vanilla/ui-shell/topbar.html) page. `nds-text-icon` is removed. The city lookup from coordinates is removed: write the names.
- **Top Bar** — `NDS.TimeDate` and `NDS.CityWeather` are removed. The loader starts Today, the clock and the weather; `NDS.Date.fill()`, `NDS.Clock.init()` and `NDS.Weather.init()` write them again. `NDS.TimeDate.getHijriDate()` → `NDS.Date.format(NDS.Date.getToday(), { calendar: 'hijri', format: 'D M YYYY' })`.
- **Digital Stamp** — The top bar opens and closes the stamp. The tab needs `data-topbar-toggle` and `type="button"` (drop `role="button"`), and `#nds-digital-stamp` needs `class="nds-topbar-expander"`: without them the tab opens nothing. Wrap the notices and the register in a `.nds-topbar-expander-content` inside the `.nds-content-wrapper`: it holds the stamp's space above and below. `NDS.DigitalStamp.open()`, `close()`, `toggle()` and `isOpen()` → `NDS.Topbar.open('nds-digital-stamp')` and the others. `nds:digital-stamp:opened` and `closed` → `nds:topbar:opened` and `closed`, with the stamp in `detail.expander`. See the [Digital Stamp](https://mazin-musleh.github.io/NDS-vanilla/ui-shell/digital-stamp.html) page.
- **Icons** — 16 content icons take the Hugeicons names, with no aliases: `hgi-layout-2-column` is `hgi-layout-two-column`, and `hgi-cplusplus` is `hgi-cpp`. The old class shows no icon. `NDS.init.audit()` names each one. The [Migration](https://mazin-musleh.github.io/NDS-vanilla/guides/migration.html) page lists them all.
- **User Feedback** — the widget's form no longer has `action="/submit" method="POST"`: add your endpoint as `action`, or nothing is sent. The answer and Submit buttons lose `aria-label`s that repeated their text, and Submit loses the unused `data-answer="submit"`. A dismissed success message no longer resets the widget.
- **Voice Input** — `data-target` is removed. Use `data-voice-target`.

The 1.x releases (1.0.0 to 1.12.0) are in [CHANGELOG-v1.md](https://github.com/mazin-musleh/NDS-vanilla/blob/main/CHANGELOG-v1.md).

[Unreleased]: https://github.com/mazin-musleh/NDS-vanilla/compare/v2.4.0...HEAD
[2.4.0]: https://github.com/mazin-musleh/NDS-vanilla/compare/v2.3.1...v2.4.0
[2.3.1]: https://github.com/mazin-musleh/NDS-vanilla/compare/v2.3.0...v2.3.1
[2.3.0]: https://github.com/mazin-musleh/NDS-vanilla/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/mazin-musleh/NDS-vanilla/compare/v2.1.2...v2.2.0
[2.1.2]: https://github.com/mazin-musleh/NDS-vanilla/compare/v2.1.1...v2.1.2
[2.1.1]: https://github.com/mazin-musleh/NDS-vanilla/compare/v2.1.0...v2.1.1
[2.1.0]: https://github.com/mazin-musleh/NDS-vanilla/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/mazin-musleh/NDS-vanilla/compare/v1.12.0...v2.0.0
