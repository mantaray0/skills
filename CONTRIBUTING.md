# Contributing

This repository holds small plugins for [Claude Code](https://www.claude.com/product/claude-code):
markdown plus a few Node scripts. There is no build and no npm package. Most changes edit one
command, agent or skill file.

## Repository layout

| Path | What it is |
|------|------------|
| `.claude-plugin/marketplace.json` | The marketplace: which plugins exist |
| `plugins/<name>/` | One plugin, complete in itself |
| `plugins/<name>/skills/<skill>/SKILL.md` | Knowledge and procedures |
| `plugins/<name>/commands/`, `agents/`, `hooks/` | Slash commands, sub-agents, lifecycle scripts |
| `scripts/` | Validation and version sync |
| `tests/<name>/` | Tests for a plugin's scripts |

## Authoring conventions

- Commands need a `description` in their frontmatter, skills and agents a `name` and a `description`.
- A plugin never points outside its own folder; only that folder is installed.
- One home per rule. Other files point to it instead of restating it.
- Write only what changes the model's behavior. The validator enforces a word budget per plugin;
  raise it deliberately, never as a side effect.
- Scripts are self-contained `.mjs` files on Node's standard library.

## Local checks

```bash
pnpm check                 # structure, references, word budgets, tests
claude plugin validate .   # Claude Code's own manifest check
```

Try your change by adding your checkout as a marketplace:

```
/plugin marketplace add <path-to-your-checkout>
/plugin install crew
```

## Submitting changes

1. Fork and branch (`feat/…`, `fix/…`, `docs/…`).
2. Make your change; keep commits focused. We use [Conventional Commits](https://www.conventionalcommits.org/)
   (`feat:`, `fix:`, `docs:`, `chore:`).
3. **Add a changeset** for any user-facing change:
   ```bash
   pnpm changeset      # pick the plugin and patch | minor | major, write a short summary
   ```
4. Run `pnpm check` and open a PR. CI validates structure; the maintainer
   cuts releases via the changesets flow.

## Code of Conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md). By participating you agree to
uphold it.
