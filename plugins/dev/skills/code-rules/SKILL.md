---
name: code-rules
description: "House rules for code: comments, naming, tests, security, commits. Use when writing, changing or refactoring code in any language, naming a file, symbol, table or route, writing a test, touching auth, input handling or secrets, or writing a commit message."
---

# Code rules

The project comes first. Where its `CLAUDE.md`, `AGENTS.md`, linter or the code around the change settles a question, follow that; these rules fill the gaps.

## Read when it applies

| Before you | Read |
| --- | --- |
| name a file, symbol, table, route, error code or anything public | [references/naming.md](references/naming.md) |
| write or change a test | [references/testing.md](references/testing.md) |
| touch login, permissions, user input, queries, files, HTML output, secrets, or a call to another system | [references/security.md](references/security.md) |

## Comments

Start with no comment. Add one only for a **decision**: a reason the code cannot show, at the line it explains. Test: cover the comment and read the code. If a reader would still get it right, leave the comment out.

- One or two lines, four at most, and only the reason: a sentence that repeats the condition below it goes, even next to a good one. A constraint, a trap, why not the obvious way, a deliberate simplification and why it is enough.
- The code is the truth. Change or delete a comment together with the code it explains.
- A doc comment on an export states what callers can rely on: units, preconditions, what happens on failure.
- A shortcut gets solved, or it becomes an issue where the project keeps them. A comment that excuses it (`HACK`, `FIXME`, "for now") reads as permission, and the next agent copies the pattern. A workaround for a documented upstream bug is a decision and stays, with the link.
- `TODO:` says what is missing and what would trigger the work. What the current change should deliver is never a `TODO:`.
- Plain text: emphasis comes from the words. Backticks around an identifier are fine.
- Leave out what a reader of the code cannot look up: plan, phase and ticket numbers, names of people, dates, what was considered and rejected.

```ts
// Retell, delete:  Loop over the members and remove inactive ones
// Retell, delete:  Archived projects are read-only      (above `archived_at is null`)
// Decision, keep:  The API caps a page at 100 and drops the rest without an error.
```

## Code

- Look for an existing helper, type or component before writing one. A rule lives in one place.
- One function, one job. Refuse early, then the main path without nesting.
- Data from outside (request, file, environment, API response) is parsed once at the edge into a typed value, with the project's schema library (in TypeScript usually Zod) instead of checks by hand. Inside, trust the type.
- An error is handled where something can be done about it; elsewhere it passes through. A `catch` that hides it is a bug.
- Generated files change through their source.
- Remove code instead of commenting it out.
- TypeScript: `strict`; `unknown` and narrowing where a type is open; `export function` for top-level functions; named exports unless a framework asks for a default; `import type` for types; `type` for shapes and unions.

## Language and characters

- Identifiers, comments, tests, docs and commits are in American English (`color`, `behavior`, `-ize`). Text for users follows the product's language and lives in its message files where it has them.
- Status is a word (`ok`, `failed`), never an emoji.

## Working

- A dependency the project does not have, a new public name and a security finding are the user's decision: stop and ask, with your recommendation.
- Stage files by name. Push, switch branches and delete what you did not create only when asked.
- A red check is a finding. Fix the cause; the check itself, its limits and its assertions stay as strict as they were.
- Report what ran and what did not. "Should work" means it was not checked.

## Commits

The format the project uses. Without one, Conventional Commits:

- `type(scope): subject`: imperative, lowercase, no trailing period, at most 72 characters. Types: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `style`, `build`, `ci`, `chore`; `!` marks a breaking change.
- A body only when the subject cannot carry the why. A ticket goes in the footer (`Refs: #12`, `Closes #12`).
- One commit, one purpose. A refactoring stands apart from the behavior change it prepares.
