# Prompt / setup audit and remediation

**Date:** 2026-12-24
**Trigger:** owner asked to consider a public reel about auditing bloated agent instructions
(flagging bloated prompts, broken tools and outdated rules, with approval before changes) and
anything similar, without copying the reel or its tool into the repository. We ran a generalized
read-only prompt/setup audit plus our own gates; no external tool or vendor command was installed
or embedded.

## Findings fixed

1. **Workspace README wired the wrong workspace** (`blueprints/workspace/README.md`) — the old
   `universal harness connect --apply` line relied on PATH/default workspace. Replaced with
   checkout-relative `node bin/universal.mjs harness connect <harness-id> --workspace
   <workspace-path>` (dry run then `--apply`).
2. **Profile README role/shell contradiction** (`profiles/opencode/README.md`) — added a Shell
   column to the roster table and corrected wording: `architect`, `code-reviewer` and `checker`
   may use shell; `architect`/`code-reviewer` only for read-only inspection, only `checker` runs
   real read-only gates/tests.
3. **Missing-ledger frontend handling absent from the planner role** — added the
   missing/unreadable-ledger fallback (`ledger: absent` + owner follow-up vs Blocked) to
   `profiles/opencode/agents/frontend-planner.md`, and seeded a blank private ledger template with
   the generalized schema/table at `blueprints/workspace/identity/FRONTEND-IDENTITIES.md` (created
   by `universal init`, listed in the workspace manifest, kept local-only; no project identities).
4. **Overstated secret/read-only protections** — clarified in `profiles/opencode/README.md`,
   `docs/AGENT-ROSTER.md`, profile `AGENTS.md`, and shell-capable role bodies that frontmatter
   `read` denies apply to the native read tool; shell-capable roles are additionally instructed
   (prompt rule backed by harness permission/sandbox policy, not an OS sandbox in the profile)
   never to read/print secrets or mutate the tree via shell.
5. **Prompt/doc redundancy trims** — replaced the paraphrase of preferences in the profile
   documentation page with a link to the canonical profile contract; condensed the duplicate
   frontend identity steps in `profiles/opencode/AGENTS.md` to reference the planner role and
   shared execution protocol while keeping schema/swap-test/missing-ledger rules; qualified the
   architecture laws for small scripts/spikes; clarified `playbooks/README.md` ("Always first
   when using a playbook"); added `--now` to the CLI fallback-plan synopsis.
6. **Role budgets** — added concise budget/stop lines to the seven roles that lacked them.
7. **Guardrails** — added a template schema/secret-glob test in `tests/agents.test.mjs` and a
   prompt-size ceiling check in `scripts/public-gate.mjs` (profile <= 22 KB, each role <= 12 KB).

## Verification after prompt-audit remediation

- `node scripts/run-tests.mjs` -> exit 0, 64 tests, 64 pass, 0 fail.
- `node scripts/public-gate.mjs` -> exit 0, all checks PASS including prompt size budget.
- `node scripts/verify.mjs` -> exit 0, 12 smoke checks PASS.
- `python -X utf8 <cybersafe-scan> .` -> exit 0, 0 findings across 164 files.
- A fresh-context checker round 7 is required on the remediation commit before private
  publication; its verdict is recorded separately.
