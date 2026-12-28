---
name: nds-sr
description: Check how a screen reader reads an NDS component or page in context, in English and Arabic, at load and after each step, with scripts/read-sr.mjs. Use after any change to what a component says, shows, hides or reorders, whether in HTML, CSS, JS or _i18n/, when adding a component, and for "check the screen reader", "how is X read", "SR check", "TalkBack / VoiceOver / NVDA says", "check aria-label", "is the Arabic label natural". NOT for axe rules and the Tab walk (scripts/check-a11y.mjs) or platform gaps against Google's guides (nds-web-audit).
argument-hint: "<component>"
---

# NDS Screen Reader Check

Apply this skill to: `$ARGUMENTS`. Empty = the components changed in the working tree.

axe checks that a name exists. This skill checks that the name makes sense where it is heard, in English and Arabic.

```bash
node scripts/read-sr.mjs components/pagination.html --at "main nav.nds-pagination:has(.nds-ellipsis)" --press ".page_3 .nds-btn" --press ".nds-pagination-next .nds-btn"
```

1. **Pick the steps.** List every state the component can reach (open, picked, collapsed, error, empty, last item), from its JS banner and doc page. Drive each one with `--press` or `--key`. The load state alone proves nothing: #42 showed only after two presses.
2. **Read each step aloud, English then Arabic, without looking at the page.** Ask:
   - Does it say what the eye sees: the number, the value, the count? A `!` line is a control whose visible text is missing from its name.
   - Can you tell where you are: current, selected, open, disabled?
   - Did the step say its result? The change is `announced:`, or on the control that has `FOCUS`. If neither, the user hears nothing.
   - Is each name clear alone, with no two controls that sound the same and do different things?
   - Is anything said twice, or is a state written into the name that the role already says?
   - Arabic: does it read as Arabic, not as translated English? Check gender and number agreement, the word order around `{n}`, the Arabic comma, and no English left from an NDS word. Sample content that is English in the markup is not a finding.
3. **Verify.** Each finding names what is heard, what should be heard, and a `file:line`. A wrong word is fixed in the script's `getStrings()` and in `_i18n/ar.json`.
4. **Lock it.** A fixed finding gets a case in that component's `scripts/check-*.mjs`, in both languages.

The script prints what Chrome hands to a screen reader. TalkBack, VoiceOver and NVDA each word it their own way, so never report it as tested with one. Name what a person should still listen to.

## Report

Verdict first, one line: `Reads well` or `N problems`. Then each problem: the step, what is heard in each language, what should be heard, `file:line`, and the fix. Say if the fix changes consumer markup: it then waits for a major. Fix only on the user's go.
