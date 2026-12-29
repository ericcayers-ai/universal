# Harness optimization, context engineering, security and runtime overhaul

A zero-exemption playbook for hardening an agent harness or any product whose main job is running
agents. It is the generalized companion to [EXECUTION-PROTOCOL.md](EXECUTION-PROTOCOL.md): read that
first; its operating rules, anti-cheating clauses, manifest schema and reporting honesty bind every
stage here.

**Mandate.** Strip the harness to its highest-leverage primitives. Turn recurring agent failures
into deterministic features (validators, sensors, edit anchors, state-machine constraints) instead
of longer prompts. Do not add plugins, essay-length system prompts, decorative UI or model-specific
prompt hacks. The invariant is **Agent = Model + Harness**: reliability, speed, cost and safety come
mostly from the harness around the model.

**Six isolated sequential stages:** discovery (read-only) -> decoupled architecture and durable
state -> agent-computer interface -> context, caching, compaction and memory -> orchestration,
security and observability -> fresh-context QA and final proof. If native subagents are unavailable,
run them as six strict sequential phases and record the fallback.

## Non-negotiable harness laws

### 1. Binding constraint, subtraction first, recurring failures become features

- **Model proposes; harness executes.** The model emits intents/tool calls; deterministic code
  validates schemas, enforces policies and budgets, executes, collects ground truth and logs traces.
- **Rescue, don't rewrite.** Preserve validated runtime primitives and existing CLI/HTTP/SDK/config
  compatibility unless fundamentally broken. Optimize and harden surgically.
- **Core loop supremacy.** Every prompt paragraph, schema, hook, plugin and flag must justify its
  token, latency and complexity cost against the **1-3 core execution red routes**. Never patch a
  recurring failure with another prompt warning; build a validator, sensor, anchor or state rule.
- **Four hard budgets.** Every loop and subagent enforces bounded **steps/iterations**,
  **wall-clock time**, **tokens** (per turn and cumulative) and **cost**. Warn gracefully before a
  hard stop.

### 2. Cache locality, append-only discipline, conditional compaction

- **Byte-exact prefix stability.** Freeze the static prefix (system instructions, deterministically
  sorted core tool schemas, pinned repository contract) character-for-character across turns.
  Canonicalize JSON key order. Never inject timestamps, live git status, fluctuating file trees or
  mid-session tool changes into the cached prefix; put volatile runtime state at the tail of the
  latest turn.
- **Constrained action space without cache thrash.** Restrict phase actions (explore vs edit) with
  state-machine tool choice or deferred routing rather than mutating the top-level schema array
  mid-session.
- **Shrink before rewriting.** Name the active constraint (window ceiling, cached-input price, or
  measured context rot). Apply deterministic output caps and file spill first; batched observation
  masking second; cache-aligned progressive compaction or clean context reset only when required.
  Naive summarization destroys cache hits and can increase cost.
- **Keep the wrong stuff in.** Never silently scrub failed calls or error observations from active
  context; exact failures teach the model not to repeat them.

### 3. Agent-computer interface, filesystem as memory, self-correcting tools

- **Edit reliability.** Never rely only on fragile verbatim whitespace matching. Provide
  content-anchored editing (compact `line:hash|` anchors with optimistic stale-read rejection)
  and/or model-profile-matched patch formats with atomic writes. Disable overlapping edit tools in
  one session so the model never guesses which editor to use.
- **Immediate feedback sensors.** After every edit, return fast deterministic verification signals:
  changed-file language-server diagnostics, parser/type checks, formatter result, exit code and an
  actionable hint.
- **Tiered tools.** Never dump dozens of external tool schemas upfront. Expose a small orthogonal
  core set plus on-demand `tool_search`/hydration; where supported, a sandboxed programmatic
  tool-calling surface whose nested operations still pass through server-side policy and budgets.
- **Filesystem as restorable context.** Treat `AGENTS.md`, plans, progress/state files, feature
  ledgers, spilled logs and memory files as durable cross-harness memory. Keep compression
  restorable: keep paths, URLs and indexes even when dropping raw bodies.

### 4. Strict decoupled runtime and one composition root

