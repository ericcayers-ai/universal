# Documentation system reference

## Certainty classes

Every planning claim carries one of four classes in `docs/STATUS.md` or its owning spec:

- **Fixed** - external constraint (law, contract, platform limit, deadline). Changes only with a
  new dated fact and source.
- **Safety** - team commitment protecting users, money, privacy or evidence. Changes only by an
  explicit dated owner decision.
- **Provisional** - current design choice that may change through an ADR.
- **Open** - undecided, with a named owner and decision date.

A provisional or open choice becomes fixed only when its owning spec is updated, an ADR is
recorded and a check in the gate or tests covers it.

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

`docs/SPEC-INDEX.md` lists every spec and contract document with the one class of value it owns.
When two documents disagree:

1. An external rule in `docs/00-RULES.md` beats a product choice.
2. A safety commitment in `docs/STATUS.md` beats convenience.
3. A domain spec beats a general summary.
4. The more specific owner wins for its own value, and the loser is fixed the same day.

## ADR format

Copy `docs/decisions/ADR-000-template.md` to the next free number. Each ADR records: status, date,
deciders, context with evidence, numbered imperatives, consequences (positive, negative, rejected
alternatives), and the verification command or check. Never rewrite an accepted ADR to reverse it;
append a superseding ADR and link both ways.

## Research brief format

Answer one question. Lead with the verdict, then findings with exact citations and access dates.
Separate direct evidence, interpretation and inference; record contradictions and missing data.
End with confidence, gaps and the owning spec/ADR section the brief informs. A URL is a pointer,
not evidence that the source says what is claimed.

## Evidence receipt schema

Every receipt records:

- what was run and why;
- the exact command and exit code;
- the observed output or relevant failure tail;
- artifact paths (logs, JSON, screenshots);
- what could not be checked and the exact local command or condition to check it later.

Never claim "passing" without a receipt from the same session as the change.

## Writing rules

- One owner per fact; link instead of copying.
- Lead with the answer; no filler, no restating the prompt.
- One H1 per file; descriptive headings; relative links that resolve.
- UTF-8, LF line endings, trailing newline.
- No secrets, tokens or personal absolute paths in any file.
- Delete rows for documents that do not exist; add an index row in the same change that creates a
  spec. Mark planned paths with the phase that creates them.
