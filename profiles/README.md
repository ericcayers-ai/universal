# Profiles

Portable harness profiles. Profiles keep the owner's operating preferences and agent roles while
removing personal paths, vendor model pins and third-party skill content.

- [opencode/](opencode/README.md) - preferences, eight agent roles, safe config template and the
  generalized model-fallback plugin/config.

The canonical full contract is [profiles/opencode/AGENTS.md](../profiles/opencode/AGENTS.md)
(section map: Precedence, Non-negotiables, Execution discipline and token budget, Goals and
context, Architecture, Tool and shell routing, Skills and subagents, Model routing, Git safety,
Frontend gates, Verification). The connector installs that file as the harness `AGENTS.md`; this
repository does not maintain a second overlapping copy.

Profiles stay removable: delete `profiles/opencode/` or omit it when connecting and nothing else
breaks.

Add another harness profile by creating `profiles/<harness-id>/` with its instruction file, role
definitions and adapter notes, then registering the adapter in `src/universal/harnesses.mjs`.
