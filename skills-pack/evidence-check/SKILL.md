---
name: evidence-check
description: "Verify a claim, count or absence before trusting it. Use when a search returns nothing, when two reports disagree, when a probe or gate contradicts durable notes, when checking a subagent claim, or before reporting that a tool, file or feature is missing or dead."
---

# Evidence check

Treat an instrument result as evidence only after you know what the instrument can see. Absence and counts are the easiest claims to get wrong. Check the query, the method and the oracle before you change code or a record.

## When to use

- A search or glob returns no matches, or fewer matches than expected.
- You need a count, a file location or an absence claim for a report or gate.
- A fresh probe contradicts durable notes, a previous receipt or a worker report.
- A tool looks dead, stuck or slow.
- You check whether a file is tracked, which remote a repo uses or what is safe to delete.

## Rules

1. **Empty means check the query first.** Treat an empty result as a property of the query. Re-probe with a different shape before you report absence.
2. **Mind anchor and hidden paths.** An anchored glob such as `scripts/**` only matches at the given root. A leading-dot glob can return nothing even when the folder exists.
3. **Name the hidden root.** Ripgrep and the grep tool skip hidden directories by default. Pass the dot-directory as the search root, or use `glob` or `read` to confirm.
4. **State the counting rule.** Say whether the count is recursive and whether it includes index or barrel files. Say whether it counts definitions or call sites. Say whether it covers one directory or the whole tree.
5. **Use a different oracle for independence.** A second run of the same query checks the instrument, not the number. Run the program (`--help`, `--version`, a test) or read the registry or loop.
6. **Expect generated entries.** Grep counts miss entries created by loops, decorators and plugin registries. Read the code that generates them.
7. **Project only the fields you need.** Give probes explicit columns or keys. Never run `SELECT *` or dump whole rows of device, user or payload data.
8. **Suspect the instrument on odd results.** Check fixtures, line endings, caches, encoding, hidden paths and environment limits before you blame production code.
9. **Do not call latency a failure.** A cancelled job wrapper can leave the process running. Wait for outstanding jobs or inspect the process before you declare a tool dead.
10. **Re-probe before editing a record.** When new output contradicts a durable note, verify the output twice with different shapes before you overwrite trusted state.

## Check repo and file facts

- Confirm the repo root, `git remote -v`, branch and HEAD before acting on a lineage claim. A local checkout can point at a different remote than the doc implies.
- Before you delete a duplicate, compare content hashes and reference counts. Never keep an untracked copy over a tracked file. Check `git ls-files` and `git cat-file` first.
- Before you delete or move data, confirm that a fresh source exists. A device capture or external snapshot may be irreplaceable.
- If a worker count disagrees with yours, ask whether their method was better before you dispute it.

## Report

- Name the claim, the oracle, the exact command or path and what it can and cannot see.
- Say whether the evidence covers the whole tree or a slice.
- Label an absence claim with the instrument that checked for hidden and nested paths.
- Record `verified`, `inferred` or `blocked`. A negative from a blind instrument is not a negative.

## Stop

Stop when the claim has at least two independent checks or a proven limitation. Return the evidence and the remaining blind spots.
