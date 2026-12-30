// Guards the fork-specific rename of `code-review` to `spec-review`.
//
// Claude Code ships a bundled `/code-review` skill. If any skill in this repo
// is named `code-review`, or tells the agent to invoke `code-review`, the
// bundled skill gets shadowed or called instead of ours. Upstream syncs can
// reintroduce either, so this check fails loudly instead of letting the build
// chain silently switch reviewers.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const SHADOWED = "code-review";
const OURS = "spec-review";
// A listing for people browsing GitHub: agents never load it, so it stays
// identical to upstream. Editing it only makes syncs conflict.
const UPSTREAM_DOCS = new Set([join(root, "skills", "engineering", "README.md")]);

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

const failures = [];
const rel = (path) => relative(root, path);

for (const file of walk(join(root, "skills"))) {
  if (UPSTREAM_DOCS.has(file)) continue;
  if (file.split(/[\\/]/).includes(SHADOWED)) {
    failures.push(`${rel(file)}: lives in a \`${SHADOWED}\` folder; rename it to \`${OURS}\``);
    continue;
  }
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, i) => {
    if (line.includes(SHADOWED)) {
      failures.push(`${rel(file)}:${i + 1}: mentions \`${SHADOWED}\`; point it at \`${OURS}\``);
    }
  });
}

const pluginPath = join(root, ".claude-plugin", "plugin.json");
const plugin = JSON.parse(readFileSync(pluginPath, "utf8"));
for (const skill of plugin.skills ?? []) {
  if (!existsSync(join(root, skill, "SKILL.md"))) {
    failures.push(`${rel(pluginPath)}: skill path ${skill} has no SKILL.md`);
  }
}

if (!existsSync(join(root, "skills", "engineering", OURS, "SKILL.md"))) {
  failures.push(`skills/engineering/${OURS}/SKILL.md is missing`);
}

if (failures.length > 0) {
  console.error(`Fork check failed (${failures.length}):`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`Fork check passed: no skill shadows or calls \`${SHADOWED}\`.`);
