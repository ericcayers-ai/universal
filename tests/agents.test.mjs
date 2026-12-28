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
  permissionsForFile,
  rosterMarkdown,
  validateRoster,
} from "../src/universal/agents.mjs";

const ROLE_DIR = path.resolve("profiles", "opencode", "agents");
const SECRET_GLOBS = [".env", ".env.*", "*auth.json", "*.pem", "*.key", "*/.ssh/*", "*id_rsa*", "*id_ed25519*"];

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
    const fm = (extra = "") =>
      "---\nmode: subagent\npermissions:\n  - action: edit\n    resource: \"*\"\n    effect: deny\n" + extra + "---\nbody\n";
    const secretFm =
      SECRET_GLOBS.map((glob) => `  - action: read\n    resource: "${glob}"\n    effect: deny\n`).join("") +
      "  - action: read\n    resource: \"*.env.example\"\n    effect: allow\n";
    fs.writeFileSync(path.join(tmp, "architect.md"), fm(), "utf8");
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
    const missingSecrets = validateRoster(okRoster, { agentsDir: tmp });
    assert.ok(missingSecrets.some((p) => /missing secret-file read deny \.env/.test(p)));
    assert.ok(missingSecrets.some((p) => /missing secret-file read deny \*\/\.ssh\/\*/.test(p)));
    const noSsh = secretFm.replace(`  - action: read\n    resource: "*/.ssh/*"\n    effect: deny\n`, "");
    fs.writeFileSync(path.join(tmp, "architect.md"), fm(noSsh), "utf8");
    assert.ok(validateRoster(okRoster, { agentsDir: tmp }).some((p) => /missing secret-file read deny \*\/\.ssh\/\*/.test(p)));
    const noAllow = secretFm.replace(`  - action: read\n    resource: "*.env.example"\n    effect: allow\n`, "");
    fs.writeFileSync(path.join(tmp, "architect.md"), fm(noAllow), "utf8");
    assert.ok(validateRoster(okRoster, { agentsDir: tmp }).some((p) => /missing read allow \*\.env\.example/.test(p)));
    fs.writeFileSync(path.join(tmp, "architect.md"), fm(secretFm), "utf8");
    assert.deepEqual(validateRoster(okRoster, { agentsDir: tmp }), []);
    const webDenyFm =
      secretFm +
      "  - action: webfetch\n    resource: \"*\"\n    effect: deny\n  - action: websearch\n    resource: \"*\"\n    effect: deny\n";
    fs.writeFileSync(path.join(tmp, "architect.md"), fm(webDenyFm), "utf8");
    assert.ok(validateRoster(okRoster, { agentsDir: tmp }).some((p) => /web=true conflicts with web deny/.test(p)));

    const editOverride = secretFm + "  - action: edit\n    resource: \"*\"\n    effect: allow\n";
    fs.writeFileSync(path.join(tmp, "architect.md"), fm(editOverride), "utf8");
    assert.ok(validateRoster(okRoster, { agentsDir: tmp }).some((p) => /conflicting allow not permitted for edit/.test(p)));

    const bogusEffect = secretFm.replace("    effect: deny\n", "    effect: bogus-effect\n");
    fs.writeFileSync(path.join(tmp, "architect.md"), fm(bogusEffect), "utf8");
    assert.ok(validateRoster(okRoster, { agentsDir: tmp }).some((p) => /invalid permission entry/.test(p)));

    const allowFirst =
      "  - action: read\n    resource: \"*.env.example\"\n    effect: allow\n" +
      SECRET_GLOBS.map((glob) => `  - action: read\n    resource: "${glob}"\n    effect: deny\n`).join("");
    fs.writeFileSync(path.join(tmp, "architect.md"), fm(allowFirst), "utf8");
    assert.ok(validateRoster(okRoster, { agentsDir: tmp }).some((p) => /allow must come after all read denies/.test(p)));

    const bodyInjected =
      fm(secretFm) + "  - action: edit\n    resource: \"*\"\n    effect: allow\n";
    fs.writeFileSync(path.join(tmp, "architect.md"), bodyInjected, "utf8");
    assert.deepEqual(validateRoster(okRoster, { agentsDir: tmp }), []);
    assert.equal(
      permissionsForFile(path.join(tmp, "architect.md")).some((entry) => entry.action === "edit" && entry.effect === "allow"),
      false,
    );
    fs.writeFileSync(path.join(tmp, "architect.md"), fm(secretFm), "utf8");
    fs.writeFileSync(path.join(tmp, "stray.md"), "---\nmode: subagent\n---\n");
    assert.ok(validateRoster(okRoster, { agentsDir: tmp }).some((p) => /without roster entry/.test(p)));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("opencode template stays schema-shaped with secret denies, allow and no model pins", () => {
  const template = JSON.parse(fs.readFileSync(path.join("profiles", "opencode", "opencode.template.json"), "utf8"));
  assert.equal(template.$schema, "https://opencode.ai/config.json");
  assert.equal(template.default_agent, "build");
  assert.deepEqual(template.tool_output, { max_lines: 400, max_bytes: 12000 });
  assert.equal(template.model, undefined);
  assert.equal(Array.isArray(template.permissions), true);
  for (const glob of SECRET_GLOBS) {
    assert.equal(
      template.permissions.some((entry) => entry.action === "read" && entry.resource === glob && entry.effect === "deny"),
      true,
      `template must deny read ${glob}`,
    );
  }
  const reads = template.permissions.filter((entry) => entry.action === "read");
  assert.equal(reads[reads.length - 1].effect, "allow");
  assert.equal(reads[reads.length - 1].resource, "*.env.example");
  assert.ok(template.permissions.some((entry) => entry.action === "external_directory" && entry.effect === "ask"));
});

test("every shipped role denies edit where read-only and every secret-file read glob", () => {
  const roster = loadRoster();
  assert.deepEqual(validateRoster(roster), []);
  for (const role of roster.roles) {
    const permissions = permissionsForFile(path.join(ROLE_DIR, `${role.id}.md`));
    const denied = (action, resource) =>
      permissions.some((entry) => entry.action === action && entry.effect === "deny" && entry.resource === resource);
    const allowed = (action, resource) =>
      permissions.some((entry) => entry.action === action && entry.effect === "allow" && entry.resource === resource);
    if (role.capabilities.write === false) {
      assert.equal(denied("edit", "*"), true, `${role.id} must deny edit`);
    }
    for (const glob of SECRET_GLOBS) {
      assert.equal(denied("read", glob), true, `${role.id} must deny read ${glob}`);
    }
    assert.equal(allowed("read", "*.env.example"), true, `${role.id} must allow read *.env.example`);
    if (role.capabilities.web === false) {
      assert.equal(denied("webfetch", "*"), true, `${role.id} must deny webfetch`);
      assert.equal(denied("websearch", "*"), true, `${role.id} must deny websearch`);
    }
    if (role.capabilities.shell === false) {
      assert.equal(denied("shell", "*"), true, `${role.id} must deny shell`);
    }
    assert.equal(denied("question", "*"), true, `${role.id} must deny question`);
    assert.equal(denied("subagent", "*"), true, `${role.id} must deny subagent`);
  }
  assert.equal(roster.roles.filter((role) => role.capabilities.write === false).length, 7);
});
