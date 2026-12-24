# Prompts

Versioned prompt assets used by the application, one folder per role or surface. Every change to
a prompt that affects user-visible behavior is a behavior change: add an eval case in `promptfoo/`,
record the reason in the owning spec or ADR, and add a row to [CHANGELOG.md](CHANGELOG.md).

Suggested layout once prompts exist:

- `primary/` - prompts sent on the main request path
- `reviewer/` - evaluation, judge or second-pass prompts

Rules: no secrets, no personal paths, no model or vendor pins inside prompt text when the model is
configured elsewhere. Keep each prompt in one file and reference shared fragments instead of
copying them.
