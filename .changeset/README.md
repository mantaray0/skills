# Changesets

This folder is managed by [changesets](https://github.com/changesets/changesets).

Add a changeset for any user-facing change:

```bash
pnpm changeset
```

Pick the plugin and the bump (`patch` / `minor` / `major`) and write a short summary. On merge to
`main`, CI opens a **"version packages"** PR that bumps the version of each named plugin and updates
its `CHANGELOG.md`. Merging that PR tags each new version as `<plugin>--v<version>` and creates a
GitHub Release for it. Nothing is published to npm.
