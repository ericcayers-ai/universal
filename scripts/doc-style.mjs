#!/usr/bin/env node
// Simplified Technical English style gate for Markdown prose.
// Default scope: bundled skills and the writing-standard guides. Pass paths to widen or narrow it.

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { DEFAULT_STYLE_SCOPE, lintDocument, summarizeStyle } from "../src/universal/style.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_ROOT = path.resolve(HERE, "..");
const SKIP_DIRS = new Set([".git", "node_modules", "dist", "build", "coverage", ".venv", "__pycache__"]);

function walkMarkdown(target, files) {
  if (!fs.existsSync(target)) return;
  const stat = fs.statSync(target);
  if (stat.isFile()) {
    if (target.toLowerCase().endsWith(".md")) files.push(target);
    return;
  }
  if (!stat.isDirectory()) return;
  for (const entry of fs.readdirSync(target, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(target, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) walkMarkdown(full, files);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) files.push(full);
  }
}

export function runDocStyle({ root = DEFAULT_ROOT, targets = DEFAULT_STYLE_SCOPE } = {}) {
  const base = path.resolve(root);
  const files = [];
  for (const target of targets) walkMarkdown(path.isAbsolute(target) ? target : path.join(base, target), files);
  const unique = [...new Set(files)].sort();
  const findings = [];
  for (const file of unique) {
    const relative = path.relative(base, file).split(path.sep).join("/");
    findings.push(...lintDocument(fs.readFileSync(file, "utf8"), { file: relative }));
  }
  return summarizeStyle(findings, unique.length);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  let root = DEFAULT_ROOT;
  let json = false;
  const targets = [];
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--json") json = true;
    else if (arg === "--root") {
      root = path.resolve(args[index + 1] ?? ".");
      index += 1;
    } else if (!arg.startsWith("--")) targets.push(arg);
  }
  const result = runDocStyle({ root, targets: targets.length ? targets : DEFAULT_STYLE_SCOPE });
  if (json) {
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  } else {
    for (const finding of result.errors) {
      console.log(`${finding.file}:${finding.line}  ${finding.rule}  ${finding.message}`);
      console.log(`    ${finding.excerpt}`);
    }
    console.log(
      result.ok
        ? `PASS: writing standard - ${result.files} files, 0 findings`
        : `FAIL: writing standard - ${result.findings} finding(s) in ${result.files} files`,
    );
  }
  process.exit(result.ok ? 0 : 1);
}
