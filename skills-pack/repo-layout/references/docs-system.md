# Documentation system reference

## Certainty classes

Every planning claim carries one of four classes in `docs/STATUS.md` or its owning spec:

- **Fixed:** an external constraint such as law, contract, platform limit or deadline. Change it only with a new dated fact and source.
- **Safety:** a team commitment that protects users, money, privacy or evidence. Change it only by an explicit dated owner decision.
- **Provisional:** a current design choice that may change through an ADR.
- **Open:** an undecided item with a named owner and decision date.

A provisional or open choice becomes fixed only when its owning spec is updated. Record an ADR and add a check in the gate or tests in the same change.

## Document types

| Type | Path pattern | Purpose |
|---|---|---|
| Spec | `docs/NN-DOMAIN.md` | One domain's rules and canonical values |
| ADR | `docs/decisions/ADR-NNN-slug.md` | One dated, append-only decision |
| Research brief | `docs/research/YYYY-MM-DD-question.md` | External claims with primary citations |
| Evidence receipt | `docs/evidence/YYYY-MM-DD-name.md` or folder with `RECEIPT.md` | Executed commands and observed output |
| Review | `docs/reviews/YYYY-MM-DD-subject.md` | Dated assessment with findings and verdict |
| Plan | `docs/plans/YYYY-MM-DD-phase.md` | Scoped execution plan for one phase |
| Template | `docs/templates/name.md` | Reusable deliverable skeleton |

## Spec index and conflict rule

`docs/SPEC-INDEX.md` lists every spec and contract document with the one class of value it owns. When two documents disagree, use these rules in order.

1. An external rule in `docs/00-RULES.md` beats a product choice.
2. A safety commitment in `docs/STATUS.md` beats convenience.
3. A domain spec beats a general summary.
4. The more specific owner wins for its own value. Fix the other file the same day.

## ADR format

Copy `docs/decisions/ADR-000-template.md` to the next free number. Each ADR records its status, date, deciders and context with evidence. It also records numbered imperatives and consequences. Consequences cover positive effects, negative effects and rejected alternatives. Add the verification command or check. Never rewrite an accepted ADR to reverse it. Append a superseding ADR and link both ways.

## Research brief format

Answer one question. Lead with the verdict, then findings with exact citations and access dates. Separate direct evidence, interpretation and inference. Record contradictions and missing data. End with confidence, gaps and the owning spec or ADR section the brief informs. A URL is a pointer, not evidence that the source says what is claimed.

## Evidence receipt schema

Every receipt records:

- what was run and why.
- the exact command and exit code.
- the observed output or relevant failure tail.
- artifact paths such as logs, JSON and screenshots.
- what could not be checked, plus the exact local command or condition to check it later.

Never claim a pass without a receipt from the same session as the change.

## Writing rules

- One owner per fact. Link instead of copying.
- Lead with the answer. Remove filler and restating the prompt.
- One H1 per file, descriptive headings and relative links that resolve.
- Use UTF-8, LF line endings and one trailing newline.
- Keep secrets, tokens and personal absolute paths out of every file.
- Never renumber or reuse a numbered blueprint document. Append and supersede.
- Delete rows for documents that do not exist.
- Add an index row in the same change that creates a spec.
- Mark planned paths with the phase that creates them.
- Follow Simplified Technical English for new and edited docs. See `docs/WRITING-STANDARD.md`. Use short sentences, active voice and one term per concept.
- Keep one document to one mode: tutorial, how-to, reference or explanation.
- Keep opinion and history in explanation docs only.
