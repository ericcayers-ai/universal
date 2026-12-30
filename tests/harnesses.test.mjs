import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  adapterInstruction,
  applyHarnessPlan,
  createContext,
  detectHarnesses,
  planHarnessConnect,
  resolveWorkspaceRoot,
  selectHarnesses,
  getHarnessDef,
} from "../src/universal/harnesses.mjs";

function tempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

test("harness definitions cover thirteen adapters with OpenCode full support", () => {
  const home = tempDir("universal-home-");
  try {
    const detected = detectHarnesses({ home, env: { PATH: "" }, platform: "linux" });
    assert.equal(detected.length, 13);
    assert.deepEqual(
      detected.map((item) => item.id),
      ["opencode", "claude", "codex", "cursor", "gemini", "continue", "windsurf", "pi", "dsh", "aider", "cline", "goose", "copilot"],
    );
    assert.equal(getHarnessDef("opencode").support, "full");
    assert.equal(getHarnessDef("claude").support, "instructions");
    assert.equal(getHarnessDef("pi").support, "instructions");
    assert.equal(getHarnessDef("dsh").support, "instructions");
  } finally {
    fs.rmSync(home, { recursive: true, force: true });
  }
});

test("detection is read-only and uses env config dirs, dirs and binaries", () => {
  const home = tempDir("universal-home-");
  try {
    fs.mkdirSync(path.join(home, ".claude"), { recursive: true });
    const custom = path.join(home, "custom-opencode");
    fs.mkdirSync(path.join(custom, "bin"), { recursive: true });
    const detected = detectHarnesses({
      home,
      env: { OPENCODE_CONFIG_DIR: custom, CLAUDE_CONFIG_DIR: "", PATH: "" },
      platform: "linux",
    });
    const opencode = detected.find((item) => item.id === "opencode");
    const claude = detected.find((item) => item.id === "claude");
    assert.equal(opencode.detected, true);
    assert.equal(opencode.configDir, custom);
    assert.ok(opencode.evidence.some((entry) => entry.type === "env"));
    assert.equal(claude.detected, true);
    assert.equal(claude.configDir, path.join(home, ".claude"));
    assert.equal(detected.find((item) => item.id === "codex").detected, false);
    assert.equal(fs.existsSync(path.join(home, "custom-opencode", "AGENTS.md")), false);
  } finally {
    fs.rmSync(home, { recursive: true, force: true });
  }
});

test("resolveWorkspaceRoot honors override, env and default", () => {
  const ctx = createContext({ home: "/tmp/home", env: { UNIVERSAL_HOME: "/tmp/env-home" }, platform: "linux" });
  assert.equal(resolveWorkspaceRoot(ctx), path.resolve("/tmp/env-home"));
  assert.equal(resolveWorkspaceRoot(ctx, "/tmp/override"), path.resolve("/tmp/override"));
  assert.equal(resolveWorkspaceRoot(createContext({ home: "/tmp/home", env: {}, platform: "linux" })), path.resolve("/tmp/home", ".universal"));
});

