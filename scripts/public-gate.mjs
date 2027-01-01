#!/usr/bin/env node
// Public hygiene, licence, secret and consistency gate for the Universal repository.
// Exports runPublicGate({ root }) so tests can prove it fails on planted defects.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { validateRoster } from "../src/universal/agents.mjs";
import { checkMarkdownLinks, stripCodeBlocks } from "../src/universal/markdown.mjs";
import { repoPath } from "../src/universal/manifest.mjs";
import { runDocStyle } from "./doc-style.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = path.resolve(HERE, "..");
const SKIP_DIRS = new Set([".git", "node_modules", ".handoff", "coverage", "dist", "build", ".venv", "__pycache__"]);

const REQUIRED_FILES = [
  "README.md",
  "LICENSE",
  "CONTRIBUTING.md",
  "SECURITY.md",
  "CODE_OF_CONDUCT.md",
  "CHANGELOG.md",
  "AGENTS.md",
  "CLAUDE.md",
  "ROADMAP.md",
  "package.json",
  ".gitignore",
  ".editorconfig",
  ".gitattributes",
  ".env.example",
  ".github/workflows/ci.yml",
  ".github/workflows/docs.yml",
  "docs/SPEC-INDEX.md",
  "docs/STATUS.md",
  "docs/SELF-GOVERNANCE.md",
  "docs/INSTALL-PROMPT.md",
  "docs/VERIFICATION.md",
  "docs/TECHNICAL-ARCHITECTURE.md",
  "docs/CLI.md",
  "docs/UNIVERSAL-LAYOUT.md",
  "docs/REPO-LAYOUT.md",
  "docs/SKILLS-PACK.md",
  "docs/WRITING-STANDARD.md",
  "docs/HARNESS-ADAPTERS.md",
  "docs/AGENT-ROSTER.md",
  "docs/EXTENSIONS.md",
  "docs/MODEL-ROUTING.md",
  "docs/MODEL-PRESETS.md",
  "docs/PLAYBOOKS.md",
  "docs/PLAN-QUALITY-CONTRACT.md",
  "docs/STYLE-MOVEMENTS.md",
  "docs/MOBILE-AND-MEDIA-ERGONOMICS.md",
  "docs/WEB-COMPLIANCE-CHECKLIST.md",
  "docs/PUBLIC-RELEASE.md",
  "docs/WORKSPACE-PROVENANCE.md",
  "docs/DOCS-PROTOCOL.md",
  "docs/decisions/README.md",
  "docs/evidence/README.md",
  "docs/templates/pre-ship-review.md",
  "layout/universal.manifest.json",
  "layout/repo-layout.manifest.json",
  "profiles/model-presets.json",
  "profiles/opencode/AGENTS.md",
  "profiles/opencode/agents.roster.json",
  "profiles/opencode/model-fallback.json",
  "profiles/opencode/plugins/model-fallback.ts",
  "profiles/opencode/plugins/model-fallback-core.mjs",
  "profiles/opencode/plugins/circuit-breaker.ts",
  "profiles/opencode/plugins/circuit-breaker-core.mjs",
  "profiles/opencode/opencode.template.json",
  "skills-pack/repo-layout/SKILL.md",
  "skills-pack/repo-layout/references/layout.md",
  "skills-pack/repo-layout/references/docs-system.md",
  "skills-pack/repo-layout/references/verification.md",
  "skills-pack/repo-layout/references/workflows.md",
  "playbooks/README.md",
  "playbooks/EXECUTION-PROTOCOL.md",
  "playbooks/HARNESS-OPTIMIZATION.md",
  "playbooks/PRODUCT-UX-OVERHAUL.md",
  "playbooks/FRONTEND-OVERHAUL.md",
  "playbooks/ASSET-CATALOG.md",
  "scripts/public-gate.mjs",
  "scripts/doc-style.mjs",
  "scripts/plan-gate.mjs",
  "scripts/verify.mjs",
  "scripts/resync-audit.mjs",
  "scripts/run-tests.mjs",
  "tasks/NOW.md",
  "assets/logo.svg",
  "assets/banner-dark.svg",
  "assets/banner-light.svg",
  "assets/architecture-dark.svg",
  "assets/architecture-light.svg",
];