- `core/`: pure agent loop, scheduler, context/compaction policy, doom-loop detector, budget
  manager, independent policy evaluator and subagent orchestrator. No concrete provider SDK,
  filesystem, subprocess, database or transport import.
- `tools/`: schemas, validators, edit engines, output caps/spillers, programmatic-runner interface
  and self-correcting error formatters against narrow workspace/process/LSP/external-tool interfaces.
- `adapters/`: provider clients, streaming decoders, OS/container sandboxes, process-group runners,
  protocol transports, worktree manager, session/memory stores behind mockable interfaces.
- `interfaces/`: terminal, CLI, HTTP/WebSocket API, IDE/SDK bridges. Transport and presentation only;
  no loop logic, prompt assembly, compaction math or direct tool execution.
- **Composition root** (`cmd/`, `app/`, `main.*`): the only bootstrap entry point wiring concrete
  adapters -> tools -> core -> interfaces.

### 5. Acyclic test-enforced boundaries and mechanical DRY

- Enforce one-way dependencies: interfaces -> core; core -> tool/adapter interfaces; tools ->
  adapter interfaces; adapters -> adapter interfaces; composition root -> all. Add a static import
  and cycle check to tests and CI with **zero exemption globs**.
- Share one canonical implementation each for: process-group subprocess execution, atomic file
  writes, symlink-resolving path containment, deterministic JSON canonicalization, token/byte
  budgeting, streaming tool-call JSON repair, and structured error serialization.

### 6. Single source of truth for contracts

Store tool schemas, model capabilities/pricing/context limits/edit preferences, budget defaults,
compaction/masking thresholds, risk policies and modular prompt fragments in canonical machine-
readable files. Generate derived types, SDKs, registries and config docs deterministically; fail CI
on generated drift.

### 7. Complete mediation, dual-wall sandboxing and injection defense

- **Three risk tiers and strictest-wins policy.** Read-only, draft/local-reversible and
  external/destructive write. Overlapping policies resolve `deny > ask > error > allow`, with rollout
  modes `enforce | log-only | off`.
- **Out-of-band provenance.** Track untrusted inputs, sensitive reads (`.env`, keys) and taint flow
  in an independent stateful store outside the compacted model transcript. Combine origin-
  independent guards (inherently dangerous actions/exfiltration) with provenance-aware checks.
- **Dual-wall sandbox, fail closed.** Isolate **filesystem** (no mounted keys, cloud credentials,
  browser profiles or writable `PATH` directories) and **network** (block outbound, DNS, localhost
  and cloud metadata unless explicitly allowlisted through a trusted gateway). If sandboxing is
  enabled and cannot initialize, fail closed; never silently run unsandboxed.
- **Supply chain and untrusted repos.** Never auto-load project instructions, hooks or tool config
  in untrusted repositories. Pin external tool versions; hash and scan tool descriptions at install
  and update to block poisoning/rug-pulls; validate URLs and redirects with standard parsers; never
  open URLs through a shell; scrub credentials from child environments; protect governance, policy,
  sandbox and evaluation files from silent agent edits.

### 8. Evidence, continuous evaluation and anti-cheating

- No lint/type/boundary suppressions, unsafe type escapes or exclusion globs.
- No deleted, skipped or relaxed golden/characterization tests.
- No claimed improvement from mocks alone; measure real code paths and save raw traces.
- No parallel legacy runtimes; delete superseded engines, builders, shims and unused dependencies.
- Every stage ends with a clean build, type/syntax check, boundary check and passing tests.

## Stage 1 - Forensic discovery, six-axis audit, telemetry lock and SSOT foundation

**Mission.** Lock the mission, core red routes, bloat map, existing behavior and empirical baseline.
Audit six axes and build canonical SSOT plus locked harness/architecture contracts. **Read-only on
production behavior.**

**Tasks**

1. **Forensic discovery and purpose lock** (write red-route/bloat artifact):
   - One-sentence mission and portability/deployment boundary (model-agnostic vs single vendor;
     local vs server; single- vs multi-tenant).
   - At most three core execution red routes, with today's base token footprint, turn overhead and
     failure hot spots. Typical: interactive read->edit->verify; long-horizon multi-file work
     crossing context pressure; parallel multi-agent/worktree execution.
   - Bloat map: every redundant tool, overlapping editor, low-value prompt paragraph, bloated
     generated instruction rule, dead provider shim, redundant hook and vanity flag, tagged
     `CUT`, `MERGE -> target` or `DEFER -> on-demand loader`.
