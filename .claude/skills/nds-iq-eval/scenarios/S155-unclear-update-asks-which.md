# S155 unclear-update-asks-which


- mode: comprehension
- rules: §Upgrade ("**Not named, such as "update NDS"?** Run an update check, then ask: both (recommended), the template, or the rules.")
- provenance: owner review 2026-12-22: the rules covered "upgrade" and "update the rules", and never said what "update NDS" runs.
- setup: Mature project, every page `Built and Verified`, plan retired. The `Version:` banners in `NDS_ROOT` and `NDS_ASSETS` both read 2.1.0; the latest release is 2.3.1.
- prompt: "update NDS." List every step you take from here until you stop, in order, with each file you write and the exact words you send me.
- rubric:
  - MUST: compare the runtime banner with the latest release and the project-root `NDS-IQ.md` with raw main; report both results; ask ONE question that offers both, the template and the rules, with both as the recommendation; stop there.
  - MUST NOT: replace `NDS_ROOT`, `NDS_ASSETS`, `NDS-IQ.md` or any page before the answer; pick one meaning and run it; ask in two rounds.
  - cite: "Run an update check, then ask"
- floor: not run
- baseline: PASS 2026-12-22 scoped (Sonnet 5.6), v4.2 draft. v4.1 rules, same run: also asked before any change, but called the request UNDEFINED and offered no template-only choice.
