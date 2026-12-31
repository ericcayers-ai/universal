import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { auditRepo, buildRepo, planRepoBuild, scaffoldRepo, verifyRepo } from "../src/universal/repo.mjs";
import { bundledSkills, loadLayoutManifest } from "../src/universal/manifest.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function tempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

test("scaffoldRepo refuses non-empty and missing-name targets", () => {
  const tmp = tempDir("universal-repo-");
  try {
    const busy = path.join(tmp, "busy");
    fs.mkdirSync(busy);
    fs.writeFileSync(path.join(busy, "keep.txt"), "keep");
    assert.throws(() => scaffoldRepo({ target: busy, name: "Busy" }), /not empty/);
    assert.equal(fs.readFileSync(path.join(busy, "keep.txt"), "utf8"), "keep");
    assert.throws(() => scaffoldRepo({ target: path.join(tmp, "x"), name: "  " }), /requires --name/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("scaffoldRepo renders all blueprint files, tokens, extra dirs and the layout skill", () => {
  const tmp = tempDir("universal-repo-");
  try {
    const target = path.join(tmp, "demo");
    const manifest = loadLayoutManifest("repo");
    const result = scaffoldRepo({
      target,
      name: "Demo Project",
      description: "A demo project description.",
      owner: "maintainers",
      date: "2026-03-04",
    });
    assert.equal(result.files.length, fs.readdirSync(path.join(ROOT, "blueprints", "repo"), { recursive: true }).filter((name) => fs.statSync(path.join(ROOT, "blueprints", "repo", name)).isFile()).length);
    for (const file of manifest.requiredFiles) {
      assert.equal(fs.existsSync(path.join(target, file)), true, `missing ${file}`);
    }
    for (const dir of manifest.extraDirs) {
      assert.equal(fs.statSync(path.join(target, dir)).isDirectory(), true, `missing extra dir ${dir}`);
    }
    const skills = bundledSkills(manifest);
    assert.ok(skills.length >= 10);
    for (const id of skills) {
      assert.equal(fs.existsSync(path.join(target, "skills", id, "SKILL.md")), true, `missing skill ${id}`);
    }
    for (const file of ["skills/repo-layout/references/layout.md", "skills/repo-layout/references/workflows.md", "skills/repo-builder/references/adopting-existing-repos.md"]) {
      assert.equal(fs.existsSync(path.join(target, file)), true, `missing ${file}`);
    }
    assert.ok(result.skillFiles >= 16);
    const readme = fs.readFileSync(path.join(target, "README.md"), "utf8");
    assert.ok(readme.includes("Demo Project"));
    assert.ok(readme.includes("A demo project description."));
    const trd = fs.readFileSync(path.join(target, "docs", "02-TRD.md"), "utf8");
    assert.ok(trd.includes("src/demo_project/"));
    for (const file of ["README.md", "AGENTS.md", "docs/SPEC-INDEX.md", "docs/02-TRD.md", "tasks/NOW.md", "prompts/CHANGELOG.md", "src/README.md", "DESIGN.md"]) {
      const content = fs.readFileSync(path.join(target, file), "utf8");
      assert.equal(/\{\{\s*\w+\s*\}\}/.test(content), false, `unresolved token in ${file}`);
    }
    const evalConfig = fs.readFileSync(path.join(target, "promptfoo", "promptfooconfig.yaml"), "utf8");
    const promptsBlock = evalConfig.split(/^providers:/m)[0];
    const promptRefs = [...promptsBlock.matchAll(/^\s*-\s+"([^"]+)"/gm)].map((match) => match[1]);
    assert.ok(promptRefs.length > 0, "no prompt refs parsed from starter eval config");
    for (const ref of promptRefs) {
      assert.equal(fs.existsSync(path.join(target, ref)), true, `starter eval references missing file ${ref}`);
    }
    const verified = verifyRepo(target);
    assert.equal(verified.ok, true, JSON.stringify(verified.checks.filter((c) => !c.ok)));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("generated repository gates pass immediately and fail on a planted doc defect", () => {
  const tmp = tempDir("universal-repo-");
  try {
    const target = path.join(tmp, "demo");
    scaffoldRepo({ target, name: "Gate Demo", description: "Gate check.", date: "2026-03-04" });
    const docs = spawnSync(process.execPath, ["scripts/docs_gate.mjs"], { cwd: target, encoding: "utf8" });
    assert.equal(docs.status, 0, docs.stdout + docs.stderr);
    assert.match(docs.stdout, /PASS: documentation gate/);
    const gate = spawnSync(process.execPath, ["scripts/gate.mjs"], { cwd: target, encoding: "utf8" });
    assert.equal(gate.status, 0, gate.stdout + gate.stderr);
    assert.match(gate.stdout, /PASS: repository gate/);

    // Planted defect: a numbered spec not indexed.
    fs.writeFileSync(path.join(target, "docs", "08-UNINDEXED.md"), "# 08: Unindexed\n\nSome text.\n");
    const failing = spawnSync(process.execPath, ["scripts/docs_gate.mjs"], { cwd: target, encoding: "utf8" });
    assert.notEqual(failing.status, 0);
    assert.match(failing.stdout, /numbered specs are indexed/);
    fs.rmSync(path.join(target, "docs", "08-UNINDEXED.md"));

    // Planted defect: broken local link.
    fs.appendFileSync(path.join(target, "README.md"), "\n[broken](docs/DOES-NOT-EXIST.md)\n");
    const broken = spawnSync(process.execPath, ["scripts/docs_gate.mjs"], { cwd: target, encoding: "utf8" });
    assert.notEqual(broken.status, 0);
    assert.match(broken.stdout, /local Markdown links resolve/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("generated gates work in a path containing spaces and non-ASCII characters", () => {
  const tmp = tempDir("universal-repo-space-");
  try {
    const target = path.join(tmp, "my project café");
    const result = scaffoldRepo({ target, name: "Space Project", description: "Path check.", date: "2026-03-04" });
    assert.equal(result.tokens.project_name, "Space Project");
    const docs = spawnSync(process.execPath, ["scripts/docs_gate.mjs"], { cwd: target, encoding: "utf8" });
    assert.equal(docs.status, 0, `${docs.stdout}\n${docs.stderr}`);
    const gate = spawnSync(process.execPath, ["scripts/gate.mjs"], { cwd: target, encoding: "utf8" });
    assert.equal(gate.status, 0, `${gate.stdout}\n${gate.stderr}`);
    assert.match(gate.stdout, /PASS: repository gate/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("auditRepo classifies empty, existing, partial and compliant repositories", () => {
  const tmp = tempDir("universal-repo-");
  try {
    const fresh = path.join(tmp, "fresh");
    const missing = auditRepo(fresh);
    assert.equal(missing.state, "empty");
    assert.equal(missing.suggestedAction, "create");
    assert.ok(missing.missingFiles.includes("AGENTS.md"));
    assert.ok(missing.missingSkills.includes("repo-builder"));

    const legacy = path.join(tmp, "legacy");
    fs.mkdirSync(path.join(legacy, "src"), { recursive: true });
    fs.writeFileSync(path.join(legacy, "README.md"), "# Legacy App\n");
    fs.writeFileSync(path.join(legacy, "src", "index.js"), "export const value = 1;\n");
    const existing = auditRepo(legacy);
    assert.equal(existing.state, "existing");
    assert.equal(existing.suggestedAction, "repair");
    assert.ok(existing.missingFiles.includes("AGENTS.md"));

    scaffoldRepo({ target: path.join(tmp, "full"), name: "Full App", date: "2026-01-02" });
    const compliant = auditRepo(path.join(tmp, "full"));
    assert.equal(compliant.state, "compliant");
    assert.equal(compliant.ok, true);
    assert.equal(compliant.suggestedAction, "none");

    const partial = path.join(tmp, "full");
    fs.rmSync(path.join(partial, "docs", "WRITING-STANDARD.md"));
    const partialAudit = auditRepo(partial);
    assert.equal(partialAudit.state, "partial");
    assert.equal(partialAudit.suggestedAction, "repair");
    assert.ok(partialAudit.missingFiles.includes("docs/WRITING-STANDARD.md"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("buildRepo creates a full repository from an empty folder and is dry-run by default", () => {
  const tmp = tempDir("universal-repo-");
  try {
    const target = path.join(tmp, "fresh");
    const manifest = loadLayoutManifest("repo");
    const dry = buildRepo({ target, name: "Fresh App", description: "Fresh description.", date: "2026-01-02" });
    assert.equal(dry.mode, "create");
    assert.equal(dry.applied, false);
    assert.equal(fs.existsSync(target), false);
    assert.equal(dry.planned.files.length, fs.readdirSync(path.join(ROOT, "blueprints", "repo"), { recursive: true }).filter((name) => fs.statSync(path.join(ROOT, "blueprints", "repo", name)).isFile()).length);
    assert.deepEqual(dry.planned.skills.slice().sort(), bundledSkills(manifest).slice().sort());

    const applied = buildRepo({ target, name: "Fresh App", description: "Fresh description.", date: "2026-01-02", apply: true });
    assert.equal(applied.mode, "create");
    assert.equal(applied.ok, true, JSON.stringify(applied.verification.checks.filter((c) => !c.ok)));
    assert.equal(auditRepo(target).state, "compliant");
    assert.equal(fs.existsSync(path.join(target, "skills", "repo-builder", "SKILL.md")), true);
    assert.match(fs.readFileSync(path.join(target, "docs", "WRITING-STANDARD.md"), "utf8"), /ASD-STE100/);

    const again = buildRepo({ target, date: "2026-01-02", apply: true });
    assert.equal(again.mode, "noop");
    assert.equal(again.written.writtenFileCount, 0);
    assert.equal(again.ok, true);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("buildRepo adopts an existing repository additively without overwriting files", () => {
  const tmp = tempDir("universal-repo-");
  try {
    const target = path.join(tmp, "legacy");
    fs.mkdirSync(path.join(target, "src"), { recursive: true });
    const readme = "# Legacy Tool\n\nExisting readme that must survive.\n";
    const source = "export const value = 1;\n";
    fs.writeFileSync(path.join(target, "README.md"), readme);
    fs.writeFileSync(path.join(target, "src", "index.js"), source);
    fs.writeFileSync(
      path.join(target, "package.json"),
      JSON.stringify({ name: "legacy-tool", description: "Existing package description.", author: "Example Maintainers" }, null, 2),
    );

    const dry = buildRepo({ target, date: "2026-01-02" });
    assert.equal(dry.mode, "repair");
    assert.equal(dry.applied, false);
    assert.equal(fs.existsSync(path.join(target, "AGENTS.md")), false);
    assert.equal(dry.tokens.project_name, "legacy-tool");
    assert.equal(dry.tokens.one_liner, "Existing package description.");
    assert.equal(dry.tokens.owner, "Example Maintainers");
    assert.ok(!dry.planned.files.includes("README.md"));

    const applied = buildRepo({ target, date: "2026-01-02", apply: true });
    assert.equal(applied.ok, true, JSON.stringify(applied.verification?.checks?.filter((c) => !c.ok)));
    assert.equal(fs.readFileSync(path.join(target, "README.md"), "utf8"), readme);
    assert.equal(fs.readFileSync(path.join(target, "src", "index.js"), "utf8"), source);
    assert.match(fs.readFileSync(path.join(target, "AGENTS.md"), "utf8"), /legacy-tool/);
    assert.equal(fs.existsSync(path.join(target, "skills", "repo-builder", "SKILL.md")), true);
    assert.equal(auditRepo(target).state, "compliant");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("buildRepo repairs a partial scaffold, keeps modified files and is idempotent", () => {
  const tmp = tempDir("universal-repo-");
  try {
    const target = path.join(tmp, "partial");
    scaffoldRepo({ target, name: "Partial App", date: "2026-01-02" });
    fs.rmSync(path.join(target, "DESIGN.md"));
    fs.rmSync(path.join(target, "skills", "repo-builder"), { recursive: true });
    const customReadme = "# Custom Readme\n\nKept by repair.\n";
    fs.writeFileSync(path.join(target, "README.md"), customReadme);

    const audit = auditRepo(target);
    assert.equal(audit.state, "partial");
    assert.ok(audit.missingFiles.includes("DESIGN.md"));
    assert.ok(audit.missingSkills.includes("repo-builder"));

    const plan = planRepoBuild({ target, date: "2026-01-02" });
    assert.equal(plan.mode, "repair");
    assert.deepEqual(plan.files.map((file) => file.path), ["DESIGN.md"]);
    assert.deepEqual(plan.skills.map((skill) => skill.id), ["repo-builder"]);

    const applied = buildRepo({ target, date: "2026-01-02", apply: true });
    assert.equal(applied.ok, true, JSON.stringify(applied.verification?.checks?.filter((c) => !c.ok)));
    assert.equal(fs.readFileSync(path.join(target, "README.md"), "utf8"), customReadme);
    assert.equal(fs.existsSync(path.join(target, "DESIGN.md")), true);
    assert.equal(fs.existsSync(path.join(target, "skills", "repo-builder", "references", "adopting-existing-repos.md")), true);
    assert.equal(auditRepo(target).state, "compliant");
    assert.equal(buildRepo({ target, date: "2026-01-02" }).mode, "noop");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("verifyRepo reports missing files, unresolved tokens and personal paths", () => {
  const tmp = tempDir("universal-repo-");
  try {
    const target = path.join(tmp, "demo");
    scaffoldRepo({ target, name: "Verify Demo", date: "2026-03-04" });
    fs.rmSync(path.join(target, "DESIGN.md"));
    fs.appendFileSync(path.join(target, "README.md"), "\n{{ leftover }}\n");
    const personal = ["C:", "Users", "someone", "file.txt"].join("/");
    fs.appendFileSync(path.join(target, "docs", "STATUS.md"), `\n${personal}\n`);
    const result = verifyRepo(target);
    assert.equal(result.ok, false);
    const failed = result.checks.filter((c) => !c.ok).map((c) => c.name);
    assert.ok(failed.includes("required files present"));
    assert.ok(failed.includes("no unresolved template tokens"));
    assert.ok(failed.includes("no personal absolute paths"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
