import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  capabilityLabel,
  getAgent,
  listAgents,
  listedFiles,
  loadRoster,
  rosterMarkdown,
  validateRoster,
} from "../src/universal/agents.mjs";

test("roster has the eight required roles with expected capabilities", () => {
  const roster = loadRoster();
  const ids = roster.roles.map((role) => role.id).sort();
  assert.deepEqual(ids, [
    "architect",
    "checker",
    "code-reviewer",
    "evidence-auditor",
    "frontend-planner",
    "oracle",
    "researcher",
    "worker",
  ]);
  const byId = Object.fromEntries(roster.roles.map((role) => [role.id, role]));
  assert.deepEqual(byId["frontend-planner"].capabilities, { write: false, web: false, shell: false });
  assert.deepEqual(byId.checker.capabilities, { write: false, web: false, shell: true });
  assert.deepEqual(byId.worker.capabilities, { write: true, web: false, shell: true });
  assert.deepEqual(byId.researcher.capabilities, { write: false, web: true, shell: false });
  assert.deepEqual(byId["evidence-auditor"].capabilities, { write: false, web: true, shell: false });
  assert.deepEqual(byId.oracle.capabilities, { write: false, web: false, shell: false });
  for (const role of roster.roles) {
    assert.equal(role.mode, "subagent");
    assert.ok(role.purpose.length > 20);
    assert.ok(role.whenToUse.length > 20);
    assert.ok(Array.isArray(role.modes) && role.modes.length > 0);
  }
});

test("roster files on disk match roster entries", () => {
  const roster = loadRoster();
  const files = listedFiles();
  assert.deepEqual(files, roster.roles.map((role) => `${role.id}.md`).sort());
});

test("getAgent returns known roles and errors on unknown", () => {
  assert.equal(getAgent("CheckEr").id, "checker");
  assert.throws(() => getAgent("nobody"), /Unknown agent role/);
});

test("capabilityLabel and rosterMarkdown expose capabilities and when-to-use", () => {
  const checker = getAgent("checker");
  assert.equal(capabilityLabel(checker), "read-only/no-web/shell");
  assert.equal(capabilityLabel(getAgent("frontend-planner")), "read-only/no-web/no-shell");
  assert.equal(capabilityLabel(getAgent("worker")), "write/no-web/shell");
  const md = rosterMarkdown({ repoRoot: path.resolve(".") });
  for (const role of listAgents()) {
    assert.ok(md.includes(`| \`${role.id}\` |`), `missing ${role.id}`);
  }
  assert.ok(md.includes("Available subagent roles"));
  assert.ok(md.includes("agents.roster.json"));
  assert.ok(md.includes("no-shell"));
});

test("validateRoster rejects missing role file, extra file and permission mismatch", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "universal-roster-"));
  try {
    fs.writeFileSync(path.join(tmp, "architect.md"), "---\nmode: subagent\npermissions:\n  - action: edit\n    resource: \"*\"\n    effect: deny\n---\nbody\n");
    const roster = {
      schemaVersion: 1,
      profile: "test",
      roles: [
        {
          id: "architect",
          mode: "subagent",
          purpose: "A sufficiently long purpose text for testing.",
          whenToUse: "A sufficiently long when-to-use text.",
          file: "agents/architect.md",
          capabilities: { write: false, web: false, shell: true },
        },
      ],
    };
    const problems = validateRoster(roster, { agentsDir: tmp });
    assert.ok(problems.some((p) => /webfetch and websearch deny/.test(p)));
    const okRoster = { ...roster, roles: [{ ...roster.roles[0], capabilities: { write: false, web: true, shell: true } }] };
    fs.writeFileSync(
      path.join(tmp, "architect.md"),
      "---\nmode: subagent\npermissions:\n  - action: edit\n    resource: \"*\"\n    effect: deny\n---\nbody\n",
    );
    assert.deepEqual(validateRoster(okRoster, { agentsDir: tmp }), []);
    fs.writeFileSync(path.join(tmp, "stray.md"), "---\nmode: subagent\n---\n");
    assert.ok(validateRoster(okRoster, { agentsDir: tmp }).some((p) => /without roster entry/.test(p)));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
