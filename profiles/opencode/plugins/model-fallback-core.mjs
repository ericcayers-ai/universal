// Pure model-fallback planner shared by the OpenCode plugin and the Universal CLI.
// No I/O, no clock: callers pass available models, cooldown state and `now`.

const CREDIT_BILLING_TYPE_SRC =
  "(?:insufficient.?credits?|credit.?balance|payment.?required|billing[._-]?(?:error|issue|limit|verification|required|suspended))";
const CREDIT_BILLING_TEXT_SRC =
  "(?:insufficient credits?|credit balance|out of credits|credits? (?:is |are )?(?:too low|low|exhausted|depleted)|payment required|billing (?:error|verification|issue)|purchase more credits|top up (?:your )?(?:credit|balance))";
const WINDOW_LIMIT_TEXT_SRC =
  "\\b(?:(?:weekly|monthly|\\d+[- ]hour)\\s+(?:(?:usage|request|token|rate|spending|credit)\\s+)?limit\\s+(?:reached|exceeded|hit|exhausted)|(?:reached|exceeded|hit|exhausted)\\s+(?:your\\s+)?(?:weekly|monthly|\\d+[- ]hour)\\s+(?:(?:usage|request|token|rate|spending|credit)\\s+)?limit)\\b";
const RATE_LIMIT_TYPE_SRC = `(?:rate.?limit|too.?many.?requests|quota|usage.?limit|free.?limit|limit_exceeded|concurrency.?limit|${CREDIT_BILLING_TYPE_SRC})`;
const RATE_LIMIT_TEXT_SRC = `(?:rate.?limit(?!\\s+(?:must\\s+be|parameter)\\b)|too many (?:requests|concurrent requests)|usage limit|quota|limit reached|concurrency limit|${WINDOW_LIMIT_TEXT_SRC}|${CREDIT_BILLING_TEXT_SRC})`;

const CREDIT_BILLING_TYPE = new RegExp(CREDIT_BILLING_TYPE_SRC, "i");
const CREDIT_BILLING_TEXT = new RegExp(CREDIT_BILLING_TEXT_SRC, "i");
const RATE_LIMIT_TYPE = new RegExp(RATE_LIMIT_TYPE_SRC, "i");
const RATE_LIMIT_TEXT = new RegExp(RATE_LIMIT_TEXT_SRC, "i");
const AVAILABILITY_TYPE = new RegExp(
  `(?:${RATE_LIMIT_TYPE_SRC}|provider\\.(?:auth|internal|transport|error|overloaded|unavailable|timeout))`,
  "i",
);
const AVAILABILITY_TEXT = new RegExp(
  `(?:${RATE_LIMIT_TEXT_SRC}|switch to a (?:free|paid) model|unavailable|overloaded|failed while generating|timed? ?out|unauthori[sz]ed|invalid 'authorization')`,
  "i",
);

export function validateFallbackConfig(config) {
  if (!config || typeof config !== "object" || Array.isArray(config)) throw new Error("config must be a JSON object");
  if (config.schemaVersion !== 1) throw new Error("config.schemaVersion must be 1");
  const cooldownMs = config.cooldownMs ?? 60000;
  if (!Number.isInteger(cooldownMs) || cooldownMs < 0 || cooldownMs > 3600000) {
    throw new Error("config.cooldownMs must be an integer between 0 and 3600000");
  }
  const creditCooldownMs = config.creditCooldownMs ?? cooldownMs;
  if (!Number.isInteger(creditCooldownMs) || creditCooldownMs < 0 || creditCooldownMs > 86400000) {
    throw new Error("config.creditCooldownMs must be an integer between 0 and 86400000");
  }
  if (!Array.isArray(config.routes) || config.routes.length === 0) throw new Error("config.routes must be a non-empty array");
  const routeIds = new Set();
  const providerOwners = new Map();
  const routes = config.routes.map((route, index) => {
    if (!route || typeof route !== "object") throw new Error(`routes[${index}] must be an object`);
    if (typeof route.id !== "string" || !route.id.trim()) throw new Error(`routes[${index}].id must be a non-empty string`);
    if (routeIds.has(route.id)) throw new Error(`duplicate route id: ${route.id}`);
    routeIds.add(route.id);
    if (!Array.isArray(route.providers) || route.providers.length < 2) {
      throw new Error(`routes[${index}].providers must list at least two provider ids`);
    }
    const providers = route.providers.map((provider, pIndex) => {
      if (typeof provider !== "string" || !provider.trim()) throw new Error(`routes[${index}].providers[${pIndex}] must be a non-empty string`);
      if (providersInclude(route.providers, provider, pIndex)) throw new Error(`route ${route.id} repeats provider: ${provider}`);
      if (providerOwners.has(provider)) throw new Error(`provider ${provider} is already in route ${providerOwners.get(provider)}`);
      providerOwners.set(provider, route.id);
      return provider.trim();
    });
    const defaultModels = {};
    if (route.defaultModels !== undefined) {
      if (!route.defaultModels || typeof route.defaultModels !== "object" || Array.isArray(route.defaultModels)) {
        throw new Error(`routes[${index}].defaultModels must be an object`);
      }
      for (const [provider, model] of Object.entries(route.defaultModels)) {
        if (!providers.includes(provider)) throw new Error(`defaultModels references provider not in route ${route.id}: ${provider}`);
        if (typeof model !== "string" || !model.trim()) throw new Error(`defaultModels.${provider} must be a non-empty string`);
        defaultModels[provider] = model.trim();
      }
    }
    return { id: route.id.trim(), providers, defaultModels };
  });
  const inherit = config.inheritParentModelProviders ?? [];
  if (!Array.isArray(inherit) || inherit.some((item) => typeof item !== "string" || !item.trim())) {
    throw new Error("config.inheritParentModelProviders must be an array of provider ids");
  }
  const knownProviders = new Set(providerOwners.keys());
  for (const provider of inherit) {
    if (!knownProviders.has(provider)) throw new Error(`inheritParentModelProviders references unknown provider: ${provider}`);
  }
  return { schemaVersion: 1, cooldownMs, creditCooldownMs, routes, inheritParentModelProviders: [...new Set(inherit)] };
}

