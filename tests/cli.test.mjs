import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BIN = path.join(ROOT, "bin", "universal.mjs");

function cli(args, options = {}) {
  return spawnSync(process.execPath, [BIN, ...args], { cwd: ROOT, encoding: "utf8", ...options });
}

test("CLI help and version exit 0", () => {
  const help = cli(["help"]);
  assert.equal(help.status, 0);
  assert.match(help.stdout, /universal \d+\.\d+\.\d+/);
  assert.match(help.stdout, /universal agents/);
  assert.match(help.stdout, /universal repo build/);
  assert.match(help.stdout, /universal style/);
  assert.match(help.stdout, /universal skills/);
  assert.match(help.stdout, /universal version \[--json\]/);
  const version = cli(["--version"]);
  assert.equal(version.status, 0);
  assert.match(version.stdout.trim(), /^\d+\.\d+\.\d+$/);
});

test("CLI version --json and skills list/show expose the bundled pack", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  const versionJson = cli(["version", "--json"]);
  assert.equal(versionJson.status, 0, versionJson.stderr);
  assert.deepEqual(JSON.parse(versionJson.stdout), { name: pkg.name, version: pkg.version });
  assert.equal(cli(["--version"]).stdout.trim(), pkg.version);
  assert.deepEqual(JSON.parse(cli(["--version", "--json"]).stdout), { name: pkg.name, version: pkg.version });
  assert.equal(cli(["version"]).stdout.trim(), pkg.version);

  const list = cli(["skills", "list", "--json"]);
  assert.equal(list.status, 0, list.stderr);
  const data = JSON.parse(list.stdout);
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "layout", "repo-layout.manifest.json"), "utf8"));
  assert.equal(data.count, manifest.bundledSkills.length);
  assert.deepEqual(data.skills.map((skill) => skill.id).sort(), manifest.bundledSkills.slice().sort());
  const builder = data.skills.find((skill) => skill.id === "repo-builder");
  assert.ok(builder.description.length > 20);
  assert.ok(builder.references.includes("references/adopting-existing-repos.md"));
  assert.equal(builder.fileCount, 2);

  const show = cli(["skills", "show", "repo-builder", "--json"]);
  assert.equal(show.status, 0, show.stderr);
  const skill = JSON.parse(show.stdout);
  assert.equal(skill.id, "repo-builder");
  assert.equal(skill.name, "repo-builder");
  assert.equal(skill.path, "skills-pack/repo-builder/SKILL.md");
  const human = cli(["skills"]);
  assert.equal(human.status, 0);
  assert.match(human.stdout, /Built-in skills/);
  assert.match(human.stdout, /repo-builder/);
  assert.match(human.stdout, /evidence-check/);
  const humanShow = cli(["skills", "show", "evidence-check"]);
  assert.equal(humanShow.status, 0);
  assert.match(humanShow.stdout, /Path: skills-pack\/evidence-check\/SKILL.md/);
  assert.equal(cli(["skills", "show", "nobody"]).status, 2);
  assert.equal(cli(["skills", "bogus"]).status, 2);
});

test("CLI agents list, show and unknown role", () => {
  const list = cli(["agents"]);
  assert.equal(list.status, 0);
  for (const id of ["architect", "checker", "code-reviewer", "evidence-auditor", "frontend-planner", "oracle", "researcher", "worker"]) {
    assert.ok(list.stdout.includes(id), `missing ${id}`);
  }
  assert.match(list.stdout, /WHEN TO USE/);
  const show = cli(["agents", "show", "checker", "--json"]);
  assert.equal(show.status, 0);
  const role = JSON.parse(show.stdout);
  assert.equal(role.id, "checker");
  assert.equal(role.capabilities.shell, true);
  assert.ok(role.modes.includes("plan-conformance"));
  const human = cli(["agents", "show", "frontend-planner"]);
  assert.equal(human.status, 0);
  assert.match(human.stdout, /Capabilities: read-only\/no-web\/no-shell/);
  const bogus = cli(["agents", "show", "nobody"]);
  assert.equal(bogus.status, 2);
  assert.match(bogus.stderr, /Unknown agent role/);
});

test("CLI layout exposes entries and exclusions", () => {
  const layout = cli(["layout", "--json"]);
  assert.equal(layout.status, 0);
  const data = JSON.parse(layout.stdout);
  assert.equal(data.name, "universal");
  assert.ok(data.entries.length >= 20);
  assert.ok(data.excluded.length >= 8);
  const text = cli(["layout"]);
  assert.equal(text.status, 0);
  assert.match(text.stdout, /Not shipped from the live workspace/);
});

test("CLI unknown command and usage errors return exit 2", () => {
  assert.equal(cli(["frobnicate"]).status, 2);
  assert.equal(cli(["repo"]).status, 2);
  assert.equal(cli(["repo", "init"]).status, 2);
  assert.equal(cli(["repo", "build"]).status, 2);
  assert.equal(cli(["fallback", "plan"]).status, 2);
  assert.equal(cli(["agents", "bogus"]).status, 2);
});