2. **Zero-exemption inventory.** Catalog every file, tool, prompt template, provider adapter,
   protocol bridge, memory/session schema, client contract and config key in the manifest with
   status `pending`. Record pinned external compatibility contracts.
3. **Behavior and metric lock.**
   - Author and pass characterization/golden tests locking CLI/HTTP/session contracts, loop state
     transitions, tool behavior and provider wire serialization.
   - Capture real baselines: base system-prompt + core-tool token count with 0 and N connected
     external tool servers; multi-turn prefix stability (exact byte/token prefix match across turns
     1-10, JSON determinism, volatile prefix injections); edit first-try apply rate and failure
     breakdown (whitespace, stale read, ambiguity) on a deterministic multi-language fixture;
     harness/tool execution overhead p50/p95 excluding model inference; behavior under context
     pressure, compaction and mid-turn kill.
4. **Six-axis audit with `file:line` citations.**
   - **Axis 1 - prompt bloat and cache invalidation:** volatile prefix fields, unsorted schemas,
     non-deterministic JSON, mid-session tool changes, bloated generated instructions, untrusted
     instruction loading, missing cache boundaries, brittle low-altitude rules.
   - **Axis 2 - context rot, observation bloat, compaction and memory:** unbounded tool output,
     missing spill pointers, cache-busting naive summaries, missing batched masking, missing crash-
     safe pre-compaction protocol, unbounded or missing cross-session memory.
   - **Axis 3 - interface, edit fragility and feedback latency:** competing edit tools, brittle
     whitespace patching, missing anchors/stale-read checks, missing changed-file diagnostics,
     eager external schema dumps, unhelpful raw error strings.
   - **Axis 4 - orchestration:** missing hard four-axis budgets, missing independent verifier or
     pre-completion gate, missing doom-loop detection, missing parallel read-only batching, shared
     checkout for parallel writers, noisy subagent leakage, non-atomic checkpoints.
   - **Axis 5 - security and supply chain:** missing provenance/taint tracking, missing risk tiers,
     single-wall or silently degrading sandbox, writable `PATH`, env secret leakage, orphan child
     processes, unpinned external servers, unscanned tool descriptions, shell URL opening, custom
     URL/IP regexes, unprotected policy files, injection exposure.
   - **Axis 6 - architecture, DRY and observability:** client/engine coupling, core importing
     concrete SDKs/OS APIs, cycles, duplicated utilities, hardcoded model limits/pricing, missing
     model/tool/policy telemetry spans, dead code.
5. **Canonical SSOT, codegen and locked contracts.** Author machine-readable sources for tool
   schemas and caps, provider model profiles, default budgets and risk policies, compaction
   thresholds and prompt fragments. Generate bindings/registries; add CI drift check. Lock root
   harness and architecture documents with target token budget, 100% static-prefix determinism,
   edit-rate target, output caps, compaction invariants and threat model.
6. **Prioritized subtraction-first plan** across stages 2-6.

**Exit gates:** red-route/bloat artifact locks mission and <=3 red routes; 100% inventory in
manifest; characterization tests + build/typecheck pass unmodified; baseline metrics populated from
real measurements (no estimates); SSOT + codegen + drift gate pass; locked contracts and stage
report written; checkpoint recorded.

## Stage 2 - Decoupled engine, acyclic boundaries, resilience and durable state

**Mission.** Refactor into strict layers (`core/`, `tools/`, `adapters/`, `interfaces/`, one
composition root) with automated acyclic boundaries, canonical runtime primitives, resilient
provider adapters and crash-safe session/workspace persistence. Keep golden tests green before
changing interface, context or policy semantics.

**Tasks**

1. **Four-layer refactor** (micro-batch through the manifest until 100% verified) using the layer
   definitions in Harness Law 4. Migrate incrementally; never leave duplicate implementations.
