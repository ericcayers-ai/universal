# Optional harness plugin slots

This directory is for small, auditable harness plugins you choose to add for this workspace (for
example lifecycle hooks, policy checks or routing helpers). No third-party plugin code is bundled
with Universal; the only shipped plugin family lives in the profile
(`profiles/opencode/plugins/`) and is installed by the connector on approval.

Before adding a plugin: establish the recurring need, verify source and licence, pin a version,
review what it can read or write, keep secrets out of its configuration, and ask the owner before
installing or enabling it. Keep each plugin small and documented here:

| Plugin / hook | Source and licence | Version | What it does | Enabled by default? |
|---|---|---|---|---|
| none yet | - | - | - | no |

For optional external tool servers instead of code hooks, use the sibling `mcp/` directory.
