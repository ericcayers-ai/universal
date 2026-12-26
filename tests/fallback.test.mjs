import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  isAvailabilityFailure,
  isRateLimit,
  isStarterConfig,
  modelCandidates,
  planFallback,
  resolveSubagentModel,
  shouldSuppressRateLimitRetry,
  validateFallbackConfig,
} from "../profiles/opencode/plugins/model-fallback-core.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const baseConfig = {
  schemaVersion: 1,
  cooldownMs: 60000,
  routes: [
    {
      id: "default",
      providers: ["primary", "secondary", "emergency"],
      defaultModels: { secondary: "vendor/model-b", emergency: "vendor/model-c" },
    },
  ],
  inheritParentModelProviders: ["secondary"],
};

const models = [
  { providerID: "primary", id: "vendor/model-a", enabled: true, variants: ["high", "low"] },
  { providerID: "secondary", id: "vendor/model-a", enabled: true, variants: ["high"] },
  { providerID: "secondary", id: "vendor/model-b", enabled: true, variants: [] },
  { providerID: "emergency", id: "vendor/model-c", enabled: true, variants: [] },
];

test("validateFallbackConfig accepts starter shape and normalizes defaults", () => {
  const config = validateFallbackConfig({ schemaVersion: 1, routes: [{ id: "r", providers: ["a", "b"] }] });
  assert.equal(config.cooldownMs, 60000);
  assert.deepEqual(config.routes[0].providers, ["a", "b"]);
  assert.deepEqual(config.inheritParentModelProviders, []);
});

test("validateFallbackConfig rejects malformed configs", () => {
  assert.throws(() => validateFallbackConfig(null), /JSON object/);
  assert.throws(() => validateFallbackConfig({ schemaVersion: 2, routes: [] }), /schemaVersion/);
  assert.throws(() => validateFallbackConfig({ schemaVersion: 1, cooldownMs: -1, routes: [{ id: "r", providers: ["a", "b"] }] }), /cooldownMs/);
  assert.throws(() => validateFallbackConfig({ schemaVersion: 1, routes: [{ id: "r", providers: ["a"] }] }), /at least two/);
  assert.throws(() => validateFallbackConfig({ schemaVersion: 1, routes: [{ id: "r", providers: ["a", "a"] }] }), /repeats provider/);
  assert.throws(
    () => validateFallbackConfig({ schemaVersion: 1, routes: [{ id: "r1", providers: ["a", "b"] }, { id: "r2", providers: ["b", "c"] }] }),
    /already in route/,
  );
  assert.throws(
    () => validateFallbackConfig({ schemaVersion: 1, routes: [{ id: "r", providers: ["a", "b"], defaultModels: { z: "m" } }] }),
    /not in route/,
  );
  assert.throws(
    () => validateFallbackConfig({ schemaVersion: 1, routes: [{ id: "r", providers: ["a", "b"] }], inheritParentModelProviders: ["z"] }),
    /unknown provider/,
  );
});

test("failure classification detects availability and rate limits", () => {
  assert.equal(isAvailabilityFailure({ status: 429 }), true);
  assert.equal(isAvailabilityFailure({ status: 503 }), true);
  assert.equal(isAvailabilityFailure({ status: 400, message: "bad request" }), false);
  assert.equal(isAvailabilityFailure({ message: "Provider overloaded" }), true);
  assert.equal(isAvailabilityFailure({ message: "unauthorized" }), true);
  assert.equal(isAvailabilityFailure(null), false);
  assert.equal(isRateLimit({ status: 429 }), true);
  assert.equal(isRateLimit({ status: 401 }), false);
  assert.equal(isRateLimit({ message: "quota exceeded" }), true);
});

test("model family matching strips -free/:free and matches tails", () => {
  const candidates = modelCandidates("Vendor/Model-A:free");
  assert.equal(candidates.has("vendor/model-a:free"), true);
  assert.equal(candidates.has("vendor/model-a"), true);
  assert.equal(candidates.has("model-a"), true);
  const freeSuffix = modelCandidates("vendor/model-a-free");
  assert.equal(freeSuffix.has("vendor/model-a"), true);
});

test("planFallback switches to same family on next provider and records state", () => {
  const plan = planFallback(
    baseConfig,
    { providerID: "primary", modelID: "vendor/model-a", variant: "high", error: { status: 429 } },
    models,
    { failures: {} },
    1000,
  );
  assert.equal(plan.action, "switch");
  assert.equal(plan.routeId, "default");
  assert.deepEqual(plan.target, { providerID: "secondary", id: "vendor/model-a", variant: "high" });
  assert.equal(plan.state.failures.primary, 1000);
  assert.equal(plan.switchedBack, false);
});

test("planFallback drops variant when target does not support it", () => {
  const plan = planFallback(
    baseConfig,
    { providerID: "primary", modelID: "vendor/model-a", variant: "low", error: { status: 429 } },
    models,
    { failures: {} },
    1000,
  );
  assert.equal(plan.action, "switch");
  assert.equal(plan.target.providerID, "secondary");
  assert.equal(plan.target.variant, undefined);
});

test("planFallback uses defaultModels when same family is unavailable", () => {
  const list = models.filter((m) => !(m.providerID === "secondary" && m.id === "vendor/model-a"));
  const plan = planFallback(
    baseConfig,
    { providerID: "primary", modelID: "vendor/model-a", error: { status: 503 } },
    list,
    { failures: {} },
    1000,
  );
  assert.equal(plan.action, "switch");
  assert.equal(plan.target.providerID, "secondary");
  assert.equal(plan.target.id, "vendor/model-b");
});

