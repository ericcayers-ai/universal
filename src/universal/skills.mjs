import fs from "node:fs";
import path from "node:path";
import { readText, walkFiles } from "./fs-utils.mjs";
import { bundledSkills, loadLayoutManifest, repoPath } from "./manifest.mjs";

function unquote(value) {
  const text = String(value ?? "").trim();
  if ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith("'") && text.endsWith("'"))) {
    return text.slice(1, -1).replace(/\\"/g, '"');
  }
  return text;
}

export function parseSkillFile(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(String(text).replace(/^\uFEFF/, ""));
  if (!match) return { name: "", description: "", body: String(text).trim() };
  const frontmatter = match[1];
  const field = (key) => {
    const found = new RegExp(`^${key}:\\s*(.*)$`, "m").exec(frontmatter);
    return found ? unquote(found[1]) : "";
  };
  return { name: field("name"), description: field("description"), body: match[2].trim() };
}

export function loadSkillsPack(manifest = loadLayoutManifest("repo")) {
  const skills = [];
  for (const id of bundledSkills(manifest)) {
    const dir = repoPath("skills-pack", id);
    const file = path.join(dir, "SKILL.md");
    if (!fs.existsSync(file)) throw new Error(`Bundled skill is missing SKILL.md: skills-pack/${id}/SKILL.md`);
    const parsed = parseSkillFile(readText(file));
    if (parsed.name !== id) throw new Error(`Bundled skill frontmatter name mismatch: ${id} -> ${parsed.name || "(none)"}`);
    const referencesDir = path.join(dir, "references");
    const references = fs.existsSync(referencesDir)
      ? walkFiles(referencesDir)
          .map((entry) => path.relative(dir, entry).split(path.sep).join("/"))
          .sort()
      : [];
    skills.push({
      id,
      name: parsed.name,
      description: parsed.description,
      path: `skills-pack/${id}/SKILL.md`,
      references,
      fileCount: walkFiles(dir).length,
    });
  }
  return skills;
}

export function getBundledSkill(id, manifest = loadLayoutManifest("repo")) {
  const skills = loadSkillsPack(manifest);
  const skill = skills.find((entry) => entry.id === id);
  if (!skill) {
    const available = skills.map((entry) => entry.id).join(", ");
    throw new Error(`Unknown bundled skill: ${id}. Available: ${available}`);
  }
  return skill;
}
