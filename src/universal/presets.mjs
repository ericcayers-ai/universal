import fs from "node:fs";
import path from "node:path";
import { REPO_ROOT } from "./manifest.mjs";

export function presetsPath(repoRoot = REPO_ROOT) {
  return path.join(repoRoot, "profiles", "model-presets.json");
}

export function loadPresets({ repoRoot = REPO_ROOT } = {}) {
  const file = presetsPath(repoRoot);
  const raw = fs.readFileSync(file, "utf8");
  const data = JSON.parse(raw);
  const problems = validatePresets(data);
  if (problems.length) {
    throw new Error(`Invalid model presets (${file}): ${problems.join("; ")}`);
  }
  return data;
}

export function validatePresets(data) {
  const problems = [];
  if (!data || typeof data !== "object") return ["presets must be a JSON object"];
  if (data.schemaVersion !== 1) problems.push("schemaVersion must be 1");
  if (!Array.isArray(data.presets) || data.presets.length === 0) {
    problems.push("presets must be a non-empty array");
    return problems;
  }
  const seen = new Set();
  for (const preset of data.presets) {
    if (!preset || typeof preset !== "object") {
      problems.push("each preset must be an object");
      continue;
    }
    const id = preset.id;
    if (typeof id !== "string" || !/^[a-z][a-z0-9-]*$/.test(id)) {
      problems.push(`invalid preset id: ${String(id)}`);
      continue;
    }
    if (seen.has(id)) problems.push(`duplicate preset id: ${id}`);
    seen.add(id);
    if (typeof preset.name !== "string" || !preset.name.trim()) problems.push(`${id}: missing name`);
    if (typeof preset.bestFor !== "string" || !preset.bestFor.trim()) problems.push(`${id}: missing bestFor`);
    if (!preset.effort || typeof preset.effort.default !== "string") problems.push(`${id}: missing effort.default`);
    if (!preset.context || !preset.context.toolOutput) problems.push(`${id}: missing context.toolOutput`);
    else {
      const { max_lines: maxLines, max_bytes: maxBytes } = preset.context.toolOutput;
      if (!Number.isInteger(maxLines) || maxLines <= 0) problems.push(`${id}: invalid toolOutput.max_lines`);
      if (!Number.isInteger(maxBytes) || maxBytes <= 0) problems.push(`${id}: invalid toolOutput.max_bytes`);
    }
    if (!Array.isArray(preset.harnessAffinities) || preset.harnessAffinities.length === 0) {
      problems.push(`${id}: harnessAffinities must be a non-empty array`);
    }
  }
  return problems;
}

export function listPresets(options = {}) {
  return loadPresets(options).presets;
}

export function getPreset(id, options = {}) {
  const presets = listPresets(options);
  const match = presets.find((item) => item.id === id);
  if (!match) {
    throw new Error(`Unknown preset id: ${id}. Available: ${presets.map((p) => p.id).join(", ")}`);
  }
  return match;
}
