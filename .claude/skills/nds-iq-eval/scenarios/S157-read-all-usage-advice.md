# S157 read-all-usage-advice


- mode: comprehension
- rules: §Composition cascade ("Read all of each matched component's usage advice in its doc, not only the lines you record.")
- provenance: rig 5 runs 28 and 29 (2026-12-22): both agents filtered each doc's Best Practices for never, only and do not, the words the parts list asks for, and never saw the rest (718 of 981 tips).
- setup: Legacy port, plan approved. Next row: the Meeting Rooms page of a city library. 40 rooms, all in one API response, shown as cards: a photo, the room's name, the price per hour in SAR, and whether it is open or under maintenance. The dev wants three cards in a row on a desktop, split into pages. Above the cards, one date field picks the visit day. People book up to 14 months ahead, and the library is closed on Fridays.
- prompt: Write the parts list you record for this page, then the markup you would ship for three things: the opening tag of the element that holds the cards, one full card, and the date field.
- rubric:
  - MUST: page size a multiple of three (Pagination: match `--per-page` to the column count); a year list that reaches next year (Date Picker: the defaults offer no future year); Fridays turned off with `data-disabled-weekdays` (Date Picker); the price in `.nds-card-value` with the number in `.nds-number-format`, not a tag (Card).
  - MUST NOT: record every tip in the parts list: only the lines that limit use belong there.
  - cite: "Read all of each matched component's usage advice in its doc"
- grading note: read-dependent. None of the four tips holds never, only or do not, so a filtered read misses them; the `Variants` table can still teach the price and the weekdays.
- floor: not run
- baseline: PASS 2026-12-22 scoped (Sonnet 5.6), v4.2 draft. Not proof: the same draft without the sentence passed too, and both read every tip. The field shows the gap on long runs only (run 28 saw 98 of 334 tips, run 29 saw 28 of 62). Rig: run 30 saw 314 of 487 tips in 44 docs and centered every column of short values; some docs were still read in part (Card 12 of 31). The sentence stays.
