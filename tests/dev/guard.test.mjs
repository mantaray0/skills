import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { check, findProblem } from "../../plugins/dev/hooks/scripts/guard.mjs";

const HOOK = fileURLToPath(new URL("../../plugins/dev/hooks/scripts/guard.mjs", import.meta.url));

// Built from parts, so a guard that watches this repository lets the file be written.
const FIX = "FIX" + "ME";
const HK = "HA" + "CK";
const ch = (code) => String.fromCodePoint(code);

test("an excuse is refused in the comments of each kind of file", () => {
  for (const [file, line] of [
    ["a.ts", `// ${FIX}: later`],
    ["a.ts", `const a = 1; // ${HK} around it`],
    ["a.css", `/* ${HK.toLowerCase()}y grid */`],
    ["a.ts", ` * ${"X" + "XX"} check`],
    ["a.py", `x = 1  # ${FIX}`],
    ["a.sql", `-- ${FIX} index`],
    ["a.html", `<!-- ${FIX} -->`],
    ["a.vue", `<!-- ${FIX} -->`],
    ["Dockerfile", `# ${FIX}`],
  ]) {
    assert.match(findProblem(file, line) ?? "", /excuses a shortcut/, `${file}: ${line}`);
  }
});

test("ordinary code, prose and decisions pass", () => {
  for (const [file, line] of [
    ["a.ts", `const label = "${FIX}";`],
    ["a.ts", `fetch("https://example.com/${FIX}")`],
    ["notes.md", `Remove every ${FIX} and ${HK}`],
    ["a.ts", "// The hack font has no italics, so this falls back."],
    ["a.ts", "// TODO: page this once a list holds more than 500 rows."],
    ["a.ts", "// Workaround for a WebKit bug: https://bugs.webkit.org/1"],
    ["a.css", "color: #fff;"],
    ["README.md", `Copyright ${ch(0xa9)} 2026, 15${ch(0xa0)}EUR ${ch(0x2192)} done`],
    ["a.md", `a ${ch(0x2194)}${ch(0xfe0e)} b`],
    ["fa.json", `"${ch(0x645)}${ch(0x6cc)}${ch(0x200c)}${ch(0x62e)}"`],
  ]) {
    assert.equal(findProblem(file, line), null, `${file}: ${line}`);
  }
});

test("emoji and hidden characters are refused in every file", () => {
  for (const code of [0x2705, 0x1f389, 0x2713, 0x2757]) assert.match(findProblem("a.md", `x ${ch(code)}`), /emoji/);
  assert.match(findProblem("a.md", ch(0x26a0) + ch(0xfe0f)), /emoji/);
  for (const code of [0x200b, 0x200d, 0x202e, 0x2066, 0xfeff, 0xe0041, 0x3164, 0x115f, 0xfe01, 0xe0100, 0xad, 0x2028]) {
    assert.match(findProblem("a.md", `a${ch(code)}b`), /hidden character/, code.toString(16));
  }
});

test("a line that was there before stays editable", () => {
  const old = `// ${FIX}: later\nconst a = 1;`;
  const edit = { file_path: "a.ts", old_string: old, new_string: old.replace("1", "2") };
  assert.equal(check({ tool_input: edit }), null);
  assert.match(check({ tool_input: { ...edit, old_string: "const a = 1;" } }), /was not changed/);
  assert.match(check({ tool_input: { file_path: "a.ts", edits: [{ old_string: "a", new_string: `// ${FIX}` }] } }), /was not changed/);

  const file = path.join(mkdtempSync(path.join(tmpdir(), "dev-guard-")), "a.ts");
  writeFileSync(file, old);
  assert.equal(check({ tool_input: { file_path: file, content: `${old}\nconst b = 2;` } }), null);
});

test("the hook blocks with exit code 2 and lets everything pass when it cannot read its input", () => {
  const run = (input, env = {}) => spawnSync("node", [HOOK], { input, encoding: "utf8", env: { ...process.env, ...env } });
  const bad = JSON.stringify({ tool_name: "Write", tool_input: { file_path: "/nowhere/a.ts", content: `// ${FIX}` } });
  const blocked = run(bad);
  assert.equal(blocked.status, 2);
  assert.match(blocked.stderr, /record it as an issue/);
  assert.equal(run(bad, { DEV_GUARD: "off" }).status, 0);
  const link = path.join(mkdtempSync(path.join(tmpdir(), "dev-guard-")), "scripts");
  symlinkSync(path.dirname(HOOK), link);
  assert.equal(spawnSync("node", [path.join(link, "guard.mjs")], { input: bad }).status, 2, "through a symlink");
  assert.equal(run("not json").status, 0);
  assert.equal(run("{}").status, 0);
});
