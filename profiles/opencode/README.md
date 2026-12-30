# OpenCode profile

A portable set of OpenCode preferences, agent roles and a model-fallback plugin. Nothing here
depends on a specific model vendor, personal path or third-party skill pack.

## Contents

| Path | Purpose |
|---|---|
| `AGENTS.md` | Generalized global preferences; copied to the harness config directory when missing. |
| `opencode.template.json` | Safe default config: permissions, secret-file denies, compaction, subagent depth, and bounded tool output (`max_lines` 400 / `max_bytes` 12000). No model pins. |
| `agents/` | Eight role definitions: `architect`, `checker`, `code-reviewer`, `evidence-auditor`, `frontend-planner`, `oracle`, `researcher`, `worker`. |
| `plugins/model-fallback.ts` | OpenCode plugin entry: loads/validates config and attaches runtime hooks |
| `plugins/model-fallback-runtime.mjs` | Plain ESM hook runtime (mockable/testable) for availability fallback and subagent model inheritance |
| `plugins/model-fallback-core.mjs` | Pure planner shared by plugin, CLI and tests |
| `plugins/circuit-breaker.ts` | OpenCode plugin entry: deterministic thrash detection (`BASH_THRASH`, `SCATTER_SEARCH`, `REREAD_THRASH`) with append-only tail pivot hints |
| `plugins/circuit-breaker-core.mjs` | Pure ESM circuit-breaker state machine shared by plugin and tests |
| `model-fallback.json` | Starter route configuration; replace provider ids with the provider ids in your OpenCode config. |

## Agent roster

All roles are `subagent` mode. Models are intentionally not pinned in the role files so each user
can map tiers to their own providers. Recommended tiers:

| Role | Writes? | Web? | Shell? | Best for | Suggested tier |
|---|---|---|---|---|---|
| `architect` | No | No | Inspection only | System design, module boundaries, trade-offs before a large change | Strong reasoning |
| `checker` | No | No | Read-only gates/tests | Cold adversarial verification; runs real gates and returns PASS/FAIL | Strong reasoning |
| `code-reviewer` | No | No | Inspection only | Reviewing a diff for correctness, security and maintainability | Default coding |
| `evidence-auditor` | No | Yes | No | Checking load-bearing claims against primary sources | Default or strong |
| `frontend-planner` | No | No | No | Read-only, zero-discretion frontend implementation plans | Strong reasoning |
| `oracle` | No | No | No | One recommendation for a risky or ambiguous decision | Strong reasoning |
| `researcher` | No | Yes | No | Primary-source research, licences, versions, feasibility | Default coding |
| `worker` | Yes | No | Yes | Bounded implementation inside assigned files, running the named gate | Fast/default coding |

Read-only roles cannot edit files. `architect`, `code-reviewer` and `checker` may use shell;
`architect` and `code-reviewer` are limited to read-only inspection (never builds or gates), and
only `checker` may run the repository's real read-only gates/tests and quote commands/exit codes.
`researcher` and `evidence-auditor` may fetch web sources; `frontend-planner` and `oracle` are
completely read-only and do not fetch. All roles deny native `read` access to secret files
(`.env`, `.env.*`, `*auth.json`, `*.pem`, `*.key`, `*/.ssh/*`, `*id_rsa*`, `*id_ed25519*`) while
allowing `*.env.example`. Those `read` denies are tool-level for the native read tool, not an OS
sandbox: shell-capable roles must not read/print secrets or mutate the tree via shell either (a
prompt rule backed by the harness permission/sandbox policy).

## Install

The easiest path is the connector:

```bash
node bin/universal.mjs harness connect opencode --apply
```

It creates missing files only and never replaces an existing `opencode.json`, `AGENTS.md`, agent
directory or plugin without `--force` for regular files. Review the plan first with
`node bin/universal.mjs harness connect opencode`.

Manual install: copy `AGENTS.md`, `agents/`, `plugins/`, `model-fallback.json` and (for a fresh
config) `opencode.template.json` as `opencode.json` into your OpenCode config directory
(`~/.config/opencode` or the path in `$OPENCODE_CONFIG_DIR`).

The template omits model fields. Set your default model and optional per-agent models in
`opencode.json` or via your provider selection. If you already have an `opencode.json`, keep it and
merge only the permissions you want; the connector will report it as a conflict instead of
overwriting it.

## Model fallback

Edit `model-fallback.json` so each provider id matches a provider in your OpenCode config:

```json
{
  "schemaVersion": 1,
  "cooldownMs": 60000,
  "routes": [
    {
      "id": "default",
      "providers": ["primary", "secondary", "emergency"],
      "defaultModels": {
        "secondary": "vendor/model-a",
        "emergency": "vendor/model-b"
      }
    }
  ],
  "inheritParentModelProviders": ["emergency"]
}
```

On a rate limit, quota, usage-window, concurrency, HTTP 402 / credit/billing exhaustion, auth,
timeout or 5xx failure, the plugin records `failures[provider]` and `cooldownUntil[provider]`
(using optional `creditCooldownMs` for credit/billing exhaustion without shortening unexpired longer
cooldowns) and walks the route to the next provider that has an enabled model. It prefers the same
model family (matching id or id tail, with `-free`/`:free` suffixes stripped); if that family is not
available there, it uses `defaultModels[provider]`. Variants are preserved only when the target
supports them. When all other providers are cooling or unavailable, retrying stops and native
retries are suppressed on exhausted rate-limit and HTTP 402 routes.

The plugin validates config at load and logs one warning then disables itself (without crashing
the harness) when the file is missing, invalid, or still the unconfigured starter: every provider
is a placeholder (`primary`/`secondary`/`emergency`) and every default model uses the `example/`
namespace. Replace the provider ids (and default models) to activate it. Providers that are not
in any configured route keep the harness's native retry handling; rate-limit retries are
suppressed only when the provider's route is exhausted (all candidates cooling/unavailable or no
usable model) and model listing succeeded. See
[../../docs/MODEL-ROUTING.md](../../docs/MODEL-ROUTING.md).
