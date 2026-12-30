# Harness adapters

Universal detects installed agent harnesses read-only and can connect a portable profile/workspace
to them. Definitions live in `HARNESS_DEFS` in
[`src/universal/harnesses.mjs`](../src/universal/harnesses.mjs).

## Support levels

| Harness | Id | Support | Detection | Output |
|---|---|---|---|---|
| OpenCode | `opencode` | full | `$OPENCODE_CONFIG_DIR`, `~/.config/opencode`, `opencode` on PATH | `agents` link/copy fallback, `AGENTS.md`, `opencode.json` (from template), `plugins/model-fallback.*`, `plugins/circuit-breaker.*`, `model-fallback.json`, `agents.roster.json` |
| Claude Code | `claude` | instructions | `$CLAUDE_CONFIG_DIR`, `~/.claude`, `claude` | `CLAUDE.md` adapter with full roster |
| Codex | `codex` | instructions | `$CODEX_HOME`, `~/.codex`, `codex` | `AGENTS.md` adapter with full roster |
| Cursor | `cursor` | instructions | `~/.cursor`, `cursor`/`cursor-agent` | `rules/universal.mdc` (with always-apply frontmatter) and roster |
| Gemini CLI / Antigravity | `gemini` | instructions | `$GEMINI_HOME`, `~/.gemini`, `gemini`/`agy`/`antigravity` | `GEMINI.md` adapter with full roster |
| Continue | `continue` | instructions | `~/.continue`, `cn` | `rules/universal.md` adapter with full roster |
| Windsurf | `windsurf` | instructions | `~/.windsurf`, `~/.codeium/windsurf`, `windsurf` | `rules/universal.md` adapter with full roster |
| Pi Coding Agent | `pi` | instructions | `$PI_CODING_AGENT_DIR`, `~/.pi/agent`, `~/.pi`, `pi` | `AGENTS.md` adapter with full roster |
| DeepSeek Harness | `dsh` | instructions | `$DSH_HOME`, `~/.dsh`, `dsh` | `AGENTS.md` adapter with full roster |
| Aider | `aider` | instructions | `~/.aider`, `aider` | `CONVENTIONS.md` adapter with full roster |
| Cline / Roo Code | `cline` | instructions | `~/.cline`, `cline` | `rules/universal.md` adapter with full roster |
| Goose | `goose` | instructions | `$GOOSE_CONFIG_DIR`, `~/.config/goose`, `goose` | `goosehints` adapter with full roster |
| GitHub Copilot CLI | `copilot` | instructions | `~/.copilot`, `copilot` | `copilot-instructions.md` adapter with full roster |

The environment variable for a harness config directory wins over directory discovery; the first
existing candidate directory is used, otherwise the default path. Detection is read-only.

## Connect safety contract

1. **Plan first.** `universal harness connect [ids...]` prints planned operations without writing
   anything. Only detected harnesses are selected unless ids are passed explicitly.
2. **No destructive overwrite.** Each operation is `planned`, `skip-identical`, `skip-linked`
   (directory symlink/junction already points to the source) or `conflict`. Apply writes only
   planned operations and reports skipped conflicts; it never overwrites an existing file or
   replaces an existing directory on its own.
3. **Explicit apply.** `--apply` is required to write. `--force` applies only to regular-file
   conflicts and creates a timestamped `.bak-<stamp>` copy of the previous file first. Directory
   conflicts are never replaced.
4. **Roster handoff.** Every connect output and adapter instruction includes the complete
   subagent roster (id, purpose, capabilities, when to use). OpenCode also receives
   `agents.roster.json` next to the linked/copied `agents/` directory.
5. **Project rules win.** Adapter instructions say the repository's own `AGENTS.md` is more
   specific and wins for that project. The canonical profile lives at
   `profiles/opencode/AGENTS.md`; the universal workspace root defaults to `$UNIVERSAL_HOME` or
   `~/.universal` unless `--workspace <dir>` is passed.

## Adding a harness

Add an entry to `HARNESS_DEFS` (`id`, `name`, `support`, `envDirs`, `dirs`, `binaries`,
`instruction`, optional `frontmatter`). For `support: "full"`, add `profiles/<id>/` with the same
contract as `profiles/opencode/` and extend `planHarnessConnect`. Update the table above and add a
test covering detection and plan statuses.