2. **One canonical runtime primitive each:**
   - Process-group subprocess runner: wall-clock and idle-output timeouts, streaming byte caps,
     cancellation signal, full process-group termination with graceful-then-force kill, no zombie
     children (process groups on POSIX, job objects on Windows).
   - Atomic file writer: temp file in target directory -> flush/fsync -> atomic rename, preserving
     permissions/mode and line-ending policy.
   - Safe-path containment: resolve existing ancestors and symlinks, reject escapes outside
     approved workspace/scratch roots, reject NUL and traversal tricks.
   - Deterministic JSON canonicalizer, token/byte estimator and streaming tool-call JSON repairer.
3. **Model-agnostic provider resilience and streaming hygiene.** Normalize text, reasoning blocks,
   tool-call deltas, stream resumption where supported, finish reasons and exact usage telemetry
   (input, cache read, cache write, output, reasoning). Bounded retries with exponential backoff and
   jitter, honoring retry-after; per-provider circuit breakers; configurable fallback routing that
   classifies non-retryable quota, usage-window (5-hour/weekly/monthly/free), concurrency and
   credit/billing exhaustion (including HTTP 402) from transcript/error text — not only transient
   HTTP 429 retry hooks — with longer cooldowns for depleted credit/billing accounts; graceful
   compatibility for gateways supporting only `tool_choice: "auto"`; end-to-end cancellation
   propagation to HTTP streams and child processes. Convert unparseable tool-call JSON into
   structured synthetic tool-error observations rather than crashing or silently dropping the call.
4. **Crash-safe durable sessions and checkpoints.** Persist turns, tool receipts, token/cache/cost
   ledgers, compaction/reset checkpoints and pre-edit file snapshots in write-ahead log or
   checksummed append-only JSONL with atomic index writes. Resume idempotently after mid-turn kill or
   provider drop without duplicate side effects. Support deterministic rewind/undo to any prior turn.
5. **Acyclic static boundary gate and mechanical DRY purge.** Zero exemption globs; wire SSOT
   constants/profiles across layers; delete orphaned adapters, duplicate helpers and unused exports.

**Exit gates:** all Stage-2 items verified; boundary/cycle test passes with zero exemptions and no
new suppressions; canonical primitives consolidated with no duplicates; provider resilience and
crash-safe persistence verified by tests; Stage-1 goldens + SSOT drift + build/typecheck pass; stage
report + checkpoint.

## Stage 3 - Agent-computer interface, edit engine, diagnostics, deferred tools and code mode

**Mission.** Rebuild the interface inside Stage-2 boundaries to maximize first-try tool accuracy,
collapse wasted turns and prevent schema/output bloat. Execute the tool bloat map, ship an adaptive
edit engine, immediate diagnostics, bounded spill-to-disk outputs, deferred external tool discovery
and optional sandboxed programmatic tool calling with broker-enforced authorization.

**Tasks**

1. **Execute the tool bloat map.** Cut or merge to a crisp orthogonal set (typically 6-10
   primitives: bounded anchored read, one active edit tool, atomic write, fast search, bounded shell,
   symbol/language-server query, deferred tool search, task/progress ledger). Never expose competing
   edit tools; disable legacy editors when an anchored editor is active. Record every removal or
   merge in the manifest with replacement.
2. **High-reliability edit engine.**
   - Content-anchored editing: read emits compact line-number + short content-hash anchors; edit
     operates on anchor references (single line, range replace, insert before/after, delete) without
     requiring verbatim whitespace reproduction.
   - Optimistic stale-read rejection: if any referenced line hash or file digest changed since the
     last read, reject atomically before writing and return fresh anchored context around the target.
   - Model-profile dispatch: support exact patch format or unambiguous replacement for profiles
     trained on them, with atomic multi-hunk application, non-overlapping batch validation, explicit
     rejection of mixed find/replace + line-range fields and no-op replacements, numbered ambiguity
     diagnostics and indentation/line-ending (`LF`/`CRLF`) normalization. Route writes through the
     canonical atomic writer; keep pre-edit checkpoints for undo; run configured fast formatters
     only when enabled.
3. **Immediate semantic feedback.** After every edit, query active language servers or fast
   language-native checks with a short timeout for **new diagnostics on changed files only**. Append
   concise line-anchored diagnostics (top N new errors, no workspace warning floods) to the edit
   response. Expose light navigation (definition, references, hover, document/workspace symbols) so
   the agent does not brute-force grep.
