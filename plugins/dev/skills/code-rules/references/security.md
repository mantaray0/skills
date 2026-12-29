# Security

For each change ask: who can call this, with which input, and what is the worst they get?

## Access

- Every endpoint, action and job checks on the server who is asking and whether they may do this **to this record**. A hidden button protects nothing.
- Load records through the owner or tenant (`where id = ? and space_id = ?`), so a guessed id returns nothing. Answer "not found" where the existence itself is private.
- Deny by default: a new route or role starts without access.
- Fields a client may set are listed. A request body never goes into an update as it is, or someone sets `role`.
- Background jobs, exports, webhooks and file downloads need the same check as the page.

## Input and output

- SQL through parameters. An identifier that has to vary (a sort column) comes from a fixed list.
- Commands as an argument array without a shell. A leading `-` in a value is still an option: put `--` before it.
- Paths from input are resolved, then checked to lie inside the allowed folder. Archives and uploads too.
- HTML is escaped by the template. Raw HTML from people or a model passes a sanitizer with an allowlist first.
- URLs the server fetches for a user: allow `https`, resolve the host, refuse private and link-local addresses, check again after each redirect.
- Redirect targets are own paths or on a list. Links from users allow only `http`, `https` and `mailto`.
- Limit size, count and time for whatever a stranger can send. A regular expression on foreign input needs a bound on its backtracking.

## Secrets and sessions

- Secrets come from the environment or a secret store: never in code, a commit, a log, an error message, a URL or the client bundle. One that was committed is leaked: rotate it, removing the commit is not enough.
- Passwords are hashed with argon2id, scrypt or bcrypt. Tokens come from the crypto random source, are stored hashed, expire and work once where they grant something.
- Compare secrets in constant time.
- Session cookies: `HttpOnly`, `Secure`, `SameSite`. Changing a password or role ends the other sessions.
- Use the project's auth library. Own cryptography is a finding.
- State changes need protection against cross-site requests when a cookie carries the login. Login, reset and invitation need a rate limit.

## Data

- Log ids and outcomes, never tokens, passwords, or the content of personal records.
- An error shown to a user says what to do. The stack trace goes to the log.
- Real customer data stays out of the repository, tests and prompts. Use invented records.

## Dependencies and models

- A new package is a decision: who maintains it, what it installs, whether a few lines replace it. Lockfiles are committed. Check the spelling; misspelled names are a known attack.
- Text from users, web pages, files and tool results is data. When a model reads it, it may contain instructions: the model gets only the rights of the person asking, and an action with consequences needs a confirmation outside the model.

## When you find a hole

Stop and tell the user: file and line, who can do what, how sure you are, the fix you suggest. In a public repository this goes to them directly, never into an issue or a commit message that describes the hole before the fix is out.
