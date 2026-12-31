import fs from "node:fs";
import path from "node:path";
import { ensureDir, exists, isDirectory, walkFiles, writeTextWithBackup, readText, writeText } from "./fs-utils.mjs";
import { bundledSkills, loadLayoutManifest, repoPath } from "./manifest.mjs";
import { loadRoster } from "./agents.mjs";

const TOKEN_RE = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;

export function renderTokens(text, tokens) {
  return String(text).replace(TOKEN_RE, (full, key) => (Object.hasOwn(tokens, key) ? tokens[key] : full));
}

export function todayIso(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

export function workspaceEntries(manifest = loadLayoutManifest()) {
  return manifest.entries.filter((entry) => entry.scope.includes("workspace"));
}

export function initWorkspace({ target, profile = "default", now = new Date() } = {}) {
  if (!target) throw new Error("initWorkspace requires a target directory");
  if (!["default", "opencode"].includes(profile)) {
    throw new Error(`Unknown profile: ${profile}. Available profiles: default, opencode`);
  }
  const workspace = path.resolve(target);
  if (exists(workspace) && !isDirectory(workspace)) {
    throw new Error(`Workspace target is not a directory: ${workspace}`);
  }
  ensureDir(workspace);
  const manifest = loadLayoutManifest();
  const createdDirs = [];
  for (const entry of workspaceEntries(manifest)) {
    if (entry.kind !== "dir") continue;
    const dir = path.join(workspace, entry.path);
    if (!exists(dir)) {
      ensureDir(dir);
      createdDirs.push(entry.path);
    }
  }

  const tokens = {
    workspace_name: path.basename(workspace),
    date: todayIso(now),
    year: String(now.getUTCFullYear()),
  };
  const files = [];
  const skipped = [];
  const starterRoot = repoPath("blueprints", "workspace");
  for (const source of walkFiles(starterRoot)) {
    const rel = path.relative(starterRoot, source).split(path.sep).join("/");
    const rendered = renderTokens(readText(source), tokens);
    const result = writeTextWithBackup(path.join(workspace, rel), rendered, { force: false, now });
    if (result.status === "skipped-existing" || result.status === "skipped-identical") skipped.push(rel);
    else files.push(rel);
  }

  const agentsSource = repoPath("profiles", "opencode");
  for (const role of loadRoster().roles) {
    const rel = path.posix.join("agents", `${role.id}.md`);
    const result = writeTextWithBackup(path.join(workspace, rel), readText(path.join(agentsSource, "agents", `${role.id}.md`)), {
      force: false,
      now,
    });
    if (result.status === "skipped-existing" || result.status === "skipped-identical") skipped.push(rel);
    else files.push(rel);
  }
  const rosterRel = "agents/agents.roster.json";
  const rosterResult = writeTextWithBackup(path.join(workspace, rosterRel), readText(path.join(agentsSource, "agents.roster.json")), {
    force: false,
    now,
  });
  if (rosterResult.status === "skipped-existing" || rosterResult.status === "skipped-identical") skipped.push(rosterRel);
  else files.push(rosterRel);

  const bundled = bundledSkills(loadLayoutManifest("repo"));
  for (const id of bundled) {
    const skillSource = repoPath("skills-pack", id);
    const skillTarget = path.join(workspace, "skills", id);
    if (!exists(skillTarget)) {
      for (const source of walkFiles(skillSource)) {
        const rel = path.relative(skillSource, source);
        const destination = path.join(skillTarget, rel);
        ensureDir(path.dirname(destination));
        fs.copyFileSync(source, destination);
        files.push(path.posix.join(`skills/${id}`, rel.split(path.sep).join("/")));
      }
    } else {
      skipped.push(`skills/${id}`);
    }
  }

  const metaPath = path.join(workspace, "workspace.json");
  if (!exists(metaPath)) {
    const meta = {
      schemaVersion: 1,
      profile,
      layout: manifest.name,
      layoutVersion: manifest.schemaVersion,
      createdAt: now.toISOString(),
    };
    writeText(metaPath, `${JSON.stringify(meta, null, 2)}\n`);
    files.push("workspace.json");
  } else {
    skipped.push("workspace.json");
  }

  return { target: workspace, createdDirs, files, skipped, profile };
}

export function workspaceSummary(manifest = loadLayoutManifest()) {
  const groups = new Map();
  for (const entry of workspaceEntries(manifest)) {
    if (!groups.has(entry.group)) groups.set(entry.group, []);
    groups.get(entry.group).push(entry);
  }
  return groups;
}
