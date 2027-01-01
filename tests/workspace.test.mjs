import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { initWorkspace, renderTokens, todayIso } from "../src/universal/workspace.mjs";

test("renderTokens replaces known tokens and leaves unknown ones visible", () => {
  assert.equal(renderTokens("Hi {{name}} {{other}}", { name: "A" }), "Hi A {{other}}");
  assert.match(todayIso(new Date("2026-03-04T12:00:00Z")), /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(todayIso(new Date("2026-03-04T12:00:00Z")), "2026-03-04");
});

test("initWorkspace creates layout, starters, roles, roster and built-in skills", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "universal-ws-"));
  try {
    const ws = path.join(tmp, "workspace");
    const result = initWorkspace({ target: ws, profile: "opencode", now: new Date("2026-03-04T12:00:00Z") });
    assert.equal(result.profile, "opencode");
    for (const file of ["README.md", "AGENTS.md", "STATE.md", "HANDOFF.md", "tasks/NOW.md", "agents/agents.roster.json", "agents/checker.md", "agents/frontend-planner.md", "skills/repo-layout/SKILL.md", "skills/repo-layout/references/layout.md", "skills/repo-builder/SKILL.md", "skills/repo-builder/references/adopting-existing-repos.md", "skills/agent-docs/SKILL.md", "skills/agent-docs/references/ste100.md", "skills/evidence-check/SKILL.md", "skills/handoff/SKILL.md", "workspace.json", "mcp/README.md", "mcp/servers.example.json", "plugins/README.md", "identity/FRONTEND-IDENTITIES.md"]) {
      assert.equal(fs.existsSync(path.join(ws, file)), true, `missing ${file}`);
    }
    for (const dir of ["goals", "handoffs", "memory", "research", "receipts", "reports", "docs", "commands", "instructions", "plugins", "prompts", "mcp", "identity", "policy", "templates", "config", "scripts", "tools", "wiki"]) {
      assert.equal(fs.statSync(path.join(ws, dir)).isDirectory(), true, `missing dir ${dir}`);
    }
    const state = fs.readFileSync(path.join(ws, "STATE.md"), "utf8");
    assert.equal(/\{\{/.test(state), false);
    assert.equal(/\{\{/.test(fs.readFileSync(path.join(ws, "README.md"), "utf8")), false);
    const roster = JSON.parse(fs.readFileSync(path.join(ws, "agents", "agents.roster.json"), "utf8"));
    assert.equal(roster.roles.length, 8);
    const meta = JSON.parse(fs.readFileSync(path.join(ws, "workspace.json"), "utf8"));
    assert.equal(meta.profile, "opencode");
    assert.equal(meta.layout, "universal");
    assert.ok(result.createdDirs.includes("goals"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("initWorkspace never overwrites existing files and reports skips", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "universal-ws-"));
  try {
    const ws = path.join(tmp, "workspace");
    fs.mkdirSync(ws, { recursive: true });
    fs.writeFileSync(path.join(ws, "STATE.md"), "my state", "utf8");
    fs.writeFileSync(path.join(ws, "agents.md"), "lowercase unrelated", "utf8");
    fs.mkdirSync(path.join(ws, "skills", "agent-docs"), { recursive: true });
    fs.writeFileSync(path.join(ws, "skills", "agent-docs", "SKILL.md"), "my custom skill", "utf8");
    const result = initWorkspace({ target: ws, profile: "default", now: new Date("2026-03-04T12:00:00Z") });
    assert.equal(fs.readFileSync(path.join(ws, "STATE.md"), "utf8"), "my state");
    assert.equal(fs.readFileSync(path.join(ws, "skills", "agent-docs", "SKILL.md"), "utf8"), "my custom skill");
    assert.ok(result.skipped.includes("STATE.md"));
    assert.ok(result.skipped.includes("skills/agent-docs"));
    assert.equal(fs.existsSync(path.join(ws, "HANDOFF.md")), true);
    assert.equal(fs.existsSync(path.join(ws, "skills", "repo-builder", "SKILL.md")), true);
    const second = initWorkspace({ target: ws, profile: "default", now: new Date("2026-03-04T12:00:00Z") });
    assert.equal(second.files.length, 0);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("initWorkspace rejects an unknown profile and a file target", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "universal-ws-"));
  try {
    assert.throws(() => initWorkspace({ target: path.join(tmp, "x"), profile: "unknown" }), /Unknown profile/);
    const file = path.join(tmp, "afile");
    fs.writeFileSync(file, "x");
    assert.throws(() => initWorkspace({ target: file }), /not a directory/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
