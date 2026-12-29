#!/usr/bin/env node
// Finds hidden characters, stock phrases, triads and flat rhythm in German or English text.
// A model does not notice that all its sentences have fifteen words, and cannot see a character
// that renders as nothing. Counting does.
//
// Usage: node check-text.mjs [--lang de|en] [FILE ...]   (stdin without a file)
// Exit code 1 only for hidden characters. Warnings are for a person or a model to judge.
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const PATTERNS = fileURLToPath(new URL("../references/patterns.md", import.meta.url));

const LISTS = { de: "## Words: German", en: "## Words: English" };
const ENDINGS = { de: "(?:e|en|er|es|em|n|s)?", en: "(?:s|d|ed|es|ing)?" };
const FREQUENT = {
  de: /(?<!\p{L})(?:der|die|das|und|ist|nicht|ein|eine|mit|für|auf|wir|sie|von|zu|den)(?!\p{L})/giu,
  en: /(?<!\p{L})(?:the|and|is|of|to|a|with|for|on|we|you|it|that|are|your|this)(?!\p{L})/giu,
};
const ABBREVIATIONS =
  /(?<!\p{L})(?:z\. ?B|u\. ?a|d\. ?h|s\. ?[ou]|o\. ?Ä|ca|bzw|inkl|zzgl|evtl|ggf|usw|etc|Nr|Dr|Mio|Mrd|max|min|vs|e\.g|i\.e|Inc|Ltd|Mr|Ms|Mrs|St)\./gu;

// Joiners and direction marks are ordinary spelling in some scripts, and a selector after a symbol
// only picks its look, so there they pass. The soft hyphen is a note, not an error.
const JOINING = "\\p{Script=Arabic}\\p{Script=Hebrew}\\p{Script=Devanagari}\\p{Script=Bengali}\\p{Script=Tamil}\\p{Script=Sinhala}";
const HIDDEN = new RegExp(
  `(?<![${JOINING}])[\\u{200C}-\\u{200F}]|(?<!\\p{Extended_Pictographic})[\\u{FE0E}\\u{FE0F}]|(?![\\u{AD}\\u{200C}-\\u{200F}\\u{FE0E}\\u{FE0F}])\\p{Default_Ignorable_Code_Point}|[\\u{2028}\\u{2029}\\u{FFF9}-\\u{FFFB}]`,
  "gu",
);
const SPACES = /[\u{00A0}\u{00AD}\u{2000}-\u{200A}\u{202F}\u{205F}\u{3000}]/gu;
const DASH = /\u{2014}|(?<=\S) [\u{2013}-] (?=\S)/gu;

const ITEM = "\\p{L}[\\p{L}\\p{N}-]*";
const AND = "(?:und|oder|sowie|and|or|&)";
// Three single words. A further "and" after them, or a comma just before, means a longer list.
const TRIAD = new RegExp(
  `(?<![\\p{L}\\p{N}-])(?<!, )(?<!, ${ITEM} )(?:${ITEM}, ${ITEM},? ${AND} ${ITEM}(?![\\p{L}\\p{N}-])(?! ${AND} )|${ITEM}, ${ITEM}, ${ITEM}(?=[.!?](?:\\s|$)))`,
  "gu",
);

const STACCATO_WORDS = 2;
const SHORT_WORDS = 3;
const SIMILAR_FROM = 6;
const SIMILAR_RANGE = 3;
const UNIFORM_FROM = 8;
const UNIFORM_SPREAD = 0.35;

const hex = (char) => `U+${char.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}`;
const words = (text) => text.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? [];
const clip = (text) => (text.length > 60 ? `${text.slice(0, 57)}...` : text);

export function detectLanguage(text) {
  const count = (lang) => (text.match(FREQUENT[lang]) ?? []).length;
  return count("de") >= count("en") ? "de" : "en";
}

