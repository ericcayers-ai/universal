# Adopting an existing repository

Use this reference when a repo already has code, docs or agent instructions and needs the full Universal layout. The goal is one layout without losing existing work.

## Principles

- Keep every existing file. The build is add-only.
- Do not rewrite existing docs during adoption. Link them from the index and improve them later.
- Never create a second owner for a fact. Point new docs at the existing owner when one exists.
- Prefer small changes. Add the missing layout first, then migrate content in separate changes.

## Map the existing repo

1. Read `README.md` and `AGENTS.md` or the harness instruction file.
2. Read the package manifest, lockfile, CI config and test commands.
3. List existing docs, ADRs, plans and worklists.
4. Record each existing doc in `docs/SPEC-INDEX.md` under the fact it owns.
5. Note the real lint, typecheck, test and security commands.

## Resolve overlaps

- If `AGENTS.md` exists, keep it. Add missing read-order links instead of replacing it.
- If `CLAUDE.md` exists, make it a thin adapter that defers to `AGENTS.md`.
- If `README.md` exists, keep its voice. Add only missing sections in a later change.
- If `docs/` has its own structure, keep it and add rows to `SPEC-INDEX.md`.
- If a numbered spec already exists, do not renumber it. Add missing numbers only.
- If the repo has no `LICENSE`, add one before any public release.

## Replace placeholders

New blueprint files contain generic statements. Treat them as prompts, not truth.

1. Read each new file you keep.
2. Replace bracketed prompts with facts from the repo.
3. Mark unknown items as open with an owner and date.
4. Delete rows and folders that do not apply to the project.

## Verify

1. Run `universal repo verify <target>`.
2. Run `node scripts/gate.mjs` and `node scripts/docs_gate.mjs`.
3. Run the project's real test, lint and typecheck commands.
4. Record the results in `tasks/NOW.md`.
5. Report what was added, what was kept and what still needs owner decisions.
