import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  isAvailabilityFailure,
  isCreditOrBillingLimit,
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

test("credit, billing, window-quota and concurrency errors trigger availability fallback", () => {
  const cases = [
    { message: "You have insufficient credits to make this request. Please purchase more credits." },
    { message: "Billing verification failed. Resolve billing issue to continue." },
    { message: "Your credit balance is too low to continue." },
    { status: 400, type: "payment_required", message: "Payment required" },
    { status: 400, message: "Payment required" },
    { status: 400, message: "Billing error: please retry" },
    { status: 400, message: "Your credits are low" },
    { status: 400, message: "Your credits are exhausted." },
    { status: 400, message: "Please purchase more credits to continue." },
    { status: 400, message: "Your credits are too low" },
    { status: 400, message: "Out of credits. Top up your balance." },
    { status: 400, message: "Too many concurrent requests" },
    { status: 402, message: "Payment required" },
    { message: "Weekly usage limit reached. Switch to a free model to keep going." },
    { message: "Monthly usage limit reached for your plan." },
    { message: "You've reached your 5-hour usage limit for your plan." },
    { message: "Your workspace has reached the concurrency limit for this model." },
    { message: "Free usage limit reached. Switch to a paid model to keep going." },
  ];
  for (const error of cases) {
    assert.equal(isAvailabilityFailure(error), true, `expected availability failure: ${error.message}`);
    assert.equal(isRateLimit(error), true, `expected rate/limit failure: ${error.message}`);
  }
  assert.equal(isCreditOrBillingLimit({ message: "You have insufficient credits to make this request." }), true);
  assert.equal(isCreditOrBillingLimit({ status: 400, type: "payment_required", message: "Payment required" }), true);
  assert.equal(isCreditOrBillingLimit({ message: "Billing verification failed." }), true);
  assert.equal(isCreditOrBillingLimit({ message: "Your credit balance is too low." }), true);
  assert.equal(isCreditOrBillingLimit({ status: 429, message: "rate limit exceeded" }), false);

  // Negative false-positive checks: unrelated 400 validation/context errors must NOT trigger fallback.
  const negatives = [
    { status: 400, message: "Context length exceeded; switch to a larger model" },
    { status: 400, message: "This feature requires tool calling; switch to a compatible model" },
    { status: 400, message: "Invalid monthly budget limit parameter" },
    { status: 400, message: "Invalid monthly spending limit parameter" },
    { status: 400, message: "Cannot cancel after 24-hour edit limit" },
    { status: 400, message: "Cannot cancel after 24-hour limit" },
    { status: 400, message: "Maximum 1-hour request limit must be positive" },
    { status: 400, message: "Monthly credit limit configuration updated" },
    { status: 400, message: "Weekly rate limit must be between 1 and 100" },
    { status: 400, message: "weekly summary failed: context limit exceeded" },
    { status: 400, type: "validation.billing_address", message: "Invalid billing address" },
  ];
  for (const error of negatives) {
    assert.equal(isAvailabilityFailure(error), false, `false positive availability: ${JSON.stringify(error)}`);
    assert.equal(isRateLimit(error), false, `false positive rate limit: ${JSON.stringify(error)}`);
    assert.equal(isCreditOrBillingLimit(error), false, `false positive credit/billing: ${JSON.stringify(error)}`);
  }
});

