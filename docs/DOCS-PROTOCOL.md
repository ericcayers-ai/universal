# Documentation protocol

## Certainty classes

Use Fixed, Safety, Provisional and Open as defined in [STATUS.md](STATUS.md). Every planning claim
names its class where ambiguity would matter.

## Document types

| Type | Path pattern | Purpose |
|---|---|---|
| Guide | `docs/*.md` | Current behavior and contracts, indexed in [SPEC-INDEX.md](SPEC-INDEX.md) |
| ADR | `docs/decisions/ADR-NNN-slug.md` | One dated, append-only decision |
| Research brief | `docs/research/YYYY-MM-DD-question.md` | External claims with primary citations |
| Evidence receipt | `docs/evidence/YYYY-MM-DD-name.md` | Executed commands and observed output |
| Template | `docs/templates/name.md` | Reusable deliverable skeleton |
| Playbook | `playbooks/*.md` | Generalized multi-stage operating contracts |

## Writing rules

- Lead with the answer; no filler and no restating the prompt.
- One H1 per file, descriptive headings, working relative links.
- One owner per fact; link to the owner instead of copying values.
- No secrets, tokens, personal absolute paths or session transcripts.
- Never renumber or reuse a numbered blueprint document; append and supersede.
- Markdown is UTF-8 with LF endings and a trailing newline.
- Record every behavior-changing choice in its owning doc; record cross-cutting or hard-to-reverse
  choices in an ADR under [decisions/](decisions/README.md).

## Evidence rules

- A claim that something passes, works or is faster needs the exact command and observed output in
  [evidence/](evidence/README.md) or `tasks/NOW.md`.
- Separate Verified, Inferred and Blocked. Failed or skipped attempts are recorded separately from
  passes.
- A URL or star count is a pointer, not proof; cite the primary source and access date.

## Before a commit

1. `npm run gate` passes.
2. `npm test` passes.
3. Changed facts are updated only in their owning files.
4. `tasks/NOW.md` records the receipt.
