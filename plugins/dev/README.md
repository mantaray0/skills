# dev

Rules for writing code with Claude Code, and three procedures you start yourself.

```
/plugin marketplace add mantaray0/skills
/plugin install dev@mantaray0
```

| Part | Starts | What it does |
|---|---|---|
| `dev:code-rules` | by itself when Claude writes code | Comments, naming, tests, security, commits. Your project's own rules win |
| `/dev:comment-pass [path]` | you | Sorts every comment into four kinds, keeps the decisions, turns excuses into issues |
| `/dev:fresh-review [range]` | you | Hands a change to `dev:reviewer`, an agent that has not seen how it was written |
| `/dev:acceptance [feature]` | you | Writes the acceptance test before the feature is built |
| Write guard | on every edit | Refuses new lines with an excuse comment, an emoji or a hidden character |

## The four kinds of comment

A comment says why, never what. **Tautologies** and **stale** comments are deleted. An **excuse** ("for
now", "hacky") becomes an issue, because an agent reads it as permission and copies the pattern. A
**decision** stays: a reason the code cannot show.

## The write guard

It looks only at lines an edit adds, so existing code stays editable. Commit messages and text sent to
other systems do not pass through it. Turn it off with the environment variable `DEV_GUARD=off`.

## Next to other plugins

`dev` holds rules, not a workflow. It works with [`crew`](../crew) for planning. For test-driven
development, debugging and research there are good skills in
[`mattpocock/skills`](https://github.com/mattpocock/skills).

## License

[MIT](LICENSE)
