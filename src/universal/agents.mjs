import fs from "node:fs";
import path from "node:path";
import { readJson, isFile, readText } from "./fs-utils.mjs";
import { repoPath } from "./manifest.mjs";

export const ROSTER_PATH = repoPath("profiles", "opencode", "agents.roster.json");

function parseFrontmatter(markdown) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(String(markdown));
  if (!match) return { data: {}, body: String(markdown) };
  const data = {};
  let currentList = null;
  let currentItem = null;
  for (const raw of match[1].split(/\r?\n/)) {
    if (!raw.trim()) continue;
    const listItem = /^\s+-\s+([a-zA-Z0-9_]+):\s*(.*)$/.exec(raw);
    if (listItem && currentList && currentItem) {
      const key = listItem[1];
      const value = listItem[2].replace(/^"|"$/g, "");
      if (key === "action" || key === "resource") currentItem[key] = value;
      if (key === "effect") currentItem.effect = value;
      continue;
    }
    const top = /^([a-zA-Z0-9_]+):\s*(.*)$/.exec(raw);
    if (top) {
      currentList = null;
      currentItem = null;
      const key = top[1];
      const value = top[2].replace(/^"|"$/g, "");
      if (key === "permissions") {
        data.permissions = [];
        currentList = "permissions";
      } else if (key === "description" || key === "mode") {
        data[key] = value;
      }
    }
  }
  return { data, body: String(markdown).slice(match[0].length) };
}

export function permissionsForFile(file) {
  if (!isFile(file)) return [];
  const { data } = parseFrontmatter(readText(file));
  const permissions = [];
  const lines = readText(file).split(/\r?\n/);
  for (const line of lines) {
    const action = /^\s+-\s+action:\s*"?(.+?)"?\s*$/.exec(line);
    if (action) permissions.push({ action: action[1], resource: "", effect: "" });
    const resource = /^\s+resource:\s*"?(.+?)"?\s*$/.exec(line);
    if (resource && permissions.length) permissions[permissions.length - 1].resource = resource[1];
    const effect = /^\s+effect:\s*"?(.+?)"?\s*$/.exec(line);
    if (effect && permissions.length) permissions[permissions.length - 1].effect = effect[1];
  }
  return permissions;
}

function hasDeny(permissions, action, resource = "*") {
  return permissions.some((entry) => entry.action === action && entry.effect === "deny" && (entry.resource === "*" || entry.resource === resource));
}

function hasAllow(permissions, action, resource) {
  return permissions.some((entry) => entry.action === action && entry.effect === "allow" && entry.resource === resource);
}

