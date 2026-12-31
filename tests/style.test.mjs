import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { DEFAULT_STYLE_SCOPE, lintDocument } from "../src/universal/style.mjs";
import { runDocStyle } from "../scripts/doc-style.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BIN = path.join(ROOT, "bin", "universal.mjs");

test("lintDocument flags long instructions, long paragraphs and banned prose", () => {
  const longInstruction = `- ${Array.from({ length: 21 }, (_, i) => `word${i}`).join(" ")}.`;
  const findings = lintDocument(longInstruction, { file: "a.md" });
  assert.ok(findings.some((finding) => finding.rule === "instruction-length" && finding.line === 1));

  const paragraph = `${Array.from({ length: 26 }, (_, i) => `token${i}`).join(" ")}.`;
  assert.ok(lintDocument(paragraph, { file: "b.md" }).some((finding) => finding.rule === "sentence-length"));

  const rules = lintDocument("Please simply utilize the gate; it is obvious.", { file: "c.md" }).map((finding) => finding.rule);
  assert.ok(rules.includes("banned-word"));
  assert.ok(rules.includes("semicolon"));
});

test("lintDocument ignores frontmatter, headings, tables, code and URLs", () => {
  const long = (prefix, count) => Array.from({ length: count }, (_, i) => `${prefix}${i}`).join(" ");
  const markdown = [
    "---",
    "name: demo",
    `description: ${long("meta", 40)}.`,
    "---",
    `# ${long("heading", 40)}`,
    "",
    "| a | b |",
    "|---|---|",
    `| ${long("cell", 40)} | x |`,
    "",
    "```bash",
    `echo ${long("code", 40)}; true`,
    "```",
    "",
    "Use `run/write; etc. simply` and see https://example.test/a/b/c today.",
  ].join("\n");
  assert.deepEqual(lintDocument(markdown, { file: "ok.md" }), []);
});

test("lintDocument accepts short active prose and rejects slash pairs and filler", () => {
  assert.deepEqual(lintDocument("- Run the gate. Read the output.\n\nUse one term for one concept.", { file: "ok.md" }), []);
  const rules = lintDocument("- Read/write files with the tool. Note that this is easy and/or fast.", { file: "bad.md" }).map((finding) => finding.rule);
  assert.ok(rules.includes("slash-pair"));
  assert.ok(rules.includes("ambiguous-connector"));
  assert.ok(rules.includes("banned-word"));
});

test("enforced writing scope exists and passes", () => {
  for (const target of DEFAULT_STYLE_SCOPE) {
    assert.equal(fs.existsSync(path.join(ROOT, target)), true, `missing enforced target ${target}`);
  }
  const result = runDocStyle({ root: ROOT });
  assert.equal(result.ok, true, result.errors.map((finding) => `${finding.file}:${finding.line} ${finding.rule} ${finding.message}`).join("\n"));
  assert.ok(result.files >= 15);
});

test("CLI universal style exits 0 on clean docs and 1 on findings", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "universal-style-"));
  try {
    const clean = path.join(tmp, "clean.md");
    fs.writeFileSync(clean, "# Clean\n\n- Run the gate.\n");
    const ok = spawnSync(process.execPath, [BIN, "style", clean, "--json"], { cwd: ROOT, encoding: "utf8" });
    assert.equal(ok.status, 0, ok.stderr);
    assert.equal(JSON.parse(ok.stdout).ok, true);

    const bad = path.join(tmp, "bad.md");
    fs.writeFileSync(bad, `# Bad\n\n- ${Array.from({ length: 30 }, (_, i) => `word${i}`).join(" ")}.\n`);
    const fail = spawnSync(process.execPath, [BIN, "style", bad, "--json"], { cwd: ROOT, encoding: "utf8" });
    assert.equal(fail.status, 1);
    assert.equal(JSON.parse(fail.stdout).ok, false);

    const missing = spawnSync(process.execPath, [BIN, "style", path.join(tmp, "nope.md")], { cwd: ROOT, encoding: "utf8" });
    assert.equal(missing.status, 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
