#!/usr/bin/env node
// Deterministic quality gate for frontend planning output (docs/PLAN-QUALITY-CONTRACT.md).
// Exports gatePlan() and runPlanGate() so tests can verify pass/fail behavior offline.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

export const FULL_MIN_BYTES = 90 * 1024;
export const FULL_MIN_LINES = 600;
export const SUPP_MIN_BYTES = 50 * 1024;
export const SUPP_MIN_LINES = 250;
export const FULL_MIN_PATHLINE = 80;
export const SUPP_MIN_PATHLINE = 30;
export const TASK_JSON_MIN_BYTES = 8 * 1024;

export const DEFAULT_SPEC_TERMS = ["scoping", "two-tier", "execution protocol", "asset"];

export const REQUIRED_SECTIONS = [
  ["decision", /decision summary|\bdecision\b/i],
  ["identity", /identity card|identity &|identity record|ledger record/i],
  ["coverage", /coverage log/i],
  ["repo-evidence", /repo evidence|evidence & constraints/i],
  ["architecture", /design & architecture|architecture map|\barchitecture\b/i],
  ["task-list", /task list|delta tasks/i],
  ["verification", /verification matrix|\bconformance\b/i],
  ["owner-decisions", /owner decisions|open decisions/i],
  ["evidence-schema", /final report evidence|evidence schema/i],
  ["self-check", /quality self-check|self-check/i],
];

export const REQUIRED_TASK_FIELDS = [
  ["depends", /\bdepends\b/i],
  ["skills", /\bskills?(?:\/rules)?\b/i],
  ["identity", /\bidentity\b/i],
  ["files", /\bfiles\b/i],
  ["architecture", /\barchitecture\b|\barch\/ssot\b|\barch\b/i],
  ["layout", /\blayout\b/i],
  ["interface", /\binterface\b/i],
  ["content", /\bcontent\b|\bcopy\b/i],
  ["states", /\bstates?\b/i],
  ["access", /\baccess(?:ibility)?\b|\ba11y\b/i],
  ["motion", /\bmotion\b/i],
  ["metadata", /\bmetadata\b/i],
  ["tests", /\btests?\b|done checks/i],
  ["ac", /\bacceptance\b|\bacs?\b|\bT\d+\.AC\d+\b/i],
  ["conformance", /\bconformance\b/i],
  ["pitfalls", /anti-cheating|\bpitfalls\b/i],
  ["exit", /exit gate|\bexit\b/i],
];

export const REQUIRED_TASK_JSON_KEYS = [
  "id",
  "title",
  "stage",
  "kind",
  "size_estimate_tokens",
  "depends_on",
  "files_in_scope",
  "files_out_of_scope",
  "explicit_spec",
];

const PATH_LINE_RE = /[A-Za-z0-9_./\\-]+\.(?:tsx?|jsx?|css|scss|py|json|md|html|mjs|cjs|toml|rs|cs|kt|java|ya?ml|sql|sh):\d+/g;
const TASK_HEADER_RE = /^#{2,4}\s+.*?\bT(\d+)\b/gm;
const AC_ID_RE = /\bT\d+\.AC\d+\b/g;

export function liveFileMeta(filePath) {
  const bytes = fs.readFileSync(filePath);
  const text = bytes.toString("utf8");
  const lines = text.length === 0 ? 0 : text.replace(/\r?\n$/, "").split(/\r?\n/).length;
  const sha256 = crypto.createHash("sha256").update(bytes).digest("hex");
  return { path: filePath, bytes: bytes.length, lines, sha256 };
}

export function findTaskSpecs(planPath) {
  const base = path.basename(planPath);
  const stem = base.replace(/(-plan|-delta-supplement|-supplement)?\.md$/i, "");
  const dir = path.dirname(planPath);
  const candidates = [
    path.join(dir, "task-specs", `${stem}-task-specs.json`),
    path.join(dir, "task-specs", `${stem}.json`),
    path.join(dir, `${stem}-task-specs.json`),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  }
  return null;
}

function collectAcIds(value, out) {
  if (typeof value === "string") {
    for (const match of value.matchAll(AC_ID_RE)) out.add(match[0]);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectAcIds(item, out);
    return;
  }
  if (value && typeof value === "object") {
    for (const item of Object.values(value)) collectAcIds(item, out);
  }
}