export function validateRoster(roster, { agentsDir = null } = {}) {
  const problems = [];
  if (!roster || typeof roster !== "object" || Array.isArray(roster)) return ["roster must be a JSON object"];
  if (roster.schemaVersion !== 1) problems.push("schemaVersion must be 1");
  if (typeof roster.profile !== "string" || !roster.profile.trim()) problems.push("profile must be a non-empty string");
  if (!Array.isArray(roster.roles) || roster.roles.length === 0) {
    problems.push("roles must be a non-empty array");
    return problems;
  }
  const root = agentsDir ?? repoPath("profiles", "opencode", "agents");
  const seen = new Set();
  const files = fs.existsSync(root) ? fs.readdirSync(root).filter((name) => name.endsWith(".md")).sort() : [];
  for (const role of roster.roles) {
    if (!role || typeof role !== "object") {
      problems.push("role entry must be an object");
      continue;
    }
    if (typeof role.id !== "string" || !/^[a-z][a-z0-9-]*$/.test(role.id)) problems.push(`invalid role id: ${role.id}`);
    else if (seen.has(role.id)) problems.push(`duplicate role id: ${role.id}`);
    else seen.add(role.id);
    if (typeof role.purpose !== "string" || role.purpose.trim().length < 10) problems.push(`${role.id}: purpose is too short`);
    if (typeof role.whenToUse !== "string" || role.whenToUse.trim().length < 10) problems.push(`${role.id}: whenToUse is too short`);
    if (role.mode !== "subagent") problems.push(`${role.id}: mode must be "subagent"`);
    const caps = role.capabilities ?? {};
    for (const key of ["write", "web", "shell"]) {
      if (typeof caps[key] !== "boolean") problems.push(`${role.id}: capabilities.${key} must be a boolean`);
    }
    const expectedFile = `agents/${role.id}.md`;
    if (role.file !== expectedFile) problems.push(`${role.id}: file must be ${expectedFile}`);
    const agentFile = path.join(root, `${role.id}.md`);
    if (!isFile(agentFile)) {
      problems.push(`${role.id}: missing role file ${expectedFile}`);
      continue;
    }
    const { data } = parseFrontmatter(readText(agentFile));
    if (data.mode !== "subagent") problems.push(`${role.id}: frontmatter mode must be subagent`);
    const permissions = permissionsForFile(agentFile);
    if (caps.write === false && !hasDeny(permissions, "edit")) problems.push(`${role.id}: write=false requires edit deny`);
    if (caps.write === true && hasDeny(permissions, "edit")) problems.push(`${role.id}: write=true conflicts with edit deny`);
    if (caps.web === false && (!hasDeny(permissions, "webfetch") || !hasDeny(permissions, "websearch"))) {
      problems.push(`${role.id}: web=false requires webfetch and websearch deny`);
    }
    if (caps.web === true && (hasDeny(permissions, "webfetch") || hasDeny(permissions, "websearch"))) {
      problems.push(`${role.id}: web=true conflicts with web deny`);
    }
    if (caps.shell === false && !hasDeny(permissions, "shell")) problems.push(`${role.id}: shell=false requires shell deny`);
    if (caps.shell === true && hasDeny(permissions, "shell")) problems.push(`${role.id}: shell=true conflicts with shell deny`);
    for (const secretResource of ["*.env", "*.env.*", "*auth.json", "*.pem", "*.key", "*/.ssh/*", "*id_rsa*", "*id_ed25519*"]) {
      if (!hasDeny(permissions, "read", secretResource)) {
        problems.push(`${role.id}: missing secret-file read deny ${secretResource}`);
      }
    }
    if (!hasAllow(permissions, "read", "*.env.example")) {
      problems.push(`${role.id}: missing read allow *.env.example`);
    }
  }
  for (const file of files) {
    const id = file.replace(/\.md$/, "");
    if (!seen.has(id)) problems.push(`agent file without roster entry: agents/${file}`);
  }
  return problems;
}

export function loadRoster() {
  const roster = readJson(ROSTER_PATH);
  const problems = validateRoster(roster);
  if (problems.length) throw new Error(`Invalid agent roster: ${problems.join("; ")}`);
  return roster;
}

export function listAgents() {
  return loadRoster().roles;
}

export function getAgent(id) {
  const role = loadRoster().roles.find((item) => item.id === String(id).toLowerCase());
  if (!role) throw new Error(`Unknown agent role: ${id}. Known roles: ${listAgents().map((item) => item.id).join(", ")}`);
  return role;
}

export function listedFiles() {
  const dir = repoPath("profiles", "opencode", "agents");
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((name) => name.endsWith(".md")).sort() : [];
}

export function capabilityLabel(role) {
  const caps = role.capabilities;
  return [
    caps.write ? "write" : "read-only",
    caps.web ? "web" : "no-web",
    caps.shell ? "shell" : "no-shell",
  ].join("/");
}

export function rosterMarkdown({ repoRoot = repoPath() } = {}) {
  const roster = loadRoster();
  const lines = [
    "## Available subagent roles",
    "",
    "Every connected harness exposes the same subagent roster. Role definitions live in",
    `\`${path.join(repoRoot, "profiles", "opencode", "agents")}\` and the machine-readable roster is`,
    `\`${path.join(repoRoot, "profiles", "opencode", "agents.roster.json")}\`. Read-only roles must not edit`,
    "files; the checker may run real read-only gates and tests without mutating the tree. Spawn a role by its",
    "exact id and give it a narrow brief (goal, owned paths, constraints, acceptance checks, output format).",
    "",
    "| Id | Purpose | Capabilities | When to use |",
    "|---|---|---|---|",
  ];
  for (const role of roster.roles) {
    lines.push(`| \`${role.id}\` | ${role.purpose} | ${capabilityLabel(role)} | ${role.whenToUse} |`);
  }
  lines.push(
    "",
    `List the roster at any time with \`node ${path.join(repoRoot, "bin", "universal.mjs")} agents\` (or \`universal agents\` when installed; add \`--json\` for machine-readable output).`,
    "",
  );
  return lines.join("\n");
}

export function rosterCompact() {
  const roster = loadRoster();
  return roster.roles.map((role) => `${role.id} (${capabilityLabel(role)})`).join(", ");
}
