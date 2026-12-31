---
name: plan-interview
description: "Resolve a vague or high-cost plan before building. Use when requirements are unclear, several designs are possible, a change spans sessions, or the user asks to interview, sharpen or stress-test an idea. Asks the decision tree in rounds, records terms and decisions, and stops for confirmation."
---

# Plan interview

Turn an unclear ask into settled decisions before implementation. Treat the plan as a decision tree. Ask only questions whose prerequisites are settled. Look up facts yourself and leave decisions to the owner.

## When to use

- The request is ambiguous, high-cost, hard to reverse or spread across sessions.
- Several designs are plausible and the trade-off is not obvious.
- The owner asks to be interviewed, challenged or asked better questions.
- A plan reached implementation and the implementer still faces design choices.

## Before the first round

1. Restate the intent in your own words in two or three sentences. Include explicit out-of-scope items.
2. Read the repository docs, glossary, ADRs, issues and the code around the change.
3. List facts you can settle yourself. Look them up instead of asking the owner.
4. Write the open decisions as a tree. Put each decision after the decisions it depends on.

## Run the rounds

1. Compute the frontier: decisions whose prerequisites are settled.
2. Ask the whole frontier in one numbered round. Give each question a short title.
3. Attach your recommended answer to each question. Let the owner reply by number.
4. Do not self-answer a decision that belongs to the owner.
5. Recompute the frontier after each reply. Repeat until the frontier is empty.
6. Stop for confirmation of the shared understanding before you build.

## Sharpen the ask

For high-leverage work, also ask what a top practitioner would do differently. Ask for the rawest source material, the best method and the evidence of success. Rewrite the ask to request that result.

## Record decisions inline

- Add settled terms to the repository glossary with a short definition and rejected synonyms.
- Write an ADR for each choice that is hard to reverse, surprising without context or a real trade-off.
- Keep the glossary and ADR text short. Update them when a term settles, not at the end.
- Do not create either file until a term or decision needs it.

## Exit paths

- Use a throwaway prototype when a question depends on look, feel or runtime behavior.
- Write a questionnaire when only a third party holds the answer.
- Hand the settled spec to `test-first`, `implement` or a delivery plan.

## Stop

Stop when the decision frontier is empty and the owner confirms the shared understanding. Return the decisions, the glossary or ADR paths and the next action.
