# Profiles

Portable harness profiles. Profiles keep the owner's operating preferences and agent roles while
removing personal paths, vendor model pins and third-party skill content.

- [opencode/](opencode/README.md) - preferences, eight agent roles, safe config template and the
  generalized model-fallback plugin/config.

Add another harness profile by creating `profiles/<harness-id>/` with its instruction file, role
definitions and adapter notes, then registering the adapter in `src/universal/harnesses.mjs`.
