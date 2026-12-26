# Agent roster

Canonical machine-readable owner: [`profiles/opencode/agents.roster.json`](../profiles/opencode/agents.roster.json).
Role instructions: `profiles/opencode/agents/<id>.md`. The roster is verified against each role
file's frontmatter permissions by `src/universal/agents.mjs` and the test suite.

## Roles

| Id | Capabilities | Modes | Purpose and when to use |
|---|---|---|---|
| `architect` | read-only, no-web, shell (inspection only) | `architecture-review` | System boundaries, interfaces and trade-offs before a large feature or refactor |
| `checker` | read-only, no-web, shell (real read-only gates/tests) | `verification-loop`, `plan-conformance` | Cold adversarial verification after implementation; returns strict PASS/FAIL with coverage, `file:line` defects and remediation |
| `code-reviewer` | read-only, no-web, shell (inspection only) | `code-review` | Severity-grouped review of the current diff for correctness, security, maintainability and scope |
| `evidence-auditor` | read-only, web, no-shell | `evidence-audit` | Checks load-bearing claims against primary sources; reports supported/contradicted/unclear/missing |
| `frontend-planner` | read-only, no-web, no-shell | `frontend-planning` | Zero-discretion, component-scoped frontend plan; reads the governing playbook whole first, reads the cross-project identity ledger plus `DESIGN.md`/`PRODUCT.md`, runs the creative-divergence protocol (candidate directions, scoring, critique, identity card + divergence record + swap test) and logs section-by-section coverage |
| `oracle` | read-only, no-web, no-shell | `decision-review` | One recommendation with trade-offs for a risky or ambiguous choice |
| `researcher` | read-only, web, no-shell | `research` | Primary-source research, licences, versions and feasibility with citations |
| `worker` | write, no-web, shell | `implementation` | Bounded implementation in assigned files; runs the named gate and reports the diff |

All roles are `mode: subagent`. Models are intentionally not pinned in role files so each user can
map tiers to their own providers. Suggested mapping: strong reasoning for `architect`, `checker`,
`frontend-planner` and `oracle`; default coding for `code-reviewer` and `researcher`;
default/fast coding for `worker`; default or strong for `evidence-auditor`.

## How every harness discovers the roster

| Surface | Exposes |
|---|---|
| `agents.roster.json` | Machine-readable roles with `id`, `file`, `mode`, `purpose`, `capabilities {write, web, shell}`, `tiers`, `modes`, `whenToUse` |
| `universal agents` / `universal agents show <id>` | Table or JSON of the same data, with `--json` |
| `universal doctor` | Role count and ids plus full list in `--json` |
| `universal harness connect` | Printed roster count + ids per harness; JSON `roster: { count, ids }` |
| OpenCode connect | `agents/` directory (symlink/junction or copied fallback) + copied `agents.roster.json` |
| Other harness connect | Generated adapter instruction file includes the full roster table |
| `universal init` workspace | Copies every role file and `agents.roster.json` into `<workspace>/agents/` |
| `profiles/opencode/AGENTS.md` | Roster table in the portable preferences (parity tested against the JSON) |

## Permission model

Read-only roles have an `edit` deny in frontmatter. Roles with `web: false` have `webfetch` and
`websearch` denies; `shell: false` roles have a `shell` deny. `researcher` and `evidence-auditor`
allow web fetch/search and deny shell. `oracle` and `frontend-planner` deny both. `architect`,
`checker` and `code-reviewer` may use shell; `architect` and `code-reviewer` stay read-only and
never run builds/gates; only `checker` may run the repository's real read-only gates/tests and it
must never mutate the tree. Every role denies native `read` access to secret files (`.env`,
`.env.*`, `*auth.json`, `*.pem`, `*.key`, `*/.ssh/*`, `*id_rsa*`, `*id_ed25519*`) while allowing
`*.env.example`, and denies the `question` and `subagent` tools; the validator enforces the secret
globs, the allow and the capability rules for every role. Those frontmatter `read` denies apply to
the native read tool; shell-capable roles are also instructed never to read/print secrets or
mutate the tree via shell, backed by the harness permission/sandbox policy rather than an OS
sandbox in this profile.

## Plan-conformance loop

After an owner-directed plan (for example a `frontend-planner` plan) is implemented, a
fresh-context `checker` reads the whole plan and the whole governing playbook (and, for frontend
work, the identity ledger), builds a checklist of every task, acceptance criterion, contract
field, stage exit gate and applicable law, inspects the real diff, runs the real gates/tests, and
returns strict `VERDICT: PASS | FAIL` plus `Identity / anti-convergence: PASS | FAIL` for frontend
work with coverage, `file:line` defects and a remediation packet. On FAIL the implementer fixes
every blocking defect within plan/playbook/locked identity-card rules and a new fresh checker
re-audits until PASS (max five remediation cycles per failure class, then Blocked with exact
commands). For an approved pre-identity plan, a narrow fresh-planner supplement (identity card,
divergence record, swap-test, coverage log; <=900 words / 8 KB and about 20 tool calls; no
redesign/redo; over-budget plans, duplicate re-briefs and redoing valid work are failed runs)
bridges it before the conformance audit.
