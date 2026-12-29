#!/usr/bin/env node
// Structure check for every plugin the marketplace lists. Claude Code installs only a plugin's own
// folder, so each one has to stand alone: manifest, license, hook scripts and references.
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("..", import.meta.url)));

// Ceilings for the instruction text in words. Raise one deliberately, never as a side effect.
const WORD_BUDGET = { crew: 7230, dev: 3400, content: 2900 };
// Third-party text is kept as published, so house rules and budgets do not apply to it.
const VENDORED = ["plugins/content/skills/unslop-ui"];
// Skills that Claude Code ships itself and a plugin may name.
const BUILT_IN_SKILLS = new Set(["code-review"]);
const TEXT_EXT = new Set([".md", ".json", ".mjs"]);

let errors = 0;
const ok = (message) => console.log("ok  ", message);
const fail = (message) => {
  console.error("FAIL", message);
  errors++;
};

const exists = (file) =>
  fs.access(file).then(
    () => true,
    () => false,
  );
const list = async (dir) => ((await exists(dir)) ? (await fs.readdir(dir)).filter((name) => !name.startsWith(".")) : []);

async function readJson(file) {
  try {
    return JSON.parse(await fs.readFile(file, "utf8"));
  } catch (e) {
    fail(`${file}: ${e.message}`);
    return null;
  }
}

async function* walk(entry) {
  if (VENDORED.includes(entry)) return;
  if ((await fs.stat(entry)).isDirectory()) {
    for (const name of await fs.readdir(entry)) yield* walk(path.join(entry, name));
  } else if (TEXT_EXT.has(path.extname(entry))) {
    yield entry;
  }
}

async function eachLine(roots, onLine) {
  for (const root of roots) {
    if (!(await exists(root))) continue;
    for await (const file of walk(root)) {
      const lines = (await fs.readFile(file, "utf8")).split("\n");
      for (const [i, line] of lines.entries()) await onLine(`${file}:${i + 1}`, line);
    }
  }
}

function frontmatter(text) {
  return text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? null;
}

async function checkFrontmatter(file, keys) {
  if (!(await exists(file))) return fail(`${file}: missing`);
  const block = frontmatter(await fs.readFile(file, "utf8"));
  if (block === null) return fail(`${file}: missing frontmatter`);
  for (const key of keys) {
    if (!new RegExp(`^${key}: *\\S`, "m").test(block)) fail(`${file}: frontmatter has no \`${key}\``);
  }
}

async function checkPlugin({ name, source, version }) {
  const before = errors;
  const dir = path.normalize(source);
  const at = (...parts) => path.join(dir, ...parts);

  const manifest = await readJson(at(".claude-plugin", "plugin.json"));
  const pkg = await readJson(at("package.json"));
  if (manifest?.name !== name) fail(`${dir}: manifest name "${manifest?.name}" is not "${name}"`);
  if (new Set([version, manifest?.version, pkg?.version]).size !== 1) {
    fail(`${dir}: version differs between marketplace, plugin.json and package.json`);
  }
  for (const file of ["LICENSE", "README.md"]) {
    if (!(await exists(at(file)))) fail(`${at(file)}: missing`);
  }

  const markdown = async (sub) => (await list(at(sub))).filter((f) => f.endsWith(".md"));
  const agents = (await markdown("agents")).map((f) => f.slice(0, -3));
  const commands = (await markdown("commands")).map((f) => f.slice(0, -3));
  const skills = await list(at("skills"));
  for (const c of commands) await checkFrontmatter(at("commands", `${c}.md`), ["description"]);
  for (const a of agents) await checkFrontmatter(at("agents", `${a}.md`), ["name", "description"]);
  for (const s of skills) await checkFrontmatter(at("skills", s, "SKILL.md"), ["name", "description"]);

  if (await exists(at("hooks", "hooks.json"))) {
    const hooks = JSON.stringify(await readJson(at("hooks", "hooks.json")));
    for (const ref of new Set(hooks.match(/hooks\/scripts\/[\w.-]+\.mjs/g) ?? [])) {
      if (!(await exists(at(ref)))) fail(`${dir}: hooks.json names a missing script: ${ref}`);
    }
  }

  const instructions = ["commands", "agents", "skills"].map((sub) => at(sub));
  const shipped = [...instructions, at("hooks"), at(".claude-plugin"), at("README.md")];

  await eachLine(shipped, (where, line) => {
    // Internal milestone numbers mean nothing to someone who installs the plugin.
    if (/\bM\d+\b/.test(line)) fail(`${where}: internal milestone label: ${line.trim()}`);
    for (const [, ref] of line.matchAll(new RegExp(`(?<![\\w-])/?${name}:([a-z][a-z-]*)`, "g"))) {
      if (![...commands, ...agents, ...skills].includes(ref)) fail(`${where}: unknown reference ${name}:${ref}`);
    }
    for (const [, ref] of line.matchAll(/`([a-z][a-z-]*)` skill/g)) {
      if (!BUILT_IN_SKILLS.has(ref) && !skills.includes(ref)) fail(`${where}: unknown skill \`${ref}\``);
    }
  });

  // A bare agent name can resolve to another plugin's agent of the same name.
  if (agents.length > 0) {
    const bare = new RegExp(`\`(${agents.join("|")})\``);
    await eachLine([at("commands"), at("skills")], (where, line) => {
      if (bare.test(line)) fail(`${where}: write the agent as \`${name}:<agent>\`: ${line.trim()}`);
    });
  }

  let words = 0;
  await eachLine(instructions, (where, line) => {
    if (/\.md:\d+$/.test(where)) words += line.split(/\s+/).filter(Boolean).length;
  });
  const budget = WORD_BUDGET[name];
  if (!budget) fail(`${name}: no word budget set in scripts/validate-plugins.mjs`);
  else if (words > budget) fail(`${name}: ${words} words of instructions, budget is ${budget}`);
  if (errors === before) ok(`${name} ${version}: ${words} of ${budget} words`);
}

const market = await readJson(".claude-plugin/marketplace.json");
const entries = market?.plugins ?? [];
if (entries.length === 0) fail("marketplace.json lists no plugins");
for (const folder of await list("plugins")) {
  if (!entries.some((p) => path.normalize(p.source) === path.join("plugins", folder))) {
    fail(`plugins/${folder} is not listed in marketplace.json`);
  }
}
for (const entry of entries) await checkPlugin(entry);

// Pending changesets become changelog text, so they follow the same rule as shipped text.
await eachLine([".changeset"], (where, line) => {
  if (/\bM\d+\b/.test(line)) fail(`${where}: internal milestone label: ${line.trim()}`);
});

if (errors > 0) {
  console.error(`\n${errors} problem(s) found.`);
  process.exit(1);
}
