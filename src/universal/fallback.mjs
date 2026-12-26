import fs from "node:fs";
import path from "node:path";
import { readJson } from "./fs-utils.mjs";
import { repoPath } from "./manifest.mjs";
import {
  describeConfig,
  formatRef,
  planFallback,
  validateFallbackConfig,
} from "../../profiles/opencode/plugins/model-fallback-core.mjs";

export const DEFAULT_FALLBACK_CONFIG = repoPath("profiles", "opencode", "model-fallback.json");

export function loadFallbackConfig(file = DEFAULT_FALLBACK_CONFIG) {
  const absolute = path.resolve(file);
  const raw = readJson(absolute);
  const config = validateFallbackConfig(raw);
  return { file: absolute, config };
}

export function fallbackSummary(config) {
  return describeConfig(config);
}

export function parseAvailable(input) {
  if (input === undefined || input === null || input === "") return null;
  const text = String(input).trim();
  if (text.startsWith("[") || text.startsWith("{")) return JSON.parse(text);
  const absolute = path.resolve(text);
  if (fs.existsSync(absolute)) return readJson(absolute);
  throw new Error(`--available is neither JSON nor an existing file: ${input}`);
}

export function syntheticAvailable(config, modelID) {
  const available = [];
  for (const route of config.routes) {
    for (const provider of route.providers) {
      available.push({ providerID: provider, id: modelID, enabled: true });
      const fallbackModel = route.defaultModels[provider];
      if (fallbackModel) available.push({ providerID: provider, id: fallbackModel, enabled: true });
    }
  }
  return available;
}

export function explainFallbackPlan(config, failure, available, state = { failures: {} }, now = Date.now()) {
  const plan = planFallback(config, failure, available, state, now);
  return {
    ...plan,
    targetRef: plan.target ? formatRef(plan.target) : null,
  };
}
