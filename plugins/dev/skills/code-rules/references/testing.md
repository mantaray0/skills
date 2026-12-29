# Tests

A test asserts something that can fail. If it still passes with the code under test removed, it proves nothing.

- **See it red.** A bug fix starts with a test that fails on the bug. A guard (a permission, a limit, a validation) gets a test that goes red when the guard is deleted: delete it, watch it fail, restore it.
- **Behavior through the public interface.** The title says what holds; the test survives a rewrite of the inside.
- **The expected value comes from the requirement,** written out by hand. Computing it the way the code does repeats the bug.
- **Real parts where they are cheap.** Queries and constraints run against a real database. A stand-in replaces what you do not own or cannot run: a payment provider, the clock, mail.
- **Each test sets up what it changes** and passes alone, in any order.
- **Wait for a condition,** never for an amount of time.
- **Refusals count.** Test the wrong role, the missing record, the empty list, the second click, next to the good case.
- **In the browser,** find things by what a person reads on the screen, and reach every control by keyboard.

A red or flaky test is a finding. Find the cause: shared state, order, a clock, a race in the product. Raising a timeout, retrying until green, skipping, or loosening an assertion hides it.

Coverage shows what no test ran. It does not show that what ran was checked.
