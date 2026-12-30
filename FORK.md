# About this fork

This is a fork of [mattpocock/skills](https://github.com/mattpocock/skills)
with two changes:

- the two-axis review skill is renamed from `code-review` to
  **`spec-review`**;
- the `pr` skill adds a **🧪 How to test** section to every PR body: steps a
  tester who has never seen the code can follow, each run by the agent before
  it publishes the PR.

## Why `spec-review`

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

Everything else is upstream as-is. Upstream docs under `docs/`,
`skills/engineering/README.md` and `CHANGELOG.md` still say `code-review`; read
them as `spec-review`. They are for people, not agents, so they stay identical
to upstream to keep syncs free of conflicts.

## Install in a project

Skills are installed per project and committed, so everyone on the project
gets the same skills at the same version.

### New project

Run from the project root:

```bash
npx skills@latest add Tawr0n/skills -p -a claude-code codex -y --skill '*'
```

Then commit the result:

```bash
git add .agents/skills .claude/skills skills-lock.json
git commit -m "chore: add Tawr0n/skills agent skills"
```

### Existing project

1. If the project already has skills from upstream, remove them first so the
   old `code-review` does not linger (only lock-tracked skills from that
   source are removed; hand-written skills stay):

   ```bash
   npx skills remove mattpocock/skills -y
   ```

2. Install from this fork and commit, as for a new project.

3. Start a new Claude Code session: skills are loaded at session start.

### What the command does

`npx skills@latest add Tawr0n/skills -p -a claude-code codex -y --skill '*'`

| Part | Meaning |
| --- | --- |
| `npx skills@latest` | Runs the latest [skills](https://skills.sh) installer without installing it globally |
| `add Tawr0n/skills` | Source: this GitHub repository (`owner/repo`) |
| `-p` | Project scope: install into the current project, not `~/` |
| `-a claude-code codex` | Agents to install for. Codex reads `.agents/skills/` directly; Claude Code gets symlinks in `.claude/skills/` |
| `-y` | No interactive prompts |
| `--skill '*'` | Every skill in the repo. Name skills instead (`--skill tdd spec-review`) or skip some with `--exclude <names>` |

Resulting layout:

```
.agents/skills/<skill>/        real files (one copy, shared by all agents)
.claude/skills/<skill>  ->     symlink to ../../.agents/skills/<skill>
skills-lock.json               source + upstream commit + hash per skill
```

### Teammates cloning the project

Nothing to do: the skills are committed. If someone deleted them locally,
`npx skills install` restores them from `skills-lock.json`.

On Windows, symlinks need Developer Mode and `git config core.symlinks true`
before cloning; otherwise Claude Code will not see the skills.

### Updating

```bash
npx skills update -p -y
```

This pulls the current `main` of this fork into the project. Review the diff
and commit it.

### Where to make changes

Change skills **in this fork**, not inside a project. `npx skills update`
overwrites the project's copy with the fork's version, so edits made in a
project are lost on the next update.

## Keeping up with upstream

`.github/workflows/sync-upstream.yml` runs every Monday (or on demand from the
Actions tab, or `gh workflow run "Sync upstream" --repo Tawr0n/skills`). When
upstream has new commits it pushes them to the `sync/upstream` branch, opens a
PR into `main` and waits for **Check** and **Fork check**. If both pass and
there are no conflicts, it merges the PR itself. Nobody reviews those changes
in the fork, so read the diff when you run `npx skills update` in a project.

If there is a conflict or a check fails, the PR stays open and the **Sync
upstream** run fails. To land the PR by hand:

1. Resolve conflicts, if any, keeping the `spec-review` name.
2. Wait for **Fork check** (`scripts/check-fork.mjs`) to pass. It fails if any
   skill is named `code-review` or tells the agent to call it, which catches
   new upstream references to the old name.
3. Merge with **Create a merge commit**. Squash or rebase would drop the
   upstream history and make every later sync conflict.

Then run `npx skills update -p -y` in each project.

## One-time repository setup

- **Actions**: enable workflows for the fork in the Actions tab.
- **Upstream-only workflows**: disable `Release`, `Needs info` and
  `Triage label` (`gh workflow disable <name>`); they manage upstream's
  releases and issues and should not run here.
- **`SYNC_TOKEN` secret** (needed for automatic merging), see below.

### SYNC_TOKEN

Without it the sync uses `GITHUB_TOKEN`, which has two limits: its PRs do not
trigger other workflows (so the checks do not run on sync PRs and you have to
merge them by hand), and it cannot push upstream commits that change
`.github/workflows/`.

1. Open <https://github.com/settings/personal-access-tokens/new>
   (fine-grained token).
2. **Token name**: `skills-fork-sync`. **Expiration**: up to a year; put a
   reminder in your calendar to rotate it.
3. **Repository access**: *Only select repositories* → `Tawr0n/skills`.
4. **Repository permissions**, all *Read and write*:
   - Contents
   - Pull requests
   - Workflows
5. Generate the token and copy it.
6. Save it as a repository secret (paste the token at the prompt):

   ```bash
   gh secret set SYNC_TOKEN --repo Tawr0n/skills
   ```

7. Test: `gh workflow run "Sync upstream" --repo Tawr0n/skills`, then check
   the run in the Actions tab.

When the token expires the sync job fails on checkout; create a new one and
repeat step 6.
