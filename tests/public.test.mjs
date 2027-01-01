import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hashProjectId, runPublicGate } from "../scripts/public-gate.mjs";
import { auditDrift } from "../scripts/resync-audit.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function tempCopy() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "universal-gate-"));
  fs.cpSync(ROOT, tmp, {
    recursive: true,
    filter: (src) => {
      const rel = path.relative(ROOT, src).split(path.sep).join("/");
      return !(rel === ".git" || rel.startsWith(".git/") || rel === "node_modules" || rel.startsWith("node_modules/"));
    },
  });
  return tmp;
}

function failedNames(result) {
  return result.checks.filter((check) => !check.ok).map((check) => check.name);
}

test("public gate passes on the real repository", () => {
  const result = runPublicGate({ root: ROOT });
  const failed = result.checks.filter((check) => !check.ok);
  assert.deepEqual(failed, [], failed.map((c) => `${c.name}: ${c.detail}`).join("\n"));
  assert.equal(result.ok, true);
  assert.ok(result.checks.length >= 20);
});

test("public gate fails on a planted personal path", () => {
  const tmp = tempCopy();
  try {
    const personal = ["C:", "Users", "alice", "secret-notes.md"].join("/");
    fs.appendFileSync(path.join(tmp, "docs", "STATUS.md"), `\nSee ${personal}\n`);
    const result = runPublicGate({ root: tmp });
    assert.equal(result.ok, false);
    assert.ok(failedNames(result).includes("no personal absolute paths"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("public gate fails on a planted secret literal", () => {
  const tmp = tempCopy();
  try {
    const fakeKey = ["ghp_", "A".repeat(36)].join("");
    fs.writeFileSync(path.join(tmp, "notes.txt"), `token ${fakeKey}\n`, "utf8");
    const result = runPublicGate({ root: tmp });
    assert.equal(result.ok, false);
    assert.ok(failedNames(result).includes("no secret-like literals"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("public gate fails on a literal masked-placeholder string", () => {
  const tmp = tempCopy();
  try {
    const placeholder = ["<", "PII"].join("") + " type something";
    fs.appendFileSync(path.join(tmp, "README.md"), `\n${placeholder}\n`);
    const result = runPublicGate({ root: tmp });
    assert.equal(result.ok, false);
    assert.ok(failedNames(result).includes("no placeholder or template tokens outside blueprints"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("public gate fails on a hashed banned project identifier", () => {
  const tmp = tempCopy();
  try {
    const marker = "SyntheticPrivateProjectX";
    fs.appendFileSync(path.join(tmp, "playbooks", "README.md"), `\n${marker}\n`);
    const result = runPublicGate({ root: tmp, extraBannedHashes: [hashProjectId(marker)] });
    assert.equal(result.ok, false);
    assert.ok(failedNames(result).includes("no project-specific or third-party identifiers"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("public gate fails on an unapproved skill directory or a manifest mismatch", () => {
  const tmp = tempCopy();
  try {
    fs.mkdirSync(path.join(tmp, "skills-pack", "someone-else-skill"), { recursive: true });
    fs.writeFileSync(path.join(tmp, "skills-pack", "someone-else-skill", "SKILL.md"), "# third party\n");
    const result = runPublicGate({ root: tmp });
    assert.equal(result.ok, false);
    assert.ok(failedNames(result).includes("only manifest-approved original skills are bundled"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  const tmp2 = tempCopy();
  try {
    const manifestPath = path.join(tmp2, "layout", "repo-layout.manifest.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    manifest.bundledSkills.push("missing-skill");
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    const result = runPublicGate({ root: tmp2 });
    assert.equal(result.ok, false);
    assert.ok(failedNames(result).includes("only manifest-approved original skills are bundled"));
    assert.match(result.checks.find((c) => c.name === "only manifest-approved original skills are bundled").detail, /missing: missing-skill/);
  } finally {
    fs.rmSync(tmp2, { recursive: true, force: true });
  }
});

test("public gate fails when the skills catalog misses a bundled skill", () => {
  const tmp = tempCopy();
  try {
    const docPath = path.join(tmp, "docs", "SKILLS-PACK.md");
    fs.writeFileSync(docPath, fs.readFileSync(docPath, "utf8").replaceAll("evidence-check", "evidence-helper"));
    const result = runPublicGate({ root: tmp });
    assert.equal(result.ok, false);
    assert.ok(failedNames(result).includes("directive present: built-in skills catalog"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("public gate fails when bundled skills or writing-standard wiring regress", () => {
  const tmp = tempCopy();
  try {
    fs.appendFileSync(
      path.join(tmp, "skills-pack", "repo-layout", "SKILL.md"),
      "\n- This sentence is far too long for the Simplified Technical English style gate because it keeps adding unnecessary words well past the limit.\n",
    );
    const result = runPublicGate({ root: tmp });
    assert.equal(result.ok, false);
    assert.ok(failedNames(result).includes("writing standard passes on enforced scope"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  const tmp2 = tempCopy();
  try {
    const docPath = path.join(tmp2, "docs", "DOCS-PROTOCOL.md");
    fs.writeFileSync(docPath, fs.readFileSync(docPath, "utf8").replaceAll("WRITING-STANDARD.md", "WRITING.md"));
    const result = runPublicGate({ root: tmp2 });
    assert.equal(result.ok, false);
    assert.ok(failedNames(result).includes("directive present: writing standard wired"));
  } finally {
    fs.rmSync(tmp2, { recursive: true, force: true });
  }
});

test("public gate fails on missing required files, oversized files and broken links", () => {
  const tmp = tempCopy();
  try {
    fs.rmSync(path.join(tmp, "SECURITY.md"));
    const big = path.join(tmp, "docs", "huge.txt");
    fs.writeFileSync(big, "x".repeat(1_600_000));
    fs.appendFileSync(path.join(tmp, "README.md"), "\n[missing](docs/NO-SUCH-FILE.md)\n");
    const result = runPublicGate({ root: tmp });
    assert.equal(result.ok, false);
    const failed = failedNames(result);
    assert.ok(failed.includes("required public files present"));
    assert.ok(failed.includes("no oversized or unexpected binaries"));
    assert.ok(failed.includes("local Markdown links resolve"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("public gate fails when roster and docs drift", () => {
  const tmp = tempCopy();
  try {
    const profilePath = path.join(tmp, "profiles", "opencode", "AGENTS.md");
    const content = fs.readFileSync(profilePath, "utf8").replaceAll("frontend-planner", "frontend-helper");
    fs.writeFileSync(profilePath, content);
    const result = runPublicGate({ root: tmp });
    assert.equal(result.ok, false);
    assert.ok(failedNames(result).includes("agent roster valid and exposed in docs"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("public gate validates roster and role files from the target root, not its own checkout", () => {
  const tmp = tempCopy();
  try {
    const rosterPath = path.join(tmp, "profiles", "opencode", "agents.roster.json");
    const roster = JSON.parse(fs.readFileSync(rosterPath, "utf8"));
    roster.schemaVersion = 999;
    fs.writeFileSync(rosterPath, JSON.stringify(roster, null, 2));
    const invalidRoster = runPublicGate({ root: tmp });
    assert.equal(invalidRoster.ok, false);
    assert.ok(failedNames(invalidRoster).includes("agent roster valid and exposed in docs"));

    const roster2 = JSON.parse(fs.readFileSync(path.join(ROOT, "profiles", "opencode", "agents.roster.json"), "utf8"));
    fs.writeFileSync(rosterPath, JSON.stringify(roster2, null, 2));
    const checkerPath = path.join(tmp, "profiles", "opencode", "agents", "checker.md");
    const checker = fs.readFileSync(checkerPath, "utf8");
    fs.writeFileSync(checkerPath, checker.replace(/  - action: edit\r?\n    resource: "\*"\r?\n    effect: deny\r?\n/, ""));
    const brokenRole = runPublicGate({ root: tmp });
    assert.equal(brokenRole.ok, false);
    assert.ok(failedNames(brokenRole).includes("agent roster valid and exposed in docs"));

    const profilePath = path.join(tmp, "profiles", "opencode", "AGENTS.md");
    const profile = fs.readFileSync(profilePath, "utf8");
    const mismatchedProfile = profile.replace(/(\| `frontend-planner` \| [^|]+ \|) read-only \/ no-web \/ no-shell( \|)/, "$1 read-only / web / no-shell$2");
    assert.notEqual(mismatchedProfile, profile);
    fs.writeFileSync(profilePath, mismatchedProfile);
    const mismatchedRow = runPublicGate({ root: tmp });
    assert.equal(mismatchedRow.ok, false);
    assert.ok(failedNames(mismatchedRow).includes("agent roster valid and exposed in docs"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("public gate rejects capability-table regressions and web=true/deny conflicts from target root", () => {
  const mutate = (relativeFile, transform) => {
    const tmp = tempCopy();
    try {
      const file = path.join(tmp, relativeFile);
      const before = fs.readFileSync(file, "utf8");
      const after = transform(before);
      assert.notEqual(after, before, `transform did not change ${relativeFile}`);
      fs.writeFileSync(file, after);
      const result = runPublicGate({ root: tmp });
      assert.equal(result.ok, false);
      assert.ok(failedNames(result).includes("agent roster valid and exposed in docs"));
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  };

  mutate("docs/AGENT-ROSTER.md", (text) =>
    text.replace("| `researcher` | read-only, web, no-shell |", "| `researcher` | read-only, no-web, no-shell |"),
  );
  mutate("docs/AGENT-ROSTER.md", (text) =>
    text.replace("| `checker` | read-only, no-web, shell (real read-only gates/tests) |", "| `checker` | read-only, no-web, no-shell (real read-only gates/tests) |"),
  );
  mutate("profiles/opencode/AGENTS.md", (text) =>
    text.replace(/(\| `checker` \|[^\n]*\|) read-only \/ no-web \/ shell( \|)/, "$1 read-only / no-web / no-shell$2"),
  );
  mutate("profiles/opencode/agents.roster.json", (text) => {
    const roster = JSON.parse(text);
    roster.roles.find((role) => role.id === "oracle").capabilities.web = true;
    return JSON.stringify(roster, null, 2);
  });
  mutate("profiles/opencode/agents/checker.md", (text) =>
    text.replace(
      /(  - action: read\r?\n    resource: "\*\.env\.example"\r?\n    effect: allow\r?\n)(---)/,
      "$1  - action: edit\n    resource: \"*\"\n    effect: allow\n$2",
    ),
  );
  mutate("profiles/opencode/agents/checker.md", (text) =>
    text.replace(/    effect: deny\r?\n/, "    effect: bogus-effect\n"),
  );
  mutate("profiles/opencode/agents/checker.md", (text) =>
    text.replace(
      /(  - action: read\r?\n    resource: "\.env"\r?\n    effect: deny\r?\n)/,
      "  - action: read\n    resource: \"*.env\"\n    effect: allow\n$1",
    ),
  );
});

test("research briefing has at least 10 dated GitHub citations", () => {
  const dir = path.join(ROOT, "docs", "research");
  const files = fs.readdirSync(dir).filter((name) => name.endsWith(".md"));
  assert.ok(files.length >= 1);
  const text = files.map((name) => fs.readFileSync(path.join(dir, name), "utf8")).join("\n");
  const urls = new Set(text.match(/https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+/g) ?? []);
  assert.ok(urls.size >= 10, `only ${urls.size} GitHub citations`);
});

test("README and root docs carry the copy-paste install prompt and balanced governance", () => {
  const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
  const prompt = fs.readFileSync(path.join(ROOT, "docs", "INSTALL-PROMPT.md"), "utf8");
  const governance = fs.readFileSync(path.join(ROOT, "docs", "SELF-GOVERNANCE.md"), "utf8");
  assert.match(readme, /Copy-paste install prompt/);
  assert.match(readme, /harness connect/);
  assert.match(readme, /Consider optional plugins and MCP\/tool servers/);
  assert.match(prompt, /```text/);
  assert.match(prompt, /harness connect/);
  assert.match(prompt, /fallback/);
  assert.match(prompt, /ask me\s+before installing/i);
  assert.match(prompt, /mcp\/README\.md/);
  assert.match(governance, /Default: lightweight rules/);
  assert.match(governance, /Escalate: when a playbook applies/);
});

test("canonical eight-state labels stay consistent across playbooks, planner and blueprint", () => {
  const canonical = "default, hover, focus-visible, active, disabled, loading, error and success/empty";
  const normalize = (text) => text.replace(/`/g, "").replace(/\s+/g, " ");
  const frontend = normalize(fs.readFileSync(path.join(ROOT, "playbooks", "FRONTEND-OVERHAUL.md"), "utf8"));
  const product = normalize(fs.readFileSync(path.join(ROOT, "playbooks", "PRODUCT-UX-OVERHAUL.md"), "utf8"));
  const planner = normalize(fs.readFileSync(path.join(ROOT, "profiles", "opencode", "agents", "frontend-planner.md"), "utf8"));
  const design = normalize(fs.readFileSync(path.join(ROOT, "blueprints", "repo", "DESIGN.md"), "utf8"));
  assert.ok(frontend.includes(canonical), "FRONTEND-OVERHAUL missing canonical eight-state list");
  assert.ok(product.includes(canonical), "PRODUCT-UX-OVERHAUL missing canonical eight-state list");
  assert.ok(planner.includes(canonical), "frontend-planner missing canonical eight-state list");
  assert.ok(design.includes(canonical), "blueprint DESIGN missing canonical eight-state list");
  assert.ok((product.match(new RegExp(canonical, "g")) ?? []).length >= 4, "PRODUCT-UX-OVERHAUL should use the canonical list throughout");
});

test("profile keeps each canonical rule once (no duplicated bloat blocks)", () => {
  const profile = fs.readFileSync(path.join(ROOT, "profiles", "opencode", "AGENTS.md"), "utf8");
  assert.equal((profile.match(/### Frontend identity distinctness and creative divergence/g) ?? []).length, 1);
  assert.equal((profile.match(/In plan-conformance mode/g) ?? []).length, 1);
  assert.equal((profile.match(/Capability manifests may show only/g) ?? []).length, 1);
  assert.equal((profile.match(/Verify independently\./g) ?? []).length, 1);
  assert.equal((profile.match(/Leave no processes behind/g) ?? []).length, 1);
  for (const phrase of [/Keep durable state in files/gi, /Never poll background artifact/gi, /One writer per file or worktree/gi, /remediation cycles per failure class/gi]) {
    assert.equal((profile.match(phrase) ?? []).length, 1, `duplicated canonical rule: ${phrase}`);
  }
  const extensions = fs.readFileSync(path.join(ROOT, "docs", "EXTENSIONS.md"), "utf8").replace(/\s+/g, " ");
  assert.match(extensions, /codebase knowledge/i);
  assert.match(extensions, /ask the owner before installing, enabling or connecting/i);
  for (const file of ["blueprints/repo/AGENTS.md", "blueprints/workspace/AGENTS.md"]) {
    const content = fs.readFileSync(path.join(ROOT, file), "utf8");
    assert.match(content, /installed harness profile/);
    assert.doesNotMatch(content, /profiles\/opencode\/AGENTS\.md/);
    assert.doesNotMatch(content, /never poll background work/i);
  }
});

test("public gate catches hyphenated secrets, sensitive filenames, SVG leaks, and docs leaks", () => {
  const cases = [
    ["docs/leaked-key.md", "sk-" + "proj-" + "a".repeat(32), "no secret-like literals"],
    [".env.local", "FOO=bar\n", "no secret-like literals"],
    ["assets/leak.svg", `<svg><text>${"sk-" + "ant-" + "a".repeat(32)}</text></svg>`, "no secret-like literals"],
    ["docs/third-party.md", "uses superpowers workflow\n", "no project-specific or third-party identifiers"],
  ];
  for (const [rel, body, expectedFailure] of cases) {
    const tmp = tempCopy();
    try {
      const target = path.join(tmp, rel);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, body, "utf8");
      const result = runPublicGate({ root: tmp });
      assert.equal(result.ok, false, `expected failure for ${rel}`);
      assert.ok(failedNames(result).includes(expectedFailure), `${rel} failed with ${failedNames(result).join(", ")}`);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }
});

test("resync audit is read-only and reports drift", () => {
  const live = fs.mkdtempSync(path.join(os.tmpdir(), "universal-live-"));
  try {
    fs.mkdirSync(path.join(live, "goals"));
    fs.mkdirSync(path.join(live, "mystery-new-folder"));
    fs.writeFileSync(path.join(live, "AGENTS.md"), "# live\n");
    const result = auditDrift({ live });
    assert.equal(result.liveEntries >= 3, true);
    assert.ok(result.driftedEntries.some((entry) => entry.name === "mystery-new-folder"));
    assert.ok(result.liveAgentsSignal.bytes > 0);
    assert.equal(fs.readFileSync(path.join(live, "AGENTS.md"), "utf8"), "# live\n");
    assert.throws(() => auditDrift({ live: path.join(live, "does-not-exist") }), /not found/);
  } finally {
    fs.rmSync(live, { recursive: true, force: true });
  }
});
