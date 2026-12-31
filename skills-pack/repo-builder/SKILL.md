---
name: repo-builder
description: "Build, adopt or repair a repository to Universal standards. Use on a new empty folder, an existing repo without the full layout, or a partial scaffold missing files, docs or gates. Runs an add-only build that creates missing layout files and skills without overwriting existing files, then verifies with the repository gates."
---

# Repository builder

Create a full repository layout from scratch or bring an existing repository up to the same standard. Keep every existing file. Add only what is missing. Verify with real commands before you claim success.

## When to use

- The user points at an empty or new folder and wants a standard repository.
- The user points at an existing repo that lacks the full layout, docs, gates or skills.
- A scaffolded repo is missing files or its gates fail on missing layout pieces.
- A repo needs a layout audit before a larger change.

Use `repo-layout` for the folder contract and document ownership rules. Use this skill to act on a target.

## Step 1: classify the target

Run the audit from a Universal checkout:

```bash
node <path-to-universal>/bin/universal.mjs repo audit <target> --json
```

Read the result: `state` is `empty`, `existing`, `partial`, `noncompliant` or `compliant`. `suggestedAction` is `create`, `repair` or `none`. If the CLI is not available, inspect the target directly with the checks in `repo-layout`.

## Step 2: inspect before writing

1. If the target is compliant, report that and stop.
2. For an existing repo, read `README.md`, `AGENTS.md`, the package manifest, `docs/` and CI config.
3. Never read `.env`, credential files, keys or auth files.
4. Detect the project name, description and owner from flags, `package.json` or the README title.
5. Note which existing files overlap with blueprint files. The build keeps them untouched.

Read [the adoption reference](references/adopting-existing-repos.md) when the repo already has docs, instructions or a different layout.

## Step 3: plan the additive build

Run the build without `--apply` first. It is a dry run that writes nothing.

```bash
node <path-to-universal>/bin/universal.mjs repo build <target> --name "<name>" --description "<one sentence>"
```

Review the planned counts and file list:

- `mode: create` means the target was empty and the full blueprint is planned.
- `mode: repair` means existing files stay and only missing files, directories and skills are planned.
- `mode: noop` means nothing is missing.
- Existing files are never overwritten. Do not delete or rename files during a build.

## Step 4: apply

When the plan is right, run the same command with `--apply`:

```bash
node <path-to-universal>/bin/universal.mjs repo build <target> --apply
```

The command exits non-zero if verification still fails after the writes. Report the remaining failures instead of hiding them.

## Step 5: verify and finish

1. Run `universal repo verify <target>` and confirm every check passes.
2. Run `node scripts/gate.mjs` inside the target repo.
3. Run `node scripts/docs_gate.mjs` inside the target repo.
4. Add the project's real lint, typecheck, test and security commands to `scripts/gate.mjs` when they exist.
5. Replace placeholder text in newly added specs with real project facts. Mark unknowns as open.
6. Update `tasks/NOW.md` with the command, exit code and result.
7. Write an ADR when adopting an existing repo changes its layout or contracts.

## Manual fallback

Use this order when the Universal CLI is not available.

1. Copy `blueprints/repo/` into an empty target and replace every template placeholder.
2. For an existing target, add only files that do not exist yet. Never overwrite.
3. Create the empty extra directories from `layout/repo-layout.manifest.json`.
4. Copy each bundled skill from `skills-pack/<id>/` to `<target>/skills/<id>/`.
5. Run the generated gates and fix real failures.

## Safety and stop

- Never overwrite, delete or rename existing files. Never push or publish.
- Never claim success without the command output from this session.
- Stop when `repo verify` and the generated gates pass. Return the state change, files added, files kept and remaining risks.
