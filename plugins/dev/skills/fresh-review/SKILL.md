---
name: fresh-review
description: Have a change reviewed by an agent that has not seen how it was written
argument-hint: "[branch, commit range or PR]"
disable-model-invocation: true
---

# Fresh review

Whoever writes a change does not review it. The reviewer gets the change and nothing of this conversation.

1. **Range.** From the arguments: $ARGUMENTS. Otherwise the current branch against the default branch, plus uncommitted changes. Say which range you use. Stop if it is empty.
2. **Requirement.** Find what was asked for: the issue, the pull request text, a plan file. Pass its location, or say that there is none.
3. **Dispatch.** Start the agent `dev:reviewer` with the repository path, the range and the requirement's location. Add no summary, no reasons and no opinion about the change: they would steer it.
4. **Red check.** The reviewer names tests and guards it doubts. For each, break the guarded code in the working tree, run that test, restore the code, and note whether it went red. Skip this step with uncommitted changes in the same file, and say so.
5. **Report.** Pass on the findings in the reviewer's order, with the red checks added. Where you disagree with one, keep it and add your reason.

Fix nothing yet. The user picks what gets fixed.
