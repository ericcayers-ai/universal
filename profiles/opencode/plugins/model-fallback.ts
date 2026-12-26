// OpenCode model-fallback plugin entry: loads and validates config, then attaches the
// mockable runtime hooks from model-fallback-runtime.mjs. Configure providers, model-family
// defaults and cooldown in ~/.config/opencode/model-fallback.json
// (or UNIVERSAL_MODEL_FALLBACK_CONFIG). Pure decisions live in model-fallback-core.mjs.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { validateFallbackConfig } from "./model-fallback-core.mjs";
import { attachModelFallback } from "./model-fallback-runtime.mjs";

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
    return validateFallbackConfig(raw);
  } catch (error: any) {
    const message = error?.code === "ENOENT" ? `no config at ${file}; disabled` : `invalid config at ${file}: ${error?.message ?? error}`;
    console.error(`${LOG_PREFIX} ${message}`);
    return null;
  }
}

export default {
  id: "model-fallback",
  async setup(ctx: any) {
    const config = loadConfig();
    if (!config) return;
    await attachModelFallback(ctx, config);
  },
};
