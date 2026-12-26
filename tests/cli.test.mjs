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
  const version = cli(["--version"]);
  assert.equal(version.status, 0);
  assert.match(version.stdout.trim(), /^\d+\.\d+\.\d+$/);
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
    assert.ok(data.skillFiles >= 5);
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
