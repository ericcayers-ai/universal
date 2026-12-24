import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { attachModelFallback } from "../profiles/opencode/plugins/model-fallback-runtime.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const config = {
  schemaVersion: 1,
  cooldownMs: 60000,
  routes: [
    {
      id: "default",
      providers: ["p1", "p2", "p3"],
      defaultModels: { p2: "vendor/model-b", p3: "vendor/model-c" },
    },
  ],
  inheritParentModelProviders: ["p3"],
};

const models = [
  { providerID: "p1", id: "vendor/model-a", enabled: true },
  { providerID: "p2", id: "vendor/model-a", enabled: true },
  { providerID: "p2", id: "vendor/model-b", enabled: true },
  { providerID: "p3", id: "vendor/model-c", enabled: true },
];

function makeCtx({ listError = false, switchError = false, parentModel = null } = {}) {
  const handlers = {};
  const toolHandlers = {};
  const switchCalls = [];
  const state = { listError, switchError };
  const ctx = {
    session: {
      hook: async (name, fn) => {
        handlers[name] = fn;
      },
      switchModel: async (arg) => {
        switchCalls.push(arg);
        if (state.switchError) throw new Error("switch rejected");
      },
      get: async () => ({ model: parentModel }),
    },
    tool: {
      hook: async (name, fn) => {
        toolHandlers[name] = fn;
      },
    },
    model: {
      list: async () => {
        if (state.listError) throw new Error("list failed");
        return { data: models };
      },
    },
  };
  return { ctx, handlers, toolHandlers, switchCalls, state };
}

test("runtime disables itself on starter placeholder config without registering hooks", async () => {
  const starter = JSON.parse(fs.readFileSync(path.join(ROOT, "profiles", "opencode", "model-fallback.json"), "utf8"));
  const { ctx, handlers } = makeCtx();
  const logs = [];
  const result = await attachModelFallback(ctx, starter, { now: () => 1000, log: (line) => logs.push(line) });
  assert.deepEqual(result, { enabled: false, reason: "starter-config" });
  assert.equal(handlers.retry, undefined);
  assert.ok(logs.some((line) => /starter config/.test(line)));
});

test("runtime switches provider on availability failure and sets retry decision", async () => {
  const { ctx, handlers, switchCalls } = makeCtx();
  const logs = [];
  const result = await attachModelFallback(ctx, config, { now: () => 1000, log: (line) => logs.push(line) });
  assert.equal(result.enabled, true);
  const event = {
    sessionID: "s1",
    model: { providerID: "p1", id: "vendor/model-a" },
    error: { status: 429, message: "rate limit" },
  };
  await handlers.retry(event);
  assert.deepEqual(event.decision, { retry: true, delay: 0 });
  assert.equal(switchCalls.length, 1);
  assert.deepEqual(switchCalls[0], { sessionID: "s1", model: { providerID: "p2", id: "vendor/model-a" } });
  assert.equal(result.state.failures.p1, 1000);
  assert.ok(logs.some((line) => /switched to p2\/vendor\/model-a/.test(line)));
});

test("runtime leaves unmanaged provider retry handling untouched", async () => {
  const { ctx, handlers, switchCalls } = makeCtx();
  await attachModelFallback(ctx, config, { now: () => 1000, log: () => {} });
  const event = {
    sessionID: "s1",
    model: { providerID: "other-provider", id: "vendor/model-a" },
    error: { status: 429, message: "rate limit" },
  };
  await handlers.retry(event);
  assert.equal(event.decision, undefined);
  assert.equal(switchCalls.length, 0);
});

test("runtime leaves state and decision untouched when model listing fails, then recovers cleanly", async () => {
  const { ctx, handlers, switchCalls, state } = makeCtx({ listError: true });
  const result = await attachModelFallback(ctx, config, { now: () => 1000, log: () => {} });
  const failed = {
    sessionID: "s1",
    model: { providerID: "p1", id: "vendor/model-a" },
    error: { status: 429, message: "rate limit" },
  };
  await handlers.retry(failed);
  assert.equal(failed.decision, undefined);
  assert.deepEqual(result.state.failures, {});
  assert.equal(switchCalls.length, 0);

  state.listError = false;
  const wrapped = {
    sessionID: "s1",
    model: { providerID: "p3", id: "vendor/model-a" },
    error: { status: 429, message: "rate limit" },
  };
  await handlers.retry(wrapped);
  assert.deepEqual(wrapped.decision, { retry: true, delay: 0 });
  assert.equal(switchCalls.length, 1);
  assert.equal(switchCalls[0].model.providerID, "p1");
});

test("runtime leaves decision untouched when switchModel rejects", async () => {
  const { ctx, handlers, switchCalls } = makeCtx({ switchError: true });
  await attachModelFallback(ctx, config, { now: () => 1000, log: () => {} });
  const event = {
    sessionID: "s1",
    model: { providerID: "p1", id: "vendor/model-a" },
    error: { status: 429, message: "rate limit" },
  };
  await handlers.retry(event);
  assert.equal(event.decision, undefined);
  assert.equal(switchCalls.length, 1);

  const next = makeCtx();
  await attachModelFallback(next.ctx, config, { now: () => 1000, log: () => {} });
  const second = {
    sessionID: "s2",
    model: { providerID: "p2", id: "vendor/model-a" },
    error: { status: 429, message: "rate limit" },
  };
  await next.handlers.retry(second);
  assert.equal(second.decision.retry, true);
  assert.equal(next.switchCalls[0].model.providerID, "p3");
});

test("runtime suppresses rate-limit retry only when the configured route is exhausted", async () => {
  const { ctx, handlers, switchCalls } = makeCtx();
  await attachModelFallback(ctx, config, { now: () => 1000, log: () => {} });
  for (const providerID of ["p1", "p2", "p3"]) {
    const event = {
      sessionID: "s1",
      model: { providerID, id: providerID === "p3" ? "vendor/model-c" : "vendor/model-a" },
      error: { status: 429, message: "rate limit" },
    };
    await handlers.retry(event);
    if (providerID !== "p3") {
      assert.equal(event.decision.retry, true);
    } else {
      assert.deepEqual(event.decision, { retry: false });
    }
  }
  assert.equal(switchCalls.length, 2);
});

test("runtime tool hook applies parent model inheritance only to listed provider and omitted model", async () => {
  const parentModel = { providerID: "p3", id: "vendor/model-c" };
  const { ctx, toolHandlers, state } = makeCtx({ parentModel });
  await attachModelFallback(ctx, config, { now: () => 1000, log: () => {} });
  const before = { tool: "subagent", sessionID: "s1", input: {} };
  await toolHandlers["execute.before"](before);
  assert.equal(before.input.model, "p3/vendor/model-c");

  const explicit = { tool: "subagent", sessionID: "s1", input: { model: "x/y" } };
  await toolHandlers["execute.before"](explicit);
  assert.equal(explicit.input.model, "x/y");

  const otherTool = { tool: "read", sessionID: "s1", input: {} };
  await toolHandlers["execute.before"](otherTool);
  assert.equal(otherTool.input.model, undefined);

  state.listError = true;
  const failedList = { tool: "subagent", sessionID: "s1", input: {} };
  await toolHandlers["execute.before"](failedList);
  assert.equal(failedList.input.model, undefined);
});
