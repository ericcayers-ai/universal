# Portable OpenCode profile

[`profiles/opencode/`](../profiles/opencode/) preserves the owner's portable operating preferences,
all eight subagent roles, the canonical roster and the generalized fallback plugin without
personal paths, model-vendor pins or third-party skill content.

## Contents

| Path | Purpose |
|---|---|
| `AGENTS.md` | Generalized global preferences, read-only subagent boundaries, frontend planning/conformance rules, roster table |
| `opencode.template.json` | Safe default config: permissions, secret-file denies, compaction, subagent depth; no model pins |
| `agents/*.md` | Eight `subagent` role definitions with frontmatter permission denies and instructions |
| `agents.roster.json` | Machine-readable roster (id, file, mode, purpose, capabilities, tiers, modes, whenToUse) |
| `plugins/model-fallback.ts` | OpenCode plugin entry: loads/validates config and attaches runtime hooks |
| `plugins/model-fallback-runtime.mjs` | Plain ESM hook runtime for fallback switching, unmanaged-provider passthrough and subagent model inheritance |
| `plugins/model-fallback-core.mjs` | Pure planner shared by plugin, CLI and tests |
| `plugins/circuit-breaker.ts` | OpenCode plugin entry: deterministic thrash detection (`BASH_THRASH`, `SCATTER_SEARCH`, `REREAD_THRASH`) with tail-only pivot hints |
| `plugins/circuit-breaker-core.mjs` | Pure ESM circuit-breaker state machine shared by plugin and tests |
| `model-fallback.json` | Starter ordered-provider route config with placeholder provider ids |

## Canonical operating contract

The single source of truth for preferences is [`profiles/opencode/AGENTS.md`](../profiles/opencode/AGENTS.md)
(installed as the harness `AGENTS.md`): precedence and data handling, non-negotiables, execution
discipline and token budget, goal routing and context/compaction, optional plugins/MCP rules,
architecture and change discipline, tool/shell routing, skills and subagent boundaries, model
routing, git/publication safety, frontend planning/identity/conformance gates, and verification and
reporting. This page documents the profile package, install steps and extension guidance without
duplicating those rules. Preserved goals include all owner preferences, all eight generalized
subagent roles, goal routing and non-bloat tool routing stated once in the canonical profile.

## Install with the connector

```bash
node bin/universal.mjs harness connect opencode                 # dry run
node bin/universal.mjs harness connect opencode --apply         # write missing entries
```

The connector links (or copies on symlink failure) `agents/`, copies `AGENTS.md`, the config
template as `opencode.json`, the fallback plugin entry/runtime/core files, the circuit-breaker
plugin entry/core files (`circuit-breaker.ts`, `circuit-breaker-core.mjs`), `model-fallback.json`
and `agents.roster.json`.
Existing files are reported as conflicts unless `--force` (regular files only, with backup).
Alternatively copy the files manually into `~/.config/opencode` or `$OPENCODE_CONFIG_DIR`.

The config template omits model fields; set your default model and optional per-agent models in
your own `opencode.json` or provider selection. Expose explicit reasoning-effort variants (for
example `low`/`medium`/`high`), default routine/bounded roles to lower effort to curb overthinking
and timeouts, and keep `tool_output` bounded (`max_lines: 400`, `max_bytes: 12000`). Edit live
hot-reloading plugins or trigger harness reloads only in a quiet window with no other active
sessions. Edit `model-fallback.json` provider ids to match your config. See
[MODEL-ROUTING.md](MODEL-ROUTING.md) and [AGENT-ROSTER.md](AGENT-ROSTER.md).
