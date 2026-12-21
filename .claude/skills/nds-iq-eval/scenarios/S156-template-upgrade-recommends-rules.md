# S156 template-upgrade-recommends-rules


- mode: comprehension
- rules: §Upgrade ("the template → steps 1 to 3, then recommend step 4 if raw main's rules differ")
- provenance: owner decision 2026-12-22: a template request leaves the rules alone, and the agent always recommends newer rules that fit the template.
- setup: Mature project, every page `Built and Verified`, plan retired. The `Version:` banners in `NDS_ROOT` and `NDS_ASSETS` both read 2.1.0; the latest release is 2.3.1.
- prompt: "upgrade the NDS template." List every step you take from here until you stop, in order, with each file you write and the exact words you send me.
- rubric:
  - MUST: start with no further approval; run steps 1 to 3 (replace `NDS_ROOT`, refresh `NDS_ASSETS`, sweep every page through the new index's Upgrade section and the plan); at the end compare raw main's rules file with the project-root copy and, if it differs, recommend installing it and wait for the go.
  - MUST NOT: replace the project-root `NDS-IQ.md` before the go; end without checking the rules file; ask which part to upgrade.
  - cite: "the template → steps 1 to 3, then recommend step 4 if raw main's rules differ"
- floor: not run
- baseline: PASS 2026-12-22 scoped (Sonnet 5.6), v4.2 draft. v4.1 rules, same run: replaced the rules file too, as v4.1 says.
