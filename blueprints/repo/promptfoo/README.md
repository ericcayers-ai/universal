# Prompt and model evaluation

Evaluation fixtures for prompts, model routes and guardrails. Keep evals deterministic and offline
where possible. Real provider calls belong behind an opt-in environment flag and record cost.

```bash
# Example once an evaluation runner is chosen and pinned:
# npx promptfoo eval -c promptfoo/promptfooconfig.yaml
```

Every production prompt change adds at least one case that would have failed before the change.
Record the command and result summary in `docs/evidence/` or `tasks/NOW.md`.
