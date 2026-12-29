---
name: unslop
description: "Removes the patterns that give away AI text from prose in German or English: websites, articles, newsletters, emails, social posts, documentation. A script measures rhythm, stock phrases and hidden characters, then the text is rewritten and measured again. Use for „klingt nach KI“, „mach das menschlicher“, „unslop“, „entslop“, \"sounds like AI\", \"make this human\", or as the last pass over longer prose. Not for screens in code (content:unslop-ui) and not for code comments."
---

# Unslop

A language model picks the likeliest next word. The result is smooth and could belong to anyone. Replace it with what only this text can have: details from the material, the voice of the sender, an uneven rhythm. The goal is a better text; fooling a detector is not.

## 1. Collect

- **Material:** everything specific in the source and the conversation. Numbers, names, places, steps, quotes.
- **Voice:** an approved text by the same sender, written by a person. Without one, note it as an assumption.

If there is too little material to say anything specific, ask for it before rewriting. A model that lacks facts guesses, and guessing makes the patterns.

## 2. Measure

```
node "${CLAUDE_SKILL_DIR}/scripts/check-text.mjs" FILE
```

Text without a file goes in through stdin. The script finds the language itself; `--lang de` or `--lang en` sets it. An **error** is a hidden character: remove it. A **warning** needs a rewrite or a reason: a fixed claim of the brand, a technical term, a quote. A **note** is a place to look at.

Without a way to run it, check by hand against [references/patterns.md](references/patterns.md) and say that nothing was measured.

## 3. Rewrite

Read [references/patterns.md](references/patterns.md). Then one pass per question, over the whole text:

1. **Swap.** Would the paragraph fit another company or person with the name changed? Put in a detail from the material, or cut the paragraph. If there is no detail, the text gets shorter.
2. **Word.** Replace the first word that came to mind with the one the reader or an expert uses. More exact, not more elegant.
3. **Figures.** Turn each pattern into the direct sentence.
4. **Cut.** Remove what announces, sums up, reassures or claims enthusiasm.
5. **Rhythm.** Mix lengths. A long sentence with a clause, then a short one that makes the point. Paragraphs of different length.
6. **Aloud.** Would the sender say this to the reader's face? Compare with the voice sample.

Headlines, buttons and subject lines get only passes 1 to 3.

Facts, quotes, names and links stay as they are. What the material does not say is never added, however plausible; a gap becomes `[missing: …]`.

## 4. Measure again

Done when there is no error, every remaining warning has a reason, every claim is in the material, and every paragraph passes the swap test.

## Hand over

The text first. Below it, at most five lines: what changed, what is missing, which warnings stay and why. As the last pass of another task, only the text, and a line about what is missing.