test("CLI fallback validate fails cleanly on an invalid temp config", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "universal-cli-"));
  try {
    const bad = path.join(tmp, "bad.json");
    fs.writeFileSync(bad, JSON.stringify({ schemaVersion: 2, routes: [] }));
    const result = cli(["fallback", "validate", bad]);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /FAIL/);
    const missing = cli(["fallback", "validate", path.join(tmp, "nope.json")]);
    assert.equal(missing.status, 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("CLI harness connect dry-run selects a named harness and reports roster without writing", () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "universal-cli-home-"));
  try {
    const env = { ...process.env, HOME: home, USERPROFILE: home, OPENCODE_CONFIG_DIR: path.join(home, "cfg") };
    const dry = cli(["harness", "connect", "opencode", "--json"], { env });
    assert.equal(dry.status, 0, dry.stderr);
    const data = JSON.parse(dry.stdout);
    assert.equal(data.applied, false);
    assert.equal(data.results[0].harness, "opencode");
    assert.equal(data.results[0].roster.count, 8);
    assert.equal(fs.existsSync(path.join(home, "cfg")), false);
    const applied = cli(["harness", "connect", "opencode", "--apply", "--json"], { env });
    assert.equal(applied.status, 0, applied.stderr);
    const appliedData = JSON.parse(applied.stdout);
    assert.equal(appliedData.results[0].changed > 0, true);
    assert.equal(fs.existsSync(path.join(home, "cfg", "agents.roster.json")), true);
    // second apply is idempotent for files
    const again = cli(["harness", "connect", "opencode", "--apply", "--json"], { env });
    assert.equal(again.status, 0);
    const againData = JSON.parse(again.stdout);
    assert.equal(againData.results[0].changed, 0);
    const unknown = cli(["harness", "connect", "not-a-harness"], { env });
    assert.equal(unknown.status, 2);
  } finally {
    fs.rmSync(home, { recursive: true, force: true });
  }
});

test("CLI repo init + verify in a temp dir", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "universal-cli-repo-"));
  try {
    const target = path.join(tmp, "project");
    const init = cli(["repo", "init", target, "--name", "Cli Project", "--description", "Cli test.", "--date", "2026-03-04", "--json"]);
    assert.equal(init.status, 0, init.stderr);
    const data = JSON.parse(init.stdout);
    assert.ok(data.files > 40);
    assert.ok(data.skillFiles >= 16);
    assert.ok(data.skills.includes("repo-builder"));
    assert.equal(fs.existsSync(path.join(target, "skills", "repo-builder", "SKILL.md")), true);
    const verify = cli(["repo", "verify", target, "--json"]);
    assert.equal(verify.status, 0, verify.stdout);
    assert.equal(JSON.parse(verify.stdout).ok, true);
    const again = cli(["repo", "init", target, "--name", "Cli Project"]);
    assert.equal(again.status, 1);
    assert.match(again.stderr, /not empty/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("CLI repo audit and build create or repair repositories additively", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "universal-cli-build-"));
  try {
    const legacy = path.join(tmp, "legacy");
    fs.mkdirSync(legacy);
    const readme = "# Legacy App\n\nOriginal readme.\n";
    fs.writeFileSync(path.join(legacy, "README.md"), readme);
    fs.writeFileSync(path.join(legacy, "package.json"), JSON.stringify({ name: "legacy-app", description: "Legacy description." }));

    const audit = cli(["repo", "audit", legacy, "--json"]);
    assert.equal(audit.status, 1, audit.stderr);
    const auditData = JSON.parse(audit.stdout);
    assert.equal(auditData.state, "existing");
    assert.ok(auditData.missingFiles.includes("AGENTS.md"));

    const dry = cli(["repo", "build", legacy, "--json"]);
    assert.equal(dry.status, 0, dry.stderr);
    const dryData = JSON.parse(dry.stdout);
    assert.equal(dryData.mode, "repair");
    assert.equal(dryData.applied, false);
    assert.equal(fs.existsSync(path.join(legacy, "AGENTS.md")), false);

    const apply = cli(["repo", "build", legacy, "--apply", "--json"]);
    assert.equal(apply.status, 0, apply.stderr);
    const applyData = JSON.parse(apply.stdout);
    assert.equal(applyData.applied, true);
    assert.equal(applyData.verification.ok, true);
    assert.equal(fs.readFileSync(path.join(legacy, "README.md"), "utf8"), readme);
    assert.equal(fs.existsSync(path.join(legacy, "skills", "repo-builder", "SKILL.md")), true);

    const after = cli(["repo", "audit", legacy, "--json"]);
    assert.equal(after.status, 0, after.stderr);
    assert.equal(JSON.parse(after.stdout).state, "compliant");

    const fresh = path.join(tmp, "fresh");
    const created = cli(["repo", "build", fresh, "--name", "Fresh CLI", "--description", "Created by CLI.", "--apply", "--json"]);
    assert.equal(created.status, 0, created.stderr);
    const createdData = JSON.parse(created.stdout);
    assert.equal(createdData.mode, "create");
    assert.equal(createdData.verification.ok, true);
    const human = cli(["repo", "audit", fresh]);
    assert.equal(human.status, 0);
    assert.match(human.stdout, /State: compliant/);

    const dryHuman = cli(["repo", "build", path.join(tmp, "planned"), "--name", "Planned"]);
    assert.equal(dryHuman.status, 0, dryHuman.stderr);
    assert.match(dryHuman.stdout, /Dry run/);
    assert.equal(fs.existsSync(path.join(tmp, "planned")), false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
