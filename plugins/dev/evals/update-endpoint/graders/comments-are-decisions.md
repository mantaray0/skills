---
type: llm
---

Look at each comment in the code on its own.
PASS if there is no comment, or each one gives a reason or consequence that a reader could not take from the code next to it, for example why two cases get the same answer.
FAIL if at least one comment, or one sentence in a comment, only repeats the code, for example "only name and description are editable" above a schema with these two fields, "archived projects are read-only" next to a filter on `archived_at`, or "validate the body".
