#!/usr/bin/env node
// Copies each plugin's package.json version into its manifest and its marketplace entry.
// Claude Code reads the version from the manifest, Changesets writes it to package.json.
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const marketFile = path.join(root, ".claude-plugin", "marketplace.json");

const readJson = async (file) => JSON.parse(await fs.readFile(file, "utf8"));
const writeJson = (file, json) => fs.writeFile(file, `${JSON.stringify(json, null, 2)}\n`);

const market = await readJson(marketFile);
for (const entry of market.plugins) {
  const dir = path.join(root, entry.source);
  const { version } = await readJson(path.join(dir, "package.json"));
  const manifestFile = path.join(dir, ".claude-plugin", "plugin.json");
  await writeJson(manifestFile, { ...(await readJson(manifestFile)), version });
  entry.version = version;
  console.log(`${entry.name} -> ${version}`);
}
await writeJson(marketFile, market);
