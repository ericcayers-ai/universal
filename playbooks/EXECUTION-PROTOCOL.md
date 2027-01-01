# Execution protocol for multi-stage overhauls

This is the shared binding contract for every orchestrator and stage worker using the playbooks in
this directory. A playbook adds its domain laws, stage briefs and gates on top of this protocol.
Where a conflict appears, the playbook's non-negotiable laws win, then the repository's locked
contract files and generated single-source-of-truth (SSOT) outputs, then the stage brief, then
auxiliary references.

## 1. Operating rules

1. **Capability universe is larger than the prompt catalogue.** Visible manifests list only the
   active routing tier, not every installed capability. Discover what is actually installed with the
   host's discovery mechanism before recording anything as absent. Pass local capability ids, never
   upstream repository paths. Record the exact error when a load fails and map it once to the
   closest installed equivalent; do not retry the same failing id.
2. **A router is not the executor.** Loading an index or router gives navigation context only. It
   never satisfies a stage's execution or verification gate. Load the stage's resolved primary
   references or tools, run their checks, and cite ids, commands and raw results in the report.
3. **Context budget.** Per stage load at most three to five focused references or capabilities:
   one primary per active slot and at most two helpers only when strictly needed. Never bulk-load
   competing peers, dump raw logs into context, or load future-stage material. Spill raw output to a
   log file and inspect slices.
4. **Apply, don't name-drop.** A stage that renames modules, adds wrappers, rewrites prose or writes
   a green report without executed measurements fails review. A regression in edit first-try
   success, prefix stability, latency, token footprint, continuity or policy integrity is a blocking
   defect. Fix the root cause before checkpointing.
5. **Exclusive ownership.** Before touching or resuming a repository, check active sessions and
   locks. If another active owner holds the same repository, stand down, stop your children, leave
   the tree untouched and report the conflict. If a prior owner crashed mid-stage, audit the
   uncommitted diff and finish it; never blindly revert it.
6. **Re-read the live spec.** Before every stage and every stage brief, read the playbook from disk,
   record its SHA-256 and line count in the handoff manifest, and refresh the hash after any
   addendum. Stage workers never edit the playbook.
7. **Path and truth discipline.** Verify every script, binary, fixture and tool exists before citing
   or running it. Never mark a gate, benchmark or test as passing without recorded command output
   and saved artifacts. Empty or failed reads are not evidence. Quote counts only from artifacts.
8. **Recover, don't thrash.** A dropped tool call or transient rate-limit/5xx is not a completed
   action: verify state and retry once with backoff. A mid-stage interruption must leave the
   manifest and diff checkpoint current for clean resumption. After a plugin hot-reload or service
   restart, re-verify live state rather than polling vanished background task IDs; edit live
   hot-reloading plugins only in a quiet window with no active sessions. When shared concurrency
   or background-slot limits are full, stop spawning and report instead of retrying. Time-box work
   into micro-batches and leave no background servers, watchers, daemons or temporary worktrees.
9. **Report honesty.** A stage report lists only references actually loaded, exact commands and
   checks run, raw baseline-vs-current deltas, and failed attempts separately. Update the handoff
   manifest's stage status, gates, metrics and open findings before returning. Separate Verified
   from Blocked; an unverified claim is a defect.

## 2. Orchestration, git safety and micro-batching

- Execute as isolated sequential stages: Stage 1 -> 2 -> 3 -> 4 -> 5 -> 6 (or 1 -> 5 for the
  five-stage frontend playbook). When the harness supports native subagents, spawn one stage at a
  time, wait for its final report, verify its exit gates, record a checkpoint, then start the next.
  If the harness denies subagents, run strict sequential phases and record the fallback reason.
- **Prompt slicing.** When launching stage N, pass only: (a) the non-negotiable laws and
  anti-cheating clauses, (b) the single block for stage N, (c) the references, libraries and assets
  resolved for stage N in the manifest, and (d) compact prior artifacts: manifest, locked red-route
  or contract notes, baseline metrics, and the previous stage report. Never paste later stage blocks
  or the setup catalog.
