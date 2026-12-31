# Public skill corpora: lessons synthesis (2026-12-31)

**Question:** Which practices from public AI-agent skill collections generalize into a neutral,
zero-dependency repository toolkit, and how should `universal` express them?

**Method:** Read-only survey of locally pinned public skill corpora on 2026-12-31. Each corpus was
read from its local checkout or working copy (README, skill bodies where readable, references and
licence metadata). No skill wording, code, scripts, dictionaries or assets were copied. Every
takeaway below is paraphrased in original words and implemented as generalized material. Licences
were checked at repository level only where local metadata recorded them; nothing from these
sources is redistributed in this repository.

## Sources surveyed

| Repository | Local shape | Licence evidence | Material mined |
|---|---|---|---|
| [mattpocock/skills](https://github.com/mattpocock/skills) | 39 skills (engineering, productivity, misc, in-progress), v1.3.2 | MIT (repo `LICENSE` and `package.json`) | Interview primitive, domain glossary and ADR thresholds, bug-diagnosis loop, test-first slices, two-axis review, tracer tickets, architecture survey, handoff, agent-doc writing |
| [cursor/plugins `pstack`](https://github.com/cursor/plugins/tree/main/pstack) | 67 skills including 24 design-principle skills | MIT (per-skill metadata) | Prove-it-works evidence grading, blast-radius proof, root-cause and structural encoding, subtract-first, deep-module and type discipline, technical-writing layers, idempotent operations, verification-skill generators |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | 43 working-copy skills | MIT upstream (no local `LICENSE` file; mixed local provenance) | Verification before completion, systematic debugging, test command discovery, context layering, security threat modelling, source-driven development, observability questions, skill writing as TDD |
| [affaan-m/ECC](https://github.com/affaan-m/ECC) | 53-skill subset | MIT upstream (no local `LICENSE` file) | Delivery gate, repository scan and onboarding, context budget and compaction, skill compliance measurement, continuous-learning distillation, eval harnesses, conventional-commit review |
| [garrytan/gstack](https://github.com/garrytan/gstack) | 67 skills plus a hub | MIT (per-skill metadata) | Evidence-anchored review, risk-scaled caution, QA loop, plan review postures, skill router plus on-demand sections, context capsules, health scoring, test value audit, documentation architecture |
| [obra/superpowers](https://github.com/obra/superpowers) | Cross-referenced by the local working copies above | MIT upstream (not re-verified locally) | Reinforced the same verification-first and evidence-led themes; no unique content adopted |

Related prior snapshot (already recorded in this directory): [openclaw/openclaw](https://github.com/openclaw/openclaw),
[deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness), [stablyai/orca](https://github.com/stablyai/orca),
[paperclipai/paperclip](https://github.com/paperclipai/paperclip), [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail).
Those links are context only and were not part of this survey.

External writing standard: [ASD-STE100](https://www.asd-ste100.org/) (Simplified Technical English),
a controlled-language standard of the AeroSpace and Defence Industries Association of Europe. Only
the public writing-rule discipline is adapted, paraphrased in original words. The dictionary is not
reproduced and this project is not affiliated with ASD.

## Highest-value generalized findings

| # | Finding | Source themes | Generalized into |
|---|---|---|---|
| 1 | Treat a plan as a decision tree. Ask only questions whose prerequisites are settled, in numbered rounds with a recommended answer. Look up facts; leave decisions to the owner. Record terms and hard-to-reverse choices as they settle. | Interview/grilling primitive, idea refinement, scope-sharpening | `skills-pack/plan-interview/`, profile rule, playbook §8 |
| 2 | Do not edit toward a theory. Build a command that fails on the symptom first. Minimise it, rank falsifiable hypotheses, instrument one variable at a time, fix the first wrong place and add a regression test at a real seam. | Bug-diagnosis loop, systematic debugging, root-cause principle | `skills-pack/diagnose-bug/`, playbook §8 |
| 3 | Agree test seams before writing tests. Use independent expected values. Test public behaviour, mock only at external boundaries, loop one failing test then minimal code. Prefer the closest real check over a brittle test. | Test-first slices, test-behaviour principle, test command discovery | `skills-pack/test-first/`, playbook §8 |
| 4 | Review on two independent axes: repository standards and spec fidelity. Keep verdicts separate, anchor each finding to a revision, `path:line`, quoted evidence and a reachable trigger, and drop hunches. | Two-axis review, evidence-anchored review, code-quality axes | `skills-pack/change-review/`, `code-reviewer` role, playbook §8 |
| 5 | Treat proof as a hierarchy: live run and reproduction, then traced code argument, then primary-source citation, then assertion. Separate Verified, Inferred and Blocked. Quote commands and exit codes from this session. | Verification before completion, prove-it-works, delivery gate | `skills-pack/verify-change/`, profile rule, playbook §8 |
| 6 | Judge modules by the deletion test and interface cost. Hide complexity behind small interfaces. Make illegal states unrepresentable, parse at boundaries, derive types from schemas, subtract before adding and delete superseded APIs. | Deep modules, boundary discipline, type-system discipline, laziness and subtract-first principles | `skills-pack/codebase-design/`, `architect` and `worker` roles |
| 7 | Write docs in one mode: tutorial, how-to, reference or explanation. Keep always-loaded context cheap, use trigger-rich pointers, state stop conditions, prune no-op lines, and put one fact in one owner file. | Agent-doc writing, documentation architecture, docs-governance | `skills-pack/agent-docs/`, `docs/WRITING-STANDARD.md` |
| 8 | Use Simplified Technical English for new and edited docs: one instruction per sentence, 20-word instruction limit, 25-word descriptive limit, active voice, imperative procedures, one term per concept, conditions before steps, no semicolons or em dashes as joiners. | Layered technical writing (STE rules plus document modes and global-English clarity) | `docs/WRITING-STANDARD.md`, `skills-pack/agent-docs/references/ste100.md`, blueprint `docs/WRITING-STANDARD.md`, `scripts/doc-style.mjs`, `universal style` |
| 9 | Keep handoffs to pointers and decisions: objective, verified state, decisions with superseded history, open promises with verification status, blockers, next step, 20 to 30 lines. | Session handoff, context capsules | `skills-pack/handoff/`, profile rule |
| 10 | Encode repeated corrections in structure: a type, lint rule, test or gate. Keep judgment calls in concise prose. Turn high-leverage lessons into reusable tools, not reminders. | Encode-lessons-in-structure, build-the-lever, retro | Profile rule, playbook §8, `repo-builder` CLI and style gate in this change |
| 11 | Scale caution by reversibility. Act freely on local reversible work; require explicit approval and a rollback path for irreversible actions. Dry-run by default for multi-file writes. | Blast radius, risk-scaled caution, safety commitments | `repo build` dry-run default, add-only writes, existing safety rules |
| 12 | Keep skills small and layered: trigger-rich description, short workflow, stop condition, deep detail in on-demand references. Validate a skill with scenarios, not prose review. | Skill routers, writing-skills as TDD, progressive disclosure | `docs/SKILLS-PACK.md`, skill frontmatter and reference split |

## Patterns adopted into the built-in pack

- **Repo builder (`skills-pack/repo-builder/`) plus CLI (`universal repo audit|build`):** takes an
  empty folder, a partial scaffold or an existing repository. It classifies the target, plans
  add-only changes, applies with `--apply` and verifies. It never overwrites, deletes or renames.
- **Ten original skills total:** `repo-builder`, `repo-layout`, `plan-interview`, `diagnose-bug`,
  `test-first`, `verify-change`, `change-review`, `codebase-design`, `agent-docs`, `handoff`.
  The list is owned by `bundledSkills` in `layout/repo-layout.manifest.json`.
- **Writing standard:** `docs/WRITING-STANDARD.md` owns the rules. The style gate covers bundled
  skills, the catalog and the writing-standard guides. `universal style` works on any path.
- **Playbook and profile:** the strongest portable rules are folded into
  `playbooks/EXECUTION-PROTOCOL.md` section 8, `profiles/opencode/AGENTS.md`, the role prompts and
  the blueprint repository docs.

## Intentionally not adopted

- Vendor-specific model slugs, per-role model tables, slash-command names and user machine paths.
- Upstream binaries, proprietary browser drivers and dashboard integrations.
- Bulk third-party skill copies or prompt dumps. The public repository stays original and MIT-clean.
- Auto-installing external skills from a skill body. Installation remains an owner decision.
- Ceremony for small tasks. Skills name when to skip them and when a short answer is enough.
- Unverified per-skill licence claims. Mixed local corpora require per-skill review before reuse.

## Confidence and gaps

- **Verified locally:** corpus sizes, skill names, README and reference structure, metadata sources
  and licences noted above. Some skill bodies were readable only indirectly; their findings are
  marked as reinforced themes, not line-level claims.
- **Inferred:** star counts are excluded, and no claim is made about upstream quality or adoption.
- **Not checked:** upstream licence files were not re-fetched on 2026-12-31. Local copies without a
  licence file need per-skill provenance checks before any future redistribution. No upstream code
  or skill text is included here, so this repository carries no third-party licence obligation from
  the survey.
