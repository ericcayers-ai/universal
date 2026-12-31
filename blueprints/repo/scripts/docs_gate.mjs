#!/usr/bin/env node
// Deterministic, offline documentation gate for this repository.
// Checks: numbered specs are indexed, local Markdown links resolve, no unresolved
// template tokens or personal absolute paths remain, and key files exist.

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKIP_DIRS = new Set([".git", "node_modules", "dist", "build", "coverage", ".venv"]);
const TEXT_EXT = new Set([
  ".md", ".mjs", ".js", ".ts", ".tsx", ".jsx", ".json", ".jsonc", ".yaml", ".yml",
  ".txt", ".toml", ".py", ".rs", ".go", ".java", ".kt", ".cs", ".c", ".cpp", ".h",
  ".rb", ".sh", ".ps1", ".html", ".css", ".sql", ".svg",
]);
const TOKEN_RE = /(?<!\$)\{\{\s*[a-zA-Z0-9_]+\s*\}\}/;
const PERSONAL_RE = /(?:[A-Za-z]:[\\/]Users[\\/][^\\/\s"'`]+|\/Users\/[^/\s"'`]+|\/home\/[^/\s"'`]+)/;

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) walk(full, files);
    else if (entry.isFile()) files.push(full);
  }
  return files;
}

function rel(file) {
  return path.relative(ROOT, file).split(path.sep).join("/");
}

function stripCode(markdown) {
  const out = [];
  let fenced = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) {
      fenced = !fenced;
      continue;
    }
    if (!fenced) out.push(line.replace(/`+[^`]*`+/g, ""));
  }
  return out.join("\n");
}

function localLinks(markdown) {
  const links = [];
  const re = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  const text = stripCode(markdown);
  let match;
  while ((match = re.exec(text))) {
    let target = match[1].trim().replace(/^<|>$/g, "");
    if (!target || target.startsWith("#")) continue;
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(target)) continue;
    if (target.includes("{{") || target.includes("}}")) continue;
    target = target.split("#")[0].split("?")[0];
    if (!target) continue;
    try {
      target = decodeURIComponent(target);
    } catch {
      // keep raw
    }
    links.push(target);
  }
  return links;
}

const all = walk(ROOT);
const md = all.filter((file) => file.endsWith(".md"));
const text = all.filter((file) => {
  const base = path.basename(file);
  if (base.startsWith(".env")) return false;
  return TEXT_EXT.has(path.extname(file).toLowerCase());
});

const checks = [];
function add(name, ok, detail = "") {
  checks.push({ name, ok: Boolean(ok), detail });
}

const specFiles = all
  .map(rel)
  .filter((file) => /^docs\/\d{2}-[^/]+\.md$/.test(file));
const indexFile = path.join(ROOT, "docs", "SPEC-INDEX.md");
const indexText = fs.existsSync(indexFile) ? fs.readFileSync(indexFile, "utf8") : "";
const unindexed = specFiles.filter((file) => !indexText.includes(path.basename(file)));
add("numbered specs are indexed", specFiles.length > 0 && unindexed.length === 0, unindexed.length ? `missing from SPEC-INDEX.md: ${unindexed.join(", ")}` : `${specFiles.length} specs`);

const broken = [];
for (const file of md) {
  const content = fs.readFileSync(file, "utf8");
  for (const link of localLinks(content)) {
    if (/^[a-zA-Z]:[\\/]/.test(link) || link.startsWith("/")) continue;
    const target = path.resolve(path.dirname(file), link);
    if (!fs.existsSync(target)) broken.push(`${rel(file)} -> ${link}`);
  }
}
add("local Markdown links resolve", broken.length === 0, broken.length ? broken.slice(0, 10).join("; ") : `${md.length} Markdown files`);

const tokenHits = [];
const personalHits = [];
for (const file of text) {
  const raw = fs.readFileSync(file, "utf8");
  const content = file.endsWith(".md") ? stripCode(raw) : raw;
  if (TOKEN_RE.test(content)) tokenHits.push(rel(file));
  if (PERSONAL_RE.test(raw)) personalHits.push(rel(file));
}
add("no unresolved template tokens", tokenHits.length === 0, tokenHits.length ? tokenHits.slice(0, 10).join(", ") : "0 files");
add("no personal absolute paths", personalHits.length === 0, personalHits.length ? personalHits.slice(0, 10).join(", ") : "0 files");

const required = ["README.md", "AGENTS.md", "docs/SPEC-INDEX.md", "docs/DOCS-PROTOCOL.md", "docs/WRITING-STANDARD.md", "tasks/NOW.md"];
const missing = required.filter((file) => !fs.existsSync(path.join(ROOT, file)));
add("core documents exist", missing.length === 0, missing.length ? `missing: ${missing.join(", ")}` : `${required.length} files`);

let failed = 0;
for (const check of checks) {
  if (!check.ok) failed += 1;
  console.log(`${check.ok ? "PASS" : "FAIL"}  ${check.name}${check.detail ? ` - ${check.detail}` : ""}`);
}
console.log(failed ? `\nFAIL: ${failed} documentation check(s) failed` : "\nPASS: documentation gate");
process.exit(failed ? 1 : 0);
