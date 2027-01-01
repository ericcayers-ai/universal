import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readJson } from "./fs-utils.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(HERE, "..", "..");

export function repoPath(...parts) {
  return path.join(REPO_ROOT, ...parts);
}

export function loadLayoutManifest(kind = "universal") {
  const file = kind === "repo" ? repoPath("layout", "repo-layout.manifest.json") : repoPath("layout", "universal.manifest.json");
  return readJson(file);
}

export function bundledSkills(manifest = loadLayoutManifest("repo")) {
  const ids = Array.isArray(manifest.bundledSkills) ? manifest.bundledSkills : [];
  return [...new Set(ids.filter((id) => typeof id === "string" && id.trim()).map((id) => id.trim()))];
}

export function packageVersion() {
  return readJson(repoPath("package.json")).version;
}

export function packageName() {
  return readJson(repoPath("package.json")).name;
}

export function listHarnessFiles() {
  return fs.readdirSync(repoPath("profiles", "opencode", "agents")).filter((name) => name.endsWith(".md")).sort();
}
