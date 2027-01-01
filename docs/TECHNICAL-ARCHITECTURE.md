# Technical architecture

## Shape

`universal` is a zero-dependency Node ESM CLI plus static data (profiles, manifests, blueprints,
skills, playbooks, docs). There is no server, database or network call in the toolkit.

```text
bin/universal.mjs            thin entry point -> runCli(process.argv.slice(2))
src/universal/
  cli.mjs                    argument parsing, commands, text/JSON output, exit codes
  manifest.mjs               repo root resolution, manifest + package.json loaders
  fs-utils.mjs               shared atomic-ish text writes with backup, copy, walk, JSON read
  markdown.mjs               fenced-code stripping, local link extraction + resolution check
  agents.mjs                 roster validation, permission/frontmatter checks, roster rendering
  skills.mjs                 bundled skill loader: frontmatter parse, references, file counts
  harnesses.mjs              harness definitions, read-only detection, connect plan/apply
  workspace.mjs              workspace init (dirs, starter files, agents, bundled skills)
  repo.mjs                   repo scaffold, audit, additive build planning/apply and verification
  style.mjs                  pure Simplified Technical English checks for Markdown prose
  fallback.mjs               config load, availability input parsing, CLI explanation wrapper
  presets.mjs                model-class preset loader and validator
  (imports the pure planner) profiles/opencode/plugins/model-fallback-core.mjs
profiles/model-presets.json  vendor-neutral capability-class presets (`universal presets`)
profiles/opencode/           portable preferences, 8 role files, roster JSON, fallback + circuit-breaker plugins
layout/                      machine-readable manifests (SSOT for shipped layout + required files)
blueprints/                  workspace and full-repository scaffold templates
skills-pack/<id>/            original generalized built-in skills listed in `bundledSkills`
playbooks/                   generalized multi-stage operating playbooks + templates
scripts/                     public gate, style gate and verification runner for this repository
docs/                        current contracts, ADRs, research, evidence, templates
```

## Boundaries and direction

- **Pure planner** (`profiles/opencode/plugins/model-fallback-core.mjs`) and **pure circuit
  breaker** (`profiles/opencode/plugins/circuit-breaker-core.mjs`) have no I/O and no clock:
  callers pass state and `now`. They are shared by the OpenCode plugins, CLI wrappers and tests.
- **Domain/planning modules** (`agents.mjs`, `markdown.mjs`, `fallback.mjs`, `presets.mjs`,
  `manifest.mjs`) do not print or parse CLI arguments.
- **Adapters** (`fs-utils.mjs`, `harnesses.mjs`, `repo.mjs`, `workspace.mjs`) hold filesystem and
  process-environment access; they are called by `cli.mjs` and tests.
- **Interface** (`cli.mjs`, `bin/universal.mjs`) parses argv, returns exit codes (0 success, 1
  failed check/operation, 2 usage error) and never writes project files directly.
- **Data files are canonical**: layout manifests, roster JSON and blueprint contents drive both
  runtime behavior and tests; no generated copy is hand-maintained.

## Invariants

- Harness detection is strictly read-only. `planHarnessConnect` produces operations with statuses
  `planned`, `skip-identical`, `skip-linked` or `conflict`; `applyHarnessPlan` writes only when
  asked and never overwrites a conflict without `force`, which first renames the existing file to
  a timestamped backup.
- OpenCode gets full support (agents linked or copied, `AGENTS.md`, config template, plugins,
  fallback config, roster JSON). Other harnesses get one generated instruction file that defers to
  the project `AGENTS.md` and includes the complete subagent roster.
- `scaffoldRepo` rejects non-empty targets and renders `{{token}}` placeholders from
  `scaffoldTokens`. `verifyRepo` checks required files and directories, bundled skills, leftover
  tokens, personal paths, spec indexing, local Markdown links, CI gate wiring and a populated
  worklist.
- `auditRepo` is read-only and classifies a target as `empty`, `existing`, `partial`,
  `noncompliant` or `compliant`. `planRepoBuild` computes an additive plan; `applyRepoBuild`
  writes missing entries only and never overwrites, deletes or renames. `buildRepo` is dry-run by
  default and verifies after `--apply`. Name, description and owner resolve from flags,
  `package.json`, the README title or the directory name.
- `initWorkspace` creates layout directories and starter files without overwriting existing files.
  It copies the roster roles and every skill in `bundledSkills` into the new workspace.
- `bundledSkills` in `layout/repo-layout.manifest.json` is the single owner of the built-in skill
  list. `scaffoldRepo`, `initWorkspace`, `verifyRepo`, `skills.mjs`, the public gate and tests read
  it. `universal skills` validates frontmatter names against directory ids and reports references.
- `style.mjs` is pure text in, findings out. `scripts/doc-style.mjs` and the `style` CLI walk
  files and report findings. The public gate, `npm run style` and `npm run verify` run it on the
  enforced scope.
- Roster parity is validated mechanically: every role lists `write`/`web`/`shell` booleans that
  must agree with the role file's frontmatter permissions (edit deny for read-only, webfetch and
  websearch deny when web=false, shell deny when shell=false).

## Fallback design

The fallback plugin listens for availability failures (HTTP 401/402/403/408/429/5xx, credit/billing
exhaustion, verb-anchored usage-window limits, concurrency limits, or matching timeout/auth text),
records `failures[provider]` plus `cooldownUntil[provider]` (applying optional `creditCooldownMs`
for HTTP 402/credit/billing exhaustion without shortening unexpired longer cooldowns or legacy
`failures`-only deadlines, validating timestamps with `Number.isFinite`), and walks the ordered
route to the next provider that has an enabled model, preferring the same model family (id or id
tail with `-free`/`:free` stripped) and falling back to `defaultModels[provider]`. Variants are kept
only when the target supports them. Providers in cooldown are skipped; when no candidate remains the
decision is `stop`, suppressing native retries on exhausted rate-limit and HTTP 402 routes.
Subagent model inheritance applies only to providers listed in `inheritParentModelProviders` when
the subagent call did not specify a model. See [MODEL-ROUTING.md](MODEL-ROUTING.md).

## Extension points

- Add a harness: add a definition to `HARNESS_DEFS` in `src/universal/harnesses.mjs` and, for full
  support, a profile under `profiles/<id>/` with the same adapter contract. Update
  [HARNESS-ADAPTERS.md](HARNESS-ADAPTERS.md) and tests.
- Add a role: add `profiles/opencode/agents/<id>.md`, add the roster entry in
  `agents.roster.json`, update the roster table in `profiles/opencode/AGENTS.md` and docs, and run
  `npm test` (roster validation and docs parity enforce agreement).
- Change the scaffold: edit `blueprints/repo/` and `layout/repo-layout.manifest.json` together,
  then run tests; the generated gate must still pass.
- Add a built-in skill: add `skills-pack/<id>/SKILL.md`, add `<id>` to `bundledSkills`, update
  `docs/SKILLS-PACK.md` and tests, then run `universal skills`, `npm run style`, `npm run gate`
  and `npm test`. The public gate fails when a bundled skill is absent from the catalog doc.
- Change the writing rules: update `docs/WRITING-STANDARD.md`, the blueprint copy and the checks
  in `src/universal/style.mjs`, then run `tests/style.test.mjs`.