test("creditCooldownMs applies longer cooldown to depleted providers without breaking legacy state", () => {
  const cfg = {
    ...baseConfig,
    cooldownMs: 60000,
    creditCooldownMs: 3600000,
  };
  const first = planFallback(
    cfg,
    { providerID: "primary", modelID: "vendor/model-a", error: { message: "You have insufficient credits." } },
    models,
    { failures: {} },
    1000,
  );
  assert.equal(first.action, "switch");
  assert.equal(first.target.providerID, "secondary");
  assert.equal(first.state.cooldownUntil.primary, 1000 + 3600000);

  // A subsequent transient 429 must NOT shorten an unexpired longer credit cooldown.
  const concurrent429 = planFallback(
    cfg,
    { providerID: "primary", modelID: "vendor/model-a", error: { status: 429, message: "rate limit" } },
    models,
    first.state,
    2000,
  );
  assert.equal(concurrent429.state.cooldownUntil.primary, 1000 + 3600000);

  // After normal cooldownMs (60s) has elapsed, primary must STILL be cooling because of creditCooldownMs.
  const second = planFallback(
    cfg,
    { providerID: "secondary", modelID: "vendor/model-a", error: { status: 429, message: "rate limit" } },
    models,
    first.state,
    120000,
  );
  assert.equal(second.action, "switch");
  assert.equal(second.target.providerID, "emergency");

  // After creditCooldownMs (1h) has elapsed, primary is eligible again (emergency wraps to primary).
  const third = planFallback(
    cfg,
    { providerID: "emergency", modelID: "vendor/model-a", error: { status: 429, message: "rate limit" } },
    models,
    first.state,
    1000 + 3600001,
  );
  assert.equal(third.action, "switch");
  assert.equal(third.target.providerID, "primary");

  // Invalid creditCooldownMs is rejected.
  assert.throws(
    () => validateFallbackConfig({ schemaVersion: 1, creditCooldownMs: -5, routes: [{ id: "r", providers: ["a", "b"] }] }),
    /creditCooldownMs/,
  );
  assert.throws(
    () => validateFallbackConfig({ schemaVersion: 1, creditCooldownMs: 86400001, routes: [{ id: "r", providers: ["a", "b"] }] }),
    /creditCooldownMs/,
  );
  // Default matches cooldownMs when omitted.
  const normalized = validateFallbackConfig({ schemaVersion: 1, cooldownMs: 45000, routes: [{ id: "r", providers: ["a", "b"] }] });
  assert.equal(normalized.creditCooldownMs, 45000);

  // Legacy state with only failures still honors cooldownMs.
  const legacy = planFallback(
    cfg,
    { providerID: "primary", modelID: "vendor/model-a", error: { status: 429 } },
    models,
    { failures: { secondary: 900 } },
    1000,
  );
  assert.equal(legacy.target.providerID, "emergency");

  // Deserialized null cooldownUntil falls back to legacy failures timestamp.
  const nullCooldown = planFallback(
    cfg,
    { providerID: "primary", modelID: "vendor/model-a", error: { status: 429 } },
    models,
    { failures: { secondary: 1000 }, cooldownUntil: { secondary: null } },
    2000,
  );
  assert.equal(nullCooldown.target.providerID, "emergency");

  // Non-finite NaN cooldownUntil must also fall back to legacy failures timestamp.
  const nanCooldown = planFallback(
    cfg,
    { providerID: "primary", modelID: "vendor/model-a", error: { status: 429 } },
    models,
    { failures: { secondary: 1000 }, cooldownUntil: { secondary: Number.NaN } },
    2000,
  );
  assert.equal(nanCooldown.target.providerID, "emergency");

  // Unexpired legacy failures-only cooldown must not be shortened when creditCooldownMs < cooldownMs (including 0).
  const zeroCreditCfg = { ...baseConfig, cooldownMs: 60000, creditCooldownMs: 0 };
  const preserveZero = planFallback(
    zeroCreditCfg,
    { providerID: "primary", modelID: "vendor/model-a", error: { status: 402, message: "Payment required" } },
    models,
    { failures: { primary: 1000 } },
    2000,
  );
  assert.equal(preserveZero.state.cooldownUntil.primary, 61000);

  const shortCreditCfg = { ...baseConfig, cooldownMs: 60000, creditCooldownMs: 10000 };
  const preserveShort = planFallback(
    shortCreditCfg,
    { providerID: "primary", modelID: "vendor/model-a", error: { status: 402, message: "Payment required" } },
    models,
    { failures: { primary: 1000 } },
    2000,
  );
  assert.equal(preserveShort.state.cooldownUntil.primary, 61000);
});
