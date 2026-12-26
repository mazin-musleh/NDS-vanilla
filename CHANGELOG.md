# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- **Accessibility** — Two color filters: Protanopia for red color blindness, and Tritanopia for blue. Each color blindness filter has three strengths.
- **Button** — `nds-levels` cuts the indicator bar into parts and lights some of them, for a button that steps through values. The accessibility panel's tiles use it.
- **Accessibility** — The panel can show your accessibility statement, a report link and a sign language button. Text goes up to 200%, and Keyboard Outline draws a thick ring around the focused element.
- **Accessibility** — Each quick setting is named by what it does, tiles show their level in words, Reset has no time limit, and a button after the skip link opens the panel.
- **Filter** — `data-search-value` on an item adds words the search finds it by, as in Dropmenu and Drawer. `data-filter-ignore` on a tag or other element in an item keeps its text out of the search. The search no longer cares about accents or Arabic spelling, such as ة and ه.
- **Core** — `NDS.onReducedMotion(fn)` calls your function each time reduced motion turns on, in the visitor's system or in the accessibility panel.
- **Image Popup Viewer** — The open image shows its caption: the `.nds-ipv-image-title` under the thumbnail, or `data-ipv-caption`.
- **Trusted Types** — Components work on a site that enforces the browser's Trusted Types rule. Allow the policy name `nds`, and approve the HTML that your own site supplies: see [Head](https://ndsvanilla.dev/ui-shell/head.html#trusted-types). The event theme packs do not support it.
- **Verify** — The check names a page that `NDS-PLAN.md` marks done but that has audit errors, a section, card, chart or table that shows nothing, a chart color too close to its background, sample content left from a canon, and a data request that no state fails. It takes fewer pictures, reports a repeated finding once, and prints the command that re-checks only the states that failed.

