import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPreset, listPresets, loadPresets, validatePresets } from "../src/universal/presets.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("model presets schema loads four vendor-neutral classes", () => {
  const data = loadPresets();
  assert.equal(data.schemaVersion, 1);
  assert.equal(data.presets.length, 4);
  const ids = listPresets().map((p) => p.id);
  assert.deepEqual(ids, ["fast-moe-reasoning", "frontier-planner", "fast-scout", "local-constrained"]);
  const fast = getPreset("fast-moe-reasoning");
  assert.equal(fast.effort.default, "low");
  assert.equal(fast.context.toolOutput.max_lines, 400);
  assert.equal(fast.context.toolOutput.max_bytes, 12000);
  assert.equal(fast.context.prefixPolicy, "append-only");
});

test("validatePresets rejects malformed configs and getPreset rejects unknown ids", () => {
  assert.ok(validatePresets({ schemaVersion: 2, presets: [] }).length > 0);
  assert.throws(() => getPreset("nonexistent-preset"), /Unknown preset id/);
});

test("CLI universal presets list and show return valid JSON", () => {
  const listRes = spawnSync(process.execPath, [path.join(REPO_ROOT, "bin", "universal.mjs"), "presets", "--json"], {
    cwd: REPO_ROOT,
    encoding: "utf8",
  });
  assert.equal(listRes.status, 0);
  const parsed = JSON.parse(listRes.stdout);
  assert.equal(parsed.presets.length, 4);

  const showRes = spawnSync(process.execPath, [path.join(REPO_ROOT, "bin", "universal.mjs"), "presets", "show", "fast-moe-reasoning", "--json"], {
    cwd: REPO_ROOT,
    encoding: "utf8",
  });
  assert.equal(showRes.status, 0);
  const one = JSON.parse(showRes.stdout);
  assert.equal(one.id, "fast-moe-reasoning");
});