- **Git safety.** Before stage 1 edits anything, check status and branch. Create a working branch
  only when repo rules permit; record unrelated uncommitted user edits in the manifest and never
  overwrite or discard them. When a local checkout carries unrelated dirty edits from another
  session, work in a clean temporary worktree branched from the target remote ref, stage explicit
  paths only (never `git add -A`), and remove the temporary worktree and branch when done. After
  each stage passes every exit gate, create a clean checkpoint commit or a diff checkpoint. Never
  push, open pull requests, force-reset, stash, clean or switch branches over a dirty tree without
  approval.
- **Human approval gate (optional).** If the owner requests a review checkpoint after Stage 1, stop
  after Stage 1 and wait for approval of the plan before launching Stage 2. Otherwise proceed
  autonomously through all stages.
- **Large-repo micro-batching.** Track every inventoried module, tool, prompt, adapter, hook, schema,
  route, view or contract in the manifest with status `pending | in_progress | verified |
  approved_removed`. If a stage exceeds roughly 15-20 files or 60% of the remaining context budget,
  split it into sequential micro-batches with the same stage role and update the manifest until
  100% of items are `verified` or `approved_removed`. Never compress or skip files to fit a turn.
- **Stage 0 preflight (orchestrator only).** Detect runtime/language stack, deployment topology,
  persistence, client surfaces, installed capabilities, active external tool servers, available
  sandboxes, visual/media libraries and theme support. Resolve the slot-to-active-tooling map in the
  manifest before stage 1. A priority slot uses only the first installed match; a conditional slot
  activates only when the stack matches; a CLI-only slot runs through a bounded command whose raw
  output goes to a log file and whose compact summary reaches the stage report.
- **Hard stage gates.** Never start stage N+1 until every exit gate for stage N passes with recorded
  output: clean build, typecheck or syntax check, boundary checks, SSOT freshness, and passing
  tests. A stage report that only claims success is rejected.
- Keep the `.handoff/` directory ignored by git. Retain it until the parent verifies the work, or
  remove it after the final report when the user requested cleanup.
- **Disk and environment safety.** Check free space before builds or installs; reuse existing
  dependencies and browsers; keep temporary output and captured logs in the OS temp directory
  (outside repositories whose gates scan the tree); never install new packages, browsers or
  capabilities without explicit approval. Before chasing a red gate, reproduce the underlying
  capability directly and check fixture integrity (archive omissions, stale snapshots), line
  endings (`LF`/`CRLF`) and platform/parallel-thread stack limits. If a shell spec-hash command
  hangs (~20s), cancel once and fall back to read-only chunk anchors plus `owner-to-hash`.
  Classify disk-, hardware-, licence- or environment-blocked checks under Blocked with the exact
  local command to verify later.

## 3. Read-only subagent boundaries and conformance loop

- Every read-only role (`architect`, `checker`, `code-reviewer`, `evidence-auditor`,
  `frontend-planner`, `oracle`, `researcher`) cannot edit files. They return findings in their final
  message; the parent persists artifacts.
- `frontend-planner` and `oracle` have shell denied. `researcher` and `evidence-auditor` have shell
  denied and may fetch web sources. `architect`, `code-reviewer` and `checker` may use shell.
- `checker` runs in verification-loop mode by default and plan-conformance mode for implemented
  plans: it runs the repository's real read-only gates and tests and quotes exact commands and exit
  codes, and it must never mutate the tree. Other read-only roles stick to read-only inspection
  commands and never run builds or gates.
- A fresh-context `checker` audits a plan-conformance implementation against the whole plan and
  the whole governing playbook (all tasks, acceptance criteria, contract fields, exit gates and
  laws), returns strict `VERDICT: PASS | FAIL` plus coverage, `file:line` defects and a remediation
  packet, and the implementer loops fixes with a new fresh checker until PASS. Cap at five
  remediation cycles per failure class, then report Blocked with the exact commands; never declare
  done on a partial result.
- Frontend planning runs: `frontend-planner` reads the governing frontend playbook end to end first
  (whole file, every section), reads the UX playbook whole when named, and includes a
  section-by-section coverage log (applied task ids or N/A with reason).

## 4. Owner directives: scoping and two-tier execution

These directives bind the orchestrator and every stage worker and layer on top of all other rules.

