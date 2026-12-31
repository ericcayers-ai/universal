import fs from "node:fs";
import path from "node:path";
import { copyDirRecursive, ensureDir, exists, isDirectory, isFile, readJson, readText, walkFiles, writeText } from "./fs-utils.mjs";
import { bundledSkills, loadLayoutManifest, repoPath } from "./manifest.mjs";
import { checkMarkdownLinks } from "./markdown.mjs";
import { renderTokens, todayIso } from "./workspace.mjs";

export { todayIso };

const PERSONAL_PATH_RE = /(?:[A-Za-z]:[\\/]Users[\\/][^\\/\s"'`]+|\/Users\/[^/\s"'`]+|\/home\/[^/\s"'`]+)/;
const TOKEN_RE = /\{\{\s*[a-zA-Z0-9_]+\s*\}\}/;
const TEXT_EXT = new Set([".md", ".txt", ".json", ".jsonc", ".yml", ".yaml", ".mjs", ".js", ".ts", ".py", ".toml", ".example", ""]);

function isTextFile(file) {
  const base = path.basename(file);
  if (base.startsWith(".env") || base === ".gitignore" || base === ".gitattributes" || base === ".editorconfig") return true;
  return TEXT_EXT.has(path.extname(file).toLowerCase());
}

function slugPackageName(name) {
  const slug = String(name).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  if (!slug) throw new Error("Project name must contain at least one letter or digit");
  return /^[0-9]/.test(slug) ? `p_${slug}` : slug;
}

function slugKebab(name) {
  return String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "repo";
}

export function scaffoldTokens({ name, packageName, description, owner, date }) {
  return {
    project_name: name,
    repo_slug: slugKebab(name),
    package_name: packageName ?? slugPackageName(name),
    one_liner: description?.trim() || "One sentence describing what this project does and for whom.",
    owner: owner?.trim() || "maintainers",
    date,
    year: date.slice(0, 4),
  };
}

function blueprintFiles() {
  const blueprintRoot = repoPath("blueprints", "repo");
  return walkFiles(blueprintRoot).map((source) => ({
    source,
    rel: path.relative(blueprintRoot, source).split(path.sep).join("/"),
  }));
}

function skillFiles(id) {
  const source = repoPath("skills-pack", id);
  if (!isDirectory(source)) throw new Error(`Bundled skill not found: ${id}`);
  return walkFiles(source).map((file) => ({
    source: file,
    rel: path.relative(source, file).split(path.sep).join("/"),
  }));
}

function allRepoDirs(manifest) {
  return [...new Set([...(manifest.requiredDirs ?? []), ...(manifest.extraDirs ?? [])])];
}

function readPackageMeta(root) {
  const file = path.join(root, "package.json");
  if (!isFile(file)) return {};
  try {
    const pkg = readJson(file);
    const meta = {};
    if (typeof pkg.name === "string" && pkg.name.trim()) meta.name = pkg.name.trim();
    if (typeof pkg.description === "string" && pkg.description.trim()) meta.description = pkg.description.trim();
    if (typeof pkg.author === "string" && pkg.author.trim()) meta.owner = pkg.author.trim();
    else if (pkg.author && typeof pkg.author === "object" && typeof pkg.author.name === "string" && pkg.author.name.trim()) meta.owner = pkg.author.name.trim();
    return meta;
  } catch {
    return {};
  }
}

function readReadmeHeading(root) {
  const file = path.join(root, "README.md");
  if (!isFile(file)) return undefined;
  try {
    const match = /^#\s+(.+?)\s*$/m.exec(readText(file).slice(0, 4096));
    if (match?.[1]) return match[1].trim();
  } catch {
    return undefined;
  }
  return undefined;
}

export function detectRepoMeta(target, overrides = {}) {
  const root = path.resolve(target);
  const pkg = readPackageMeta(root);
  const name =
    (typeof overrides.name === "string" && overrides.name.trim()) ||
    pkg.name ||
    readReadmeHeading(root) ||
    path.basename(root);
  const description = (typeof overrides.description === "string" && overrides.description.trim()) || pkg.description || "";
  const owner = (typeof overrides.owner === "string" && overrides.owner.trim()) || pkg.owner || "";
  return { name, description, owner };
}

export function scaffoldRepo({ target, name, description = "", owner = "", date = todayIso(), now = new Date() } = {}) {
  if (!target) throw new Error("repo init requires a target directory");
  if (!name || !name.trim()) throw new Error("repo init requires --name");
  const boundary = path.resolve(target);
  if (exists(boundary)) {
    if (!isDirectory(boundary)) throw new Error(`Target is not a directory: ${boundary}`);
    if (fs.readdirSync(boundary).length > 0) {
      throw new Error(`Target directory is not empty: ${boundary}. Choose a new directory.`);
    }
  }
  ensureDir(boundary);
  const manifest = loadLayoutManifest("repo");
  const tokens = scaffoldTokens({ name: name.trim(), description, owner, date });
  const files = [];
  for (const { source, rel } of blueprintFiles()) {
    writeText(path.join(boundary, rel), renderTokens(readText(source), tokens));
    files.push(rel);
  }
  for (const dir of manifest.extraDirs ?? []) ensureDir(path.join(boundary, dir));

  const skills = bundledSkills(manifest);
  let skillFileCount = 0;
  for (const id of skills) {
    for (const file of skillFiles(id)) {
      const destination = path.join(boundary, "skills", id, ...file.rel.split("/"));
      ensureDir(path.dirname(destination));
      fs.copyFileSync(file.source, destination);
      skillFileCount++;
    }
  }
  return { target: boundary, tokens, files, extraDirs: manifest.extraDirs ?? [], skills, skillFiles: skillFileCount, now };
}

export function verifyRepo(target) {
  const root = path.resolve(target);
  const manifest = loadLayoutManifest("repo");
  const checks = [];
  const add = (name, ok, detail = "") => checks.push({ name, ok: Boolean(ok), detail });

  if (!isDirectory(root)) {
    add("target directory exists", false, root);
    return { ok: false, checks };
  }
  add("target directory exists", true, root);

  const missingFiles = (manifest.requiredFiles ?? []).filter((file) => !exists(path.join(root, file)));
  add("required files present", missingFiles.length === 0, missingFiles.length ? `missing: ${missingFiles.join(", ")}` : `${manifest.requiredFiles.length} files`);
  const missingDirs = (manifest.requiredDirs ?? []).filter((dir) => !isDirectory(path.join(root, dir)));
  add("required directories present", missingDirs.length === 0, missingDirs.length ? `missing: ${missingDirs.join(", ")}` : `${manifest.requiredDirs.length} directories`);
  const skills = bundledSkills(manifest);
  const missingSkills = skills.filter((id) => !isFile(path.join(root, "skills", id, "SKILL.md")));
  add("bundled skills installed", missingSkills.length === 0, missingSkills.length ? `missing: ${missingSkills.join(", ")}` : `${skills.length} skills`);

  const allFiles = walkFiles(root).map((file) => path.relative(root, file).split(path.sep).join("/"));
  const textFiles = allFiles.filter((file) => isTextFile(file));

  const tokenHits = [];
  const personalHits = [];
  for (const file of textFiles) {
    const content = readText(path.join(root, file));
    if (TOKEN_RE.test(content)) tokenHits.push(file);
    if (PERSONAL_PATH_RE.test(content)) personalHits.push(file);
  }
  add("no unresolved template tokens", tokenHits.length === 0, tokenHits.length ? `files: ${tokenHits.slice(0, 8).join(", ")}` : "0 files");
  add("no personal absolute paths", personalHits.length === 0, personalHits.length ? `files: ${personalHits.slice(0, 8).join(", ")}` : "0 files");

  const specDocs = allFiles.filter((file) => /^docs\/\d{2}-[^/]+\.md$/.test(file));
  const specIndexPath = path.join(root, "docs", "SPEC-INDEX.md");
  const specIndex = exists(specIndexPath) ? readText(specIndexPath) : "";
  const unindexedSpecs = specDocs.filter((file) => !specIndex.includes(path.basename(file)));
  add("every numbered spec is indexed", unindexedSpecs.length === 0, unindexedSpecs.length ? `not in SPEC-INDEX.md: ${unindexedSpecs.join(", ")}` : `${specDocs.length} numbered specs`);

  const markdownFiles = allFiles.filter((file) => file.endsWith(".md"));
  const broken = checkMarkdownLinks(root, markdownFiles);
  add("local Markdown links resolve", broken.length === 0, broken.length ? broken.slice(0, 8).map((item) => `${item.file} -> ${item.link}`).join("; ") : `${markdownFiles.length} files`);

  const ciCandidates = [
    ".github/workflows/ci.yml",
    ".gitlab-ci.yml",
    ".forgejo/workflows/ci.yml",
    ".gitea/workflows/ci.yml",
    ".circleci/config.yml",
  ];
  const matchedCi = ciCandidates.find((rel) => exists(path.join(root, rel)));
  const ciHasGate = Boolean(matchedCi && /scripts\/gate\.mjs/.test(readText(path.join(root, matchedCi))));
  add("CI runs the repository gate", ciHasGate, matchedCi && ciHasGate ? matchedCi : "missing scripts/gate.mjs step in CI config");

  const worklistPath = path.join(root, "tasks", "NOW.md");
  const worklistOk = exists(worklistPath) && readText(worklistPath).trim().length > 20;
  add("live worklist is populated", worklistOk, worklistOk ? "tasks/NOW.md" : "tasks/NOW.md missing or empty");

  return { ok: checks.every((check) => check.ok), checks, target: root };
}

export function auditRepo(target) {
  if (!target) throw new Error("repo audit requires a target directory");
  const root = path.resolve(target);
  const manifest = loadLayoutManifest("repo");
  const skills = bundledSkills(manifest);
  const dirs = allRepoDirs(manifest);

  if (!exists(root)) {
    return {
      target: root,
      state: "empty",
      ok: false,
      missingFiles: [...(manifest.requiredFiles ?? [])],
      missingDirs: dirs,
      missingSkills: skills,
      missingSkillFiles: skills.flatMap((id) => skillFiles(id).map((file) => `skills/${id}/${file.rel}`)),
      presentRequiredFiles: 0,
      checks: [],
      suggestedAction: "create",
    };
  }
  if (!isDirectory(root)) throw new Error(`Target is not a directory: ${root}`);

  const entries = fs.readdirSync(root);
  const auditDirs = dirs.filter((dir) => !isDirectory(path.join(root, dir)));
  const missingFiles = (manifest.requiredFiles ?? []).filter((file) => !exists(path.join(root, file)));
  const missingSkillFiles = [];
  for (const id of skills) {
    for (const file of skillFiles(id)) {
      const dest = path.join(root, "skills", id, ...file.rel.split("/"));
      if (!exists(dest)) missingSkillFiles.push(`skills/${id}/${file.rel}`);
    }
  }
  const missingSkills = skills.filter((id) => !isFile(path.join(root, "skills", id, "SKILL.md")));
  const presentRequiredFiles = (manifest.requiredFiles ?? []).length - missingFiles.length;

  if (entries.length === 0) {
    return {
      target: root,
      state: "empty",
      ok: false,
      missingFiles,
      missingDirs: auditDirs,
      missingSkills,
      missingSkillFiles,
      presentRequiredFiles,
      checks: [],
      suggestedAction: "create",
    };
  }

  const verification = verifyRepo(root);
  const pending = missingFiles.length + auditDirs.length + missingSkillFiles.length;
  const scaffoldMarkers = ["docs/SPEC-INDEX.md", "docs/DOCS-PROTOCOL.md", "docs/STATUS.md", "scripts/gate.mjs", "scripts/docs_gate.mjs"];
  const hasScaffoldMarker = presentRequiredFiles >= 5 || scaffoldMarkers.some((rel) => exists(path.join(root, rel)));
  let state;
  if (pending === 0 && verification.ok) state = "compliant";
  else if (pending === 0) state = "noncompliant";
  else state = hasScaffoldMarker ? "partial" : "existing";
  const suggestedAction = pending === 0 ? "none" : state === "empty" ? "create" : "repair";

  return {
    target: root,
    state,
    ok: state === "compliant",
    missingFiles,
    missingDirs: auditDirs,
    missingSkills,
    missingSkillFiles,
    presentRequiredFiles,
    checks: verification.checks,
    suggestedAction,
  };
}

export function planRepoBuild({ target, name, description = "", owner = "", date = todayIso() } = {}) {
  if (!target) throw new Error("repo build requires a target directory");
  const root = path.resolve(target);
  if (exists(root) && !isDirectory(root)) throw new Error(`Target is not a directory: ${root}`);
  const manifest = loadLayoutManifest("repo");
  const audit = auditRepo(root);
  const meta = detectRepoMeta(root, { name, description, owner });
  const tokens = scaffoldTokens({ name: meta.name.trim(), description: meta.description, owner: meta.owner, date });
  const isBlank = audit.state === "empty";

  const files = [];
  for (const { source, rel } of blueprintFiles()) {
    if (!isBlank && exists(path.join(root, rel))) continue;
    files.push({ path: rel, content: renderTokens(readText(source), tokens) });
  }
  const dirs = allRepoDirs(manifest).filter((dir) => !isDirectory(path.join(root, dir)));
  const skills = [];
  for (const id of bundledSkills(manifest)) {
    const filesToCopy = [];
    for (const file of skillFiles(id)) {
      const destRel = `skills/${id}/${file.rel}`;
      if (!isBlank && exists(path.join(root, destRel))) continue;
      filesToCopy.push({ path: destRel, source: file.source });
    }
    if (filesToCopy.length) skills.push({ id, files: filesToCopy });
  }

  const additions = files.length + dirs.length + skills.reduce((sum, skill) => sum + skill.files.length, 0);
  const mode = isBlank ? "create" : additions ? "repair" : "noop";
  return { target: root, mode, state: audit.state, audit, tokens, files, dirs, skills };
}

export function applyRepoBuild(plan) {
  const target = plan.target;
  if (exists(target) && !isDirectory(target)) throw new Error(`Target is not a directory: ${target}`);
  ensureDir(target);
  const writtenDirs = [];
  for (const dir of plan.dirs ?? []) {
    const destination = path.join(target, dir);
    if (!isDirectory(destination)) {
      ensureDir(destination);
      writtenDirs.push(dir);
    }
  }
  const writtenFiles = [];
  for (const file of plan.files ?? []) {
    const destination = path.join(target, ...file.path.split("/"));
    if (exists(destination)) continue;
    writeText(destination, file.content);
    writtenFiles.push(file.path);
  }
  const writtenSkillFiles = [];
  for (const skill of plan.skills ?? []) {
    for (const file of skill.files) {
      const destination = path.join(target, ...file.path.split("/"));
      if (exists(destination)) continue;
      ensureDir(path.dirname(destination));
      fs.copyFileSync(file.source, destination);
      writtenSkillFiles.push(file.path);
    }
  }
  return { writtenDirs, writtenFiles, writtenSkillFiles, writtenFileCount: writtenFiles.length + writtenSkillFiles.length };
}

export function buildRepo({ target, name, description = "", owner = "", date = todayIso(), apply = false } = {}) {
  const plan = planRepoBuild({ target, name, description, owner, date });
  const planned = {
    files: plan.files.map((file) => file.path),
    dirs: plan.dirs,
    skills: plan.skills.map((skill) => skill.id),
    skillFiles: plan.skills.flatMap((skill) => skill.files.map((file) => file.path)),
  };
  const written = apply ? applyRepoBuild(plan) : null;
  const result = {
    target: plan.target,
    mode: plan.mode,
    state: plan.state,
    applied: Boolean(apply),
    tokens: plan.tokens,
    planned,
    written,
    ok: true,
  };
  if (apply) {
    result.verification = verifyRepo(plan.target);
    result.ok = result.verification.ok;
  }
  return result;
}
