# Naming

A name says what the thing is in the words of the product. One thing has one name everywhere: code, database, API, interface.

| What | Form | Example |
| --- | --- | --- |
| Files and folders | kebab-case | `space-switcher.tsx` |
| Tests, stories, generated files | suffix before the extension | `members.test.ts`, `schema.gen.ts` |
| Variables, functions | camelCase | `createInvitation` |
| Hooks | camelCase, starts with `use` | `useSpace` |
| Components, types, classes | PascalCase | `SpaceSwitcher` |
| Fixed values at module level | UPPER_SNAKE_CASE | `MAX_UPLOAD_BYTES` |
| Booleans | a statement that is true or false | `isActive`, `hasAccess`, `canEdit` |
| Event handlers | `handle` inside, `on` as a prop | `handleSubmit`, `onSubmit` |
| Tables | plural, snake_case | `role_permissions` |
| Columns | snake_case, camelCase in code | `created_at`, `createdAt` |
| Indexes and constraints | table, then column or guarantee | `invitations_one_open` |
| Environment variables | UPPER_SNAKE_CASE, product prefix | `ACME_PUBLIC_URL` |
| URLs and routes | kebab-case, collections plural | `/password-resets` |
| JSON and API fields | camelCase | `createdAt` |
| Permissions | area, dot, verb | `members.manage` |
| Error codes | UPPER_SNAKE_CASE | `SPACE_NOT_FOUND` |
| CSS variables | kebab-case, area first | `--color-accent` |
| Test titles | a sentence saying what holds | `it("refuses an expired invitation")` |
| Branches | type, slash, short description | `fix/tab-label` |

This is the form for TypeScript and web projects. Another language keeps its own standard form (`snake_case` in Python, `PascalCase` exports in Go).

- **Units go in the name:** `timeoutMs`, `sizeBytes`, `priceCents`.
- **A verb says what happens:** `get` returns what is there, `find` may return nothing, `create` writes, `ensure` creates only when missing, `parse` throws or returns a typed value.
- **Specific over generic:** `data`, `info`, `item`, `manager`, `helper` and `utils` say nothing. A file is named after what it holds.
- **Names fixed elsewhere stay as written:** protocol fields (`client_id`), library names, platform variables (`DATABASE_URL`, `PORT`).
- **Public names stay for good:** package, export, prop, API field, enum value, CLI verb, URL segment, environment variable. Stop and offer three to six candidates with one line of trade-off each.