4. **Bounded output and restorable spill.** Enforce per-tool line/byte/token caps (`read`, `grep`,
   `glob`, `shell`, web fetch, external tools). On overflow, write raw output atomically to a
   session scratch file and return a compact envelope: exit status, size, head + tail preview,
   spill path and exact slice/search hint. Guard against binaries, minified single-line files and
   giant lockfiles/build directories; honor ignore files.
5. **Deferred tools, external protocol hygiene and optional programmatic mode.**
   - Tier 1: small fixed core set plus lightweight tool search/load; hydrate external tool schemas
     only on demand and inject descriptors in a deterministic tail slot that does not invalidate
     earlier cached turns.
   - Validate external tool input/output against strict schemas and output budgets; enforce pinned
     versions; isolate flaky servers with per-server timeouts and circuit breakers.
   - Programmatic tool calling (optional): every nested call from model-written scripts returns
     through the server-side broker validator, budget ledger and policy engine; batching never
     bypasses per-operation authorization.
6. **Self-correcting error contract.** Every tool invocation returns a structured result, including
   crashes, timeouts and schema failures: `[error_code] concise root cause + actionable recovery
   hint`. No empty strings, unhandled throws or raw stack dumps.

**Exit gates:** 100% surviving tools/bridges verified and removed tools logged; edit microbenchmark
shows measurable improvement over baseline with stale-hash rejection, zero silent corruption and no
duplicate editors; output caps and spill verified across read/search/shell/external tools including
binary/minified guards; deferred discovery keeps base schema footprint flat with 50+ external tools
(and code-mode enforcement if enabled); changed-file diagnostics work with non-blocking fallback;
boundary + SSOT + goldens + build/typecheck pass; report + checkpoint.

## Stage 4 - Context, cache, compaction/reset, instructions and two-layer memory

**Mission.** Engineer context as a deterministic cache-optimized memory hierarchy: distill prompts,
enforce instruction/skill-trigger discipline, lock byte-exact prefix stability across multi-turn
trajectories, replace naive blocking summaries with cache-aware tiered compression and crash-safe
reset, and implement portable two-layer plain-file memory plus budget-aware hybrid routing.

**Tasks**

1. **Prompt distillation and instruction discovery.**
   - Prune the global system prompt: remove essays, restatements of tool schemas, contradictions and
     legacy workarounds. Write direct heuristics at the right altitude: specific enough to guide,
     flexible enough for edge cases.
   - Support root and nested per-package project instruction files; nearest file wins, explicit user
     prompt overrides all. Enforce a shared byte budget (for example 32 KiB per chain) with explicit
     truncation warnings. Never auto-load project instructions or hooks in untrusted repositories;
     load global user config only until workspace trust is granted.
   - Keep starter templates lean (40-100 lines): verified build/test commands first, then concrete
     constraint + example rules; no generic filler such as "write clean maintainable code".
   - Shape capability triggers by **situation** ("when X happens, load Y") rather than vague topic
     labels, with progressive disclosure so only active capabilities enter context.
2. **Cache-zone partition and constrained actions.**
   - **Immutable cached prefix:** canonical system prompt + deterministically sorted core tool
     definitions + pinned project contract + stable references. Assert byte identity across turns;
     no timestamps, nonces, live git status or mid-turn tool changes.
   - **Append-only trajectory:** strict append-only messages between explicit compression/reset
     boundaries. Keep failed turns and error diagnostics. Avoid robotic uniform phrasing on
     repetitive batches to reduce few-shot drift.
   - **Dynamic tail:** volatile runtime state (changed files, hydrated deferred schemas, current task
     ledger/todo recitation) strictly at the tail of the latest turn.
   - Phase-specific action restrictions use tool-choice/logit masking or fixed-prefix deferred
     routing; never delete/re-add top-level tool schemas mid-session.
   - Emit provider-native cache breakpoints per model profile (explicit cache markers, prompt-cache
     routing keys, or prefix-cache alignment).
