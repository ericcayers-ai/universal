# Planning status

## Fixed

- Public repository name: `universal`. Licence: MIT (`Copyright (c) 2026 Universal contributors`).
- Runtime: Node.js 20 or newer; zero runtime npm dependencies; ESM `.mjs` source.
- No bundled third-party skills or licence-encumbered content. `skills-pack/` contains only
  original generalized skills listed in `bundledSkills` in `layout/repo-layout.manifest.json`
  (ADR-007). No third-party wording, code or dictionary text ships.
- Writing standard: new and edited docs, skills and instructions follow Simplified Technical
  English (ASD-STE100 adapted) in `docs/WRITING-STANDARD.md` (ADR-009).
- No personal paths, vendor model pins, third-party skill references or secrets in tracked files.
- The public repository is isolated from the live user workspace; it never reads or writes that
  workspace during normal commands.

## Safety commitments

- `universal harness connect` is dry-run by default and requires `--apply` to write. Existing
  files are conflicts and are not overwritten unless `--force` is passed for regular files, which
  creates a timestamped backup first.
- `universal repo init` refuses a non-empty target directory. `universal init` keeps existing
  files and reports them as skipped.
- `universal repo build` is dry-run by default. `--apply` adds missing blueprint files,
  directories and bundled skill files only. It never overwrites, deletes or renames existing
  entries (ADR-008). `universal repo audit` and `universal style` write nothing.
- Never push, publish to npm, create releases, rewrite history or change visibility without
  explicit owner approval in the current turn.
- Never commit secrets, personal paths, private workspace state or third-party licensed content.
  The public gate rejects these patterns.

## Provisional design (change through an ADR)

- CLI surface and JSON shapes in [CLI.md](CLI.md) are stable within 1.x but may be extended
  (for example `repo audit`, `repo build` and `style` in this change).
- The bundled skill list in `bundledSkills` may grow with original generalized skills that pass
  the public gate, writing-standard gate and tests.
- Harness adapter list (13 harnesses: OpenCode full support; instruction-file adapters for Claude
  Code, Codex, Cursor, Gemini/Antigravity, Continue, Windsurf, Pi Coding Agent, DeepSeek Harness,
  Aider, Cline, Goose and GitHub Copilot CLI).
- Blueprint repository layout includes starter directories that may be removed per project when
  unused (`.github` templates stay).
- Model fallback and runtime guards: 60-second default `cooldownMs`, optional longer
  `creditCooldownMs` for HTTP 402/credit/billing exhaustion (tracked in `cooldownUntil`), ordered
  provider routes, same-family matching, optional subagent inheritance, vendor-neutral
  `profiles/model-presets.json` (`universal presets`), and the portable `circuit-breaker` plugin.

## Open

- Whether a generated-project path/glob evaluation runner should ship beyond the starter
  `promptfoo/` config. Owner: maintainers. Decide after first real consumer.
- Whether a second full harness adapter (beyond OpenCode) is warranted. Owner: maintainers.
  Decide when a concrete harness profile is contributed.
- npm publication timing. Owner: repository owner. Publication is gated on explicit approval.

## How a choice becomes firm

Update the owning spec, record an ADR for cross-cutting choices, and cover it with a test or gate
check in the same change.