function providersInclude(list, provider, beforeIndex) {
  for (let i = 0; i < beforeIndex; i += 1) if (list[i] === provider) return true;
  return false;
}

function statusOf(error) {
  return Number(error?.status ?? error?.http?.status ?? error?.response?.status ?? 0);
}

export function isAvailabilityFailure(error) {
  if (!error) return false;
  const status = statusOf(error);
  if (status === 401 || status === 402 || status === 403 || status === 408 || status === 429 || (status >= 500 && status <= 599)) return true;
  if (AVAILABILITY_TYPE.test(String(error.type ?? ""))) return true;
  return AVAILABILITY_TEXT.test(String(error.message ?? ""));
}

export function isRateLimit(error) {
  if (!error) return false;
  const status = statusOf(error);
  if (status === 429 || status === 402) return true;
  return RATE_LIMIT_TYPE.test(String(error.type ?? "")) || RATE_LIMIT_TEXT.test(String(error.message ?? ""));
}

export function isCreditOrBillingLimit(error) {
  if (!error) return false;
  if (statusOf(error) === 402) return true;
  return CREDIT_BILLING_TYPE.test(String(error.type ?? "")) || CREDIT_BILLING_TEXT.test(String(error.message ?? ""));
}

export function modelCandidates(modelId) {
  const raw = String(modelId ?? "").toLowerCase().trim();
  const out = new Set();
  if (!raw) return out;
  out.add(raw);
  const stripped = raw.replace(/:free$/, "").replace(/-free$/, "");
  out.add(stripped);
  const tail = stripped.split("/").pop();
  if (tail) out.add(tail);
  return out;
}

export function modelMatches(model, candidates) {
  const id = String(model?.id ?? "").toLowerCase();
  const tail = id.split("/").pop() ?? id;
  for (const candidate of candidates) {
    if (id === candidate || id.endsWith(`/${candidate}`) || tail === candidate) return true;
  }
  return false;
}

function variantIds(model) {
  const variants = Array.isArray(model?.variants) ? model.variants : [];
  return new Set(variants.map((variant) => (typeof variant === "string" ? variant : variant?.id)).filter(Boolean));
}

export function modelRef(match, providerID, failedVariant) {
  const ref = { providerID, id: match.id };
  const variant = failedVariant === undefined || failedVariant === null ? "" : String(failedVariant);
  if (variant && !["default", "off", "none"].includes(variant) && variantIds(match).has(variant)) ref.variant = variant;
  return ref;
}

export function formatRef(ref) {
  return `${ref.providerID}/${ref.id}${ref.variant ? `#${ref.variant}` : ""}`;
}

function isCooling(failures, cooldownUntil, providerID, now, cooldownMs) {
  const until = cooldownUntil?.[providerID];
  if (typeof until === "number") return now < until;
  const failedAt = failures[providerID];
  return failedAt !== undefined && now - failedAt < cooldownMs;
}

/**
 * Decide what to do after an availability failure.
 *
 * Routes are ordered provider chains. A failure records the current provider's cooldown and
 * walks the remaining providers in that route, wrapping once. The same model family (by id or
 * id tail) is preferred; `defaultModels[provider]` is the fallback when no family member exists
 * on that provider. Providers in cooldown or without an enabled model are skipped.
 */
