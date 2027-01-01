# CLI reference

Run `node bin/universal.mjs <command>` (or `universal` when installed). Zero runtime dependencies;
Node 20+. Exit codes: `0` success, `1` failed check/operation, `2` usage error.

## Commands

| Command | Purpose |
|---|---|
| `universal doctor [--json]` | Check runtimes (node required; git/python/gh/npm informational), detected harnesses, workspace root and subagent roster count |
| `universal detect [--json]` | Alias for `harness detect`: show installed harnesses with evidence |
| `universal layout [--json]` | Print the curated workspace layout groups, entries and excluded material with rationale |
| `universal agents [list] [--json]` | List subagent roles with id, capabilities (`read-only/write`, `web/no-web`, `shell/no-shell`), modes and when to use |
| `universal agents show <id> [--json]` | Show one role: purpose, capabilities, modes, suggested tier, definition path |
| `universal presets [list] [--json]` | List portable model-class presets (`fast-moe-reasoning`, `frontier-planner`, `fast-scout`, `local-constrained`) |
| `universal presets show <id> [--json]` | Show full effort, tool surface, Turn-1 budget, output cap, guardrail and harness defaults for one model class |
| `universal skills [list] [--json]` | List the original built-in skills owned by `bundledSkills`: id, description, path, references and file count |
| `universal skills show <id> [--json]` | Show one built-in skill with description, path, references and file count |
| `universal init [dir] [--profile <name>] [--json]` | Create the portable workspace layout, starter files, subagent role files + `agents/agents.roster.json`, and every bundled skill under `skills/<id>/`. Defaults to current working directory when `[dir]` is omitted (pass the workspace root printed by `doctor` to initialize `~/.universal`). Profiles: `default`, `opencode` |
| `universal harness list [--json]` | List all supported harnesses, support level, detection state and config directory |
| `universal harness detect [--json]` | Same as `universal detect` |
| `universal harness connect [harness...] [--workspace <dir>] [--apply] [--force] [--json]` | Plan (default) or apply wiring for detected or named harnesses. Dry-run writes nothing; conflicts are reported |
| `universal repo init <dir> [--name <name>] [--description <text>] [--owner <name>] [--date YYYY-MM-DD] [--json]` | Scaffold a full repository from the blueprint into an empty or new directory; also copies every bundled skill to `skills/<id>/` |
| `universal repo audit <dir> [--json]` | Classify a target as `empty`, `existing`, `partial`, `noncompliant` or `compliant`. Report missing files, directories and skill files plus verification checks. Writes nothing. Exits 0 only when compliant |
| `universal repo build <dir> [--name <name>] [--description <text>] [--owner <name>] [--date YYYY-MM-DD] [--apply] [--json]` | Plan an additive build for a new or existing repo. `--apply` writes missing blueprint files, directories and bundled skill files only. Dry-run by default. Exits non-zero if verification still fails after `--apply` |
| `universal repo verify <dir> [--json]` | Verify a scaffolded or generated repository against the required layout, bundled skills and hygiene checks |
| `universal style [paths...] [--json]` | Check Markdown prose against the Simplified Technical English writing standard. Defaults to the current directory. Exits 0 when clean |
| `universal fallback validate [file]` | Validate a fallback config (default `profiles/opencode/model-fallback.json`) |
| `universal fallback plan --provider <id> --model <id> [--variant <v>] [--status <code>] [--type <t>] [--message <m>] [--config <file>] [--available <json-or-file>] [--now <epoch-ms>] [--json]` | Predict the fallback decision for a simulated failure without network or state changes |
| `universal version [--json]` | Version string. With `--json`, prints `{"name": <package name>, "version": <package version>}` |
| `universal help` | Usage text |

## Safety behavior

- `harness connect` is **dry-run by default**. With `--apply` it creates missing links/files only;
  existing conflicting targets are skipped and counted. `--force` applies only to regular-file
  `copy`/`write` conflicts and renames the old file to `<target>.bak-<timestamp>` before writing.
  Directory conflicts (`link-dir`) are never replaced.
- `harness connect` prints the subagent roster (count + ids) for each harness; JSON output includes
  `roster: { count, ids }` per result.
- `repo init` refuses a target that exists and is non-empty. Rendered files never contain
  unresolved `{{tokens}}`; missing tokens stay visible in verification.
- `repo build` is **dry-run by default**. With `--apply` it creates or repairs by adding missing
  files, directories and bundled skill files only. It never overwrites, deletes or renames existing
  entries. Name, description and owner come from flags, then `package.json`, then the README title,
  then the folder name. See [ADR-008](decisions/ADR-008-additive-repo-builder.md).
- `repo audit` writes nothing. It exits 0 only for a compliant repository.
- `init` never overwrites existing files; existing paths are reported as skipped.
- `style` is read-only. It reports findings as `file:line rule message` and exits 1 on any finding.
- Secret-file read denies in the shipped OpenCode template and roles cover `.env`, `.env.*`,
  `*auth.json`, `*.pem`, `*.key`, `*/.ssh/*`, `*id_rsa*` and `*id_ed25519*` while allowing
  `*.env.example`. Those denies apply to the native read tool; shell use is governed by prompt and
  harness sandbox/permission policy. The CLI never prints environment values.

## Examples

```bash
# Inspect the environment, roles and model-class presets, then create a workspace
node bin/universal.mjs doctor
node bin/universal.mjs agents
node bin/universal.mjs presets
node bin/universal.mjs init ./my-workspace --profile opencode

# Preview and apply OpenCode wiring for a dedicated workspace root
node bin/universal.mjs harness connect opencode --workspace ./my-workspace
node bin/universal.mjs harness connect opencode --workspace ./my-workspace --apply

# Scaffold and verify a full repository
node bin/universal.mjs repo init ./my-project --name "My Project" --description "One sentence."
node bin/universal.mjs repo verify ./my-project

# Audit and repair an existing repository without overwriting files
node bin/universal.mjs repo audit ./existing-repo
node bin/universal.mjs repo build ./existing-repo
node bin/universal.mjs repo build ./existing-repo --apply
node bin/universal.mjs repo verify ./existing-repo

# Check writing style on changed docs
node bin/universal.mjs style docs skills-pack

# Check fallback routing without calling a provider
node bin/universal.mjs fallback validate
node bin/universal.mjs fallback plan --provider primary --model vendor/model-a --status 429 --now 1000 --json

# Inspect built-in skills and machine-readable version
node bin/universal.mjs skills
node bin/universal.mjs skills show repo-builder --json
node bin/universal.mjs version --json
```
