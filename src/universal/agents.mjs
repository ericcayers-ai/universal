import fs from "node:fs";
import path from "node:path";
import { readJson, isFile, readText, stripBom } from "./fs-utils.mjs";
import { repoPath } from "./manifest.mjs";

export const ROSTER_PATH = repoPath("profiles", "opencode", "agents.roster.json");

const VALID_PERMISSION_EFFECTS = new Set(["allow", "deny"]);

function unquote(value) {
  return String(value).trim().replace(/^"|"$/g, "").trim();
}

export function parseFrontmatter(markdown) {
  const text = stripBom(markdown);
  const lines = text.split(/\r?\n/);
  if (lines[0] !== "---") return { data: {}, permissions: [], body: text };
  let end = -1;
  for (let index = 1; index < lines.length; index += 1) {
    if (lines[index] === "---") {
      end = index;
      break;
    }
  }
  if (end === -1) return { data: {}, permissions: [], body: text };
  const data = {};
  const permissions = [];
  let inPermissions = false;
  let current = null;
  let malformed = false;
  for (const raw of lines.slice(1, end)) {
    if (!raw.trim()) continue;
    if (!/^\s/.test(raw)) {
      const top = /^([A-Za-z0-9_]+):\s*(.*)$/.exec(raw);
      if (!top) {
        malformed = true;
        continue;
      }
      inPermissions = top[1] === "permissions";
      current = null;
      if (!inPermissions) data[top[1]] = unquote(top[2]);
      continue;
    }
    if (!inPermissions) continue;
    if (/^\s+-\s*/.test(raw)) {
      const rest = raw.replace(/^\s+-\s*/, "");
      current = {};
      permissions.push(current);
      const keyValue = /^([A-Za-z0-9_]+):\s*(.*)$/.exec(rest);
      if (keyValue) current[keyValue[1]] = unquote(keyValue[2]);
      else current.__malformed = true;
      continue;
    }
    const continuation = /^\s+([A-Za-z0-9_]+):\s*(.*)$/.exec(raw);
    if (continuation && current) current[continuation[1]] = unquote(continuation[2]);
    else malformed = true;
  }
  if (malformed) permissions.push({ __malformed: true });
  return { data, permissions, body: lines.slice(end + 1).join("\n") };
}

export function permissionsForFile(file) {
  if (!isFile(file)) return [];
  return parseFrontmatter(readText(file)).permissions;
}

function hasDeny(permissions, action, resource = "*") {
  return permissions.some((entry) => entry && entry.action === action && entry.effect === "deny" && (entry.resource === "*" || entry.resource === resource));
}

function hasAllow(permissions, action, resource) {
  return permissions.some((entry) => entry && entry.action === action && entry.effect === "allow" && entry.resource === resource);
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
    const invalid = permissions.filter(
      (entry) => !entry || entry.__malformed || !entry.action || !entry.resource || !VALID_PERMISSION_EFFECTS.has(entry.effect),
    );
    if (invalid.length) {
      const badIndex = permissions.findIndex((entry) => invalid.includes(entry)) + 1;
      problems.push(`${role.id}: invalid permission entry #${badIndex} (requires non-empty action, resource and effect allow|deny)`);
    }
    const validPermissions = permissions.filter(
      (entry) => entry && !entry.__malformed && entry.action && entry.resource && VALID_PERMISSION_EFFECTS.has(entry.effect),
    );
    if (caps.write === false) {
      if (!hasDeny(validPermissions, "edit")) problems.push(`${role.id}: write=false requires edit deny`);
      if (validPermissions.some((entry) => entry.action === "edit" && entry.effect === "allow")) {
        problems.push(`${role.id}: conflicting allow not permitted for edit`);
      }
    }
    if (caps.write === true && hasDeny(validPermissions, "edit")) problems.push(`${role.id}: write=true conflicts with edit deny`);
    if (caps.web === false && (!hasDeny(validPermissions, "webfetch") || !hasDeny(validPermissions, "websearch"))) {
      problems.push(`${role.id}: web=false requires webfetch and websearch deny`);
    }
    if (caps.web === false) {
      for (const action of ["webfetch", "websearch"]) {
        if (validPermissions.some((entry) => entry.action === action && entry.effect === "allow")) {
          problems.push(`${role.id}: conflicting allow not permitted for ${action}`);
        }
      }
    }
    if (caps.web === true && (hasDeny(validPermissions, "webfetch") || hasDeny(validPermissions, "websearch"))) {
      problems.push(`${role.id}: web=true conflicts with web deny`);
    }
    if (caps.shell === false && !hasDeny(validPermissions, "shell")) problems.push(`${role.id}: shell=false requires shell deny`);
    if (caps.shell === false && validPermissions.some((entry) => entry.action === "shell" && entry.effect === "allow")) {
      problems.push(`${role.id}: conflicting allow not permitted for shell`);
    }
    if (caps.shell === true && hasDeny(validPermissions, "shell")) problems.push(`${role.id}: shell=true conflicts with shell deny`);
    for (const action of ["question", "subagent"]) {
      if (validPermissions.some((entry) => entry.action === action && entry.effect === "allow")) {
        problems.push(`${role.id}: conflicting allow not permitted for ${action}`);
      }
    }
    for (const secretResource of [".env", ".env.*", "*auth.json", "*.pem", "*.key", "*/.ssh/*", "*id_rsa*", "*id_ed25519*"]) {
      if (!hasDeny(validPermissions, "read", secretResource)) {
        problems.push(`${role.id}: missing secret-file read deny ${secretResource}`);
      }
    }
    const readEntries = permissions.map((entry, index) => ({ entry, index }));
    const readAllows = readEntries.filter(({ entry }) => entry && entry.action === "read" && entry.effect === "allow");
    if (readAllows.length !== 1 || readAllows[0].entry.resource !== "*.env.example") {
      problems.push(`${role.id}: read allow entries must be exactly *.env.example`);
    } else {
      const allowIndex = readAllows[0].index;
      const laterReadDeny = readEntries.some(({ entry, index }) => entry && entry.action === "read" && entry.effect === "deny" && index > allowIndex);
      if (laterReadDeny) problems.push(`${role.id}: *.env.example allow must come after all read denies`);
    }
    if (!hasAllow(validPermissions, "read", "*.env.example")) {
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
    `List the roster at any time with \`node "${path.join(repoRoot, "bin", "universal.mjs")}" agents\` (or \`universal agents\` when installed; add \`--json\` for machine-readable output).`,
    "",
  );
  return lines.join("\n");
}

export function rosterCompact() {
  const roster = loadRoster();
  return roster.roles.map((role) => `${role.id} (${capabilityLabel(role)})`).join(", ");
}