export function loadPhrases(lang, file = PATTERNS) {
  const section = readFileSync(file, "utf8").split(LISTS[lang])[1]?.split("\n## ")[0] ?? "";
  return [...section.matchAll(/^- `([^`]+)`/gm)].map(([, phrase]) => phrase);
}

function phraseRegex(phrase, lang) {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/'/g, "['’]").replace(/ /g, "\\s+");
  // English verbs drop a final e before "ing": leverage, leveraging.
  const body = lang === "en" && escaped.endsWith("e") ? `${escaped.slice(0, -1)}(?:e|es|ed|ing)` : `${escaped}${ENDINGS[lang]}`;
  return new RegExp(`(?<![\\p{L}\\p{N}-])${body}(?![\\p{L}\\p{N}-])`, "giu");
}

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", shy: "", ndash: "\u2013", mdash: "\u2014", hellip: "..." };

// Visible text only, one block per line. Blocks that do not end like a sentence become headings,
// because labels, prices and buttons are fragments by design. Line numbers refer to the source.
export function htmlToText(source) {
  const blank = (match) => match.replace(/[^\n]/g, " ");
  const visible = source
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/<(head|script|style|template|svg|noscript)\b[\s\S]*?<\/\1\s*>/gi, blank);
  const out = [];
  let line = 1;
  let text = "";
  let start = 1;
  let kind = "";
  const flush = () => {
    const clean = text.replace(/\s+/g, " ").trim();
    const mark = kind === "li" ? "- " : /^t[dh]$/.test(kind) ? "| " : /[.!?:…]["“”»')]*$/.test(clean) ? "" : "# ";
    if (clean) out.push({ line: start, text: mark + clean });
    text = "";
  };
  for (const [part] of visible.matchAll(/<[^>]*>|[^<]+|</g)) {
    const tag = part.match(/^<\/?([a-z][a-z0-9]*)/i)?.[1].toLowerCase();
    if (!tag) {
      if (!text.trim()) start = line + (part.match(/^\s*/)[0].match(/\n/g) ?? []).length;
      text += part.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (all, dec, hexa, name) =>
        name ? (ENTITIES[name.toLowerCase()] ?? all) : String.fromCodePoint(Number.parseInt(dec ?? hexa, dec ? 10 : 16)),
      );
    } else if (tag === "br") {
      text += " ";
    } else if (!/^(?:a|abbr|b|cite|code|em|i|kbd|mark|q|s|small|span|strong|sub|sup|time|u|wbr)$/.test(tag)) {
      flush();
      kind = part.startsWith("</") ? "" : tag;
    }
    line += (part.match(/\n/g) ?? []).length;
  }
  flush();
  return out;
}

// Lines with their number in the source. Code in Markdown is not prose and is left out.
function readLines(text, html) {
  if (html) return htmlToText(text).flatMap((block) => [block, { line: block.line, text: "" }]);
  let fenced = false;
  let front = /^---\r?\n/.test(text);
  return text.split(/\r?\n/).map((raw, i) => {
    if (front) {
      if (i > 0 && raw === "---") front = false;
      return { line: i + 1, text: "" };
    }
    if (/^\s*(?:```|~~~)/.test(raw)) {
      fenced = !fenced;
      return { line: i + 1, text: "" };
    }
    return { line: i + 1, text: fenced ? "" : raw.replace(/`[^`]*`/g, "x").replace(/\]\([^)]*\)/g, "]") };
  });
}

// Prose only. A list item keeps its wrapped lines, and a line without an end mark is a label.
function paragraphs(lines) {
  const out = [];
  let open = null;
  let inList = false;
  for (const { line, text } of lines) {
    if (!text.trim()) inList = false;
    else if (/^\s*(?:[-*+]|\d+[.)])\s/.test(text)) inList = true;
    const prose = text.trim() && !inList && !/^\s*[#|>]/.test(text);
    if (!prose) open = null;
    else if (open) open.text += ` ${text.trim()}`;
    else out.push((open = { line, text: text.trim() }));
  }
  return out.map((p) => ({ ...p, text: p.text.replace(/[*_[\]]/g, "") })).filter((p) => /[.!?:…]["“”»')]*$/.test(p.text));
}

export function sentences(text) {
  return text
    .replace(ABBREVIATIONS, (match) => match.replaceAll(".", "\u0000"))
    .split(/(?<=[.!?…]["“”»')]*)\s+(?=["„“»(]?[\p{Lu}\p{N}])/u)
    .map((s) => s.replaceAll("\u0000", ".").trim())
    .filter((s) => words(s).length > 0);
}

function checkRhythm(lines, add) {
  const lengths = [];
  for (const { line, text } of paragraphs(lines)) {
    const list = sentences(text).map((s) => ({ s, n: words(s).length, first: words(s)[0].toLowerCase() }));
    lengths.push(...list.map((x) => x.n));

    let shortRun = [];
    const closeRun = () => {
      if (shortRun.length >= 3) add("warning", line, `triad of short sentences: "${clip(shortRun.map((x) => x.s).join(" "))}"`);
      else for (const x of shortRun) if (x.n <= STACCATO_WORDS) add("warning", line, `staccato: "${x.s}"`);
      shortRun = [];
    };
    for (const x of list) {
      if (x.n <= SHORT_WORDS && !x.s.endsWith(":")) shortRun.push(x);
      else closeRun();
    }
    closeRun();

    for (const x of list.slice(0, -1)) {
      if (/\?["“”»']?$/.test(x.s)) add("warning", line, `question answered by the next sentence: "${clip(x.s)}"`);
    }
    for (let i = 0; i + 2 < list.length; i++) {
      const three = list.slice(i, i + 3);
      const n = three.map((x) => x.n);
      if (new Set(three.map((x) => x.first)).size === 1) {
        add("warning", line, `three sentences in a row start with "${words(three[0].s)[0]}"`);
      }
      if (Math.min(...n) >= SIMILAR_FROM && Math.max(...n) - Math.min(...n) <= SIMILAR_RANGE) {
        add("note", line, `three sentences of similar length (${n.join(", ")} words) from "${clip(three[0].s)}"`);
      }
    }
  }
  const mean = lengths.reduce((sum, n) => sum + n, 0) / (lengths.length || 1);
  const spread = Math.sqrt(lengths.reduce((sum, n) => sum + (n - mean) ** 2, 0) / (lengths.length || 1)) / (mean || 1);
  if (lengths.length >= UNIFORM_FROM && spread < UNIFORM_SPREAD) {
    add("warning", 0, `sentence lengths are uniform: spread ${spread.toFixed(2)}, aim for ${UNIFORM_SPREAD} or more`);
  }
  return { sentences: lengths.length, mean, spread };
}

export function checkText(source, { lang, html = /^\s*<(?:!doctype html|html)/i.test(source) } = {}) {
  const findings = [];
  const add = (level, line, message) => findings.push({ level, line, message });

  source.split(/\r?\n/).forEach((line, i) => {
    for (const [char] of line.matchAll(HIDDEN)) add("error", i + 1, `hidden character ${hex(char)}`);
    const special = [...new Set([...line.matchAll(SPACES)].map(([char]) => hex(char)))];
    if (special.length > 0) add("note", i + 1, `special space or soft hyphen ${special.join(", ")}: keep it only if it is meant`);
  });

  const lines = readLines(source, html);
  const language = lang ?? detectLanguage(lines.map((l) => l.text).join("\n"));
  const phrases = loadPhrases(language).map((phrase) => phraseRegex(phrase, language));
  for (const { line, text } of lines) {
    for (const regex of phrases) for (const [hit] of text.matchAll(regex)) add("warning", line, `stock phrase "${hit}"`);
    // Table rows hold data; dashes and groups of three mean nothing there.
    if (/^\s*\|/.test(text)) continue;
    for (const _ of text.replace(/^\s*[-*+]\s/, "").matchAll(DASH)) add("warning", line, "dash as punctuation");
    for (const [hit] of text.matchAll(TRIAD)) add("warning", line, `list of three "${hit}": are there exactly three?`);
  }
  const rhythm = checkRhythm(lines, add);
  return { language, findings: findings.sort((a, b) => a.line - b.line), ...rhythm };
}

function main(args) {
  let lang;
  const at = args.indexOf("--lang");
  if (at >= 0) {
    [, lang] = args.splice(at, 2);
    if (!(lang in LISTS)) {
      console.error("--lang takes de or en");
      return 2;
    }
  }
  const inputs = args.length > 0 ? args : [0];
  let errors = 0;
  for (const input of inputs) {
    const name = input === 0 ? "stdin" : input;
    const html = /\.html?$/i.test(name) || undefined;
    const result = checkText(readFileSync(input, "utf8"), { lang, html });
    const count = (level) => result.findings.filter((f) => f.level === level).length;
    for (const f of result.findings) console.log(`${name}${f.line ? `:${f.line}` : ""}  ${f.level}  ${f.message}`);
    console.log(
      `${name}: ${result.language}, ${result.sentences} sentences, ${result.mean.toFixed(1)} words on average, spread ${result.spread.toFixed(2)}; ` +
        `${count("error")} errors, ${count("warning")} warnings, ${count("note")} notes`,
    );
    errors += count("error");
  }
  return errors > 0 ? 1 : 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 2;
  }
}