- **Strict scoping with explicit specs.** Break work into small isolated tasks, each scoped to one
  component or surface (or one tightly bounded concern) and sized to finish well inside a single
  context window, targeting well under 200k tokens including deliberation. Each task states exact
  files, symbols, interfaces, tokens or config keys, state shapes, copy strings, states, edge cases,
  test assertions and commands; it leaves no design or verification decision to the implementer.
- **Two-tier workflow.** Separate stronger planning/design from fast mechanical implementation.
  Use the strongest reasoning tier available for discovery, architecture, risky trade-offs and
  independent review; use a capable lower-cost tier for well-specified implementation, repetitive
  checks and report assembly. The planning tier is read-only: no shell, edits, network, subagents or
  binary/media reads; skip screenshots, binaries and large logs. Keep the planning brief compact -
  goal, scope, constraints and on-disk references (manifest, reports) instead of pasted full specs
  or inventories. Give it a bounded exploration budget (about 15-25 calls, hard cap 32) and a
  bounded plan size (about 2,500-5,000 words, hard cap 6,000 words or 450 lines) with explicit
  assumptions. For full-redo, first-run or cross-session external planning runs, apply the
  detail floor, task-spec JSON schema and live-spec SHA-256 gate in
  [PLAN-QUALITY-CONTRACT.md](../docs/PLAN-QUALITY-CONTRACT.md) (`node scripts/plan-gate.mjs`)
  instead of the compact in-session cap. A plan must be a zero-discretion handoff: distinctive (subject-grounded direction
  plus rejected generic defaults), meaningful (one-line rationale per non-obvious choice and the
  rejected alternative for high-impact ones) and fully detailed per task (exact files, symbols,
  tokens/classes, interfaces/types/state shapes, copy strings, states and edge cases, accessibility,
  motion, tests and commands). It maps tasks to the governing playbook's stages/slots and embedded
  rules, inherits its universal laws, anti-cheating clauses, anti-slop floor, 8-state/real-data and
  8-viewport/theme verification matrix and exit gates, mirrors its final-report evidence schema,
  and records a section-by-section coverage log (applied task ids or N/A with reason) after reading
  the whole governing playbook end to end. Reject and re-brief vague or decision-bearing plans
  before implementation. The implementation tier executes only from a complete plan and escalates
  ambiguity back to the planning tier instead of inventing behavior.
- **Frontend identity distinctness and creative divergence.** No two projects may look or feel
  interchangeable. Every planning run for a frontend task reads the cross-project identity ledger
  and the repository's `DESIGN.md`/`PRODUCT.md`, then runs the divergent-convergent creative
  protocol before locking design: strip generic/AI-slop defaults from first principles; generate
  5-10 genuinely different candidate directions spanning at least 4 distinct visual movements
  (never defaulting to Swiss, brutalist, minimal monochrome or dark-instrument styling unless the
  subject earns it; explore warm tactile craft, expressive chromatic/playful, organic/natural,
  cinematic/atmospheric, retro/hardware, illustrated/editorial, spatial/3D and modernist/geometric
  families alike), including at least one cross-domain analogy or
  bisociation, one inversion of the worst-UX, one constraint-driven option and one hybrid; score
  branches on subject truth, distinctness, anti-slop distance, usability/accessibility and
  buildability; adversarially critique the winner; commit an identity card, a compact divergence
  record and a swap-test/ledger comparison. The winner must differ on at least 4 of 6 axes
  (palette, typography, layout archetype, signature motif, motion, copy voice) from every locked
  ledger entry with zero shared signature or formula. AI-sloppy defaults and another project's
  identity are blocking defects; verifiers check identity fidelity, anti-slop and cross-project
  collisions alongside plan conformance.
  - **Identity ledger record schema (generalized; project records stay private):** each locked
    record contains id/slug, project/repo reference, theme support, the six axes (palette,
    typography, layout archetype, signature motif, motion stance, copy voice), a one-line thesis,
    forbidden/avoid notes, collision history, status (`locked` | `provisional`) and date.
  - **Swap-test:** relabel the proposed identity with another locked record's project name/slug;
    if it still reads unchanged in identity (same palette + typography + layout + motif + motion +
    copy formula), reject it. Otherwise require at least 4 of 6 axes differing and zero shared
    signature/formula against every locked record.
  - **Missing or unreadable ledger:** if no ledger exists, record `ledger: absent` in the identity
    card and divergence record, run the protocol from first principles, and flag an owner
    follow-up. If the ledger exists but cannot be read, report Blocked for collision verification
    instead of claiming PASS.
