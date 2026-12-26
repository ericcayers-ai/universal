import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { scaffoldRepo, verifyRepo } from "../src/universal/repo.mjs";
import { loadLayoutManifest } from "../src/universal/manifest.mjs";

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
    for (const file of ["skills/repo-layout/SKILL.md", "skills/repo-layout/references/layout.md", "skills/repo-layout/references/workflows.md"]) {
      assert.equal(fs.existsSync(path.join(target, file)), true, `missing ${file}`);
    }
    assert.ok(result.skillFiles >= 5);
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
