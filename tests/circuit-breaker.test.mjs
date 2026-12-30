import test from "node:test";
import assert from "node:assert/strict";
import { createCircuitBreaker, invokesWindowsTimeoutInPosix } from "../profiles/opencode/plugins/circuit-breaker-core.mjs";

test("circuit breaker blocks Windows timeout /t under POSIX shell", () => {
  const cb = createCircuitBreaker();
  assert.equal(invokesWindowsTimeoutInPosix("timeout /t 2 >nul"), true);
  assert.equal(invokesWindowsTimeoutInPosix("sleep 2"), false);
  const blocked = cb.checkBefore("bash", { command: "timeout /t 1" });
  assert.equal(blocked.allow, false);
  assert.equal(blocked.reason, "WINDOWS_TIMEOUT_IN_POSIX");
  assert.equal(cb.checkBefore("shell", { command: "npm test" }).allow, true);
});

test("BASH_THRASH triggers on repeat without edit and resets after edit or patch", () => {
  const cb = createCircuitBreaker({ hintCooldownMs: 0 });
  cb.recordAfter("s1", "shell", { command: "npm test" }, 1000);
  assert.equal(cb.drainHints("s1").length, 0);
  cb.recordAfter("s1", "shell", { command: "npm test" }, 2000);
  const hints = cb.drainHints("s1");
  assert.ok(hints.some((h) => h.kind === "BASH_THRASH"));
  // patch resets prior command history
  cb.recordAfter("s1", "patch", {}, 3000);
  cb.recordAfter("s1", "shell", { command: "npm test" }, 4000);
  assert.equal(cb.drainHints("s1").length, 0);
});

test("SCATTER_SEARCH triggers after 6 broad scans and emits escalation signal", () => {
  const cb = createCircuitBreaker({ hintCooldownMs: 0, scatterLimit: 6 });
  for (let i = 0; i < 6; i += 1) {
    cb.recordAfter("s2", "shell", { command: `ls dir${i}` }, 1000 + i * 100);
  }
  const hints = cb.drainHints("s2");
  assert.ok(hints.some((h) => h.kind === "SCATTER_SEARCH"));
  const esc = cb.drainEscalations("s2");
  assert.equal(esc.length, 1);
  assert.equal(esc[0].kind, "SCATTER_SEARCH");
});

test("REREAD_THRASH hints on repeated full read but allows ranged reads", () => {
  const cb = createCircuitBreaker({ hintCooldownMs: 0 });
  cb.recordAfter("s3", "read", { filePath: "src/app.mjs" }, 1000);
  assert.equal(cb.drainHints("s3").length, 0);
  cb.recordAfter("s3", "read", { filePath: "src/app.mjs", offset: 1, limit: 20 }, 2000);
  assert.equal(cb.drainHints("s3").length, 0);
  cb.recordAfter("s3", "read", { filePath: "src/app.mjs" }, 3000);
  assert.ok(cb.drainHints("s3").some((h) => h.kind === "REREAD_THRASH"));
});

test("circuit breaker handles now=0 first hint and normalizes Windows separators on edit reset", () => {
  const cb = createCircuitBreaker({ hintCooldownMs: 45_000 });
  cb.recordAfter("s4", "shell", { command: "git status" }, 0);
  cb.recordAfter("s4", "shell", { command: "git status" }, 0);
  assert.ok(cb.drainHints("s4").some((h) => h.kind === "BASH_THRASH"));

  const cb2 = createCircuitBreaker({ hintCooldownMs: 0 });
  cb2.recordAfter("s5", "read", { filePath: "src\\app.mjs" }, 1000);
  cb2.recordAfter("s5", "edit", { filePath: "src/app.mjs" }, 2000);
  cb2.recordAfter("s5", "read", { filePath: "src/app.mjs" }, 3000);
  assert.equal(cb2.drainHints("s5").length, 0);
});