test("planFallback honors cooldown and wraps around the route", () => {
  const state = { failures: { secondary: 900 } };
  const plan = planFallback(
    baseConfig,
    { providerID: "primary", modelID: "vendor/model-a", error: { status: 429 } },
    models,
    state,
    1000,
  );
  assert.equal(plan.action, "switch");
  assert.equal(plan.target.providerID, "emergency");
  assert.equal(plan.target.id, "vendor/model-c");
  assert.equal(plan.switchedBack, false);

  const wrapped = planFallback(
    baseConfig,
    { providerID: "emergency", modelID: "vendor/model-a", error: { status: 429 } },
    models,
    { failures: { secondary: 990 } },
    1000,
  );
  assert.equal(wrapped.action, "switch");
  assert.equal(wrapped.target.providerID, "primary");
  assert.equal(wrapped.target.id, "vendor/model-a");
  assert.equal(wrapped.switchedBack, true);
});

test("planFallback stops when all candidates cool or non-availability", () => {
  const cooling = planFallback(
    baseConfig,
    { providerID: "primary", modelID: "vendor/model-a", error: { status: 429 } },
    models,
    { failures: { secondary: 990, emergency: 995 } },
    1000,
  );
  assert.equal(cooling.action, "stop");
  assert.equal(cooling.reason, "all-candidates-cooling-or-unavailable");

  const notAvail = planFallback(
    baseConfig,
    { providerID: "primary", modelID: "vendor/model-a", error: { status: 400, message: "invalid schema" } },
    models,
    { failures: {} },
    1000,
  );
  assert.equal(notAvail.action, "stop");
  assert.equal(notAvail.reason, "not-availability");

  const noModels = planFallback(
    baseConfig,
    { providerID: "primary", modelID: "vendor/model-a", error: { status: 429 } },
    [],
    { failures: {} },
    1000,
  );
  assert.equal(noModels.action, "stop");
  assert.equal(noModels.reason, "no-fallback-model");
});

test("planFallback stops when provider is not in any route", () => {
  const plan = planFallback(baseConfig, { providerID: "ghost", modelID: "x", error: { status: 429 } }, models, {}, 1000);
  assert.equal(plan.action, "stop");
  assert.equal(plan.reason, "provider-not-in-route");
});

test("resolveSubagentModel inherits only for listed providers and only without explicit model", () => {
  const inheritedFromSecondary = resolveSubagentModel(baseConfig, {
    parentModel: { providerID: "secondary", id: "vendor/model-a", variant: "high" },
    inputModel: "",
    available: models,
  });
  assert.equal(inheritedFromSecondary, "secondary/vendor/model-a#high");

  const explicit = resolveSubagentModel(baseConfig, {
    parentModel: { providerID: "secondary", id: "vendor/model-a" },
    inputModel: "other/model",
    available: models,
  });
  assert.equal(explicit, null);

  const notListed = resolveSubagentModel(baseConfig, {
    parentModel: { providerID: "primary", id: "vendor/model-a" },
    inputModel: "",
    available: models,
  });
  assert.equal(notListed, null);

  const disabled = resolveSubagentModel(baseConfig, {
    parentModel: { providerID: "secondary", id: "vendor/model-b" },
    inputModel: "",
    available: [{ providerID: "secondary", id: "vendor/model-b", enabled: false }],
  });
  assert.equal(disabled, null);
});

test("starter config is detected as unconfigured while edited provider configs are active", () => {
  const starter = JSON.parse(fs.readFileSync(path.join(ROOT, "profiles", "opencode", "model-fallback.json"), "utf8"));
  assert.equal(isStarterConfig(starter), true);
  const edited = {
    schemaVersion: 1,
    cooldownMs: 60000,
    routes: [{ id: "default", providers: ["my-primary", "my-backup"], defaultModels: { "my-backup": "acme/model-b" } }],
  };
  assert.equal(isStarterConfig(edited), false);
  const partial = {
    schemaVersion: 1,
    routes: [{ id: "default", providers: ["primary", "my-backup"] }],
  };
  assert.equal(isStarterConfig(partial), false);
});

test("rate-limit retry suppression applies only to exhausted configured routes", () => {
  const exhausted = planFallback(
    baseConfig,
    { providerID: "primary", modelID: "vendor/model-a", error: { status: 429 } },
    models,
    { failures: { secondary: 999, emergency: 999 } },
    1000,
  );
  assert.equal(exhausted.reason, "all-candidates-cooling-or-unavailable");
  assert.equal(shouldSuppressRateLimitRetry(exhausted), true);
  assert.equal(shouldSuppressRateLimitRetry(exhausted, { modelListFailed: true }), false);

  const noModel = planFallback(
    baseConfig,
    { providerID: "primary", modelID: "vendor/model-a", error: { status: 429 } },
    [],
    { failures: {} },
    1000,
  );
  assert.equal(noModel.reason, "no-fallback-model");
  assert.equal(shouldSuppressRateLimitRetry(noModel), true);

  const unmanaged = planFallback(
    baseConfig,
    { providerID: "real-provider", modelID: "vendor/model-a", error: { status: 429 } },
    models,
    { failures: {} },
    1000,
  );
  assert.equal(unmanaged.reason, "provider-not-in-route");
  assert.equal(shouldSuppressRateLimitRetry(unmanaged), false);

  const switched = planFallback(
    baseConfig,
    { providerID: "primary", modelID: "vendor/model-a", error: { status: 429 } },
    models,
    { failures: {} },
    1000,
  );
  assert.equal(switched.action, "switch");
  assert.equal(shouldSuppressRateLimitRetry(switched), false);
});
