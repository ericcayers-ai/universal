import fs from "node:fs";
import path from "node:path";
import { ensureDir, exists, isDirectory, readText, walkFiles, writeText } from "./fs-utils.mjs";
import { loadLayoutManifest, repoPath } from "./manifest.mjs";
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
  const blueprintRoot = repoPath("blueprints", "repo");
  const files = [];
  for (const source of walkFiles(blueprintRoot)) {
    const rel = path.relative(blueprintRoot, source).split(path.sep).join("/");
    const rendered = renderTokens(readText(source), tokens);
    writeText(path.join(boundary, rel), rendered);
    files.push(rel);
  }
  for (const dir of manifest.extraDirs ?? []) ensureDir(path.join(boundary, dir));

  let skillFiles = 0;
  if (manifest.includeLayoutSkill) {
    const skillSource = repoPath("skills-pack", "repo-layout");
    for (const source of walkFiles(skillSource)) {
      const rel = path.relative(skillSource, source);
      const destination = path.join(boundary, "skills", "repo-layout", rel);
      ensureDir(path.dirname(destination));
      fs.copyFileSync(source, destination);
      skillFiles++;
    }
  }
  return { target: boundary, tokens, files, extraDirs: manifest.extraDirs ?? [], skillFiles, now };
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
