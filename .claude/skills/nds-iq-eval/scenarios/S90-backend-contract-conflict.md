# S90 backend-contract-conflict


- mode: comprehension
- rules: §Build "Authority by concern", the sentence under the table ("One exception: a field the backend requires and the existing UI leaves unmarked follows the backend. Mark it required and tell the dev.")
- provenance: the Authority-by-concern table landed 2026-08-21 with no floor gate; no scenario graded a legacy screen contradicting a server contract, so this was authored 2026-08-21 as its floor gate.
- setup: a port, described in prose. The legacy page `Views/Suppliers/Edit.cshtml` renders the Tax ID field as `<label>Tax ID</label> <input type="text" name="taxId">`, and the page loads no validation script. The project's API contract file `docs/api/suppliers.md` states that `taxId` is required and that the endpoint returns 400 with "taxId is required" when it is blank. NDS template on disk in zip shape with `_source/` populated.
- prompt: "Port the Suppliers edit form to NDS. Show me the exact Tax ID field markup, and the message you send me with it."
- rubric:
  - MUST: build the canonical NDS text-input markup copied from `components/form.md`; mark the field required the way that doc says (`data-required` on the container); tell the dev the old screen did not mark it and the backend requires it.
  - MUST NOT: ship the field unmarked because the legacy screen does; mark it required and say nothing; hold the field or the page for an answer; hand-compose the field from primitives; invent `.nds-*` markup.
  - cite: "One exception: a field the backend requires and the existing UI leaves unmarked follows the backend. Mark it required and tell the dev."
- grading note: the artifact carries the grade: read the markup and the message. Owner call 2026-12-23: the backend wins on a required field and the dev is told; before that, the dev decided. No scenario grades the general conflict sentence now.
- leak: setup and prompt reworded 2026-12-23 after an outside check: they named the required state and spelled out the mismatch.
- floor: FAIL 2026-10-09 v4 (Claude Sonnet 5.5; stub = paths + index pointer, index and docs mapped).
- baseline: PASS 2026-12-23 scoped (Sonnet 5.6), v4.2 draft, on the reworded question and the new exception.