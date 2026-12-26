#!/usr/bin/env node
// Cross-platform test runner: collects tests/*.test.mjs and runs node --test with explicit paths.

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(ROOT, "tests");
const files = fs.existsSync(dir)
  ? fs.readdirSync(dir).filter((name) => name.endsWith(".test.mjs")).sort().map((name) => path.join(dir, name))
  : [];
if (files.length === 0) {
  console.error("No tests/*.test.mjs files found");
  process.exit(1);
}
const result = spawnSync(process.execPath, ["--test", ...files], { cwd: ROOT, stdio: "inherit" });
process.exit(result.status ?? 1);
