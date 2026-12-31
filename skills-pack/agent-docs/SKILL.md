---
name: agent-docs
description: "Write and prune documents for agents and humans: AGENTS.md, skills, READMEs, guides, reference pages and ADRs. Use when creating or editing instructions, reducing context cost, or applying Simplified Technical English (ASD-STE100) to docs."
---

# Agent docs

Write documents that a busy reader and a fresh agent can use on the first pass. Keep always-loaded context small. Put detail where a pointer can reach it.

## When to use

- Create or edit `AGENTS.md`, `CLAUDE.md`, skills, READMEs, guides or reference docs.
- Simplify docs that are bloated, ambiguous or hard to scan.
- Apply Simplified Technical English to new or edited documents.
- Write pull request bodies, commit messages or ADRs.

## Pick one mode

One document has one mode. Split and link instead of mixing modes.

- **Tutorial:** teach by doing. Every step shows a visible result.
- **How-to:** give steps to a goal. Use actions only and assume competence.
- **Reference:** describe facts for lookup. Stay dry, complete and stable.
- **Explanation:** explain why. Give context, constraints and alternatives here only.

## Rules for agent-facing docs

- Put each fact in one owner file. Link to the owner and do not copy the value.
- Lead with the outcome. Cut filler, restating the prompt and obvious plans.
- Keep always-loaded files short. Move deep detail to on-demand references.
- Write pointer text that names the trigger. Name the file or skill that answers the question.
- State completion criteria and stop conditions. Say what proves the work is done.
- Give the reader agency. Present options and the default, not a forced path.
- Prune with the no-op test. Delete a line when the agent behaves the same without it.
- Put recurring corrections in structure: a type, lint rule, test or gate.
- Keep judgment calls in docs. Name real files, commands, flags and symbols.

## Use Simplified Technical English

Apply the rules in [references/ste100.md](references/ste100.md) to every new or edited doc. The reference adapts ASD-STE100 for software documentation.

- Write one instruction per sentence. Write one thought per sentence everywhere else.
- Keep instructions at 20 words or fewer and descriptive sentences at 25 words or fewer.
- Use active voice and imperative mood for procedures. Name the actor when passive is needed.
- Use one term for one concept and one concept for one term. Record terms in the glossary.
- Put a condition or warning before the step it guards.
- Keep articles and structural words. Do not drop `the`, `a` or `that`.
- Avoid semicolons, em dashes and slash pairs in prose. Use short separate sentences.
- Use `must` for obligations, `can` for possibility or permission and `will` for the future.
- Keep `only` and `not` next to the word they change. Make every pronoun point to one noun.

## Workflow

1. Identify the reader, the question and the mode. Read the owning doc and its links first.
2. Draft the shortest version that answers the question. Use real paths and commands.
3. Check every claim against the file or command output. Mark unknowns as open.
4. Run the style check when the repository provides it. In Universal, use `npm run style` or `universal style <paths>`.
5. Prune lines that do not change behavior or decisions. Update the owning index.

## Output and stop

- Return the files changed, the mode chosen and the style check result.
- Stop when the doc answers the question, the links resolve and the style check passes.
- Report missing owners or conflicting facts as findings. Do not invent policy.