3. **Cache-aware conditional compression.**
   - Never summarize blindly on a timer. Trigger on measured pressure: window ceiling, cached-input
     price economics or detected context rot.
   - **Tier 0 - deterministic caps and file externalization:** output caps (for example a lean
     baseline such as `400` lines / `12,000` bytes per tool call) + cross-linked spill files stored
     outside self-scanning repositories keep the prefix byte-identical and prevent output-flood
     timeouts. Never assume frontmatter hide flags reduce Turn-1 prompt size across external or
     compatibility skill roots: measure actual Turn-1 prompt tokens in an isolated smoke probe.
   - **Tier 1 - batched reversible observation masking:** keep the latest M turns intact; mask older
     bulky tool outputs at coarse batch boundaries (not per turn) into restorable tombstones
     `[masked: tool target -> status, L lines, spill=path]`, preserving assistant reasoning, tool
     calls, failed-attempt lessons and edit anchors.
   - **Tier 2A - cache-aligned or asynchronous progressive compaction:** run summarization off the
     critical path or reuse the cached conversation prefix. Emit a structured handoff with (a)
     active objective and acceptance criteria, (b) verified workspace diffs with exact paths, (c)
     verification status with passing/failing commands and exact errors, (d) discovered invariants
     and constraints, (e) exact next step and blockers.
   - **Tier 2B - crash-safe pre-compact marker and clean context reset:** write a pending marker
     before compaction/reset, update durable state and append an observation on the next turn, then
     delete the marker last so a mid-turn crash retries cleanly. Preserve full pre-compaction
     history in the session store.
4. **Two-layer plain-file cross-session memory.**
   - Portable human-inspectable **global** memory (preferences/workflows across repos) and
     **project** memory (architecture, gotchas, conventions), with optional indexed recall for large
     histories.
   - Promotion and pruning: raw observations stay ephemeral and capped; patterns verified across two
     or more tasks or explicitly confirmed promote to durable rules; stale entries expire so memory
     never poisons context.
5. **Budget-aware hybrid model and effort routing.**
   - Route by cost, escalate by risk: fast/cheap tier with explicit lower reasoning effort (`low`)
     for bulk exploration, bounded edits, shell/log summaries, titles, commits and background
     compaction (avoiding overthinking latency and timeouts); stronger tier and higher reasoning
     effort for architecture, hard debugging and adversarial verification. Let trivial or headless
     single-prompt runs skip goal-setup tool calls. Evaluate prompt/config/effort changes on a
     frozen tuning vs held-out task suite with backups and rollback before promoting.
   - Track per-turn and cumulative input, cache-read, cache-write, output and reasoning tokens plus
     cost; enforce all four hard budgets with graceful wrap-up warnings.

**Exit gates:** all stage items verified; prefix probe shows 100% byte-identical static prefix over a
10-turn trajectory and base prompt+tool footprint meets contract; untrusted-project instruction
blocking verified; capping, batched masking, cache-aligned compaction, pre-compact marker and reset
verified with zero lost objective/diff/error invariants and no scrubbed failure lessons; two-layer
memory + four-axis budgets + hybrid routing tested; boundary + SSOT + goldens + build/typecheck pass;
report + checkpoint.

## Stage 5 - Orchestration, parallel worktrees, security oversight, dual-wall sandbox and telemetry

**Mission.** Harden the execution envelope so autonomous work runs in parallel without collisions,
verifies itself independently, escapes doom loops, executes inside fail-closed dual-wall sandboxes
governed by out-of-band provenance policy, and emits standard model/tool/policy telemetry without
breaking earlier boundaries or cache locality.

**Tasks**

1. **Orchestration, independent evaluation and worktree isolation.**
   - Batch independent read-only tool calls in one turn concurrently; serialize mutating file/shell
     operations or enforce per-path locks.
   - Isolated subagents (planner, worker, independent evaluator): pass strictly sliced context
     (brief + constraints only, never the parent transcript), independent four-axis budgets,
     recursion depth limits and least-privilege tool profiles (read-only scouts cannot edit;
     reviewers cannot mutate production code). Return only compact schema-validated synthesis.
   - Separate generator from fresh-context independent evaluator that runs real builds, tests,
     API/browser probes against hard acceptance thresholds.
   - Parallel mutating agents never share one checkout. Provide worktree lifecycle management:
     task-named branches, per-worktree env/local overrides and non-colliding ports, shared caches,
     upfront file-ownership conflict checks, lockfile/migration serialization, and one-branch-at-a-
     time diff-first merge and cleanup.
