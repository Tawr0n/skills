# About this fork

This is a fork of [mattpocock/skills](https://github.com/mattpocock/skills)
with one change: the two-axis review skill is renamed from `code-review` to
**`spec-review`**.

## Why

Claude Code ships its own `/code-review` skill, which hunts bugs in a diff.
A project skill with the same name shadows it, so only one review could be
used. After the rename both are available:

| Command | What it does |
| --- | --- |
| `/code-review` | Claude Code's built-in review: correctness bugs, effort levels, PR comments |
| `/spec-review` | This repo's review: **Standards** (repo coding standards) and **Spec** (matches the issue/spec), in parallel sub-agents |

`implement` and `implement-spec` call `spec-review`, so the build chain
(`to-spec → to-tickets → implement → spec-review → retro`) keeps using this
review.

Everything else is upstream as-is. Upstream docs under `docs/` and
`CHANGELOG.md` still say `code-review`; read them as `spec-review`.

## Install in a project

```bash
npx skills@latest add Tawr0n/skills -p -a claude-code codex -y --skill '*'
```

Commit `.agents/skills/`, `.claude/skills/` and `skills-lock.json`.
Update later with `npx skills update -p -y`.

## Keeping up with upstream

`.github/workflows/sync-upstream.yml` runs every Monday (or on demand from the
Actions tab). When upstream has new commits it pushes them to the
`sync/upstream` branch and opens a PR into `main`.

To land a sync PR:

1. Resolve conflicts, if any, keeping the `spec-review` name.
2. Wait for **Fork check** (`scripts/check-fork.mjs`) to pass. It fails if any
   skill is named `code-review` or tells the agent to call it, which catches
   new upstream references to the old name.
3. Merge with **Create a merge commit**. Squash or rebase would drop the
   upstream history and make every later sync conflict.

## One-time repository setup

- **Actions**: enable workflows for the fork in the Actions tab.
- **Upstream-only workflows**: disable `Release`, `Needs info` and
  `Triage label` (`gh workflow disable <name>`); they manage upstream's
  releases and issues and should not run here.
- **`SYNC_TOKEN` secret** (recommended): a fine-grained personal access token
  for this repository with read/write on Contents, Pull requests and
  Workflows. Without it the sync falls back to `GITHUB_TOKEN`, which cannot
  push upstream changes to `.github/workflows`, and whose PRs do not trigger
  the Fork check.
