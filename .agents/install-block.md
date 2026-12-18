# The canonical install block

One install story, one wording. `README.md`, `FORK.md`, `.changeset/*`, and every page under `docs/` must say **this** and nothing else. Change it here first, then propagate.

## This fork installs into the project

The fork ships one route: skills.sh, project scope. The skills are committed with the project, keep unqualified names, and update when someone runs `npx skills update -p -y` and commits the diff. The upstream plugin routes (`claude plugin install`, `codex plugin add`, Copilot, Gemini) are not offered here: a plugin lives outside the project and prefixes every skill name. Installing both leaves every skill twice, so always say "pick one".

<canonical-block name="project-install">

```bash
npx skills@latest add Tawr0n/skills -p -a claude-code codex -y --skill '*'
```

```bash
git add .agents/skills .claude/skills skills-lock.json
git commit -m "chore: add Tawr0n/skills agent skills"
```

To update:

```bash
npx skills update -p -y
```

</canonical-block>

Use the single-skill form wherever one skill is named on its own. `docs/` pages don't use this block, because ai-hero renders the install widget above the page body. See [writing-docs.md](./writing-docs.md).

<canonical-block name="skills-sh-one-skill">

```bash
npx skills@latest add Tawr0n/skills -p --skill=<name>
```

```bash
npx skills update -p <name>
```

</canonical-block>

`skills@latest` is the pinned spelling everywhere.
