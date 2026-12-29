// OpenCode model-fallback hook runtime. Harness I/O stays in the thin TypeScript entry
// (model-fallback.ts); this module is plain ESM so tests can drive it with a mock ctx on
// every supported Node version.

import {
  formatRef,
  isAvailabilityFailure,
  isCreditOrBillingLimit,
  isRateLimit,
  isStarterConfig,
  planFallback,
  resolveSubagentModel,
  shouldSuppressRateLimitRetry,
} from "./model-fallback-core.mjs";

export const FALLBACK_LOG_PREFIX = "model-fallback:";

/**
 * Attach the fallback hooks to a harness context. Returns { enabled, reason?, state? }.
 * Never throws on a starter config; the caller has already validated the config shape.
 */
export async function attachModelFallback(
  ctx,
  config,
  { now = () => Date.now(), log = (message) => console.error(message) } = {},
) {
  if (!ctx?.session?.hook) return { enabled: false, reason: "no-session-hook" };
  if (isStarterConfig(config)) {
    log(`${FALLBACK_LOG_PREFIX} starter config still uses placeholder providers (primary/secondary/emergency); disabled until configured`);
    return { enabled: false, reason: "starter-config" };
  }
  const state = { failures: {}, cooldownUntil: {} };

  await ctx.session.hook("retry", async (event) => {
    if (!isAvailabilityFailure(event?.error)) return;
    const failed = event?.model ?? {};
    let available = [];
    try {
      available = (await ctx.model.list())?.data ?? [];
    } catch {
      log(`${FALLBACK_LOG_PREFIX} ${formatRef(failed)} unavailable; could not list models; leaving retry handling unchanged`);
      return;
    }
    const plan = planFallback(
      config,
      {
        providerID: failed.providerID,
        modelID: failed.id,
        variant: failed.variant,
        error: event?.error,
      },
      available,
      state,
      now(),
    );
    state.failures = plan.state.failures;
    state.cooldownUntil = plan.state.cooldownUntil;
    if (plan.action !== "switch" || !plan.target) {
      if ((isRateLimit(event?.error) || isCreditOrBillingLimit(event?.error)) && shouldSuppressRateLimitRetry(plan)) {
        event.decision = { retry: false };
      }
      log(`${FALLBACK_LOG_PREFIX} ${formatRef(failed)} unavailable; stopping (${plan.reason})`);
      return;
    }
    try {
      await ctx.session.switchModel({ sessionID: event.sessionID, model: plan.target });
    } catch (error) {
      log(`${FALLBACK_LOG_PREFIX} switch to ${formatRef(plan.target)} failed: ${String(error)}`);
      return;
    }
    event.decision = { retry: true, delay: plan.delay ?? 0 };
    log(`${FALLBACK_LOG_PREFIX} ${formatRef(failed)} unavailable; switched to ${formatRef(plan.target)} (route ${plan.routeId})`);
  });

  if (ctx?.tool?.hook) {
    await ctx.tool.hook("execute.before", async (event) => {
      if (event?.tool !== "subagent") return;
      const input = event.input;
      if (!input || typeof input !== "object") return;
      if (typeof input.model === "string" && input.model.trim() !== "") return;
      let session;
      try {
        session = await ctx.session.get({ sessionID: event.sessionID });
      } catch {
        return;
      }
      const parentModel = session?.model;
      if (!parentModel?.providerID || !parentModel.id) return;
      let available = [];
      try {
        available = (await ctx.model.list())?.data ?? [];
      } catch {
        return;
      }
      const ref = resolveSubagentModel(config, { parentModel, inputModel: input.model ?? "", available });
      if (!ref) return;
      event.input = { ...input, model: ref };
      log(`${FALLBACK_LOG_PREFIX} subagent inherits parent ${ref}`);
    });
  }

  return { enabled: true, state };
}
