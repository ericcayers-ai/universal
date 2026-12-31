# Install or adapt Universal with any agent harness

Copy everything inside the block below into OpenCode, Claude Code, Codex, Cursor, Gemini CLI,
Antigravity, Continue, Windsurf or any other agentic coding harness. It instructs the agent to
inspect this checkout, detect the harness, install the portable workspace/profile and adapt the
wiring to the harness that is actually running. The prompt works from a local clone of this
repository.

```text
You are setting up the Universal agent workspace toolkit from this local checkout for the harness
you are running in. Work carefully and report evidence; never destroy existing files.

1. Inspect this repository: read README.md, AGENTS.md and docs/SELF-GOVERNANCE.md so you know
   what the toolkit provides. Do not edit files inside this toolkit checkout unless I ask.
2. Run: `node bin/universal.mjs doctor` and `node bin/universal.mjs agents`. Note the detected
   harness ids, the workspace root and the eight subagent roles with their capabilities.
3. Decide the target workspace directory. Default: my universal workspace root from
   `node bin/universal.mjs doctor` (or pass one explicitly). Create it with
   `node bin/universal.mjs init <workspace> --profile opencode` if it does not exist yet.
4. Preview the harness wiring with `node bin/universal.mjs harness connect <my-harness-id>
   --workspace <workspace>` (dry run - writes nothing). Review the planned operations and
   conflicts. Then re-run the same command with `--apply`. Never pass `--force` unless I confirm;
   existing files must be reported as conflicts, not overwritten. From this checkout you can run
   the CLI with `node bin/universal.mjs ...`.
5. Adapt to my harness if it is not listed or only has instruction-file support: keep the
   generated adapter instruction file and the full subagent roster it contains, and make sure my
   harness reads it (for an unsupported harness, create its global instruction file pointing at
   this checkout's profiles/opencode/AGENTS.md, profiles/opencode/agents/ and the workspace, and
   tell me exactly where you wrote it). Map the eight roles (architect, checker, code-reviewer,
   evidence-auditor, frontend-planner, oracle, researcher, worker) to my harness's subagent or
   agent mechanism; copy the role files into the harness's agent directory if it supports local
   agents. Do not invent model pins; tell me which tier to map where.
6. Set up model fallback if my harness supports it: copy or merge
   profiles/opencode/model-fallback.json (replace placeholder provider ids primary/secondary/
   emergency with providers from my harness config), run `node bin/universal.mjs fallback
   validate <file>`, and only wire the plugin into OpenCode or an equivalent hook when supported.
   Otherwise explain where to configure fallback manually.
7. Consider optional plugins and MCP/tool servers: read the workspace `mcp/README.md`,
   `plugins/README.md` and this toolkit's `docs/EXTENSIONS.md`. Identify only generalized
   categories that fit my recurring workflow (for example codebase knowledge/memory graph, browser
   inspection, docs lookup, issue tracker, read-only database inspection). Propose each candidate
   with source, licence, exact pinned version, scope and least-privilege configuration, and ask me
   before installing, enabling or connecting anything. Never auto-install binaries, servers or
   packages, never store secrets in config (environment references only), keep the example slots
   disabled, and record accepted and declined choices in the workspace log.
8. Verify and report: for a new project repository, scaffold it with `node bin/universal.mjs
   repo init <repo-dir> --name "<name>" --description "<one sentence>"`. For an existing or partial
   repository, run `node bin/universal.mjs repo audit <repo-dir>`, then preview
   `node bin/universal.mjs repo build <repo-dir>` and apply with `--apply` only after reviewing the
   additive plan. Verify with `node bin/universal.mjs repo verify <repo-dir>` and run
   `node scripts/gate.mjs` inside `<repo-dir>`. Built-in skills are copied to `<repo>/skills/` and
   `<workspace>/skills/`; use `<repo>/skills/repo-builder/SKILL.md` for layout work and follow
   `docs/WRITING-STANDARD.md` for new docs. Run `node bin/universal.mjs layout` and
   `node bin/universal.mjs agents show checker` to confirm the roster. Tell me: harness detected,
   commands run, files created or skipped, conflicts left untouched, where instructions/roles were
   installed, which roles I can spawn and how, and anything that needs my decision. Do not push,
   publish, print secrets, or overwrite existing configuration.
```

For the CLI-only quick path instead of the prompt:

```bash
node bin/universal.mjs doctor
node bin/universal.mjs init ~/.universal --profile opencode
node bin/universal.mjs harness connect --workspace ~/.universal            # dry run
node bin/universal.mjs harness connect --workspace ~/.universal --apply    # write missing entries
node bin/universal.mjs agents
```

See [HARNESS-ADAPTERS.md](HARNESS-ADAPTERS.md) for supported harness ids and the full safety
contract, and [SELF-GOVERNANCE.md](SELF-GOVERNANCE.md) for balanced use of the playbooks.
