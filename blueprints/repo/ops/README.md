# Operations

Deployment, service definitions, scheduled jobs and runbooks. The operational contract is owned by
[docs/14-OPERATIONS.md](../docs/14-OPERATIONS.md); this folder holds the executable definitions.

- `runner/` - task runners, scheduled jobs or container definitions
- `systemd/` - service units and timers when deploying to a systemd host

Rules: never commit secrets; reference environment variables documented in `.env.example`. Record
the start/stop commands, ports, health checks and rollback procedure in the operations spec when a
service is added.
