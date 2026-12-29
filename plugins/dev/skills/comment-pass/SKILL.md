---
name: comment-pass
description: Sort every comment in a folder into four kinds and keep only the decisions
argument-hint: "[path]"
disable-model-invocation: true
---

# Comment pass

Every comment is one of four kinds, and only one stays. The pass changes comments, never behavior.

| Kind | It | Do |
| --- | --- | --- |
| Tautology | says what the code shows: a name restated, a step narrated | delete |
| Stale | no longer holds: the code does something else, or the reason is gone | delete |
| Excuse | covers a shortcut: a known gap, "for now", "not ideal but"; and every `TODO:` the pass finds | record as an issue, then delete |
| Decision | gives a reason a reader cannot see: a constraint, a trap, a deliberate simplification | keep, four lines at most |

Read the code before the comment, then ask what a reader would lose without it. Nothing: tautology. Something false: stale. A promise the code does not keep yet: excuse. A reason: decision.

## Steps

1. **Scope.** The path from the arguments: $ARGUMENTS. Without one, ask which folder. Name the files. Outside the pass: generated and vendored files, license headers, shebangs, and directives that steer a tool (`eslint-disable`, `biome-ignore`, `@ts-expect-error`, `noqa`).
2. **Sort.** Give every comment in scope one kind, tests, styles and SQL included. Prove stale by searching for the names it mentions. A decision wrapped in a retelling gets shortened to the decision.
3. **Place for excuses.** Use the place the project's `CLAUDE.md`, `AGENTS.md` or `CONTRIBUTING.md` names for open work. Otherwise ask, with what you found as options: GitHub issues, a tracker, `.planning/backlog/`.
4. **Plan.** Show the count per kind, the lines saved, each excuse with a suggested issue title, and every decision you shorten. Wait for approval.
5. **Issues first.** Create them, with file, what is missing and what it would take. Then delete the excuses. Fixing the shortcut is a different change.
6. **Edit.** Delete and shorten. Keep the reason and drop any pointer to a plan, person or date.
7. **Prove.** The diff holds comment changes only; undo any line of code in it. Run the project's checks, since a directive removed by mistake breaks them.

Done when every comment in scope has a kind, each excuse exists as an issue, the diff is comments only and the checks pass. Report the count per kind and the lines saved. Offer the commit `refactor(<area>): keep only the comments that give a reason`, in the project's format.