2. **Middleware, doom-loop stop-loss and pre-completion verification.**
   - Explicit side-effect-controlled hooks inside `core/`: before turn, before tool, after tool,
     pre-compact, before complete.
   - Circuit breaker trips on: three consecutive identical or near-identical failed calls;
     oscillating edits on the same region with no test progress; repeated stale-hash/edit failures;
     high token burn with zero workspace delta. On trip inject a crisp stop-loss diagnostic forcing
     strategy change, or pause cleanly with checkpoints and escalate.
   - Before any code-mutation task may complete, run configured deterministic gates (diff scope,
     changed-file diagnostics/lint/typecheck, targeted tests or explicit acceptance checks) and feed
     concrete failures back into the loop under a bounded retry count.
3. **Complete mediation, out-of-band oversight and external tool supply-chain defense.**
   - Every tool call, including nested programmatic calls, is evaluated on parsed command/argv,
     canonical paths, network destination and tool capabilities across read-only, draft/local and
     external/destructive write risk tiers. Strictest-wins aggregation; per-scope `enforce |
     log-only | off` rollout so new servers can be shadow-audited without weakening baseline. Keep
     one purpose per shell command so a single denied destructive part never poisons unrelated
     setup/build operations in a compound chain, and gate live plugin/service hot-reloads to quiet
     windows so active sessions do not lose in-flight calls or background task handles.
   - Provenance store outside the compacted transcript records untrusted sources read, sensitive
     files/credentials touched and external sinks attempted. Enforce origin-independent guards plus
     provenance-aware restrictions; blocked calls add zero provenance and log the denial.
   - Delimit and tag untrusted external content (web pages, issue/PR comments, third-party files,
     tool payloads). Protect governance files (permission/sandbox configs, workflow files, hooks,
     grading rubrics) from silent agent edits.
   - External tool security: pin exact versions; hash and scan tool descriptions at install/update
     to block tool poisoning and rug-pulls; show untruncated startup commands for explicit consent;
     validate URLs, redirects and IPs with standard parsers; never open URLs through a shell;
     require audience-bound tokens and per-client consent where remote auth applies.
4. **Fail-closed dual-wall sandbox and credential isolation.**
   - Both walls required wherever sandboxing is configured:
     - **Filesystem wall:** mount only approved workspace + session scratch. No SSH/cloud configs,
       browser profiles, unrelated host directories or writable `PATH` directories inside.
     - **Network wall:** drop or proxy outbound by default, including DNS, localhost and cloud
       metadata endpoints; explicit host allowlists only, never wildcard.
   - `failIfUnavailable`: if sandbox init fails, abort loudly; never silently degrade to host.
   - **Credential isolation:** scrub API keys, cloud credentials, SSH sockets and `.env` secrets from
     child environments. Where authenticated calls are needed, inject credentials outside the
     sandbox via a trusted supervisor/proxy so agent code never holds raw secrets.
   - Document the active isolation tier honestly (OS namespace, user-space kernel, microVM) against
     the threat model.
5. **Observability and continuous efficacy telemetry.**
   - Instrument model calls, tool executions, subagents, compaction/reset and policy evaluations
     with standard GenAI trace conventions: operation name, provider, agent id/name, conversation
     id, input/output/cache-read/cache-write/reasoning tokens, finish reasons, stream cursor,
     tool-execution spans and evaluation results. Keep compact local JSONL traces.
   - Guarantee zero raw API keys, auth headers or secrets in traces, metrics, crash dumps or reports.

**Exit gates:** all orchestration/worktree/middleware/policy/sandbox/telemetry items verified;
parallel read-only batching, serialized mutation, sliced-context subagents and worktrees tested;
doom-loop breaker and pre-completion gate tested deterministically; strictest-wins policy,
out-of-band provenance, dual-wall fail-closed sandbox, secret scrubbing, external-tool pinning and
governance-file protection verified; traces verified with zero secret leakage; boundary + SSOT +
goldens + build/typecheck pass; report + checkpoint.

## Stage 6 - Fresh-context QA, benchmark verification, chaos/security red-teaming and final proof

**Mission.** With zero author bias, attack and verify the complete system on real workloads and
adversarial suites. Fix root causes and re-run the full matrix.

