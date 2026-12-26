#!/usr/bin/env node
// Read-only resync audit: inspect a live workspace for drift from this curated public layout.
// Writes nothing, copies nothing, imports nothing. Exits 0 when the audit ran, 1 on bad input.

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function parseArgs(argv) {
  const out = { json: false, help: false, live: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") out.json = true;
    else if (arg === "-h" || arg === "--help") out.help = true;
    else if (arg.startsWith("--live=")) out.live = arg.slice("--live=".length) || null;
    else if (arg === "--live") {
      const next = argv[i + 1];
      if (next && !next.startsWith("-")) {
        out.live = next;
        i += 1;
      } else {
        out.live = null;
      }
    }
  }
  return out;
}

export function auditDrift({ live, root = ROOT }) {
  const liveDir = path.resolve(live);
  if (!fs.existsSync(liveDir) || !fs.statSync(liveDir).isDirectory()) {
    throw new Error(`Live workspace directory not found: ${liveDir}`);
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "layout", "universal.manifest.json"), "utf8"));
  const shipped = new Set(manifest.entries.map((entry) => entry.path.split("/")[0]));
  const excludedEntries = (manifest.excluded ?? []).map((item) => item.path);
  const liveEntries = fs.readdirSync(liveDir, { withFileTypes: true }).map((entry) => ({
    name: entry.name,
    kind: entry.isDirectory() ? "dir" : "file",
  }));
  const liveNames = new Set(liveEntries.map((entry) => entry.name));
  const knownExcluded = (name) => {
    for (const raw of excludedEntries) {
      for (const part of raw.split(/,\s*/)) {
        const token = part.trim().split(" ")[0].replace(/\/$/, "");
        if (!token) continue;
        if (token === name || (token.includes("/") && name === token.split("/")[0])) return true;
        if (token.endsWith("()") && name === token.replace("()", "")) return true;
      }
    }
    return false;
  };
  const drift = [];
  for (const entry of liveEntries) {
    if (shipped.has(entry.name) || knownExcluded(entry.name)) continue;
    drift.push({ name: entry.name, kind: entry.kind, status: "live-only" });
  }
  const missingLive = [...shipped].filter((name) => !liveNames.has(name));
  const liveSource = path.join(liveDir, "AGENTS.md");
  const sourceSignal = fs.existsSync(liveSource)
    ? { file: "AGENTS.md", mtime: fs.statSync(liveSource).mtime.toISOString(), bytes: fs.statSync(liveSource).size }
    : null;
  return {
    live: liveDir,
    generatedAt: new Date().toISOString(),
    liveEntries: liveEntries.length,
    shippedEntries: manifest.entries.length,
    knownExcluded: manifest.excluded.length,
    driftedEntries: drift,
    shippedButAbsentLive: missingLive,
    liveAgentsSignal: sourceSignal,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log("Usage: node scripts/resync-audit.mjs --live <path-to-live-workspace> [--json]");
    process.exit(0);
  }
  if (!args.live) {
    console.error("Usage: node scripts/resync-audit.mjs --live <path-to-live-workspace> [--json]");
    process.exit(2);
  }
  try {
    const result = auditDrift({ live: args.live });
    if (args.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(`Resync audit (read-only) for ${result.live}`);
      console.log(`Live entries: ${result.liveEntries}; shipped entries: ${result.shippedEntries}; recorded exclusions: ${result.knownExcluded}`);
      if (result.driftedEntries.length) {
        console.log("\nEntries not classified as shipped or excluded (inspect manually, do not auto-import):");
        for (const item of result.driftedEntries) console.log(`  ${item.kind === "dir" ? "/" : " "}${item.name}`);
      } else {
        console.log("\nNo unclassified top-level drift.");
      }
      if (result.shippedButAbsentLive.length) {
        console.log(`\nShipped names not present live: ${result.shippedButAbsentLive.join(", ")}`);
      }
      if (result.liveAgentsSignal) {
        console.log(`\nLive AGENTS.md signal: ${result.liveAgentsSignal.bytes} bytes, modified ${result.liveAgentsSignal.mtime}`);
      }
      console.log("\nNothing was copied. Review live changes deliberately before generalizing anything.");
    }
    process.exit(0);
  } catch (error) {
    console.error(`resync audit failed: ${error.message}`);
    process.exit(1);
  }
}
