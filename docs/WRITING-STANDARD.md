# Writing standard

This document owns the writing rules for repository docs, skills, agent instructions, commit messages and pull request bodies. It adapts ASD-STE100 (Simplified Technical English) for software documentation.

## Provenance and scope

ASD-STE100 is a controlled-language standard of the AeroSpace and Defence Industries Association of Europe. It defines writing rules and an approved-word dictionary for technical documentation. Official information is at https://www.asd-ste100.org/.

This repository adopts the writing discipline, not the aviation dictionary. The rules are paraphrased in original words. No text from the standard is reproduced. The standard and its dictionary remain the property of ASD. This project is not affiliated with or endorsed by ASD.

Apply this standard to:

- New and edited Markdown docs, skills, `AGENTS.md` and agent role prompts.
- Commit messages, pull request bodies and change summaries.
- Generated repository docs created by Universal.

Product interface copy follows product copy guidelines, not this standard. Code blocks, tables, verbatim quotes and legal text are exempt.

## Core rules

The full rule set with examples is in the built-in skill reference `skills-pack/agent-docs/references/ste100.md`. A generated repository keeps its own copy in `docs/WRITING-STANDARD.md`.

### Sentences

1. Write one instruction per sentence. Write one thought per sentence everywhere else.
2. Keep each instruction at 20 words or fewer. Keep other sentences at 25 words or fewer.
3. Use active voice. Name the actor when passive voice is clearer.
4. Write procedures in the imperative mood. Write "Run the gate", not "The gate is run".
5. Put a condition or warning before the step it guards.
6. Use a vertical list for a procedure with more than two steps. Put one action in each item.
7. Use a period between independent sentences. Avoid semicolons and em dashes as joiners.
8. Keep `the`, `a`, `an` and `that` where they clarify the sentence.
9. Keep `only` and `not` next to the word they change.
10. Make each pronoun point to one clear noun. Replace `this` with the noun it means.

### Words

- Use common words with one meaning. Use the same term for the same concept everywhere.
- Do not use synonyms for variety. Do not use two words where one is enough.
- Avoid `-ing` forms where a simple verb or noun works.
- Keep noun clusters short. Break a chain of three or more nouns into a phrase.
- Use `must` for a requirement, `can` for possibility or permission, and `will` for the future.
- Do not use `should`. Choose `must` or `can` and state the condition.
- Avoid marketing words, idioms, metaphors, humor and filler words.
- Avoid Latin abbreviations. Write `for example`, `that is`, or give the full list.
- Avoid slash pairs in prose. Name each case with words.
- Do not write `etc.` in a rule. Give the list or a clear category.

### Clarity

- Put the main action in the verb. Avoid nominalizations such as `perform an evaluation`.
- Give the condition first. Write "If the test fails, read the log."
- Use present tense for facts and past tense only for history.
- Use consistent units, numbers and names. Write numbers as digits in procedures.
- Do not use `this` or `which` to point at a whole clause. Name the subject.
- Keep related words close. Put modifiers next to the word they modify.
- Pick American or British spelling for each repository and keep it consistent.

## Document modes

One document serves one mode. Split a document that mixes modes and link the parts.

- **Tutorial:** teach by doing. Every step shows a visible result.
- **How-to:** give steps to one goal. Use actions only and assume competence.
- **Reference:** describe facts for lookup. Stay dry, complete and stable.
- **Explanation:** explain why. Give context, trade-offs and history here only.

## Agent-facing docs

- Keep always-loaded files small. Move deep detail to on-demand references.
- Put each fact in one owner file. Link to the owner and do not copy the value.
- State completion criteria and stop conditions.
- Write pointer text that names the trigger and the file it reaches.
- Prune lines with the no-op test. Delete a line when behavior does not change.
- Encode repeated corrections in structure: a type, lint rule, test or gate.

## How to apply the standard

1. Write or edit the document in short, active sentences.
2. Run the style gate from the Universal checkout.
3. Fix every reported finding in prose you changed.
4. Convert legacy docs when you edit them for another reason.
5. Ask a reviewer to check voice, terminology and pronoun clarity.

Run the style gate with one of these commands:

```bash
npm run style                                    # enforced scope in the Universal repo
node scripts/doc-style.mjs docs/REPO-LAYOUT.md   # explicit files or directories
universal style docs skills                      # any paths, when the CLI is available
```

## What the gate checks

- Instruction length above 20 words in list items and procedure steps.
- Descriptive sentence length above 25 words in paragraphs.
- Unapproved filler words: `simply`, `easily`, `quickly`, `obviously`, `please`, `note that`.
- Weak verbs: `utilize` and its forms. Use `use`.
- Ambiguous connectors: `and/or`, slashes between words, semicolons and em dashes.
- Latin abbreviations: `e.g.`, `i.e.` and `etc.`.

The gate skips frontmatter, headings, tables, fenced code blocks, inline code and URLs. A reviewer checks the rules that need judgment: active voice, one term per concept and clear pronoun references.

## Enforced scope

`npm run style` checks these paths by default:

- `skills-pack/` (all bundled skills and references).
- `docs/WRITING-STANDARD.md`.
- `docs/SKILLS-PACK.md`.
- `blueprints/repo/docs/WRITING-STANDARD.md`.

Other docs are legacy until edited. Run the gate on any file or directory you change. Pass paths to check more.

## Review checklist

- Each sentence carries one thought. Each instruction stays within 20 words.
- Procedures use imperative verbs. Conditions come before the step.
- Each term has one meaning across the repository.
- Warnings appear before the action they guard.
- Links name their destination. Each fact has one owner.
- No secrets, personal paths or placeholder tokens appear in prose.

## Exceptions

- Verbatim quotations keep their original wording and cite the source.
- Legal text and licence text stay unchanged.
- Code, commands, identifiers and paths stay exact, even when a rule dislikes them.
- When a rule makes a sentence wrong or unclear, rewrite the sentence. Do not force the rule.
