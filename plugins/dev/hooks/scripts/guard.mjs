#!/usr/bin/env node
// PreToolUse hook: refuses new lines that hold an excuse comment, an emoji or a hidden character.
// Lines that were there before stay editable. Any failure of the hook itself lets the edit pass.
// Opt out with DEV_GUARD=off.
import { readFileSync, realpathSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SLASH = /(?<!:)\/\/|\/\*|^\s*\*/;
const HASH = /(?:^|\s)#/;
const COMMENT_START = [
  [/\.(?:[cm]?[jt]sx?|css|s[ac]ss|less|php|go|rs|java|kt|swift|cs?|cpp|h|dart|vue|svelte|astro)$/i, SLASH],
  [/\.(?:py|rb|sh|bash|zsh|ya?ml|toml)$|(?:^|\/)(?:Dockerfile|Makefile)$/i, HASH],
  [/\.sql$/i, /--|\/\*/],
  [/\.(?:html?|vue|svelte|astro|xml)$/i, /<!--/],
];

// Capitals only for the bare markers: "hack" is also an ordinary word and the name of a font.
const EXCUSE = /\b(?:XXX|FIXME|HACK|[Ff]ixme|[Hh]acky|[Hh]ackish)\b/;

// Text symbols such as (c) and (tm) count as emoji only with the emoji selector after them.
const EMOJI = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\u{FE0F}|[\u{2713}\u{2714}\u{2717}\u{2718}]/u;

// Characters that render as nothing. They arrive by copy and paste and can hide logic or text.
// Joiners and direction marks are ordinary spelling in some scripts, and a selector after a symbol
// only picks its look, so there they pass.
const JOINING = "\\p{Script=Arabic}\\p{Script=Hebrew}\\p{Script=Devanagari}\\p{Script=Bengali}\\p{Script=Tamil}\\p{Script=Sinhala}";
const HIDDEN = new RegExp(
  `(?<![${JOINING}])[\\u{200C}-\\u{200F}]|(?<!\\p{Extended_Pictographic})[\\u{FE0E}\\u{FE0F}]|(?![\\u{200C}-\\u{200F}\\u{FE0E}\\u{FE0F}])\\p{Default_Ignorable_Code_Point}|[\\u{2028}\\u{2029}\\u{FFF9}-\\u{FFFB}]`,
  "u",
);

const codePoint = (text) => `U+${text.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}`;

function commentPart(file, line) {
  for (const [files, start] of COMMENT_START) {
    const at = files.test(file) ? line.search(start) : -1;
    if (at >= 0) return line.slice(at);
  }
  return "";
}

export function findProblem(file, line) {
  const hidden = line.match(HIDDEN);
  if (hidden) {
    return `hidden character ${codePoint(hidden[0])}. Remove it. If the code needs it, write it as an escape.`;
  }
  const emoji = line.match(EMOJI);
  if (emoji) return `emoji ${codePoint(emoji[0])}. Write the status as a word, such as "ok" or "failed".`;
  const excuse = commentPart(file, line).match(EXCUSE);
  if (excuse) {
    return `a comment that excuses a shortcut (${excuse[0]}). Solve it, or record it as an issue where the project keeps them and leave the comment out.`;
  }
  return null;
}

export function addedLines(before, after) {
  const known = new Set(before.split("\n").map((line) => line.trim()));
  return after.split("\n").filter((line) => !known.has(line.trim()));
}

function readOr(file, fallback) {
  try {
    return readFileSync(file, "utf8");
  } catch {
    return fallback;
  }
}

export function check({ tool_input: input = {} }) {
  const file = input.file_path ?? "";
  const edits = input.edits ?? [input];
  const lines =
    typeof input.content === "string"
      ? addedLines(readOr(file, ""), input.content)
      : edits.flatMap((edit) => addedLines(edit.old_string ?? "", edit.new_string ?? ""));
  for (const line of lines) {
    const problem = findProblem(file, line);
    if (problem) return `dev: ${path.basename(file)} was not changed. A new line holds ${problem}\nLine: ${line.trim().slice(0, 160)}`;
  }
  return null;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url) && process.env.DEV_GUARD !== "off") {
  let message = null;
  try {
    message = check(JSON.parse(readFileSync(0, "utf8")));
  } catch {
    // An unreadable payload is no reason to stop someone's work.
  }
  if (message) {
    console.error(message);
    process.exitCode = 2;
  }
}