export function planFallback(config, failure, available = [], state = { failures: {} }, now = Date.now()) {
  const normalized = validateFallbackConfig(config);
  const failures = { ...(state?.failures ?? {}) };
  const cooldownUntil = { ...(state?.cooldownUntil ?? {}) };
  const base = { target: null, routeId: null, reason: "", state: { failures, cooldownUntil }, retry: false };
  if (!failure || typeof failure !== "object") return { ...base, action: "stop", reason: "missing-failure" };
  if (!isAvailabilityFailure(failure.error)) return { ...base, action: "stop", reason: "not-availability" };
  const failedProvider = String(failure.providerID ?? "").trim();
  const failedModel = String(failure.modelID ?? failure.model ?? "").trim();
  if (!failedProvider) return { ...base, action: "stop", reason: "missing-provider" };

  const route = normalized.routes.find((candidate) => candidate.providers.includes(failedProvider));
  if (!route) return { ...base, action: "stop", reason: "provider-not-in-route" };
  const legacyUntil = typeof failures[failedProvider] === "number" ? failures[failedProvider] + normalized.cooldownMs : 0;
  const prevUntil = typeof cooldownUntil[failedProvider] === "number" ? cooldownUntil[failedProvider] : legacyUntil;
  failures[failedProvider] = now;
  const appliedCooldownMs = isCreditOrBillingLimit(failure.error) ? normalized.creditCooldownMs : normalized.cooldownMs;
  const nextUntil = now + appliedCooldownMs;
  cooldownUntil[failedProvider] = prevUntil > now ? Math.max(prevUntil, nextUntil) : nextUntil;
  const start = route.providers.indexOf(failedProvider);
  const candidates = modelCandidates(failedModel);
  const list = Array.isArray(available) ? available : [];
  let skippedCooling = 0;
  let skippedNoModel = 0;

  for (let offset = 1; offset < route.providers.length; offset += 1) {
    const provider = route.providers[(start + offset) % route.providers.length];
    if (isCooling(failures, cooldownUntil, provider, now, normalized.cooldownMs)) {
      skippedCooling += 1;
      continue;
    }
    const enabled = list.filter((model) => model?.providerID === provider && model.enabled !== false);
    if (enabled.length === 0) {
      skippedNoModel += 1;
      continue;
    }
    let match = enabled.find((model) => modelMatches(model, candidates));
    if (!match && route.defaultModels[provider]) {
      const defaults = modelCandidates(route.defaultModels[provider]);
      match = enabled.find((model) => modelMatches(model, defaults));
    }
    if (!match) {
      skippedNoModel += 1;
      continue;
    }
    const target = modelRef(match, provider, failure.variant);
    const switchedBack = route.providers.indexOf(provider) < start;
    return {
      action: "switch",
      retry: true,
      delay: 0,
      target,
      routeId: route.id,
      switchedBack,
      reason: "availability-failure",
      state: { failures, cooldownUntil },
    };
  }

  return {
    ...base,
    action: "stop",
    reason: skippedCooling > 0 ? "all-candidates-cooling-or-unavailable" : "no-fallback-model",
  };
}

/**
 * Build the model override for a subagent call that omitted `model`. Only providers in
 * `inheritParentModelProviders` inherit; other sessions keep their configured agent model.
 */
export function resolveSubagentModel(config, { parentModel, inputModel = "", available = [] } = {}) {
  const normalized = validateFallbackConfig(config);
  if (typeof inputModel === "string" && inputModel.trim()) return null;
  const providerID = String(parentModel?.providerID ?? "");
  const id = String(parentModel?.id ?? "");
  if (!providerID || !id) return null;
  if (!normalized.inheritParentModelProviders.includes(providerID)) return null;
  const info = (Array.isArray(available) ? available : []).find(
    (model) => model?.providerID === providerID && model.id === id && model.enabled !== false,
  );
  if (!info) return null;
  const ref = modelRef(info, providerID, parentModel.variant);
  return formatRef(ref);
}

const STARTER_PROVIDERS = new Set(["primary", "secondary", "emergency"]);

/**
 * True when the config is still the shipped starter: every provider is a placeholder
 * (`primary`/`secondary`/`emergency`) and every default model uses the `example/` namespace.
 */
export function isStarterConfig(config) {
  const normalized = validateFallbackConfig(config);
  const providers = normalized.routes.flatMap((route) => route.providers);
  const defaults = normalized.routes.flatMap((route) => Object.values(route.defaultModels));
  return (
    providers.length > 0 &&
    providers.every((provider) => STARTER_PROVIDERS.has(provider)) &&
    defaults.length > 0 &&
    defaults.every((model) => /^example\//i.test(model))
  );
}

/**
 * Whether the plugin should turn a native rate-limit retry into `retry: false`. It suppresses
 * retries only for the provider's configured route when no candidate remains, never when the
 * provider is unmanaged (not in any route) or when listing models failed.
 */
export function shouldSuppressRateLimitRetry(plan, { modelListFailed = false } = {}) {
  if (modelListFailed) return false;
  if (!plan || plan.action !== "stop") return false;
  return plan.reason === "all-candidates-cooling-or-unavailable" || plan.reason === "no-fallback-model";
}

export function describeConfig(config) {
  const normalized = validateFallbackConfig(config);
  return normalized.routes.map((route) => ({
    id: route.id,
    chain: route.providers.join(" -> ") + " -> " + route.providers[0],
    providers: route.providers,
    defaultModels: route.defaultModels,
  }));
}