- **The spec is the sole source.** Never invent, add, remove, reorder or soften a requirement,
  stage, slot rule, anti-cheating clause or exit gate. The orchestrator audits each stage report
  against its exact block and sends a correction or re-runs that stage before continuing.
- **Fresh orchestrator per project.** Never reuse an orchestrator session or its context across
  projects. Finish all stages and parent verification for one project before launching another.
- **Evidence-first gates.** After each stage run real CLI gates (build, typecheck, tests, static
  boundary, SSOT freshness, documentation gate, security scan, wiring parity). Separate scoped gates
  from the full gate and report both. If an out-of-scope user edit causes a failure, re-verify after
  it settles without touching that edit; never report pass without a clean re-run.
- **Resolve capabilities honestly.** Attempt to load each assigned capability by its exact local id
  before recording it absent. Use the closest registered equivalent or the playbook's embedded rules
  only after recording the failure. Do not install capabilities, packages or browsers during a run
  without approval. Never read a capability definition file directly when the harness provides a
  loader.
- **Audit, don't trust, stage reports.** Check each returned report against the stage block and
  every exit gate. Reject name-only claims, stale counts, unrun gates, weakened tests, new
  suppressions, TODOs, stubs and out-of-scope edits.
- **Stop cleanly under budget pressure.** If time, tokens or steps run low, leave the manifest and
  stage reports current and return an exact remaining-work list. Never claim completion or skip
  items to fit one turn.

## 5. Verification loop for owner-directed plans

A completed plan produced by the planning tier is not done until a fresh-context verifier passes:

1. Spawn a fresh `checker` (strong reasoning tier) in plan-conformance mode. Give it the plan, the
   governing playbook path, the repository/branch and the exact gate commands. It reads the whole
   plan and the whole playbook, builds a checklist of every task, acceptance criterion (`T<n>.AC<m>`
   or equivalent), contract field, stage exit gate and applicable law, inspects the actual diff and
   runs the real gates/tests. It quotes exact commands and exit codes and never mutates the tree.
2. It returns strict `VERDICT: PASS | FAIL`, coverage, `file:line` defects and a remediation
   packet. It flags gaps, bugs, stubs, placeholders, suppressions, weakened tests and skipped
   gates. For frontend work it also returns `Identity / anti-convergence: PASS | FAIL`; for an
   already-approved pre-identity plan, a narrow fresh-planner supplement (identity card,
   divergence record, swap-test, coverage log; <=900 words / 8 KB and about 20 tool calls; no
   redesign/redo; over-budget plans, duplicate re-briefs and redoing valid work are failed runs)
   is the bridge accepted before judging identity conformance.
3. On FAIL, the implementer fixes every blocking defect inside plan and playbook rules. A NEW
   fresh-context checker re-audits the whole plan and playbook. Loop until PASS.
4. Cap at five remediation cycles per failure class; if still failing, report Blocked honestly with
   the exact commands and defects. Never claim done on a partial result or unrun gate.
5. Frontend plans additionally require the `frontend-planner` to have read the entire frontend
   playbook end to end first, included a section-by-section coverage log, and read the UX playbook
   whole when named.

## 6. Non-negotiable anti-cheating clauses (zero exemptions)

1. **No suppressions.** Never introduce lint, type, boundary or security suppressions to silence a
   failure: no lint-disable comments, type-ignore comments, unsafe `any` escapes, language-specific
   allow attributes, or boundary-check exclusion globs.
2. **No weakened tests.** Never delete, skip, focus or relax assertions on golden or
   characterization tests, except for an assertion explicitly mapped to an `approved_removed` item
   in the manifest.
3. **No fake benchmarks.** Never claim improvement from dry-run mocks alone. Measure real
   code paths and save raw artifacts. Record baseline before changing production behavior.
4. **No parallel legacy universes.** Once a replacement lands, delete the superseded edit engine,
   prompt builder, provider shim, duplicate helper, orphaned component or unused dependency.
5. **Every stage builds cleanly.** Compile, syntax/type checks, static boundaries and the full
   existing test suite must pass at the end of every stage, not only at the final stage.
