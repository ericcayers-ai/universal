# Model-class presets and harness optimization profiles

Universal ships a vendor-neutral, machine-readable preset registry in
[`profiles/model-presets.json`](../profiles/model-presets.json) so teams and coding agents can
apply empirically validated harness settings by **model capability class** rather than hardcoding
vendor model IDs or guessing config knobs.

Inspect presets from the CLI:

```bash
universal presets
universal presets show fast-moe-reasoning
universal presets list --json
```

## Preset classes

| Preset ID | Intended models / roles | Default effort | Tool surface | Turn-1 budget | `tool_output` cap |
|---|---|---|---|---:|---|
| `fast-moe-reasoning` | High-speed reasoning-effort coding models (`worker`, `code-reviewer`, `evidence-auditor`, `researcher`, main build/plan) | `low` (one-shot `high` on breaker trip) | Native minimal + Code Mode MCP | `<=12k` tok | 400 lines / 12 KB |
| `frontier-planner` | Deep architecture, planning and cold verification (`architect`, `checker`, `frontend-planner`, `oracle`) | `high` | Read-only + verification gates | `<=16k` tok | 400 lines / 12 KB |
| `fast-scout` | Read-only codebase reconnaissance and search | `low` | Read-only minimal (`read/grep/glob`) | `<=8k` tok | 250 lines / 8 KB |
| `local-constrained` | Local quantized weights or tight VRAM/context deployments | `low` | Native minimal (`read/edit/write/shell`), MCP off by default | `<=6k` tok | 200 lines / 6 KB |

## Core empirical findings behind these defaults

1. **Tool-schema discipline beats plugin sprawl.** Heavy wrapper plugins that register dozens of
   overlapping tools can consume 8k+ Turn-1 tokens and increase tool-argument and reload errors.
   Keep the core surface minimal (atomic `read/edit/write/patch/grep/glob/shell`), keep Code Mode
   enabled for MCP servers so raw MCP tool schemas stay off Turn 1, and drop wrappers whose
   specialized tools show `<1%` real-session usage.
2. **Progressive skill disclosure.** Keep 12-18 core skills model-visible in the Turn-1 catalog and
   hide long-tail skills with `disable-model-invocation: true` (keeping them loadable on demand by
   exact skill ID). Ensure duplicate compatibility roots share the same visibility flags so hidden
   skills do not leak back into Turn 1.
3. **Append-only KV-cache prefix.** Never mutate the static system prompt or earlier transcript
   turns mid-session. Append runtime status, reminders and circuit-breaker pivot hints at the tail
   only to sustain `85-99%` steady-state KV prompt-cache reuse.
4. **Shell truth alignment.** Global instructions (`AGENTS.md`) must match the exact shell binary
   the harness actually executes (POSIX bash vs `cmd.exe` shim vs PowerShell). Mismatched shell
   instructions are a primary cause of preventable command retries and timeouts.
5. **Conditional goal setup and one-shot effort escalation.** Never inject a mandatory step-1 goal
   setup message on trivial one-shot or headless scripted prompts (which wastes an entire round trip
   on every run). Default routine coding models to `low` reasoning effort and use deterministic
   circuit breakers (`profiles/opencode/plugins/circuit-breaker.ts`) with optional auto-disarming
   one-shot escalation to `high` on stuck loops (same model family preserves the KV cache).
6. **Three-root separation.** Keep the canonical git checkout (source of truth + test/gate scripts),
   generated workspace (`~/.universal`), and live runtime asset home clearly documented with
   machine-readable root pointers so agents never run repository gates from an asset-only folder.
