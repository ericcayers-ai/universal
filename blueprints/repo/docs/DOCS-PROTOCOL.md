# Documentation protocol

## 1. Status vocabulary

Use four classes: **Fixed** (external constraint), **Safety** (commitment protecting users or
evidence), **Provisional** (changeable design, recorded in an ADR) and **Open** (undecided, with an
owner and date). See [STATUS.md](STATUS.md).

## 2. Document types

| Type | Pattern | Job |
|---|---|---|
| Spec | `docs/NN-DOMAIN.md` | One domain's rules and values |
| ADR | `docs/decisions/ADR-NNN-slug.md` | One dated decision |
| Research brief | `docs/research/YYYY-MM-DD-question.md` | External claims with citations |
| Evidence receipt | `docs/evidence/YYYY-MM-DD-name.md` or folder with `RECEIPT.md` | Commands and observed output |
| Review | `docs/reviews/YYYY-MM-DD-subject.md` | Dated assessment |
| Plan | `docs/plans/YYYY-MM-DD-phase.md` | Execution plan for one phase |
| Template | `docs/templates/name.md` | Deliverable skeleton |

## 3. Writing rules

Follow [WRITING-STANDARD.md](WRITING-STANDARD.md) for every new or edited document. It adapts
ASD-STE100 (Simplified Technical English) for this repository.

- One owner per fact. Other documents link to the owner instead of copying the value.
- Lead with the answer. Remove filler and restated prompts.
- One H1 per Markdown file. Use descriptive headings and working relative links.
- Never write secrets, tokens or personal absolute paths in any document.
- Delete rows for documents that do not exist. Add a row to `SPEC-INDEX.md` in the same change that
  creates a spec.
- Mark planned paths with the phase that creates them. Do not link to files that do not exist.
- Write one instruction per sentence. Keep instructions at 20 words or fewer.
- Keep other sentences at 25 words or fewer. Use active voice and imperative verbs.
- Use one term for one concept. Put conditions and warnings before the step they guard.
- Avoid semicolons, em dashes and slash pairs in prose. Use short separate sentences.
- Run the Universal style gate on changed docs when a checkout is available: `universal style <paths>`.

## 4. Optionality and decisions

- Record every irreversible or cross-cutting choice as an ADR using
  [the template](decisions/ADR-000-template.md). Never edit a past ADR; append a superseding ADR.
- A change to a limit, model, schema or public interface updates its owning spec and the ADR in the
  same change.
- Numbered documents are never renumbered or reused.

## 5. Evidence rules

- A claim of "done", "passing" or "faster" needs a command and observed output in
  `docs/evidence/` or `tasks/NOW.md`.
- Separate verified, inferred and blocked. A URL is a pointer, not evidence that the source says
  what is claimed.
- Failed and skipped attempts are recorded separately from passes.

## 6. Formatting

- UTF-8, LF line endings, one trailing newline.
- Fenced code blocks declare a language where practical.
- Tables keep a consistent column count.
- Prefer relative links inside the repository.

## 7. Before a commit

1. `node scripts/docs_gate.mjs` passes.
2. `node scripts/gate.mjs` passes.
3. Changed facts are updated only in their owning files.
4. `tasks/NOW.md` records the receipt.