export function gatePlan(planPath, { specMeta = null, uxSpecMeta = null, specTerms = DEFAULT_SPEC_TERMS } = {}) {
  const raw = fs.readFileSync(planPath, "utf8");
  const byteLength = Buffer.byteLength(raw, "utf8");
  const lines = raw.length === 0 ? [] : raw.replace(/\r?\n$/, "").split(/\r?\n/);
  const lower = raw.toLowerCase();
  const mode = /supplement/i.test(path.basename(planPath)) ? "supplement" : "full";
  const errors = [];
  const warns = [];

  const minBytes = mode === "supplement" ? SUPP_MIN_BYTES : FULL_MIN_BYTES;
  const minLines = mode === "supplement" ? SUPP_MIN_LINES : FULL_MIN_LINES;
  const minPathLines = mode === "supplement" ? SUPP_MIN_PATHLINE : FULL_MIN_PATHLINE;

  if (byteLength < minBytes) errors.push(`size ${Math.floor(byteLength / 1024)}KB < floor ${minBytes / 1024}KB (${mode})`);
  if (lines.length < minLines) errors.push(`lines ${lines.length} < floor ${minLines} (${mode})`);

  if (specMeta) {
    const shortSha = specMeta.sha256.slice(0, 12);
    const hasHash = raw.includes(shortSha);
    const hasOwnerToHash = lower.includes("owner-to-hash");
    const hasAnchor = new RegExp(`(?:${specMeta.lines}\\s+lines|lines?\\s*1\\b[^\\n]{0,20}${specMeta.lines}|line\\s*${specMeta.lines}\\b)`, "i").test(raw);
    if (hasHash) {
      if (/\bunhashed\b/i.test(raw) && !hasOwnerToHash) {
        errors.push("spec marked unhashed without owner-to-hash and line anchors");
      }
    } else if (hasOwnerToHash && hasAnchor) {
      warns.push("owner-to-hash anchors only; parent must verify live SHA-256 before approval");
    } else {
      errors.push(`live governing-spec sha256 prefix (${shortSha}...) or owner-to-hash + line anchors missing`);
    }
  } else if (/\bunhashed\b/i.test(raw) && !lower.includes("owner-to-hash")) {
    errors.push("spec marked unhashed without owner-to-hash and line anchors");
  }

  if (uxSpecMeta && !raw.includes(uxSpecMeta.sha256.slice(0, 12)) && !/ux[- ]playbook[^.\n]{0,40}\b(?:n\/a|not applicable|owner-to-hash)\b/i.test(raw)) {
    warns.push(`UX spec hash prefix (${uxSpecMeta.sha256.slice(0, 12)}...) not found; state N/A with reason if unused`);
  }

  for (const term of specTerms) {
    if (!lower.includes(term.toLowerCase())) {
      errors.push(`governing-spec term missing: ${term}`);
    }
  }

  for (const [name, re] of REQUIRED_SECTIONS) {
    if (!re.test(raw)) errors.push(`required section missing: ${name}`);
  }

  const taskIds = [...new Set([...raw.matchAll(TASK_HEADER_RE)].map((m) => m[1]))].sort((a, b) => Number(a) - Number(b));
  const acIds = [...new Set([...raw.matchAll(AC_ID_RE)].map((m) => m[0]))].sort();
  if (taskIds.length === 0) errors.push("no task headings (T<n>) found");
  if (acIds.length === 0) errors.push("no acceptance ids (T<n>.AC<m>) found");

  const blocks = raw.split(/(?=^#{2,4}\s+.*?\bT\d+\b)/m).filter((block) => /^#{2,4}\s+.*?\bT\d+\b/.test(block));
  for (const block of blocks) {
    const match = /^#{2,4}\s+.*?\bT(\d+)\b/.exec(block);
    const tid = match ? match[1] : "?";
    const missingFields = REQUIRED_TASK_FIELDS.filter(([, re]) => !re.test(block)).map(([name]) => name);
    if (missingFields.length > 0) {
      errors.push(`T${tid} missing task-contract fields: ${missingFields.join(",")}`);
    }
  }

  const pathLines = new Set(raw.match(PATH_LINE_RE) ?? []);
  if (pathLines.size < minPathLines) {
    errors.push(`distinct path:line ${pathLines.size} < ${minPathLines}`);
  }

  const taskJsonPath = findTaskSpecs(planPath);
  if (mode === "full" || taskJsonPath) {
    if (!taskJsonPath) {
      errors.push("task-specs JSON missing (expected task-specs/<project>-task-specs.json)");
    } else {
      try {
        const parsed = JSON.parse(fs.readFileSync(taskJsonPath, "utf8"));
        const arr = Array.isArray(parsed) ? parsed : parsed?.tasks;
        if (!Array.isArray(arr) || arr.length === 0) {
          errors.push("task-specs JSON must be a non-empty array");
        } else {
          const planTaskSet = new Set(taskIds.map((id) => `T${id}`));
          const planAcSet = new Set(acIds);
          const jsonTaskIds = [];
          for (const item of arr) {
            if (!item || typeof item !== "object" || Array.isArray(item)) {
              errors.push("task-specs JSON contains a non-object entry");
              continue;
            }
            const tid = String(item.id ?? "?");
            jsonTaskIds.push(tid);
            const missingKeys = REQUIRED_TASK_JSON_KEYS.filter((key) => !(key in item));
            if (missingKeys.length > 0) errors.push(`JSON ${tid} missing keys: ${missingKeys.join(",")}`);
            if (typeof item.explicit_spec !== "object" || item.explicit_spec === null || Array.isArray(item.explicit_spec)) {
              errors.push(`JSON ${tid} explicit_spec must be an object`);
            }
            const size = Buffer.byteLength(JSON.stringify(item), "utf8");
            if (size < TASK_JSON_MIN_BYTES) errors.push(`JSON ${tid} size ${size}B < ${TASK_JSON_MIN_BYTES}B explicit spec floor`);
            const jsonAcs = new Set();
            collectAcIds(item, jsonAcs);
            const extraAcs = [...jsonAcs].filter((id) => !planAcSet.has(id)).sort();
            if (extraAcs.length > 0) errors.push(`JSON ${tid} references AC ids not in plan: ${extraAcs.slice(0, 5).join(",")}`);
          }
          const extraIds = [...new Set(jsonTaskIds)].filter((id) => !planTaskSet.has(id)).sort();
          if (extraIds.length > 0) errors.push(`JSON task ids not in plan: ${extraIds.slice(0, 5).join(",")}`);
        }
      } catch (error) {
        errors.push(`task-specs JSON unreadable: ${error.message}`);
      }
    }
  }

  return {
    file: planPath,
    mode,
    bytes: byteLength,
    lines: lines.length,
    tasks: taskIds.length,
    acs: acIds.length,
    pathlines: pathLines.size,
    taskJson: taskJsonPath,
    ok: errors.length === 0,
    errors,
    warns,
  };
}

export function runPlanGate({ targets = [], spec = null, uxSpec = null, specTerms = DEFAULT_SPEC_TERMS } = {}) {
  const specMeta = spec ? liveFileMeta(spec) : null;
  const uxSpecMeta = uxSpec ? liveFileMeta(uxSpec) : null;
  const results = targets.map((target) => gatePlan(target, { specMeta, uxSpecMeta, specTerms }));
  return {
    ok: results.length > 0 && results.every((item) => item.ok),
    specMeta,
    uxSpecMeta,
    results,
  };
}

function parseArgs(argv) {
  const targets = [];
  let plansDir = "";
  let spec = null;
  let uxSpec = null;
  let json = false;
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--plans-dir") {
      plansDir = argv[i + 1] ?? "";
      i += 1;
    } else if (token === "--spec") {
      spec = argv[i + 1] ?? null;
      i += 1;
    } else if (token === "--ux-spec") {
      uxSpec = argv[i + 1] ?? null;
      i += 1;
    } else if (token === "--json") {
      json = true;
    } else if (token === "-h" || token === "--help") {
      return { help: true, targets: [], plansDir: "", spec: null, uxSpec: null, json: false };
    } else if (!token.startsWith("--")) {
      targets.push(token);
    }
  }
  return { help: false, targets, plansDir, spec, uxSpec, json };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log("Usage: node scripts/plan-gate.mjs <plan.md...> [--plans-dir <dir>] [--spec <playbook.md>] [--ux-spec <ux-playbook.md>] [--json]");
    process.exit(0);
  }
  const targets = [...args.targets];
  if (args.plansDir) {
    if (!fs.existsSync(args.plansDir) || !fs.statSync(args.plansDir).isDirectory()) {
      console.error(`plans directory not found: ${args.plansDir}`);
      process.exit(2);
    }
    for (const name of fs.readdirSync(args.plansDir).sort()) {
      if (/\.(md)$/i.test(name) && (/-plan\.md$/i.test(name) || /-supplement\.md$/i.test(name)) && !/^(INDEX|PLAN-DETAIL-REVIEW)\.md$/i.test(name)) {
        targets.push(path.join(args.plansDir, name));
      }
    }
  }
  if (targets.length === 0) {
    console.error("Usage: node scripts/plan-gate.mjs <plan.md...> [--plans-dir <dir>] [--spec <playbook.md>] [--ux-spec <ux-playbook.md>] [--json]");
    process.exit(2);
  }
  for (const file of [args.spec, args.uxSpec, ...targets].filter(Boolean)) {
    if (!fs.existsSync(file)) {
      console.error(`file not found: ${file}`);
      process.exit(2);
    }
  }

  const outcome = runPlanGate({ targets, spec: args.spec, uxSpec: args.uxSpec });
  if (args.json) {
    console.log(JSON.stringify(outcome, null, 2));
  } else {
    if (outcome.specMeta) {
      console.log(`live spec ${outcome.specMeta.path}: ${outcome.specMeta.lines} lines / ${outcome.specMeta.bytes} B / sha256 ${outcome.specMeta.sha256}`);
    }
    if (outcome.uxSpecMeta) {
      console.log(`live UX spec ${outcome.uxSpecMeta.path}: ${outcome.uxSpecMeta.lines} lines / ${outcome.uxSpecMeta.bytes} B / sha256 ${outcome.uxSpecMeta.sha256}`);
    }
    for (const r of outcome.results) {
      console.log(`\n${r.ok ? "PASS" : "FAIL"}  ${path.basename(r.file)} [${r.mode}] ${r.lines}L/${Math.floor(r.bytes / 1024)}KB tasks=${r.tasks} ACs=${r.acs} path:line=${r.pathlines} json=${r.taskJson ? path.basename(r.taskJson) : "none"}`);
      for (const err of r.errors) console.log(`  - FAIL: ${err}`);
      for (const warn of r.warns) console.log(`  ~ warn: ${warn}`);
    }
    console.log(`\nOVERALL: ${outcome.ok ? "PASS" : "FAIL"}`);
  }
  process.exit(outcome.ok ? 0 : 1);
}
