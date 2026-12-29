# Frontend Plan Quality Contract

Canonical detail floor for **large multi-session web UI** full-redo, first-run and external
planning-tier frontend plans before implementation handoff. All targets are vendor-neutral and apply
to any planner role or external reasoning model producing implementation-ready plans. For native
desktop, mobile, CLI/TUI, or single-surface tasks, adapt layout/metadata fields to the target
platform and mark web-only fields `N/A`.

Use the lightweight in-session cap in `profiles/opencode/agents/frontend-planner.md` only for
compact, single-surface tasks; for full overhauls, first-run UIs or plans handed across sessions,
the floors in this contract apply. Enforce them deterministically with
[`scripts/plan-gate.mjs`](../scripts/plan-gate.mjs).

## 1. Detail floors by planning mode

| Mode | Markdown floor | Target | Task-spec JSON | Distinct `path:line` |
|---|---|---|---|---|
| Full redo / first-run (`*-plan.md`) | `>= 600` lines and `>= 90 KB` | `700-1,000` lines / `100-150 KB` | Required: `task-specs/<project>-task-specs.json`, `>= 8 KB` per task | `>= 80` |
| Narrow delta supplement (`*-supplement.md`) | `>= 250` lines and `>= 50 KB` | `250-400` lines / `50-80 KB` | Required for remaining implementation tasks when handing off | `>= 30` |
| Legacy identity-only bridge | `<= 900` words / `<= 8 KB` (no redesign) | compact post-hoc identity card + divergence + swap-test + coverage log | Not applicable (no task changes) | existing refs only |

## 2. Machine-readable task-spec JSON schema

Place the companion file at `task-specs/<project>-task-specs.json` (or `<project>-task-specs.json`
beside the plan Markdown). It is a JSON array (or `{ "schemaVersion": 1, "tasks": [...] }`) with
one object per task, carrying at least:

| Key | Type | Requirement |
|---|---|---|
| `id` | string | Stable task id matching the plan heading (for example `"T1"`) |
| `title` | string | Concise imperative title matching the plan |
| `stage` | string | Governing playbook stage (and active slot ids) |
| `kind` | string | Work type (for example `"foundation"`, `"surface"`, `"polish"`, `"qa"`) |
| `size_estimate_tokens` | number | Estimated single-window token budget (well under 200k; aim `<= 20` files per task and `<= 8` tasks per stage) |
| `depends_on` | string[] | Prerequisite task ids |
| `files_in_scope` | string[] | Exact paths to create or modify |
| `files_out_of_scope` | string[] | Explicit do-not-touch paths |
| `explicit_spec` | object | Zero-discretion detail: `goal`, `global_refs`, exact tokens/classes/values, interfaces/props/state shape and transitions, complete exact copy-string table, tests/commands/expected results, and `T<n>.AC<m>` ids |

Every task object serialized as UTF-8 JSON must be **at least 8,192 bytes**. The Markdown plan and
the JSON file must agree on task ids and any referenced `T<n>.AC<m>` acceptance ids.

## 3. Required 10-section plan spine

1. **Decision summary** (surface classification, scope, chosen direction, rejected defaults)
2. **Identity card, divergence record and swap test** (5-10 candidate directions spanning `>= 4`
   distinct visual movements from [STYLE-MOVEMENTS.md](STYLE-MOVEMENTS.md) — never defaulting to
   Swiss/brutalist/minimal monochrome/dark-instrument unless the subject earns it — scores, skeptic
   critique, `>= 4` of 6 axes distinct vs every locked entry in the workspace identity ledger, or
   `ledger: absent` + owner follow-up)
3. **Whole-file playbook coverage log** (live spec path, bytes, lines, SHA-256, read ranges `1..EOF`,
   every section mapped to task ids or `N/A - <reason>`, plus UX-playbook read-or-N/A status)
4. **Repo evidence and constraints** (verified baseline gates with commands and observed counts,
   route/file/token inventory, numbered defect findings with `path:line`)
5. **Design and architecture map** (entity-to-surface mapping, layers/import boundaries, state
   machines and data flow, SSOT/codegen, responsive/theme map, wireframes for changed surfaces)
6. **Task list (`T1..Tn`)** in dependency order, with every task-contract field individually present
7. **Verification matrix and conformance contract** (requirement/`AC` -> task -> command -> expected
   result/evidence, plus identity, anti-slop and collision audit rows)
8. **Owner decisions needed and risks** (only genuine owner-only choices, each with a recommended
   default)
9. **Final report evidence schema** matching the governing playbook
10. **Quality self-check** (one pass/fail line per quality-bar item)

## 4. Per-task contract fields (all 17 required individually)

Do not collapse multiple fields into one sentence (`N/A - <reason>` is acceptable when genuinely
inapplicable):

