# 14: Operations runbook

**Owner:** how to run, observe, stop, recover and escalate.

## 1. Runtime

| Item | Value |
|---|---|
| Process / command | |
| Ports / endpoints | |
| Data and state paths | |
| Required environment variables | listed in `.env.example`, never values |

## 2. Start and stop

```bash
# start
# stop (graceful, then forced if needed)
```

## 3. Health checks

- [Readiness/liveness signal and expected output.]

## 4. Incident procedure

1. Preserve logs and state before restarting.
2. Stop writers; confirm no background process remains.
3. Restore from the last verified checkpoint.
4. Record the incident and corrective action in `docs/evidence/` or `tasks/NOW.md`.

## 5. Backup and rollback

- Backup location and frequency:
- Rollback command and verification:
