# High-star AI-agent repositories: research snapshot (2026-12-24)

**Question:** What do the most-starred public AI-agent repositories in this snapshot teach about
how a portable agent workspace, skill/playbook set, repository layout and CLI should be packaged,
and how should `universal` position itself?

**Method:** GitHub REST API repository snapshot taken 2026-12-24 (stars are a point-in-time
popularity signal, not a quality measure). Each entry cites the public repository URL. No code
was copied from any project; findings are design implications only. Licence terms for each
upstream project were not evaluated in this snapshot; nothing from them is redistributed here.

## Snapshot

| Repository | Stars (2026-12-24) | What it is | Lesson applied in `universal` |
|---|---|---|---|
| [openclaw/openclaw](https://github.com/openclaw/openclaw) | 396,705 | Agent runtime / personal assistant gateway | A single lightweight runtime surface with clear boundaries beats a sprawl of plugins; keep the toolkit zero-dependency and narrow |
| [obra/superpowers](https://github.com/obra/superpowers) | 343,106 | Agent skills collection | Skills are valuable when installable and discoverable; `universal` ships only its own generalized `repo-layout` skill and never bundles third-party skill libraries |
| [affaan-m/ECC](https://github.com/affaan-m/ECC) | 327,652 | Agent harness configuration/rules set | Portable preference profiles travel well; keep preferences in one profile with roster metadata instead of machine-local configs |
| [deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness) | 299,634 | Agent harness runtime | Harness behavior (permissions, compaction, fallback, tool policy) matters as much as the model; ship harness adapter primitives and an explicit connect plan |
| [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | 219,081 | Agent-focused tooling/repository | Opinionated defaults and small, inspectable configuration reduce setup friction; `universal init` writes plain files and refuses to overwrite |
| [anthropics/skills](https://github.com/anthropics/skills) | 211,490 | Official skills repository | Skills need progressive disclosure and clear when-to-use metadata; the `repo-layout` skill uses short triggers plus reference files |
| [stablyai/orca](https://github.com/stablyai/orca) | 209,569 | Agent orchestration/tooling | Multi-agent orchestration depends on clear role boundaries and verifiable gates; define a canonical roster with capabilities and a conformance loop |
| [garrytan/gstack](https://github.com/garrytan/gstack) | 145,603 | Agent workflow/stack resources | Workflow playbooks are more reusable when vendor-neutral and staged; generalize handbooks instead of naming specific tools |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | 126,561 | Engineering skills for agents | Focused engineering skills plus tests and evidence beat prompt essays; keep gates deterministic and offline |
| [paperclipai/paperclip](https://github.com/paperclipai/paperclip) | 124,062 | AI agent company/orchestration tooling | Structured handoffs and durable state files keep long-running agent work coherent; `STATE.md`, `HANDOFF.md`, `tasks/NOW.md` and `.handoff/manifest.json` carry state |

## Implications reflected in this repository

1. **Packaging:** keep the toolkit zero-dependency and file-based (no service required) with clear
   separation between profiles, layout manifests, blueprints, playbooks and docs.
2. **Skills:** ship one original generalized skill (`repo-layout`) with references rather than a
   curated bundle of third-party skills; document why third-party skills are excluded.
3. **Preferences and roles:** provide a portable profile with generalized preferences, eight
   subagent roles and a canonical roster JSON that every harness can discover (CLI, connector
   instructions, workspace copy, doctor output).
4. **Harness integration:** detection is read-only and connection is a dry-run plan by default,
   writing only missing entries; existing files are conflicts, never silently overwritten.
5. **Harness engineering:** include a generalized model-fallback planner/plugin, honest limits
   (no model pins, placeholder providers) and tests for cooldowns, family matching and inheritance.
6. **Verification:** make the repository gate runnable immediately in generated projects and in
   this repo; keep research, provenance, status and ADRs explicit so claims are auditable.
7. **Playbooks:** preserve full process knowledge (harness optimization, product/UX overhaul,
   frontend overhaul, asset catalog, execution protocol, scoping/two-tier, conformance loop)
   without third-party names or licence-encumbered content.

## Confidence and gaps

- **Direct evidence:** repository URLs and star counts from the 2026-12-24 GitHub API snapshot as
  recorded above.
- **Interpretation:** the "lesson applied" column is the author's design judgment from public
  descriptions, not a benchmark of those projects.
- **Gaps:** per-repository licences, language breakdown, commit activity and adoption metrics were
  not captured in this snapshot; re-run before citing these numbers publicly. Star counts change
  continuously.
