# skills

[![CI](https://github.com/mantaray0/skills/actions/workflows/ci.yml/badge.svg)](https://github.com/mantaray0/skills/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Plugins for **Claude Code**. Install the ones you need; each works without the others.

| Plugin | What it does |
|---|---|
| [`crew`](plugins/crew) | Keeps a project's plan in `.planning/` across sessions and runs each phase in a fresh sub-agent |
| [`dev`](plugins/dev) | Rules for code: comments, naming, tests, security, commits; review with fresh context |
| [`content`](plugins/content) | Text people read: wording, interface copy, removing AI patterns, in German and English |

## Install

```
/plugin marketplace add mantaray0/skills
/plugin install crew@mantaray0
/plugin install dev@mantaray0
/plugin install content@mantaray0
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
