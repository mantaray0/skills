# content

Text people read, in German and English: interface copy, documentation, websites, emails, posts.

```
/plugin marketplace add mantaray0/skills
/plugin install content@mantaray0
```

| Skill | For | What it does |
|---|---|---|
| `content:wording` | writing new text | Literal verbs, one word per thing, no claim without a source; a table for buttons, errors, empty states and dialogs |
| `content:unslop` | prose that sounds like AI | Measures the text with a script, rewrites it in six passes, measures again |
| `content:unslop-ui` | screens that look or read like AI | Removes filler copy, decoration and chart clutter from interface code |

Claude picks the skill that fits; you can also type its name, such as `/content:unslop`.

## The script on its own

```
node skills/unslop/scripts/check-text.mjs post.md
```

It reads Markdown, plain text and HTML and reports hidden characters, stock phrases, lists of three,
staccato and uniform sentence lengths. Hidden characters are errors, everything else is a warning to
judge. The word lists are in `skills/unslop/references/patterns.md`.

## License

[MIT](LICENSE). `skills/unslop-ui` is version 2.0.0 of
[`felipebasurto/unslop-ui`](https://github.com/felipebasurto/unslop-ui), also MIT, with its
[license](skills/unslop-ui/LICENSE).
