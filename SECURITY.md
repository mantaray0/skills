# Security Policy

## Reporting a vulnerability

Please **do not** open a public issue for security problems.

Report vulnerabilities privately via this repository's
**[GitHub Security Advisories](https://github.com/mantaray0/zero-skills/security/advisories/new)**
("Report a vulnerability"). We'll acknowledge your report, investigate, and keep you updated on
the fix and disclosure timeline.

## Scope

This repository holds Claude Code plugins: markdown commands, agents and skills plus small Node
scripts, some of which run as hooks. Relevant concerns include:

- Hook scripts executing untrusted input (they read local files and never start a shell).
- Instructions that write files or run git commands in a project.
- The release workflow (`.github/workflows/release.yml`).

The plugins run no server and ship no secrets.

## Supported versions

The latest released version of each plugin receives security fixes.
