import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { checkText, detectLanguage, htmlToText, loadPhrases, sentences } from "../../plugins/content/skills/unslop/scripts/check-text.mjs";

const SCRIPT = fileURLToPath(new URL("../../plugins/content/skills/unslop/scripts/check-text.mjs", import.meta.url));
const ch = (code) => String.fromCodePoint(code);
const messages = (text, options) => checkText(text, options).findings.map((f) => f.message);
const has = (text, pattern, options) => messages(text, options).some((m) => pattern.test(m));

test("both word lists load and the language is found", () => {
  assert.ok(loadPhrases("de").includes("nahtlos"));
  assert.ok(loadPhrases("en").includes("seamless"));
  assert.ok(!loadPhrases("de").includes("seamless"));
  assert.equal(detectLanguage("Wir liefern die Zylinder in drei Wochen."), "de");
  assert.equal(detectLanguage("We ship the cylinders in three weeks."), "en");
});

test("stock phrases are found with their endings and only as whole words", () => {
  assert.ok(has("Eine nahtlose Lösung.", /nahtlose/, { lang: "de" }));
  assert.ok(has("In der   heutigen Zeit.", /stock phrase/, { lang: "de" }));
  assert.ok(has("It is leveraging data.", /leveraging/, { lang: "en" }));
  assert.ok(has("It’s worth noting that it works.", /stock phrase/, { lang: "en" }));
  assert.ok(!has("Daten in Echtzeit, die Wirklichkeit zählt.", /stock phrase/, { lang: "de" }));
  assert.ok(!has("The robustness test ran.", /stock phrase/, { lang: "en" }));
});

test("a list of three is a warning in both languages, longer lists and tables are not", () => {
  assert.ok(has("Die Lösung ist schnell, einfach und sicher.", /list of three/));
  assert.ok(has("It is fast, simple, and secure.", /list of three/));
  assert.ok(has("## Schnell, einfach, sicher.", /list of three/));
  for (const text of [
    "Licht, Ton, Kamera und Schnitt sind dabei.",
    "Kamera und Ton sind dabei.",
    "Wir drehen um 11, 13 und 15 Uhr.",
    "| Leistung | Kamera, Ton und Licht |",
  ]) {
    assert.ok(!has(text, /list of three/), text);
  }
});

test("dashes count as punctuation, but not in bullets, ranges or compounds", () => {
  assert.ok(has(`Das Studio ${ch(0x2013)} und das zählt.`, /dash/));
  assert.ok(has(`The studio${ch(0x2014)}and that counts.`, /dash/));
  assert.ok(!has(`- Montag${ch(0x2013)}Freitag im Talk-Studio`, /dash/));
});

test("staccato, short triads, answered questions and repeated openings are found", () => {
  assert.ok(has("Fertiger Film. Danach geht es weiter mit einem langen Satz.", /staccato/));
  const triad = messages("Planen. Drehen. Fertig. Danach erzählen wir, wie der Drehtag abläuft.");
  assert.ok(triad.some((m) => /triad of short/.test(m)) && !triad.some((m) => /staccato/.test(m)));
  assert.ok(has("Sie brauchen einen Zylinder? Dann fertigen wir ihn an.", /question answered/));
  assert.ok(!has("Was kostet der Drehtag?\n\nEin halber Tag kostet 900 Euro.", /question answered/));
  assert.ok(has("Wir bauen die Bühne. Wir drehen den Film. Wir schneiden alles live.", /start with "Wir"/));
});

test("labels, list items and code are not prose", () => {
  assert.deepEqual(messages("MIT\n\n- Kurz. Knapp. Gut.\n  Wirklich kurz gehalten, siehe\n  Text.\n\n```\nEinfach. So. Da.\n```", { lang: "en" }), []);
  assert.equal(sentences("Wir drehen z. B. am Montag. Danach schneiden wir.").length, 2);
});

test("uniform lengths are flagged and mixed lengths are not", () => {
  const same = "Das Studio liefert jeden Film pünktlich und sauber ab. ".repeat(8);
  const mixed =
    "Um elf kommen Sie ins Studio. Dazwischen sprechen Ihre Leute vor einer Bühne, die wir vorher in Ihren Farben gebaut haben, während die Regie live schneidet. Das dauert einen halben Tag. Bei uns entfällt der Schnitt danach. Er passiert, während Sie sprechen, beim Wechsel zwischen zwei Kameras und fünf Folien. Fertig ist der Film um vier. Mitnehmen können Sie ihn sofort. Wer mag, bleibt noch auf einen Kaffee.";
  assert.ok(has(same, /uniform/));
  assert.ok(!has(mixed, /uniform/));
});

test("HTML is checked as visible text with the source's line numbers", () => {
  const html = "<html><head><title>Mehrwert</title><style>/* nahtlos */</style></head>\n<body><p class='x'>Preis</p>\n<p>Eine <b>nahtlose</b><br>Lösung &amp; mehr für die Halle.</p>\n<script>const innovativ = 1;</script></body></html>";
  assert.deepEqual(htmlToText(html), [
    { line: 2, text: "# Preis" },
    { line: 3, text: "Eine nahtlose Lösung & mehr für die Halle." },
  ]);
  assert.deepEqual(checkText(html, { lang: "de" }).findings.map((f) => [f.line, f.message]), [[3, 'stock phrase "nahtlose"']]);
});

test("only a hidden character fails the run", () => {
  const run = (input, args = []) => spawnSync("node", [SCRIPT, ...args], { input, encoding: "utf8" });
  const hidden = run(`Live${ch(0x200b)}on Tape.\n`);
  assert.equal(hidden.status, 1);
  assert.match(hidden.stdout, /U\+200B/);
  for (const code of [0x200d, 0x202e, 0xfeff, 0x3164, 0xfe01, 0xe0041, 0xe0100, 0x2028]) {
    assert.ok(has(`Ein${ch(code)}Wort.`, /hidden/), code.toString(16));
  }
  assert.ok(!has(`${ch(0x645)}${ch(0x6cc)}${ch(0x200c)}${ch(0x62e)} ${ch(0x2194)}${ch(0xfe0e)}`, /hidden/));
  const space = run(`15${ch(0xa0)}EUR kostet das.\n`);
  assert.equal(space.status, 0);
  assert.match(space.stdout, /note .*U\+00A0/);
  assert.equal(run("Eine nahtlose Lösung.\n").status, 0);
  assert.equal(run("", ["--lang", "fr"]).status, 2);
  assert.equal(run("", ["/nowhere.md"]).status, 2);
});