const SECRET_PATTERNS = [
  { name: "private key", re: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/ },
  { name: "AWS access key", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "GitHub token", re: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/ },
  { name: "GitLab token", re: /\bglpat-[A-Za-z0-9_-]{20,}\b/ },
  { name: "npm token", re: /\bnpm_[A-Za-z0-9]{30,}\b/ },
  { name: "Google API key", re: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { name: "OpenAI/Anthropic-style key", re: /\bsk-[A-Za-z0-9_-]{20,}\b/ },
  { name: "Slack token", re: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/ },
  { name: "JWT token", re: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/ },
  { name: "credentialed URL", re: /\b(?:postgres|postgresql|mysql|mongodb|redis):\/\/[^:\s/]+:[^@\s]+@/i },
  { name: "assigned secret literal", re: /\b(?:api[_-]?key|secret|password|token)\s*[:=]\s*["']?[A-Za-z0-9_\-./+]{16,}["']?/i },
];

const SENSITIVE_FILENAME_RE = /^(?:\.env(?!\.example$)(?:\..+)?|id_rsa(?:\..*)?|id_ed25519(?:\..*)?|.*auth\.json|.*\.pem|.*\.key)$/i;

const PERSONAL_PATH_PATTERNS = [
  { name: "Windows user path", re: /[A-Za-z]:[\\/]Users[\\/][^\\/\s"'`]+/ },
  { name: "POSIX user path", re: /(?:^|[^A-Za-z0-9_])\/Users\/[^/\s"'`]+/ },
  { name: "Linux home path", re: /(?:^|[^A-Za-z0-9_])\/home\/[^/\s"'`]+/ },
];

const BANNED_PROJECT_ID_SALT = "universal-public-gate-v1:";
const BANNED_PROJECT_ID_HASHES = new Set([
  "f525f75e29890cf77f16521dd3c0b26c8b2b517dbf85c5da53bf02793da7da10",
  "460307761cfc7018673687345aed58e1701a8554d2c584fd81895819a5e1ecfe",
  "f135e3283343173970322cb050408495abdcb2fd1d9b15aab0d71d783e13a166",
  "f52acd39a9fc510abd6705bd2aa627ce564845d7275732ddad2563489e40ad5b",
  "4f8642ce33b1f2f154f56e368e0e385be6c20d0da5a407b5cc3743550b31e179",
  "40abace2e5801346f30d1ca5308fb9c28ee9feacb3aa19bba97d36f6a263b333",
  "55a05188d39b019dc1eb42dc8ec0314da18d8257afdecc4f9be0f2f6adb1ba0a",
  "87714edf3cb5e7ec7456d6d7a5514285e869cb5a876858a11736f8b4fbaa5e1a",
]);

export function hashProjectId(token) {
  return crypto.createHash("sha256").update(BANNED_PROJECT_ID_SALT + token).digest("hex");
}

function containsBannedProjectId(content, hashSet) {
  const words = content.match(/[A-Za-z0-9_]+(?:-[A-Za-z0-9_]+)*/g) ?? [];
  for (const word of words) {
    if (hashSet.has(hashProjectId(word))) return true;
    if (word.includes("-")) {
      for (const part of word.split("-")) {
        if (part && hashSet.has(hashProjectId(part))) return true;
      }
    }
  }
  return false;
}
const THIRD_PARTY_SKILL_IDS = /\b(?:superpowers|gstack|pstack|mstack|ECC|mattpocock|addyosmani|agent-skills|ui-skills|hallmark|humanizer|impeccable|unslop|taste-skill|emilkowalski)\b/i;
const MASKED_PLACEHOLDER = /\bPII\b\s+type\s*=/;
const PLACEHOLDER_PREFIX = "<" + "PII";
const MAX_FILE_BYTES = 1_500_000;

function walk(root) {
  const files = [];
  function visit(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (SKIP_DIRS.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) visit(full);
      else if (entry.isFile()) files.push(full);
    }
  }
  if (fs.existsSync(root)) visit(root);
  return files;
}

function isText(file) {
  const ext = path.extname(file).toLowerCase();
  const base = path.basename(file);
  return (
    [
      ".md", ".mjs", ".js", ".ts", ".tsx", ".jsx", ".json", ".jsonc", ".yml", ".yaml",
      ".txt", ".example", ".svg", ".py", ".sh", ".ps1", ".css", ".html", ".toml", ".sql", "",
    ].includes(ext) ||
    base.startsWith(".git") ||
    base === "LICENSE"
  );
}

function parseCapabilityTable(content) {
  const lines = String(content).split(/\r?\n/);
  let inTable = false;
  let capIndex = -1;
  let idIndex = 0;
  const ids = [];
  const capsById = new Map();
  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed.startsWith("|")) {
      if (inTable) break;
      continue;
    }
    const cells = trimmed
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim());
    if (!inTable) {
      const idIdx = cells.findIndex((cell) => /^Id$/.test(cell));
      const capIdx = cells.findIndex((cell) => /^Capabilities$/i.test(cell));
      if (idIdx !== -1 && capIdx !== -1) {
        inTable = true;
        capIndex = capIdx;
        idIndex = idIdx;
      }
      continue;
    }
    const idMatch = /^`([a-z][a-z0-9-]*)`$/.exec(cells[idIndex] ?? "");
    if (!idMatch) continue;
    ids.push(idMatch[1]);
    const capCell = cells[capIndex] ?? "";
    const tokens = capCell
      .replace(/\([^)]*\)/g, "")
      .split(/[\/,]/)
      .map((token) => token.trim())
      .filter(Boolean);
    capsById.set(idMatch[1], tokens);
  }
  return { ids, capsById };
}

export function runPublicGate({ root = DEFAULT_ROOT, extraBannedHashes = [] } = {}) {
  const repoRoot = path.resolve(root);
  const bannedHashSet = extraBannedHashes.length ? new Set([...BANNED_PROJECT_ID_HASHES, ...extraBannedHashes]) : BANNED_PROJECT_ID_HASHES;
  const checks = [];
  const add = (name, ok, detail = "") => checks.push({ name, ok: Boolean(ok), detail });
  const rel = (file) => path.relative(repoRoot, file).split(path.sep).join("/");

  const missing = REQUIRED_FILES.filter((file) => !fs.existsSync(path.join(repoRoot, file)));
  add("required public files present", missing.length === 0, missing.length ? `missing: ${missing.join(", ")}` : `${REQUIRED_FILES.length} files`);
  if (!fs.existsSync(path.join(repoRoot, "README.md"))) {
    return { ok: false, checks, violations: checks.filter((c) => !c.ok) };
  }

  const files = walk(repoRoot);
  const textFiles = files.filter(isText);
  const issues = { secrets: [], personal: [], placeholder: [], size: [], banned: [], vendor: [] };

  const allowedExtensions = new Set([".md", ".mjs", ".js", ".json", ".ts", ".yml", ".yaml", ".txt", ".svg", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".ico", ".pdf", ".example"]);
  for (const file of files) {
    const relative = rel(file);
    const stat = fs.statSync(file);
    const base = path.basename(file);
    if (SENSITIVE_FILENAME_RE.test(base)) issues.secrets.push(`${relative}: sensitive filename`);
    if (stat.size > MAX_FILE_BYTES) issues.size.push(`${relative} (${stat.size} bytes)`);
    if (base === "LICENSE" || base.startsWith(".git")) continue;
    const ext = path.extname(base).toLowerCase();
    if (stat.size > 50000 && !isText(file)) issues.size.push(`${relative} (binary ${stat.size} bytes)`);
    if (ext && !allowedExtensions.has(ext) && !isText(file)) issues.banned.push(`unexpected binary: ${relative}`);
  }

  const license = fs.readFileSync(path.join(repoRoot, "LICENSE"), "utf8");
  add("MIT licence present", /MIT License/.test(license) && /Universal contributors/.test(license), "LICENSE");

  for (const file of textFiles) {
    const relative = rel(file);
    const content = fs.readFileSync(file, "utf8");
    for (const pattern of SECRET_PATTERNS) {
      if (pattern.re.test(content)) issues.secrets.push(`${relative}: ${pattern.name}`);
    }
    for (const pattern of PERSONAL_PATH_PATTERNS) {
      if (pattern.re.test(content)) issues.personal.push(`${relative}: ${pattern.name}`);
    }
    if (MASKED_PLACEHOLDER.test(content) || content.includes(PLACEHOLDER_PREFIX)) issues.placeholder.push(relative);
    const isTemplate = relative.startsWith("blueprints/");
    const proseForTokens = /\.md$/.test(relative) ? stripCodeBlocks(content).replace(/`+[^`]*`+/g, "") : content;
    if (!isTemplate && !relative.startsWith("tests/") && /\{\{\s*[a-zA-Z0-9_]+\s*\}\}/.test(proseForTokens)) {
      issues.placeholder.push(`${relative}: unresolved template token`);
    }
    if (!relative.startsWith("tests/") && relative !== "scripts/public-gate.mjs" && containsBannedProjectId(content, bannedHashSet)) {
      issues.banned.push(`${relative}: project-specific identifier`);
    }
    const skipThirdPartyCheck =
      relative.startsWith("tests/") ||
      relative.startsWith("docs/research/") ||
      relative === "scripts/public-gate.mjs";
    if (!skipThirdPartyCheck && THIRD_PARTY_SKILL_IDS.test(content)) {
      issues.banned.push(`${relative}: third-party skill name`);
    }
  }

  add("no secret-like literals", issues.secrets.length === 0, issues.secrets.slice(0, 8).join("; ") || `${textFiles.length} text files`);
  add("no personal absolute paths", issues.personal.length === 0, issues.personal.slice(0, 8).join("; ") || "0 hits");
  add("no placeholder or template tokens outside blueprints", issues.placeholder.length === 0, issues.placeholder.slice(0, 8).join("; ") || "0 hits");
  add("no oversized or unexpected binaries", issues.size.length === 0 && issues.banned.filter((b) => b.startsWith("unexpected binary")).length === 0, [...issues.size, ...issues.banned.filter((b) => b.startsWith("unexpected binary"))].slice(0, 8).join("; ") || "clean");
  add("no project-specific or third-party identifiers", issues.banned.length === 0, issues.banned.slice(0, 8).join("; ") || "clean");

  const mdFiles = files.map(rel).filter((file) => file.endsWith(".md"));
  const broken = checkMarkdownLinks(repoRoot, mdFiles);
  add("local Markdown links resolve", broken.length === 0, broken.length ? broken.slice(0, 8).map((item) => `${item.file} -> ${item.link}`).join("; ") : `${mdFiles.length} files`);

  let skillsOk = false;
  let skillsDetail = "";
  try {
    const repoManifest = JSON.parse(fs.readFileSync(path.join(repoRoot, "layout/repo-layout.manifest.json"), "utf8"));
    const expectedSkills = [...new Set(Array.isArray(repoManifest.bundledSkills) ? repoManifest.bundledSkills : [])].sort();
    const packDir = path.join(repoRoot, "skills-pack");
    const skillDirs = fs.existsSync(packDir)
      ? fs.readdirSync(packDir, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort()
      : [];
    const extra = skillDirs.filter((id) => !expectedSkills.includes(id));
    const missing = expectedSkills.filter((id) => !skillDirs.includes(id));
    const badFrontmatter = [];
    for (const id of expectedSkills) {
      const skillFile = path.join(packDir, id, "SKILL.md");
      if (!fs.existsSync(skillFile)) {
        badFrontmatter.push(`${id}: missing SKILL.md`);
        continue;
      }
      const text = fs.readFileSync(skillFile, "utf8");
      const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
      const nameMatch = frontmatter ? /^name:\s*["']?([^"'\r\n]+)["']?\s*$/m.exec(frontmatter[1]) : null;
      if (!nameMatch || nameMatch[1].trim() !== id) badFrontmatter.push(`${id}: frontmatter name mismatch`);
    }
    skillsOk = expectedSkills.length > 0 && extra.length === 0 && missing.length === 0 && badFrontmatter.length === 0;
    skillsDetail = skillsOk
      ? `${expectedSkills.length} manifest-approved original skills`
      : [...extra.map((id) => `unapproved: ${id}`), ...missing.map((id) => `missing: ${id}`), ...badFrontmatter].join("; ");
  } catch (error) {
    skillsDetail = error.message;
  }
  add("only manifest-approved original skills are bundled", skillsOk, skillsDetail);

  let rosterOk = false;
  let rosterDetail = "";
  try {
    const roster = JSON.parse(fs.readFileSync(path.join(repoRoot, "profiles", "opencode", "agents.roster.json"), "utf8"));
    const agentsDir = path.join(repoRoot, "profiles", "opencode", "agents");
    const problems = validateRoster(roster, { agentsDir });
    const ids = roster.roles.map((role) => role.id);
    const profileAgents = fs.readFileSync(path.join(repoRoot, "profiles/opencode/AGENTS.md"), "utf8");
    const rosterDoc = fs.readFileSync(path.join(repoRoot, "docs/AGENT-ROSTER.md"), "utf8");
    const profileTable = parseCapabilityTable(profileAgents);
    const rosterTable = parseCapabilityTable(rosterDoc);
    const expected = ["architect", "checker", "code-reviewer", "evidence-auditor", "frontend-planner", "oracle", "researcher", "worker"];
    const issues = [];
    const rosterIds = ids.slice().sort();
    if (rosterIds.join(",") !== expected.slice().sort().join(",")) {
      issues.push(`roster ids must be exactly the eight expected roles (got ${rosterIds.join(",") || "none"})`);
    }
    for (const [label, table] of [
      ["profile AGENTS.md", profileTable],
      ["AGENT-ROSTER.md", rosterTable],
    ]) {
      const tableIds = table.ids.slice().sort();
      if (tableIds.join(",") !== expected.slice().sort().join(",")) {
        issues.push(`${label} role ids mismatch (got ${tableIds.join(",") || "none"})`);
      }
    }
    for (const role of roster.roles) {
      const expectedCaps = [
        role.capabilities.write ? "write" : "read-only",
        role.capabilities.web ? "web" : "no-web",
        role.capabilities.shell ? "shell" : "no-shell",
      ];
      for (const [label, table] of [
        ["profile AGENTS.md", profileTable],
        ["AGENT-ROSTER.md", rosterTable],
      ]) {
        const actual = table.capsById.get(role.id) ?? [];
        const matches = actual.length === expectedCaps.length && expectedCaps.every((token) => actual.includes(token));
        if (!matches) issues.push(`${label} ${role.id} capabilities mismatch (got ${actual.join(",") || "none"}; expected ${expectedCaps.join(",")})`);
      }
    }
    rosterOk = problems.length === 0 && issues.length === 0;
    rosterDetail = [...problems, ...issues].join("; ") || `${ids.length} roles validated against role files and exact table capabilities`;
  } catch (error) {
    rosterDetail = error.message;
  }
  add("agent roster valid and exposed in docs", rosterOk, rosterDetail);

  const promptPaths = ["profiles/opencode/AGENTS.md", ...fs.readdirSync(path.join(repoRoot, "profiles/opencode/agents")).filter((name) => name.endsWith(".md")).map((name) => `profiles/opencode/agents/${name}`)];
  const oversizedPrompts = [];
  for (const relative of promptPaths) {
    const full = path.join(repoRoot, relative);
    if (!fs.existsSync(full)) continue;
    const ceiling = relative.endsWith("AGENTS.md") ? 22000 : 12000;
    const bytes = fs.statSync(full).size;
    if (bytes > ceiling) oversizedPrompts.push(`${relative} (${bytes} > ${ceiling} bytes)`);
  }
  add("agent prompts within size budget", oversizedPrompts.length === 0, oversizedPrompts.join("; ") || `${promptPaths.length} files`);

  const playbooksText = fs.readFileSync(path.join(repoRoot, "playbooks/EXECUTION-PROTOCOL.md"), "utf8");
  const harnessText = fs.readFileSync(path.join(repoRoot, "playbooks/HARNESS-OPTIMIZATION.md"), "utf8");
  const frontendText = fs.readFileSync(path.join(repoRoot, "playbooks/FRONTEND-OVERHAUL.md"), "utf8");
  const uxText = fs.readFileSync(path.join(repoRoot, "playbooks/PRODUCT-UX-OVERHAUL.md"), "utf8");
  const profileText = fs.readFileSync(path.join(repoRoot, "profiles/opencode/AGENTS.md"), "utf8");
  const checkerText = fs.readFileSync(path.join(repoRoot, "profiles/opencode/agents/checker.md"), "utf8");
  const plannerText = fs.readFileSync(path.join(repoRoot, "profiles/opencode/agents/frontend-planner.md"), "utf8");
  const directiveChecks = [
    ["scoping + two-tier", /scoping/i.test(playbooksText) && /two-tier/i.test(playbooksText)],
    ["plan-conformance loop", /plan-conformance/i.test(playbooksText) && /remediation cycles per failure class/i.test(playbooksText)],
    ["identity divergence", /identity/i.test(playbooksText) && /at least 4 of 6 axes/i.test(playbooksText) && /identity/i.test(frontendText) && /identity/i.test(uxText)],
    ["balanced self-governance", /balanced scale/i.test(harnessText)],
    ["checker verification/plan-conformance", /verification-loop/i.test(checkerText) && /plan-conformance/i.test(checkerText) && /Identity \/ anti-convergence: PASS \| FAIL/i.test(checkerText) && /five remediation cycles per failure class/i.test(checkerText)],
    ["planner whole-file read + coverage log", /end to end/i.test(plannerText) && /coverage log/i.test(plannerText) && /Identity and creative divergence/i.test(plannerText) && /about 20 tool calls/i.test(plannerText) && /duplicate re-briefs/i.test(plannerText)],
    ["preferences boundaries + identity", /shell denied/i.test(profileText) && /no two projects/i.test(profileText)],
    ["goal routing + token/tool discipline", /Every top-level session owns one goal/.test(profileText) && /pause the goal before ending/.test(profileText) && /never poll/i.test(profileText) && /Token discipline|token budget/i.test(profileText) && /never re-read unchanged files/i.test(profileText) && /Search before reading/.test(profileText)],
    ["optional plugins/MCP extensions", /Optional plugins and MCP/i.test(profileText) && /ask the owner before installing/i.test(profileText)],
  ];
  const researchDir = path.join(repoRoot, "docs", "research");
  const writingDoc = fs.readFileSync(path.join(repoRoot, "docs/WRITING-STANDARD.md"), "utf8");
  const docsProtocol = fs.readFileSync(path.join(repoRoot, "docs/DOCS-PROTOCOL.md"), "utf8");
  const rootAgents = fs.readFileSync(path.join(repoRoot, "AGENTS.md"), "utf8");
  const skillsPackDoc = fs.readFileSync(path.join(repoRoot, "docs/SKILLS-PACK.md"), "utf8");
  const manifestSkills = [...new Set(JSON.parse(fs.readFileSync(path.join(repoRoot, "layout/repo-layout.manifest.json"), "utf8")).bundledSkills ?? [])];
  const blueprintProtocol = fs.readFileSync(path.join(repoRoot, "blueprints/repo/docs/DOCS-PROTOCOL.md"), "utf8");
  const blueprintAgents = fs.readFileSync(path.join(repoRoot, "blueprints/repo/AGENTS.md"), "utf8");
  const builderSkill = fs.readFileSync(path.join(repoRoot, "skills-pack/repo-builder/SKILL.md"), "utf8");
  const repoLayoutDoc = fs.readFileSync(path.join(repoRoot, "docs/REPO-LAYOUT.md"), "utf8");
  const researchBriefs = fs.existsSync(researchDir)
    ? fs.readdirSync(researchDir).filter((name) => name.endsWith(".md")).map((name) => fs.readFileSync(path.join(researchDir, name), "utf8")).join("\n")
    : "";
  directiveChecks.push(
    ["writing standard", /ASD-STE100/.test(writingDoc) && /Simplified Technical English/.test(writingDoc) && /20 words/.test(writingDoc) && /25 words/.test(writingDoc)],
    ["writing standard wired", /WRITING-STANDARD\.md/.test(docsProtocol) && /WRITING-STANDARD\.md/.test(rootAgents) && /Simplified Technical English/.test(profileText) && /WRITING-STANDARD\.md/.test(blueprintProtocol) && /WRITING-STANDARD\.md/.test(blueprintAgents)],
    ["repo-builder skill and CLI", /repo audit/.test(builderSkill) && /repo build/.test(builderSkill) && /--apply/.test(builderSkill) && /never overwrite/i.test(builderSkill) && /repo build/.test(repoLayoutDoc) && /repo audit/.test(repoLayoutDoc)],
    ["built-in skills catalog", manifestSkills.length > 0 && manifestSkills.every((id) => skillsPackDoc.includes(id)) && /Simplified Technical English/.test(skillsPackDoc)],
    ["generalized corpus techniques", /tracer/i.test(playbooksText) && /two independent axes/i.test(playbooksText) && /failing reproduction/i.test(playbooksText) && /Simplified Technical English/i.test(playbooksText)],
    ["corpus research brief cites 10+ repositories", (researchBriefs.match(/https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+/g) ?? []).length >= 10],
  );
  for (const [name, ok] of directiveChecks) add(`directive present: ${name}`, ok);

  const styleResult = runDocStyle({ root: repoRoot });
  add("writing standard passes on enforced scope", styleResult.ok, styleResult.ok ? `${styleResult.files} files, 0 findings` : styleResult.errors.slice(0, 5).map((item) => `${item.file}:${item.line} ${item.rule}`).join("; "));

  const researchFiles = fs.existsSync(researchDir) ? fs.readdirSync(researchDir).filter((name) => name.endsWith(".md")) : [];
  let githubCitations = 0;
  for (const name of researchFiles) {
    const hits = fs.readFileSync(path.join(researchDir, name), "utf8").match(/https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+/g) ?? [];
    githubCitations += new Set(hits).size;
  }
  add("research brief cites 10+ high-star repositories", githubCitations >= 10, `${githubCitations} distinct GitHub repositories`);

  const readme = fs.readFileSync(path.join(repoRoot, "README.md"), "utf8");
  add("README has copy-paste install prompt", /Copy-paste install prompt/i.test(readme) && /docs\/INSTALL-PROMPT\.md/.test(readme));
  const installPrompt = fs.readFileSync(path.join(repoRoot, "docs/INSTALL-PROMPT.md"), "utf8");
  add("install prompt covers harness adapt + verify", /harness connect/i.test(installPrompt) && /adapt/i.test(installPrompt) && /agents/i.test(installPrompt));
  add("install prompt considers optional plugins/MCP with approval", /mcp/i.test(installPrompt) && /plugins/i.test(installPrompt) && /ask me\s+before installing/i.test(installPrompt));
  const extensionSlots = ["blueprints/workspace/mcp/README.md", "blueprints/workspace/mcp/servers.example.json", "blueprints/workspace/plugins/README.md"];
  const missingExtensionSlots = extensionSlots.filter((file) => !fs.existsSync(path.join(repoRoot, file)));
  add("workspace optional-extension slots present", missingExtensionSlots.length === 0, missingExtensionSlots.length ? `missing: ${missingExtensionSlots.join(", ")}` : `${extensionSlots.length} slots`);

  const pm = JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf8"));
  add("package metadata is public", pm.private === false && pm.license === "MIT" && typeof pm.bin?.universal === "string", `${pm.name}@${pm.version}`);

  const skillSources = files.map(rel).filter((file) => /^(profiles|playbooks|skills-pack|blueprints)\//.test(file) && isText(path.join(repoRoot, file)));
  const modelPins = [];
  for (const file of skillSources) {
    if (file.endsWith(".md") && /^profiles\/opencode\/agents\//.test(file) && /^model:\s*\S+/m.test(fs.readFileSync(path.join(repoRoot, file), "utf8"))) modelPins.push(file);
  }
  const opencodeTemplatePath = path.join(repoRoot, "profiles/opencode/opencode.template.json");
  if (fs.existsSync(opencodeTemplatePath)) {
    try {
      const tpl = JSON.parse(fs.readFileSync(opencodeTemplatePath, "utf8"));
      if (tpl.model) modelPins.push("profiles/opencode/opencode.template.json:model");
      for (const [agentName, cfg] of Object.entries(tpl.agent ?? {})) {
        if (cfg && typeof cfg === "object" && cfg.model) {
          modelPins.push(`profiles/opencode/opencode.template.json:agent.${agentName}.model`);
        }
      }
    } catch {
      modelPins.push("profiles/opencode/opencode.template.json:invalid-json");
    }
  }
  add("no vendor model pins in role files", modelPins.length === 0, modelPins.join(", ") || "0 pins");

  const layoutOk = fs.existsSync(path.join(repoRoot, "layout/universal.manifest.json")) && fs.existsSync(path.join(repoRoot, "layout/repo-layout.manifest.json"));
  add("layout manifests exist", layoutOk);

  // Manifest vs blueprint parity.
  let manifestDetail = "";
  let manifestOk = false;
  try {
    const repoManifest = JSON.parse(fs.readFileSync(path.join(repoRoot, "layout/repo-layout.manifest.json"), "utf8"));
    const missingBlueprint = repoManifest.requiredFiles.filter((file) => !fs.existsSync(path.join(repoRoot, "blueprints/repo", file)));
    const extraDirs = new Set(repoManifest.extraDirs ?? []);
    const missingDirs = repoManifest.requiredDirs.filter((dir) => !fs.existsSync(path.join(repoRoot, "blueprints/repo", dir)) && !extraDirs.has(dir));
    manifestOk = missingBlueprint.length === 0 && missingDirs.length === 0;
    manifestDetail = manifestOk ? `${repoManifest.requiredFiles.length} required files aligned` : [...missingBlueprint.map((f) => `missing blueprint ${f}`), ...missingDirs.map((d) => `missing dir ${d}`)].join("; ");
  } catch (error) {
    manifestDetail = error.message;
  }
  add("repo blueprint matches required-file manifest", manifestOk, manifestDetail);

  const universalManifest = JSON.parse(fs.readFileSync(path.join(repoRoot, "layout/universal.manifest.json"), "utf8"));
  const hasExclusions = Array.isArray(universalManifest.excluded) && universalManifest.excluded.length >= 8;
  add("curated layout records exclusions with rationale", hasExclusions && universalManifest.entries.length >= 20, `${universalManifest.entries.length} entries, ${universalManifest.excluded?.length ?? 0} exclusions`);

  return { ok: checks.every((check) => check.ok), checks, violations: checks.filter((check) => !check.ok) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rootArgIndex = process.argv.indexOf("--root");
  const root = rootArgIndex !== -1 ? path.resolve(process.argv[rootArgIndex + 1]) : DEFAULT_ROOT;
  const result = runPublicGate({ root });
  for (const check of result.checks) {
    console.log(`${check.ok ? "PASS" : "FAIL"}  ${check.name}${check.detail ? ` - ${check.detail}` : ""}`);
  }
  console.log(result.ok ? "\nPASS: public gate" : `\nFAIL: ${result.violations.length} public-gate check(s) failed`);
  process.exit(result.ok ? 0 : 1);
}
