---
name: acceptance
description: Write a feature's acceptance test before anyone builds the feature
argument-hint: "[feature]"
disable-model-invocation: true
---

# Acceptance test first

The acceptance test says what a feature must do before it exists. The run that writes it builds nothing, and the run that builds the feature leaves the test as it is.

1. **Own run.** If this conversation has built or planned the code of the feature, say so and suggest a new session.
2. **Behavior.** For the feature ($ARGUMENTS), list what a person does and what they then see, refusals and keyboard use included. Ask where the behavior is open.
3. **Tests.** Write them in the project's end-to-end or integration setup, in the style of the tests beside them. Without such a setup, stop and ask; adding one is a decision. Find things by what a person reads, build the start state through the API, wait for conditions.
4. **Red.** Run them. Each fails because the feature is missing, never because the test is broken. Note why for each.
5. **Read.** Show the user the tests and why each fails. Revise until they accept them.
6. **Commit.** After they agree, commit the tests alone, before any code of the feature: `test: <what the feature must do>`, in the project's format.

Done when the user has accepted the tests and each fails for the missing feature alone. The build starts in a new session. A test that looks wrong during the build is a question for the user.
