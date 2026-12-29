# Model fallback and routing

A generalized model-fallback system with three parts:

- **Pure planner:** `profiles/opencode/plugins/model-fallback-core.mjs` - no I/O, no clock.
- **OpenCode plugin:** `profiles/opencode/plugins/model-fallback.ts` - hooks availability
  failures and subagent model inheritance.
- **CLI + config + tests:** `src/universal/fallback.mjs`, `profiles/opencode/model-fallback.json`,
  `universal fallback validate|plan`, and `tests/fallback.test.mjs`.

## Config schema (`schemaVersion: 1`)

```json
{
  "schemaVersion": 1,
  "cooldownMs": 60000,
  "routes": [
    {
      "id": "default",
      "providers": ["primary", "secondary", "emergency"],
      "defaultModels": {
        "secondary": "vendor/model-a",
        "emergency": "vendor/model-b"
      }
    }
  ],
  "inheritParentModelProviders": ["emergency"]
}
```

- `cooldownMs`: integer 0-3600000; default 60000.
- `creditCooldownMs`: optional integer 0-86400000; defaults to `cooldownMs`. Applied instead of
  `cooldownMs` when a failure is HTTP 402 or credit/billing exhaustion so depleted providers do not
  keep receiving traffic every minute.
- `routes`: non-empty; each route has a unique `id` and at least two provider ids. A provider may
  appear in only one route. `defaultModels` keys must belong to that route.
- `inheritParentModelProviders`: optional provider ids that already exist in some route; these
  providers inherit the parent model for subagents that omit a model.

## Decision rules (`planFallback`)

1. The failure must be an availability failure: HTTP 401/402/403/408/429/5xx, or an error
   type/message matching rate-limit, quota, usage-window (5-hour/weekly/monthly/free),
   credit/billing exhaustion, concurrency limit, timeout, overloaded, unavailable or auth patterns.
   Other errors return `action: "stop"`, `reason: "not-availability"`.
2. Find the route containing that provider. If the provider is not in any configured route, return
   `action: "stop"`, `reason: "provider-not-in-route"` without recording cooldown state. Otherwise
   record `failures[failedProvider] = now` and `cooldownUntil[failedProvider]` (using
   `creditCooldownMs` for HTTP 402 or credit/billing exhaustion via `isCreditOrBillingLimit`, else
   `cooldownMs`; an unexpired longer cooldown is preserved rather than shortened by a later
   transient failure) in state and continue. Legacy state containing only `failures` remains
   supported.
3. Walk the remaining providers in route order (wrapping once). Skip providers whose
   `cooldownUntil[provider]` (or legacy `failures[provider] + cooldownMs`) is still in the future
   and providers with no enabled model.
4. On a provider with enabled models, prefer the same model family: match the failed model id,
   stripped `-free` / `:free` variants, or id tail (`tail`, `*/tail`). Otherwise use
   `defaultModels[provider]` when present. If no matching model exists on that provider, skip it.
5. Return `action: "switch"` with `target {providerID, id, optional variant}`,
   `routeId`, `switchedBack` and updated state. Variants (`#variant`) are preserved only when the
   target model lists that variant and the failed variant is not `default`/`off`/`none`.
6. If every candidate is cooling or lacks a model, return `action: "stop"` with reason
   `all-candidates-cooling-or-unavailable` or `no-fallback-model`.

## Subagent inheritance (`resolveSubagentModel`)

If a subagent call already specifies a model, leave it unchanged. Otherwise, when the parent
model's provider is in `inheritParentModelProviders` and an enabled model matches the parent,
return `<providerID>/<id>` (with parent variant when supported) as the subagent model override.

## Plugin behavior

The plugin reads `$UNIVERSAL_MODEL_FALLBACK_CONFIG`, else `$OPENCODE_CONFIG_DIR/model-fallback.json`,
else `$XDG_CONFIG_HOME/opencode/model-fallback.json`, else `~/.config/opencode/model-fallback.json`.
Missing or invalid config logs one warning and disables the plugin without crashing the harness.
A config that is still the shipped starter - every provider is a placeholder
(`primary`/`secondary`/`emergency`) and every default model uses the `example/` namespace - also
disables the plugin with one warning; `isStarterConfig` owns that check. The CLI `validate`
command still validates the starter schema; replace the placeholder providers and default models
to activate the plugin.

On a `retry` event the plugin asks the planner for a decision. If model listing fails it leaves
both the failure state and the harness's native retry handling unchanged. If the planner returns
`switch`, it calls `ctx.session.switchModel` and sets `retry: true` with the plan delay; a switch
failure logs the error and leaves `event.decision` untouched so the harness keeps its own retry
policy. If the planner stops, a rate-limit retry is suppressed (`retry: false`) only when the
failed provider is in a configured route and the route is exhausted
(`all-candidates-cooling-or-unavailable` or `no-fallback-model`, decided by
`shouldSuppressRateLimitRetry`); providers not in any route are left to the harness. A
`tool.execute.before` hook applies parent-model inheritance to `subagent` calls without a model.
The starter config uses placeholder provider ids (`primary`, `secondary`, `emergency`) - replace
them with your own. `plugins/model-fallback-runtime.mjs` contains the hook runtime (mockable in
tests); the TypeScript entry only resolves and validates the config file.

## Reasoning-effort tier routing

Expose explicit reasoning-effort variants (`low`, `medium`, `high` or harness equivalents) on your
primary coding model rather than pinning every role to maximum effort. Default routine/bounded
roles (implementation workers, summaries, compaction, classification, simple shell/doc checks) to
lower effort and reserve higher effort for architecture, hard debugging, high-stakes review and
frontend planning. Bounding effort on routine tasks reduces overthinking latency, reasoning token
spend and timeouts without weakening gate quality. Re-measure pass rate, wall time and reasoning
tokens on a frozen task slice before changing default tiers.

## CLI

```bash
node bin/universal.mjs fallback validate
node bin/universal.mjs fallback validate path/to/config.json --json
node bin/universal.mjs fallback plan --provider primary --model vendor/model-a --status 429 --now 1000 --json
node bin/universal.mjs fallback plan --provider primary --model vendor/model-a --available available.json --config model-fallback.json
```

`--available` accepts inline JSON array/object or a JSON file path of models shaped like
`{ providerID, id, enabled, variants? }`. Without it the CLI synthesizes an available list from
the config so a plan can be previewed offline.
