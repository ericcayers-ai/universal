#!/usr/bin/env node
// Full verification runner for the Universal repository: tests, public gate and CLI/scaffold smoke.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BIN = path.join(ROOT, "bin", "universal.mjs");

let failed = 0;

function report(name, ok, detail = "") {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` - ${detail}` : ""}`);
}

function run(command, args, options = {}) {
  return spawnSync(command, args, { cwd: ROOT, encoding: "utf8", timeout: 120000, ...options });
}

const tests = run(process.execPath, [path.join(ROOT, "scripts", "run-tests.mjs")]);
report("test suite", tests.status === 0, tests.status === 0 ? "node --test" : `exit ${tests.status}`);
if (tests.status !== 0) process.stdout.write(`${tests.stdout ?? ""}\n${tests.stderr ?? ""}`.split(/\r?\n/).slice(-25).join("\n") + "\n");

const gate = run(process.execPath, [path.join(ROOT, "scripts", "public-gate.mjs")]);
report("public gate", gate.status === 0, gate.status === 0 ? "public-gate.mjs" : `exit ${gate.status}`);
if (gate.status !== 0) process.stdout.write(`${gate.stdout ?? ""}\n${gate.stderr ?? ""}`.split(/\r?\n/).filter((line) => line.includes("FAIL ") || line.includes("FAIL:")).join("\n") + "\n");

const style = run(process.execPath, [path.join(ROOT, "scripts", "doc-style.mjs")]);
report("writing standard gate", style.status === 0, style.status === 0 ? "doc-style.mjs" : `exit ${style.status}`);
if (style.status !== 0) process.stdout.write(`${style.stdout ?? ""}\n${style.stderr ?? ""}`.split(/\r?\n/).slice(-20).join("\n") + "\n");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "universal-verify-"));
try {
  const cli = (args, options = {}) => run(process.execPath, [BIN, ...args], options);

  const doctor = cli(["doctor", "--json"]);
  let doctorOk = doctor.status === 0;
  try {
    const data = JSON.parse(doctor.stdout);
    doctorOk = doctorOk && Array.isArray(data.agents) && data.agents.length === 8;
  } catch {
    doctorOk = false;
  }
  report("cli doctor --json", doctorOk, doctorOk ? "8 agents reported" : `exit ${doctor.status}`);

  const agents = cli(["agents", "--json"]);
  let agentsOk = false;
  try {
    const data = JSON.parse(agents.stdout);
    const ids = data.roles.map((role) => role.id).sort();
    agentsOk = agents.status === 0 && ids.join(",") === "architect,checker,code-reviewer,evidence-auditor,frontend-planner,oracle,researcher,worker";
  } catch {
    agentsOk = false;
  }
  report("cli agents --json", agentsOk, agentsOk ? "8 roles listed" : `exit ${agents.status}`);

  const skillsList = cli(["skills", "list", "--json"]);
  let skillsOk = false;
  try {
    const data = JSON.parse(skillsList.stdout);
    skillsOk = skillsList.status === 0 && Array.isArray(data.skills) && data.skills.some((skill) => skill.id === "repo-builder") && data.skills.some((skill) => skill.id === "evidence-check");
  } catch {
    skillsOk = false;
  }
  report("cli skills --json", skillsOk, skillsOk ? "bundled skills listed" : `exit ${skillsList.status}`);

  const versionJson = cli(["version", "--json"]);
  let versionJsonOk = false;
  try {
    const data = JSON.parse(versionJson.stdout);
    versionJsonOk = versionJson.status === 0 && data.name === "universal-agent-workspace" && typeof data.version === "string";
  } catch {
    versionJsonOk = false;
  }
  report("cli version --json", versionJsonOk, versionJsonOk ? "name and version reported" : `exit ${versionJson.status}`);

  const layout = cli(["layout", "--json"]);
  let layoutOk = false;
  try {
    const data = JSON.parse(layout.stdout);
    layoutOk = layout.status === 0 && Array.isArray(data.entries) && Array.isArray(data.excluded) && data.excluded.length > 0;
  } catch {
    layoutOk = false;
  }
  report("cli layout --json", layoutOk, layoutOk ? "manifest exposed" : `exit ${layout.status}`);

  const fv = cli(["fallback", "validate"]);
  report("cli fallback validate", fv.status === 0 && /PASS/.test(fv.stdout), fv.status === 0 ? "starter config valid" : `exit ${fv.status}`);

  const fp = cli(["fallback", "plan", "--provider", "primary", "--model", "example/model-a", "--status", "429", "--now", "1000", "--json"]);
  let planOk = false;
  try {
    const data = JSON.parse(fp.stdout);
    planOk = fp.status === 0 && data.action === "switch" && data.target && data.target.providerID === "secondary";
  } catch {
    planOk = false;
  }
  report("cli fallback plan", planOk, planOk ? "switch predicted to secondary" : `exit ${fp.status}`);

  const ws = path.join(tmp, "workspace");
  const init = cli(["init", ws, "--profile", "opencode", "--json"]);
  let initOk = false;
  try {
    const data = JSON.parse(init.stdout);
    initOk =
      init.status === 0 &&
      fs.existsSync(path.join(ws, "agents", "agents.roster.json")) &&
      fs.existsSync(path.join(ws, "agents", "checker.md")) &&
      fs.existsSync(path.join(ws, "skills", "repo-layout", "SKILL.md")) &&
      fs.existsSync(path.join(ws, "skills", "repo-builder", "SKILL.md")) &&
      fs.existsSync(path.join(ws, "skills", "agent-docs", "references", "ste100.md")) &&
      fs.existsSync(path.join(ws, "tasks", "NOW.md"));
    if (!initOk) console.log(data);
  } catch {
    initOk = false;
  }
  report("cli init workspace (+agents +skills)", initOk, initOk ? "8 roles + roster + built-in skills" : `exit ${init.status}`);

  const home = path.join(tmp, "home");
  fs.mkdirSync(path.join(home, ".config", "opencode"), { recursive: true });
  const env = { ...process.env, HOME: home, USERPROFILE: home };
  const dry = cli(["harness", "connect", "opencode", "--workspace", ws, "--json"], { env });
  let dryOk = false;
  let plannedWrites = 0;
  try {
    const data = JSON.parse(dry.stdout);
    dryOk = dry.status === 0 && data.applied === false && data.results[0]?.roster?.count === 8;
    plannedWrites = data.results[0]?.operations?.length ?? 0;
    const wroteNothing = !fs.existsSync(path.join(home, ".config", "opencode", "AGENTS.md")) && !fs.existsSync(path.join(home, ".config", "opencode", "opencode.json"));
    dryOk = dryOk && wroteNothing;
  } catch {
    dryOk = false;
  }
  report("cli harness connect dry-run", dryOk, dryOk ? `${plannedWrites} planned operations, nothing written` : `exit ${dry.status}`);

  const repo = path.join(tmp, "repo");
  const ri = cli(["repo", "init", repo, "--name", "Verify Project", "--description", "Smoke test.", "--date", "2026-01-01", "--json"]);
  report("cli repo init", ri.status === 0 && fs.existsSync(path.join(repo, "scripts", "gate.mjs")), ri.status === 0 ? "blueprint rendered" : `exit ${ri.status}`);
  const rv = cli(["repo", "verify", repo, "--json"]);
  let rvOk = false;
  try {
    const data = JSON.parse(rv.stdout);
    rvOk = rv.status === 0 && data.ok === true;
  } catch {
    rvOk = false;
  }
  report("cli repo verify", rvOk, rvOk ? "scaffold checks pass" : `exit ${rv.status}`);
  const gg = run(process.execPath, [path.join(repo, "scripts", "gate.mjs")], { cwd: repo });
  report("generated scripts/gate.mjs", gg.status === 0 && /PASS: repository gate/.test(gg.stdout), gg.status === 0 ? "documentation + scaffold checks" : `exit ${gg.status}`);
  if (gg.status !== 0) process.stdout.write(`${gg.stdout ?? ""}\n${gg.stderr ?? ""}\n`);

  const legacy = path.join(tmp, "legacy-repo");
  fs.mkdirSync(legacy);
  fs.writeFileSync(path.join(legacy, "README.md"), "# Legacy Smoke\n\nExisting readme.\n");
  fs.writeFileSync(path.join(legacy, "package.json"), JSON.stringify({ name: "legacy-smoke", description: "Legacy smoke repo." }));
  const au = cli(["repo", "audit", legacy, "--json"]);
  let auOk = false;
  try {
    const data = JSON.parse(au.stdout);
    auOk = au.status === 1 && data.state === "existing" && data.missingFiles.includes("AGENTS.md");
  } catch {
    auOk = false;
  }
  report("cli repo audit", auOk, auOk ? "existing repo classified with gaps" : `exit ${au.status}`);
  const bd = cli(["repo", "build", legacy, "--json"]);
  let bdOk = false;
  try {
    const data = JSON.parse(bd.stdout);
    bdOk = bd.status === 0 && data.mode === "repair" && data.applied === false && !fs.existsSync(path.join(legacy, "AGENTS.md"));
  } catch {
    bdOk = false;
  }
  report("cli repo build dry-run", bdOk, bdOk ? "additive plan, nothing written" : `exit ${bd.status}`);
  const ba = cli(["repo", "build", legacy, "--apply", "--json"]);
  let baOk = false;
  try {
    const data = JSON.parse(ba.stdout);
    baOk = ba.status === 0 && data.applied === true && data.verification?.ok === true && fs.readFileSync(path.join(legacy, "README.md"), "utf8").includes("Existing readme.");
  } catch {
    baOk = false;
  }
  report("cli repo build --apply", baOk, baOk ? "existing repo adopted additively" : `exit ${ba.status}`);
  const lg = run(process.execPath, [path.join(legacy, "scripts", "gate.mjs")], { cwd: legacy });
  report("adopted repo scripts/gate.mjs", lg.status === 0 && /PASS: repository gate/.test(lg.stdout), lg.status === 0 ? "generated gates pass" : `exit ${lg.status}`);
  if (lg.status !== 0) process.stdout.write(`${lg.stdout ?? ""}\n${lg.stderr ?? ""}\n`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(failed ? `\nFAIL: ${failed} verification step(s) failed` : "\nPASS: verify");
process.exit(failed ? 1 : 0);