- `depends`, `skills`, `identity`, `files`, `architecture`, `layout` (tokens/classes/values,
  breakpoints `360/390/430/768/1024/1280/1440/1920`, themes), `interface` (types/props/state shape/
  transitions/URL/storage), `content` (exact copy strings), `states` (canonical eight states:
  `default, hover, focus-visible, active, disabled, loading, error and success/empty`, plus data
  stress `0/1/1,000+`, long strings, broken media, offline/timeout, destructive confirmation),
  `access` (roles/landmarks/focus/keyboard/contrast/hit areas), `motion` (durations/easings +
  reduced-motion), `metadata` (title/meta/canonical/OG/favicon/color-scheme), `tests` (exact
  commands + expected counts), `ac` (`T<n>.AC<m>`), `conformance` (fresh-`checker` checklist),
  `pitfalls` (anti-cheating notes), and `exit` (exit gate/report evidence).

## 5. Live governing-spec verification

Before writing or reusing a plan, compute the governing playbook's live byte length, line count and
SHA-256 directly from disk (never copy a hash from an older note). Use the platform-portable helper
(avoids single-quote stripping in Windows shells):

```text
node -e "const fs=require('fs'),c=require('crypto'),p=process.argv[1],b=fs.readFileSync(p);console.log(b.length,b.toString('utf8').split(/\r?\n/).length,c.createHash('sha256').update(b).digest('hex'));" playbooks/FRONTEND-OVERHAUL.md
```

- Record exact bytes, lines, SHA-256 and read ranges covering line `1` to `EOF`.
- Do not write `"unhashed"` without `owner-to-hash` and explicit line anchors (only when shell
  execution is unavailable; the parent must hash live before approval).
- If the live SHA-256 differs from a hash recorded in an existing plan, stop, re-read the changed
  sections and issue a delta supplement instead of silently reusing the plan.

## 6. Deterministic gate and workflow

1. Orchestrator writes a compact brief (repo path, branch/HEAD, goal, constraints, acceptance).
2. Read-only planner reads this contract, the whole governing playbook(s), the whole identity
   ledger (or records `ledger: absent`) and repo contracts; writes `<project>-plan.md` and
   `task-specs/<project>-task-specs.json`.
3. Run the quality gate and repair until exit `0`:

   ```bash
   node scripts/plan-gate.mjs <plan.md> --spec playbooks/FRONTEND-OVERHAUL.md
   node scripts/plan-gate.mjs --plans-dir <plans-dir> --spec playbooks/FRONTEND-OVERHAUL.md
   ```

4. Owner approves the plan (and locks any new identity record privately in workspace
   `identity/FRONTEND-IDENTITIES.md`).
5. Implementer executes strictly from the approved plan, then a fresh-context `checker` runs the
   plan-conformance verification loop until `VERDICT: PASS` and
   `Identity / anti-convergence: PASS`.

## 7. Friction-hardened one-shot execution protocol

Generalized lessons that prevent rework during multi-project or cross-harness planning runs:

1. **Hung-shell hash fallback.** When hashing a live governing spec on Windows, avoid cold-start
   shell wrappers. If a command hangs (~20 seconds), cancel it once and fall back to read-only
   inspection: read every chunk covering line `1..EOF`, record exact line anchors plus
   `owner-to-hash`, and have the parent compute and record the SHA-256 before approval. Never
   fabricate a hash.
2. **Live spec re-hash per run.** Re-compute bytes, lines and SHA-256 at the start of every run;
   if the hash differs from a cached snapshot or prior plan, re-read the delta and update the
   coverage log before writing tasks.
3. **Single-pass batch identity registry.** When planning multiple projects in one batch, load the
   locked identity ledger and [STYLE-MOVEMENTS.md](STYLE-MOVEMENTS.md), then maintain a working
   table of every proposed identity. Check each candidate against both locked entries and every
   sibling in-batch proposal (`< 4/6` axes difference, shared signature motif/formula or swap-test
   pass are hard failures; hue/motif adjacency clusters are flagged and resolved up front).
4. **Truthful metrics only.** Never write `"within caps"`, `"passed"` or counts unless copied from
   actual gate or command output. Record measured lines, bytes, task-spec JSON sizes, `path:line`
   count, AC count and hash status in the batch index.
5. **Repo-conformance evidence packaging (never raw copies).** When committing plan bundles into a
   repository, store them in a tracked evidence directory (`docs/evidence/YYYY-MM-DD-<name>/`)
   with a `RECEIPT.md` and `PROVENANCE.json` — sanitized so absolute user paths use neutral
   placeholders, personal identifiers are redacted, bare code fences declare languages, table
   code-span pipes are escaped, and unresolved local links become inline code. Run the target
   repository's docs gate, register the receipt in its index/worklist, stage explicit paths only
   (never `git add -A`), check for concurrent writers, and never copy raw scratch into gitignored
   `.handoff/` folders.
6. **One-shot return checklist.** Before returning: (a) every plan and task-spec JSON passes
   `plan-gate`; (b) live spec hashes and `1..EOF` read ranges are recorded; (c) batch index holds
   measured metrics, hash status, identity adjacency and owner decisions; (d) zero unauthorized
   edits to production code, specs or the identity ledger; (e) any packaging/docs-gate output is
   captured; (f) genuine owner decisions include recommended defaults.