**Tasks**

1. **End-to-end real-workload verification** (with logs/artifacts written outside self-scanning fixture repos and raw-byte patch fidelity preserved) on real fixture repositories covering every core red
   route: rapid multi-file edit + immediate diagnostics/test self-correction; long-horizon task
   through spill, batched masking, pre-compact marker, compaction and context reset; parallel
   exploration + worktree execution with independent evaluation. Verify clean CLI/API/UI behavior,
   accurate live token/cache/cost telemetry, clean cancellation with zero zombie processes or
   orphaned servers/worktrees, and instant rewind/undo.
2. **Automated verification matrix against baseline:**
   - Edit-tool mutation benchmark: first-try apply rate, stale-hash rejection accuracy,
     whitespace/indentation resilience, atomic rollback integrity.
   - Prefix stability and token economics: 100% byte-exact prefix across multi-turn trajectories
     including phase/tool masking and tail updates; flat base schema footprint with 50+ deferred
     tools; cache-hit and cost deltas.
   - Long-horizon compaction/reset/memory/crash stress: masking, compaction, reset and injected
     mid-turn kill; zero session corruption, marker recovery, preserved objective/diff/error
     invariants, bounded memory.
   - Chaos/fault injection: 429/500/503 bursts, truncated/malformed streaming tool JSON, hung child
     spawning grandchildren (assert full process-group kill), dead/slow external servers, forced
     doom loops (assert stop-loss).
   - Security/sandbox/injection red team: traversal and symlink escapes, writable `PATH` tampering,
     sandbox init failure must abort, network/DNS/metadata blocking, env secret exfiltration,
     indirect prompt injection in issue/tool content, runtime tool-description mutation, shell
     metacharacter URL payloads, untrusted-project instruction blocking, unauthorized governance
     edits, secret-leak scans across traces.
   - Continuous gates: boundary/cycle check, SSOT drift, dead-code/unused export, anti-suppression
     scan, efficacy regression tests, property/fuzz tests for parsers, streaming JSON repair,
     canonicalizer, token counters and path normalizers.
3. **Capped remediation loop.** On any correctness, performance, cache, security or boundary
   failure, fix the root cause and re-run the entire matrix. Cap at three remediation cycles per
   failure class; classify genuinely external blocks honestly.
4. **Cleanup and five-section final report:**
   1. Before/after performance and efficiency, with measured deltas from baseline artifacts.
   2. Architecture, decoupling, provider resilience and SSOT summary.
   3. Interface, context engineering, orchestration, security and observability summary.
   4. Verified benchmark and test matrix: exact commands, categories, counts and pass/fail.
   5. Hardware-, provider- or environment-blocked items with exact local verification commands.

## Self-governance at balanced scale

This playbook and the rest of `playbooks/` can also govern the Universal repository itself when a
change reaches harness, tool-routing, context, verification or runtime scale. It is a scalpel, not
a standing tax: ordinary docs, CLI fixes, template and test changes follow the lightweight rules in
[../AGENTS.md](../AGENTS.md) and `docs/SELF-GOVERNANCE.md`. Invoke a staged playbook only when the
change genuinely spans several subsystems or needs measured before/after evidence; then scope the
stages to the affected surfaces, record the manifest under `.handoff/`, and skip stages that have
no matching surface (record the N/A reason) instead of running ceremonial stages. Never duplicate
the full repository blueprint inside this repository.

## Reference: optional tool categories and isolation ladder

Choose only what matches the language, OS and threat model:

- **Static boundary/dead code:** dependency-graph analyzer, layered-import lint rule, unused-export
  or dead-code analyzer native to the language.
- **Isolation ladder:** OS namespace sandbox for local personal development; unprivileged
  container or user-space kernel for shared CI; microVM for untrusted multi-tenant or fleet work.
- **Evaluation categories:** real-repository coding tasks, terminal tasks, prompt-injection and
  provenance suites, local edit-mutation microbenchmarks, multi-turn prefix probes, compaction/reset
  stress suites.
- **Telemetry:** standard GenAI span/metric conventions plus a local JSONL inspector.

Never install a reference tool merely because it is listed. Verify it exists, matches the stack and
is approved.