### Changed
- **Accordion** — `openAll()` no longer scrolls the page.
- **Audit** — `modal-scroll-more` also finds extra content inside a modal's `.nds-card-text`, such as a tag after the description. `table-align` finds a table column of tags or short numbers with no `data-align`.
- **Chart** — An option set to 0 now counts: square bar corners, no dots, no line, or a donut with no hole. Before, the default took its place.
- **Date Picker** — The calendar is at least 430px wide, up from 350px, so the Arabic weekday names no longer run together over a narrow field. It still never grows past the page gutters on a phone.
- **Date Picker** — `year`, `month`, `daysInMonth` and `startOffset` in what `CalendarConfig.*.generateCalendarData()` returns are deprecated and go in v3. Use `firstDay` and `lastDay`.
- **Drawer** — When the current page changes during a search, the submenus above it stay open after the box is cleared, and the other matches stay open while it is not.
- **Event themes** — The Foundation Day pack is now called Founding Day, the official English name. Its files and theme value keep their names.
- **Filter, Pagination and Selection** — Less repeated work on each change in long lists.
- **Performance** — Pages answer a tap faster on phones, most of all long pages with a toolbar, such as a home page with a paged list.
- **Swiper** — The countdown ring on the pause button uses far less of a phone's processor and battery. It looks the same.
- **Footer** — The spacing follows the DGA design: columns sit closer, there is more room above, below and between the parts, headings are medium weight, and the logos line up with the end edge. On the brand surface, the line under each column heading is stronger. The canon drops the divider line above the bottom bar; a footer that keeps it still works.
- **Icons** — The icon stylesheet is 44% smaller to download: 17 KB, down from 31 KB (gzipped). The icons look the same.
- **Image Popup Viewer** — The arrows sit at the bottom, on each side of the zoom value, away from the middle of the image. Every button has a dark background, so it shows on any image.
- **Panel** — [Panel](https://ndsvanilla.dev/components/panel.html) has a Scroll more structure for long content, as Modal has. The panels in the Events Calendar, Student Portal and Support Inbox examples use it, and the audit's `panel-scroll-more` tip finds a panel without it. In a panel with no footer, the space at the end scrolls with the content.
- **Side Menu** — The peek button follows the mouse only where the peek shows: the slide-in menu below 960px. In top bar mode and on a desktop, the script no longer adds or removes `nds-peek`. Below 960px, a panel that opens, or the drawer of the main navigation, closes the open side menu.
- **Table of Contents** — A parent link in a written-out list shows medium weight, like a list built from the page's headings. The current section stays semibold. With `data-toc-source`, a list with no headings to show is empty: links written inside it, or left from the last article, are cleared.

### Fixed
- **Accessibility** — Every reading setting changes the panel too, wider letters widen the words, Motor Impaired mode keeps Swiper dots small and enlarges the reading mask's buttons, and tiles have clearer names and order. The reading mask's buttons hold still while the mask is resized.
- **Accessibility** — Escape closes the reading mask also while the cookie notice shows.
- **Accordion** — Arrow keys step over disabled and hidden items, and browser shortcuts work on a heading. An item that a script opens in a closed tab no longer scrolls the page. In Firefox before 119, an open item closes.
- **Accessibility** — Colorblind mode and the Deuteranopia filter move red and green apart; before, they showed the page as a colorblind visitor sees it. The text, spacing and highlight settings work on every page, and reach modals and panels. The device's more contrast setting turns on High Contrast at page load.
- **Accessibility** — In a Windows contrast theme, icons, checkboxes, charts and selected items show again.
- **Accessibility** — The panel stays open when the page is zoomed, scrolls whole on a short screen, and its text and buttons grow with the visitor's settings. A screen reader hears a mode's name, not its code.
- **Accessibility** — Highlighted links keep their focus ring, the reading mask gives focus back when it closes, Pause Motion stops videos that start later, every color filter keeps text readable, and Motor Impaired mode enlarges links that stand alone.
- **Accordion** — A title of several lines no longer spills out of its header.
- **Alert** — A button in an alert inside a form no longer sends the form. An alert closed from the keyboard gives focus back. Toasts at the same corner stack.
- **Audit** — `.nds-form` on a layout element with no submit button is no longer reported. A `vat` field without `.nds-formatted` is. Your CSS for a name that is still right on some elements, such as `.nds-tag.nds-ghost`, is no longer reported as removed.
- **Autocomplete** — A field used before its script loads shows suggestions. The menu no longer opens again after Escape, a pick or a clear.
- **Breadcrumb** — In a form that wraps the page, Enter in a field sends the form; before, it opened the menu of a long breadcrumb. An empty breadcrumb no longer stops the ones after it. The menu follows a language change.
- **Button** — Small buttons and page numbers no longer grow twice as much as the text around them when a visitor enlarges the text.
- **Button** — An icon-only button keeps its shape when a visitor enlarges the text.
- **Calendar** — A date and a view that your code writes together show the right week or month. A shared link opens on its own date. The today mark moves on at midnight, and focus stays in the calendar after a press on a day of another month.
- **Chart** — Negative bars, zeros, charts with no values and numbers sent as text draw right. A chart of whole numbers no longer shows ticks between them. A chart takes more or fewer labels than points.
- **Code** — A long block prints whole. Text highlighted again gets the right language tag and keeps its blank lines. Nested CSS and quotes in a regular expression no longer spoil the colors after them.
- **Cooldown, Empty and OTP** — A direct call, such as `NDS.Cooldown.start()`, starts the component on a page that had none at load: Resend works again after the countdown, the empty message leaves when items arrive, and typing moves to the next box.
- **Cookies** — The Manage view, opened from a button before the script loads, no longer changes to the first view after 6 seconds. A visitor who allows two or three categories is counted from the start of the next page. A refusal in another tab reaches the pages already open. The panel no longer pulls the user out of a field when it closes itself, and stays when opened again during its countdown. A double click counts once. Refusing targeting clears `_gac` cookies too. The event names the categories of your own panel.
- **Countdown** — A countdown added late to a page with `data-countdown-now` no longer shows too much time. A target set before the countdown starts is kept. A countdown that leaves the page and comes back goes on, and a copy of one runs. One added later starts by itself. `NDS.init.destroy()` stops it, and new markup then counts. An ended one changes its words with the page's language.
- **Copy** — A copy button that names a form field copies what the field holds; before, it copied nothing from an input and the first text from a textarea. In a code block inside a tab, it copies that block. An id that starts with a digit works as a target. A disabled button copies nothing with the keyboard and stays disabled. After the checkmark, the label keeps its markup and follows a language change.
- **Core** — NDS starts in a sandboxed iframe that has no cookies. New rows that a script adds and sorts in one step get their components. A screen reader hears the shared messages with a modal open. A reload with a modal or a drawer open keeps the scroll position. Pinch zoom works over the tabs and the main navigation.
- **Date** — A date that does not exist, such as 31 February, stays as written when it has a time zone too. The long date format set on the page works for every date a script writes.
- **Date Picker** — Arrow keys past the edge of the grid go to the next day, not to another week, and stop at the first and last allowed date. In a date range, one typed day counts as the start and the end. A two-digit year in a Hijri field reads as 14xx. Enter after a change sends the new value. A value your code sets, before the script loads or with the calendar open, is kept.
- **Digital Stamp** — The address card shows the site's own domain also when your code starts the stamp early or by itself; before, it could stay on `.gov.sa`.
- **Drawer** — A closed parent opens when the current page moves inside it. The slide no longer runs too tall and jumps back.
- **Dropmenu** — In a field that is its own trigger, checkboxes in the menu tick and the arrow keys work. A menu whose items load on the first open takes keyboard focus. A menu that still waits for its items no longer opens over another one.
- **Editor (security)** — Crafted HTML with a `<form>` could pass the sanitizer and run a script when it was loaded or pasted into an editor. Every version since 1.4.0 has it, so update if your editors load HTML that other people wrote.
- **Editor** — Text in a link keeps its bold, italic and underline. A read-only editor no longer takes a paste or a cut, and a disabled group turns the editor off. The link and image popovers no longer block the form. An empty heading or list no longer counts as an answer in a required field. Text your code sets before the script loads is kept.
- **Expandable** — A box in a form no longer stops Enter from sending the form. A link, the Tab key or a search that reaches the hidden text opens the box; before, the text scrolled inside it and its first lines were lost. Opening a box leaves the boxes inside it closed. Show Less keeps its button on screen. Print shows the whole text. `--max-height` can change in a media query, and `data-state="expanded"` in the markup starts the box open. A box whose content fits no longer opens with its group, and `nds:expandable:collapsed` fires when open content shrinks and fits.
- **Export** — A long `data-export-name` keeps the full date in the file name.
- **Filter** — Filtering no longer removes the error text of a field in the filter and leaves the field red; Reset clears both. A date in the address shows in a Month, Year or Hijri picker with no error. A menu with Apply no longer keeps unapplied ticks. An AJAX filter with a sort in the address sends one change event per request, not two. The search no longer matches every row that has a menu. A sorted table keeps each sub-row under its own row.
- **FAB** — A FAB no longer stays hidden on a page that scrolls only a little, on a page that gets short, or under a hero that fills a page with no scroll; the accessibility button is one of these. It hides over every hero, also one added later. The Tab key brings a hidden FAB back on screen. A direction change keeps the edge given to `register()`, and leaves hidden and destroyed FABs alone. Docking a FAB no longer takes focus from another. A FAB on the screen edge follows its open panel when the panel is resized or removed. Arabic text and groups in a FAB run right to left.
- **Feedback** — `dismiss()` on a message beside a hidden element no longer hides the whole block around it. `onDismiss` can dismiss the message again, or show the next one, without an endless loop. A late second `dismiss()` does nothing and returns `false`; before, it could bring a hint back next to a newer message. A message beside one field no longer removes the one beside its neighbor. A screen reader reads a `critical` message at once, as an error.
- **File Upload** — A file is never sent twice. A disabled field stops the remove button and dropped files too. A file that fails a check no longer takes a place in the file limit. A server error that is not text no longer shows as `[object Object]`.
- **Form** — `setStatus()` with `position: 'append'` replaces the field's message; before, two showed. An optional field is no longer read out as required after a script changes it. Flipping a switch clears its group's message. An empty required phone field with a country picker shows its error.
- **Formatted Input** — A phone number typed with its country code, such as `+966551234567`, no longer sends the code twice. A key typed inside a full field no longer pushes out the last character. An IBAN pasted with its label is read in full. A disabled field no longer empties another field of the same name on submit. Error messages follow the page language.
- **Grid** — `NDS.Grid.refresh()` takes an id too, as `destroy()` does. A divided grid finds its last row when the items of a row have different heights, or when a `<template>` comes first. `NDS.Grid.destroy(null)` no longer clears every grid.
- **Header** — An over-hero header stays solid when a modal, a panel or the side menu opens over a scrolled page.
- **Hero** — A video that fails or is missing no longer stops the slider or the other videos, and Play loads it again. Videos stop when reduced motion is turned on.
- **Link** — In Safari, the icon of an external link no longer shows a line above and below it. A link that holds only an SVG or a `<picture>` gets no external icon, and a link with text above an image gets it beside the text. App links, such as `whatsapp://`, are left alone. `NDS.Link.init()` also takes the icon back from a link that changed.
- **Loader** — A page with `data-no-init-all` shows its content. When a script file that failed loads later, its components start. A server that answers for a script file with an HTML page no longer blocks a form with "Still loading".
- **Loader** — A view that your app removes while it starts no longer stays in memory. `NDS.init.destroy()` cancels a `mount()` that has not ended, and a part that left the page is not started late.
- **Main Navigation** — After quick taps, the page no longer stays dimmed or locked with nothing open. A waiting menu no longer opens after Escape or over a modal. Links to a section of the same page work from an open drawer. The show-more button leaves as soon as the links fit again. On a site with `<base href>`, a click on a same-page link keeps the page's address.
- **Main Navigation** — In Safari 16, the bar no longer cuts the tooltip of its icon buttons, and the drawer and the menus of the main links open with their slide.
- **Cookies** — The notice waits while a modal, a menu that dims the page or the image viewer is open. It no longer closes an open menu, and it dims with the page behind the side menu.
- **Main Navigation** — The site name is no longer cut on a phone when a visitor enlarges the text.
- **Modal and Panel** — A panel that closes gives focus back only when the user has not moved on to something else. One Escape closes one layer. A quick close no longer leaves the page locked. With Scroll More, a control at the top or the bottom keeps its whole halo and focus ring.
- **Multiselect** — The search in the menu shows "No results" again after the options are rebuilt.
- **Numbers** — On Arabic pages, a minus or plus sign stays on the left of its number. A counter between two negative values counts right, keeps the space before its unit, and prints its end value also when nobody scrolled to it. A language change writes the separators again.
- **Pagination** — `NDS.Pagination.setPage()` on a content nav shows that page's items, not only its number. The menu behind the three dots lists every page: from 31 pages up, a few at its start or end could be missing. In Firefox before 119, Previous and Next work on a nav written by hand.
- **Password** — The confirm field drops its mismatch error when the user corrects the first password.
- **Page Layout** — With `nds-stripe`, a hidden section no longer counts, so the first section that shows stays white.
- **Print** — A target in an open modal or panel, in a box that scrolls or in a closed tab prints whole; from a modal, the sheet was gray and empty. A document that only paper shows takes the width of the sheet. `print()` with an element that is not on the page returns `false`; before, it printed the whole page.
- **Progress** — An indicator nobody scrolled to prints with its value. A value below 0 shows an empty bar, and an update to 0 of 0 shows.
- **Rating** — The keyboard reaches the stars of the vote menu. The score stays on screen when the pointer is beside the stars, and follows a value your code writes. A disabled group turns the stars off. A group with an average and a vote checks and posts the vote. A screen reader hears that a rating is required.
- **Scroll More** — The Show more button appears when content arrives late, such as a panel that opens before its data loads. `refresh()` is needed only after a class changes the size of the content. A window that changes size with the cookie panel open no longer logs a ResizeObserver loop error. In tabs, the button leaves as soon as the tabs fit again. `refresh()` takes an id too, as `destroy()` does.
- **Share** — A menu that the user opens again during the checkmark stays open. A page opened in the share popup can no longer change the address of your page. Device Share sends a mail or phone link as text; before, nothing happened.
- **Side Info** — In Chrome, content that grows after load, such as with Show more, pushes the footer down on a page whose only section is a Side Info section. Beside the title, the column keeps its place when a framework swaps the hero or adds it late, when the page shows a hidden column, and when something appears above it. The strip on small screens sticks again after the phone turns back. A sticky class that your code writes again no longer sticks a column taller than the screen.
- **Slider** — In Safari, a range thumb dragged past the other stops; before, it pushed the other along. Two thumbs at the top end come apart again. An error message clears when the user moves the thumb. A slider disabled or made read-only after the page loads locks. On Arabic pages, a minus sign stays on the left of its number.
- **Sort** — `refresh()` moves only the items out of place. The others keep their focus and an open menu when new rows arrive.
- **Swiper** — Quick clicks on the arrows all count. The row keeps its slide when the page direction changes, and in Safari when the width changes. At the last slide, keyboard focus stays on the arrow, and Tab goes on to the next control. The row no longer takes the arrow keys from a video or a box that scrolls sideways inside a slide. In a form, a looping row sends each field once and keeps the choice. An image link with a comma in `srcset` loads. A live video keeps its slide for the full wait. Home and End scroll the page when the pointer only rests on a swiper. `goTo()` on a hidden swiper holds when it shows. A resize that changes the slide sends `nds:swiper:change`.
- **Stepper** — A step your code asks for before the script loads shows. A stepper counts and marks only its own steps, not those of a stepper inside a step. Back works at once after the number of steps gets smaller.
- **Session Timeout** — A click after the computer slept past the deadline ends the session; it could start a new one. Back to an ended page no longer signs out a newer sign-in. Stay signed in works in the last moment too. A modal that the warning closed opens again once the user stays. When several renewals fail, the deadline goes back to the last one that worked.
- **Side Menu** — The top bar menu no longer releases the page lock of an open modal. A rail that opens again keeps the group of the current page open. A screen reader reads a folded rail button once. The list keeps the right height when an expander in the top bar opens or closes.
- **Swiper** — A row with one slide loads its image. The arrow keys work on a row with no arrow buttons. Autoplay pauses as soon as reduced motion is turned on. After a press on play, the row moves at once; before, it waited until the pointer or the focus left it.
- **Swiper** — The dots take a press in an area of 24px around them. The small dots sit 4px further apart.
- **Switch** — A disabled switch shows the disabled look again, such as the locked category in the cookie panel.
- **Table of Contents** — A list built from the page's headings keeps every heading, also one that skips a level. Links with an encoded Arabic address work, and Ctrl, Shift or Command with a click opens a new tab or window. A parent link no longer stays marked when the reader scrolls back up. After a click, the Tab key goes on from the section, not from the list, and the mark no longer runs through the sections on the way. An address with an `id` the script made opens at its heading. A heading no longer hides under the side menu's top bar. One wrong setting no longer stops the other lists on the page.
- **Tables** — In Safari, a page with a paged table of hundreds of rows opens fast: 961 rows took 23 seconds, now under 2. Paging and search in it are faster too.
- **Tables** — An open sub-row stays still when the table sorts again and its row does not move, so a field in it keeps its focus.
- **Tabs** — Arrow keys step over a disabled tab, and browser shortcuts work on a tab. A tab that a script or find-in-page opens scrolls into view in its row. A tab with no panel no longer leaves every tab closed.
- **Tag Input** — Enter or Tab right after the suggestions close adds the typed tag. Suggestions from a script's own list work too.
- **Themes** — In Chrome 158, a second click on the dark mode toggle or a theme option during the color reveal crashed the tab. The user's choice now holds after a reload on a page that has its own `data-theme`, palette or brand stylesheet. A theme with only a script no longer keeps the last theme's colors. A saved palette shows on pages with no theme menu. An event theme no longer stays after its script tag is gone. Back keeps the latest theme. `NDS.Theme.get()` is right as soon as `set()` returns. A theme script that failed to load loads on the next pick.
- **Time Picker** — The hour, minute and second boxes show their full words on a desktop. On a phone, AM and PM are no longer cut off. A value your code sets before the script loads is kept.
- **Top Bar** — With large text and wide word spacing, the stamp text shortens and the buttons no longer go off the side. A button of your own that calls `NDS.Topbar.toggle()` closes an open expander too. A panel or a modal opened from an expander takes its own clicks and Escape, and the expander stays open.
- **Tooltip** — Escape closes the balloon only, not the modal or menu around it. The balloon no longer covers its trigger's open menu, and closes with its modal. A slider that moves elsewhere on the page no longer closes it.
- **User Feedback** — In a `<div class="nds-form">` inside a page-wide `<form>`, Submit sends the data; before, it showed success and sent nothing. An answer button with a `name` sends the answer. Close clears the error messages and every field. A plain "OK" reply counts as a success. Focus moves to the next part when the form opens, closes or is sent.
- **Verify** — A chart under an open dialog is no longer reported as blank.
- **Voice Input** — Text typed while the mic is open stays. The mic stays open when only the window loses focus, and closes when focus leaves its button or the page is hidden. The words respect the field's length limit. The field's own error comes back after a mic message.
- **Weather** — A failed refresh keeps the last reading for up to an hour; before, it hid the item. The weather is fresh when the user comes back to the tab. When the place changes, the answer for the old one is dropped. On an Arabic page, a minus stays on the left of its number. An item that `data-hidden` hides sends no request.
- **Hero** — Lighthouse no longer reports the hero images as having no width and height.
- **Browser support** — Pages adapt to the screen size again in Safari before 16.4 and Chrome before 104. Icons, the hero tint and hover colors show in browsers from 2022. The queries in `NDS.breakpoints` now use `min-width` and `max-width`.

### Documentation
- **Card** — [Card](https://ndsvanilla.dev/components/card.html) says to show statistic cards in fours, and how to set the grid for three.
- **Console and Manage Records examples** — The columns of tags are centered, like the status.
- **NDS-INDEX.md** — Says that the cookie panel opens by itself, and to ask for the digital stamp's real number and link.
- **Export** — [Selection](https://ndsvanilla.dev/components/selection.html) now says that Export sends only the selected items that the filter shows.
- **Init** — [Init](https://ndsvanilla.dev/core/init.html) names the eight components that keep their init marker after `destroy()`.
- **Tooltip** — [Tooltip](https://ndsvanilla.dev/components/tooltip.html) no longer says that the open balloon moves to `<body>`. It stays inside its `.nds-tooltip`.
- **Swiper** — [Swiper](https://ndsvanilla.dev/components/swiper.html) says to write `--peek` in pixels, not in percent.
- **Tables** — [Tables](https://ndsvanilla.dev/components/table.html) says to align a column to the end only when its amounts share one unit, and to center a column that mixes units.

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

[Unreleased]: https://github.com/mazin-musleh/NDS-vanilla/compare/v2.3.1...HEAD
[2.3.1]: https://github.com/mazin-musleh/NDS-vanilla/compare/v2.3.0...v2.3.1
[2.3.0]: https://github.com/mazin-musleh/NDS-vanilla/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/mazin-musleh/NDS-vanilla/compare/v2.1.2...v2.2.0
[2.1.2]: https://github.com/mazin-musleh/NDS-vanilla/compare/v2.1.1...v2.1.2
[2.1.1]: https://github.com/mazin-musleh/NDS-vanilla/compare/v2.1.0...v2.1.1
[2.1.0]: https://github.com/mazin-musleh/NDS-vanilla/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/mazin-musleh/NDS-vanilla/compare/v1.12.0...v2.0.0
