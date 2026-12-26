import fs from "node:fs";
import path from "node:path";

export function toPosix(value) {
  return String(value).split(path.sep).join("/");
}

export function exists(target) {
  try {
    fs.lstatSync(target);
    return true;
  } catch {
    return false;
  }
}

export function isDirectory(target) {
  try {
    return fs.statSync(target).isDirectory();
  } catch {
    return false;
  }
}

export function isFile(target) {
  try {
    return fs.statSync(target).isFile();
  } catch {
    return false;
  }
}

export function ensureDir(target) {
  fs.mkdirSync(target, { recursive: true });
}

export function readJson(file) {
  let raw;
  try {
    raw = fs.readFileSync(file, "utf8");
  } catch (error) {
    throw new Error(`Cannot read JSON file ${file}: ${error.message}`);
  }
  try {
    return JSON.parse(stripBom(raw));
  } catch (error) {
    throw new Error(`Invalid JSON in ${file}: ${error.message}`);
  }
}

export function readText(file) {
  return fs.readFileSync(file, "utf8");
}

export function writeText(file, content) {
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, content, "utf8");
}

export function isInside(parent, child) {
  const rel = path.relative(path.resolve(parent), path.resolve(child));
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

export function walkFiles(root) {
  const files = [];
  const skip = new Set([".git", "node_modules", "__pycache__", ".venv", "dist", "coverage"]);
  function visit(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (skip.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) visit(full);
      else if (entry.isFile()) files.push(full);
    }
  }
  if (isDirectory(root)) visit(root);
  return files;
}

export function copyDirRecursive(source, target) {
  ensureDir(target);
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const from = path.join(source, entry.name);
    const to = path.join(target, entry.name);
    if (entry.isDirectory()) copyDirRecursive(from, to);
    else if (entry.isFile()) {
      ensureDir(path.dirname(to));
      fs.copyFileSync(from, to);
    }
  }
}

export function copyFileWithBackup(source, target, { force = false, now = new Date() } = {}) {
  if (exists(target)) {
    if (!force) return { status: "skipped-existing" };
    if (!isFile(target)) return { status: "skipped-nonfile" };
    const stamp = now.toISOString().replace(/[-:.TZ]/g, "").slice(0, 14);
    const backup = `${target}.bak-${stamp}`;
    fs.renameSync(target, backup);
    ensureDir(path.dirname(target));
    fs.copyFileSync(source, target);
    return { status: "replaced", backup };
  }
  ensureDir(path.dirname(target));
  fs.copyFileSync(source, target);
  return { status: "created" };
}

export function writeTextWithBackup(target, content, { force = false, now = new Date() } = {}) {
  if (exists(target)) {
    if (isFile(target) && fs.readFileSync(target, "utf8") === content) {
      return { status: "skipped-identical" };
    }
    if (!force) return { status: "skipped-existing" };
    if (!isFile(target)) return { status: "skipped-nonfile" };
    const stamp = now.toISOString().replace(/[-:.TZ]/g, "").slice(0, 14);
    const backup = `${target}.bak-${stamp}`;
    fs.renameSync(target, backup);
    writeText(target, content);
    return { status: "replaced", backup };
  }
  writeText(target, content);
  return { status: "created" };
}

export function stripBom(value) {
  return String(value).replace(/^\uFEFF/, "");
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
