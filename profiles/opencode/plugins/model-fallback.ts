// OpenCode model-fallback plugin: generic availability fallback across ordered provider
// routes. Configure providers, model-family defaults and cooldown in
// ~/.config/opencode/model-fallback.json (or UNIVERSAL_MODEL_FALLBACK_CONFIG).
// The pure decision logic lives in model-fallback-core.mjs and is unit-tested by Universal.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  formatRef,
  isAvailabilityFailure,
  isRateLimit,
  isStarterConfig,
  planFallback,
  resolveSubagentModel,
  shouldSuppressRateLimitRetry,
  validateFallbackConfig,
} from "./model-fallback-core.mjs";

const LOG_PREFIX = "model-fallback:";

function resolveConfigPath(): string {
  if (process.env.UNIVERSAL_MODEL_FALLBACK_CONFIG) return process.env.UNIVERSAL_MODEL_FALLBACK_CONFIG;
  if (process.env.OPENCODE_CONFIG_DIR) return path.join(process.env.OPENCODE_CONFIG_DIR, "model-fallback.json");
  if (process.env.XDG_CONFIG_HOME) return path.join(process.env.XDG_CONFIG_HOME, "opencode", "model-fallback.json");
  return path.join(os.homedir(), ".config", "opencode", "model-fallback.json");
}

function loadConfig(): any | null {
  const file = resolveConfigPath();
  try {
    const raw = JSON.parse(fs.readFileSync(file, "utf8"));
    const config = validateFallbackConfig(raw);
    return config;
  } catch (error: any) {
    const message = error?.code === "ENOENT" ? `no config at ${file}; disabled` : `invalid config at ${file}: ${error?.message ?? error}`;
    console.error(`${LOG_PREFIX} ${message}`);
    return null;
  }
}

export default {
  id: "model-fallback",
  async setup(ctx: any) {
    if (!ctx?.session?.hook) return;
    const config = loadConfig();
    if (!config) return;
    if (isStarterConfig(config)) {
      console.error(`${LOG_PREFIX} starter config still uses placeholder providers (primary/secondary/emergency); disabled until configured`);
      return;
    }
    const state = { failures: {} as Record<string, number> };

    await ctx.session.hook("retry", async (event: any) => {
      if (!isAvailabilityFailure(event?.error)) return;
      const failed = event?.model ?? {};
      let available: any[] = [];
      let modelListFailed = false;
      try {
        available = (await ctx.model.list())?.data ?? [];
      } catch {
        available = [];
        modelListFailed = true;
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
        Date.now(),
      );
      state.failures = plan.state.failures;
      if (modelListFailed) {
        console.error(`${LOG_PREFIX} ${formatRef(failed)} unavailable; could not list models; leaving retry handling unchanged`);
        return;
      }
      if (plan.action !== "switch" || !plan.target) {
        if (isRateLimit(event?.error) && shouldSuppressRateLimitRetry(plan)) event.decision = { retry: false };
        console.error(`${LOG_PREFIX} ${formatRef(failed)} unavailable; stopping (${plan.reason})`);
        return;
      }
      try {
        await ctx.session.switchModel({ sessionID: event.sessionID, model: plan.target });
      } catch (error: any) {
        if (isRateLimit(event?.error)) event.decision = { retry: false };
        console.error(`${LOG_PREFIX} switch to ${formatRef(plan.target)} failed: ${String(error)}`);
        return;
      }
      event.decision = { retry: true, delay: plan.delay ?? 0 };
      console.error(`${LOG_PREFIX} ${formatRef(failed)} unavailable; switched to ${formatRef(plan.target)} (route ${plan.routeId})`);
    });

    if (ctx?.tool?.hook) {
      await ctx.tool.hook("execute.before", async (event: any) => {
        if (event?.tool !== "subagent") return;
        const input = event.input;
        if (!input || typeof input !== "object") return;
        if (typeof input.model === "string" && input.model.trim() !== "") return;
        let session: any;
        try {
          session = await ctx.session.get({ sessionID: event.sessionID });
        } catch {
          return;
        }
        const parentModel = session?.model;
        if (!parentModel?.providerID || !parentModel.id) return;
        let available: any[] = [];
        try {
          available = (await ctx.model.list())?.data ?? [];
        } catch {
          return;
        }
        const ref = resolveSubagentModel(config, { parentModel, inputModel: input.model ?? "", available });
        if (!ref) return;
        event.input = { ...input, model: ref };
        console.error(`${LOG_PREFIX} subagent inherits parent ${ref}`);
      });
    }
  },
};
