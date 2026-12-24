# Harness adapter entry point

This file is an adapter for harnesses that read `CLAUDE.md`. **`AGENTS.md` is the canonical
instruction set** and wins if the two disagree. Change both only when a shared pointer changes.

## Read first

1. [AGENTS.md](AGENTS.md)
2. [docs/SPEC-INDEX.md](docs/SPEC-INDEX.md)
3. [docs/STATUS.md](docs/STATUS.md)
4. [docs/DOCS-PROTOCOL.md](docs/DOCS-PROTOCOL.md)
5. [tasks/NOW.md](tasks/NOW.md)
6. [docs/evidence/README.md](docs/evidence/README.md)

## Gates before done

```bash
node scripts/gate.mjs
node scripts/docs_gate.mjs
```

This file adds no rule. All invariants, editing rules, workflow and prohibitions are in
[AGENTS.md](AGENTS.md).
