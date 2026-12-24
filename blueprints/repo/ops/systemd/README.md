# systemd units

Place service units and timers here when deploying to a systemd host. Keep secrets out of unit
files; use `EnvironmentFile=` pointing at a host-local file that is not committed. Document the
install, start, stop and log commands in [docs/14-OPERATIONS.md](../../docs/14-OPERATIONS.md).
