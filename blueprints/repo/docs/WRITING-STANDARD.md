# Writing standard

This document owns the writing rules for docs, agent instructions, commit messages and pull request bodies in this repository. It adapts ASD-STE100 (Simplified Technical English) for software documentation.

## Provenance

ASD-STE100 is a controlled-language standard of the AeroSpace and Defence Industries Association of Europe. It defines writing rules and an approved-word dictionary for technical documentation. Official information is at https://www.asd-ste100.org/.

This repository adopts the writing discipline, not the aviation dictionary. The rules are paraphrased in original words. No text from the standard is reproduced. This project is not affiliated with or endorsed by ASD.

## Apply the standard

- Apply these rules to new and edited docs, skills, agent instructions and commit messages.
- Treat older docs as legacy. Convert a doc when you edit it for another reason.
- Product interface copy follows product copy guidelines, not this standard.
- Code blocks, tables, verbatim quotes and legal text are exempt.

## Sentence rules

1. Write one instruction per sentence. Write one thought per sentence everywhere else.
2. Keep each instruction at 20 words or fewer. Keep other sentences at 25 words or fewer.
3. Use active voice. Write procedures in the imperative mood.
4. Put a condition or warning before the step it guards.
5. Use a vertical list for a procedure with more than two steps. Put one action in each item.
6. Use a period between independent sentences. Avoid semicolons and em dashes as joiners.
7. Keep `the`, `a`, `an` and `that` where they clarify the sentence.
8. Keep `only` and `not` next to the word they change.
9. Make each pronoun point to one clear noun. Replace `this` with the noun it means.

## Word rules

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

## Clarity rules

- Put the main action in the verb. Avoid nominalizations such as `perform an evaluation`.
- Give the condition first. Write "If the test fails, read the log."
- Use present tense for facts and past tense only for history.
- Use consistent units, numbers and names. Write numbers as digits in procedures.
- Keep related words close. Put modifiers next to the word they modify.
- Pick American or British spelling for this repository and keep it consistent.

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

## Review checklist

- Each sentence carries one thought. Each instruction stays within 20 words.
- Procedures use imperative verbs. Conditions come before the step.
- Each term has one meaning across the repository.
- Warnings appear before the action they guard.
- Links name their destination. Each fact has one owner.
- No secrets, personal paths or placeholder tokens appear in prose.

When a Universal checkout is available, run `universal style <paths>` on changed docs. Otherwise use this checklist in review.