6. **Preserve external contracts.** Keep validated behavior and external CLI, HTTP, SDK, storage,
   URL and configuration contracts unless the approved plan explicitly changes them. Intentional
   removals go in the `approved_removed` ledger with a replacement or rationale.
7. **No secret or personal data in artifacts.** Do not put credentials, tokens, personal paths or
   private identifiers in reports, fixtures, screenshots, traces or commits.

## 7. Manifest and report schema

The handoff manifest (normally `.handoff/manifest.json`) is the single source of truth for live
state. Record at least: spec hash and line count, branch and baseline commit, pre-existing edits,
stack, resolved capabilities per stage, asset allowlist, per-item status, stage status, gate
commands and exit codes, baseline and current metrics, `approved_removed` items, open findings and
blocked items. A stage report records only what that stage actually ran and observed. The final
report uses the sections named by the playbook; every number quotes a saved artifact.

## 8. Generalized engineering discipline

These rules apply to every stage of every playbook. They generalize the strongest portable
practices from public skill collections without third-party names, pins or copied text.

1. **Interview the decision tree.** For vague, costly or multi-session work, ask only decisions whose prerequisites are settled. Ask them as one numbered round with a recommended answer for each question. Look up facts yourself; leave decisions with the owner. Record terms in the glossary and hard-to-reverse choices in ADRs as they settle.
2. **Slice into tracer units.** Cut work into vertical, independently demonstrable slices sized for one fresh context. Declare blocking edges and put prefactoring first. Use expand, migrate and contract for wide mechanical refactors that cannot stay green per slice.
3. **Test at agreed seams.** Name the public behavior seam and its cases before writing tests. Derive expected values from an independent source. Mock only at external boundaries. Loop one failing test, then the smallest passing change, then review the diff.
4. **Use a failing reproduction first.** For a bug or regression, build a command that fails on the reported symptom. For intermittent failures, raise the reproduction rate before analysis. Minimise the case, rank three to five falsifiable hypotheses and instrument one variable at a time. Fix the first place the system went wrong. Add a regression test at a real call-site seam, or report the missing seam.
5. **Review on two independent axes.** Keep repository standards conformance and spec fidelity as separate verdicts from fresh contexts where possible. Anchor each finding to the exact revision, `path:line`, quoted evidence and a reachable trigger. Drop hunches. Report the worst finding per axis.
6. **Grade evidence and stop on proof.** Order trust from live run and reproduction, to traced code argument, to primary-source citation, to assertion. Treat the last as unverified. Quote real commands, exit codes and output from this session. Separate Verified, Inferred and Blocked.
7. **Subtract, fix causes and encode lessons.** Delete dead code and superseded APIs once callers move. Treat guards, retries and clamps as valid only when the triggering state is legitimate. Turn a repeated correction into a type, lint rule, test or gate instead of a longer reminder.
8. **Write in Simplified Technical English.** Follow `docs/WRITING-STANDARD.md`. Use one instruction per sentence, 20 words or fewer for instructions and 25 or fewer for other sentences. Use active voice, imperative procedures, one term per concept and conditions before steps.
9. **Keep handoffs compact.** A handoff carries the objective, verified state, decisions with superseded history, open promises with verification status, blockers, the next step and pointers. Do not copy specs, diffs or transcripts.
10. **Keep skills layered.** A skill has a trigger-rich description, a short workflow, a stop condition and on-demand references. Test a skill with a scenario, not with prose review. Prefer a pointer to the owner file over a copied rule.
11. **Scale caution by reversibility.** Act freely on local reversible work. Require explicit approval, exact-head checks and a rollback path for merge, deploy, publish, spend or data loss. Anchor claims and counts to artifacts produced by the run.
12. **Check the instrument before trusting the result.** Treat an empty search as a property of the query first. Name hidden directories as the search root. State the counting rule and verify counts with a different oracle, not the same method. Project only needed probe fields. Treat an unexpected probe result as an instrument fault until ruled out.
13. **Treat exhaustion as a stop condition.** Provider quota, credit, rate-limit or slot exhaustion stops the run. Checkpoint live state, record the exact limit message and report. Do not respawn or retry the same provider until reset. Headless child runs cannot answer permission prompts, so stay inside allowed tools or return Blocked.
