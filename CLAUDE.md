# Harness adapter entry point

This adapter exists for harnesses that read `CLAUDE.md`. [AGENTS.md](AGENTS.md) is the canonical
instruction set and wins if the two disagree. This file adds no rule.

## Read first

1. [AGENTS.md](AGENTS.md)
2. [docs/SELF-GOVERNANCE.md](docs/SELF-GOVERNANCE.md)
3. [docs/SPEC-INDEX.md](docs/SPEC-INDEX.md)
4. [docs/VERIFICATION.md](docs/VERIFICATION.md)
5. [tasks/NOW.md](tasks/NOW.md)

## Verify before done

```bash
npm test
npm run gate
npm run verify
```

All instructions, invariants and prohibitions live in [AGENTS.md](AGENTS.md).
