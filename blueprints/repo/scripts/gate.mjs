#!/usr/bin/env node
// Repository gate. Runs the documentation gate and scaffold checks now; add the
// project's real lint, typecheck, test, build and security commands as they exist.
// Every check prints one PASS/FAIL line and the process exits non-zero on failure.

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function run(label, command, args, options = {}) {
  const result = spawnSync(command, args, { cwd: ROOT, encoding: "utf8", ...options });
  const ok = result.status === 0;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${ok ? "" : ` (exit ${result.status})`}`);
  if (!ok) {
    const tail = `${result.stdout ?? ""}\n${result.stderr ?? ""}`.trim().split(/\r?\n/).slice(-12).join("\n");
    if (tail) console.log(tail.replace(/^/gm, "      "));
  }
  return ok;
}

let failed = 0;
const docs = run("documentation gate", process.execPath, ["scripts/docs_gate.mjs"]);
if (!docs) failed += 1;

const required = [
  "README.md",
  "AGENTS.md",
  "CLAUDE.md",
  "DESIGN.md",
  "PRODUCT.md",
  "ASSETS_MANIFEST.md",
  "ROADMAP.md",
  "docs/SPEC-INDEX.md",
  "docs/STATUS.md",
  "tasks/NOW.md",
  ".github/workflows/ci.yml",
];
const missing = required.filter((file) => !fs.existsSync(path.join(ROOT, file)));
if (missing.length) {
  failed += 1;
  console.log(`FAIL  required repository files - missing: ${missing.join(", ")}`);
} else {
  console.log(`PASS  required repository files - ${required.length} files`);
}

const worklist = path.join(ROOT, "tasks", "NOW.md");
const worklistOk = fs.existsSync(worklist) && fs.readFileSync(worklist, "utf8").trim().length > 20;
console.log(`${worklistOk ? "PASS" : "FAIL"}  live worklist is populated`);
if (!worklistOk) failed += 1;

// PROJECT CHECKS: add steps here as real commands land, for example:
// if (!run("unit tests", "npm", ["test"])) failed += 1;
// if (!run("typecheck", "npm", ["run", "typecheck"])) failed += 1;
// if (!run("lint", "npm", ["run", "lint"])) failed += 1;

console.log(failed ? `\nFAIL: ${failed} check(s) failed` : "\nPASS: repository gate");
process.exit(failed ? 1 : 0);