test("planHarnessConnect for OpenCode is read-only and includes roster + agents + plugins", () => {
  const root = tempDir("universal-plan-");
  try {
    const harness = {
      id: "opencode",
      name: "OpenCode",
      support: "full",
      detected: true,
      configDir: path.join(root, ".config", "opencode"),
      evidence: [],
    };
    const plan = planHarnessConnect(harness, { workspaceRoot: path.join(root, "ws") });
    assert.equal(plan.roster.count, 8);
    assert.equal(plan.roster.ids.includes("checker"), true);
    const targets = plan.operations.map((op) => path.relative(harness.configDir, op.target).split(path.sep).join("/"));
    for (const expected of [
      "AGENTS.md",
      "opencode.json",
      "plugins/model-fallback.ts",
      "plugins/model-fallback-runtime.mjs",
      "plugins/model-fallback-core.mjs",
      "plugins/circuit-breaker.ts",
      "plugins/circuit-breaker-core.mjs",
      "model-fallback.json",
      "agents.roster.json",
      "agents",
    ]) {
      assert.ok(targets.includes(expected), `missing operation ${expected}`);
    }
    assert.ok(plan.operations.every((op) => op.status === "planned"));
    assert.equal(fs.existsSync(harness.configDir), false);

    const applied = applyHarnessPlan(plan, { force: false, now: new Date("2026-01-02T03:04:05Z") });
    assert.equal(applied.errors, 0);
    assert.equal(applied.changed, plan.operations.length);
    assert.equal(fs.existsSync(path.join(harness.configDir, "AGENTS.md")), true);
    const roster = JSON.parse(fs.readFileSync(path.join(harness.configDir, "agents.roster.json"), "utf8"));
    assert.equal(roster.roles.length, 8);
    assert.equal(fs.existsSync(path.join(harness.configDir, "plugins", "model-fallback-runtime.mjs")), true);
    const agentsDir = path.join(harness.configDir, "agents");
    assert.equal(fs.existsSync(path.join(agentsDir, "checker.md")), true);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("apply skips conflicts by default, skips identical and backs up on force", () => {
  const root = tempDir("universal-apply-");
  try {
    const configDir = path.join(root, "cfg");
    fs.mkdirSync(configDir, { recursive: true });
    const existing = "# My custom agents\n";
    fs.writeFileSync(path.join(configDir, "AGENTS.md"), existing, "utf8");
    const harness = {
      id: "opencode",
      name: "OpenCode",
      support: "full",
      detected: true,
      configDir,
      evidence: [],
    };
    const plan = planHarnessConnect(harness, { workspaceRoot: path.join(root, "ws") });
    const agentsOp = plan.operations.find((op) => op.target === path.join(configDir, "AGENTS.md"));
    assert.equal(agentsOp.status, "conflict");
    const applied = applyHarnessPlan(plan, { force: false, now: new Date("2026-01-02T03:04:05Z") });
    assert.equal(applied.conflicts, 1);
    assert.equal(fs.readFileSync(path.join(configDir, "AGENTS.md"), "utf8"), existing);

    const again = applyHarnessPlan(planHarnessConnect(harness, { workspaceRoot: path.join(root, "ws") }), { force: false });
    assert.equal(again.changed, 0);
    assert.ok(again.operations.some((op) => op.result === "skip-identical"));

    const forced = applyHarnessPlan(planHarnessConnect(harness, { workspaceRoot: path.join(root, "ws") }), {
      force: true,
      now: new Date("2026-01-02T03:04:05Z"),
    });
    const replaced = forced.operations.find((op) => op.target === path.join(configDir, "AGENTS.md"));
    assert.equal(replaced.result, "replaced");
    assert.ok(replaced.backup && fs.existsSync(replaced.backup));
    assert.equal(fs.readFileSync(replaced.backup, "utf8"), existing);
    assert.notEqual(fs.readFileSync(path.join(configDir, "AGENTS.md"), "utf8"), existing);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("adapter instructions for non-OpenCode harnesses include the full roster and the harness wrapper", () => {
  const dir = tempDir("universal-instr-");
  try {
    const detected = detectHarnesses({ home: dir, env: { PATH: "" }, platform: "linux" });
    for (const id of ["claude", "codex", "cursor", "gemini", "continue", "windsurf", "pi", "dsh", "aider", "cline", "goose", "copilot"]) {
      const harness = detected.find((item) => item.id === id);
      const plan = planHarnessConnect(harness, { workspaceRoot: path.join(dir, "ws") });
      assert.equal(plan.operations.length, 1);
      const content = plan.operations[0].content;
      for (const roleId of ["architect", "checker", "code-reviewer", "evidence-auditor", "frontend-planner", "oracle", "researcher", "worker"]) {
        assert.ok(content.includes(`\`${roleId}\``), `${id} missing ${roleId}`);
      }
      assert.ok(content.includes("Available subagent roles"));
      assert.ok(content.includes("AGENTS.md"));
      assert.ok(content.includes(path.join(dir, "ws")));
    }
    const cursor = detected.find((item) => item.id === "cursor");
    const cursorContent = planHarnessConnect(cursor, { workspaceRoot: dir }).operations[0].content;
    assert.ok(cursorContent.startsWith("---\ndescription:"));
    assert.equal(fs.existsSync(path.join(dir, ".cursor")), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("selectHarnesses filters detected and rejects unknown ids", () => {
  const detected = [{ id: "opencode", detected: true }, { id: "claude", detected: false }];
  assert.deepEqual(selectHarnesses(detected, ["claude"]).map((d) => d.id), ["claude"]);
  assert.deepEqual(selectHarnesses(detected, []).map((d) => d.id), ["opencode"]);
  assert.throws(() => selectHarnesses(detected, ["bogus"]), /Unknown harness id/);
  assert.ok(adapterInstruction(getHarnessDef("claude"), { workspaceRoot: "/tmp/ws" }).includes("agents.roster.json"));
});
