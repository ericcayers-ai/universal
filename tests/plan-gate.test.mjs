import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { gatePlan, liveFileMeta, runPlanGate } from "../scripts/plan-gate.mjs";

function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "universal-plan-gate-"));
}

function buildValidPlan({ specMeta, mode = "full" }) {
  const pathCount = mode === "full" ? 85 : 35;
  const citations = Array.from({ length: pathCount }, (_, i) => `- Finding ${i + 1}: src/components/view-${i + 1}.tsx:${i + 10}`).join("\n");
  const paddingCount = mode === "full" ? 720 : 380;
  const padding = Array.from({ length: paddingCount }, (_, i) => `Detail line ${i + 1}: explicit token, state transition, layout constraint and expected verification note for deterministic handoff.`).join("\n");
  return [
    "# Sample Project Frontend Plan",
    "",
    "## 1. Decision summary",
    "Surface type: operate. Chosen direction with rejected defaults.",
    "",
    "## 2. Identity card, divergence record and swap test",
    "Candidate directions scored on subject truth, distinctness, anti-slop distance, accessibility and buildability. ledger: absent.",
    "",
    "## 3. Whole-file playbook coverage log",
    `Governing spec: ${specMeta.path} (${specMeta.lines} lines / ${specMeta.bytes} B / sha256 ${specMeta.sha256}). Read lines 1..${specMeta.lines}.`,
    "Covers scoping, two-tier workflow, execution protocol and asset catalog rules. UX playbook: N/A - frontend surface only.",
    "",
    "## 4. Repo evidence and constraints",
    citations,
    "",
    "## 5. Design and architecture map",
    "Entity-to-surface table, layers, state machines, SSOT and responsive breakpoints 360/390/430/768/1024/1280/1440/1920.",
    "",
    "## 6. Task list",
    "",
    "### T1 - Foundation shell",
    "- Depends: none",
    "- Skills: stage 1 primary capability slot",
    "- Identity: palette/type/motif locked from section 2",
    "- Files: create src/shell.tsx; do-not-touch src/server.ts",
    "- Architecture: strict MVC separation and single source of truth tokens",
    "- Layout: 360/390/430/768/1024/1280/1440/1920 responsive grid, light and dark themes",
    "- Interface: explicit props, state shape and transitions",
    "- Content: exact copy strings table",
    "- States: default, hover, focus-visible, active, disabled, loading, error and success/empty",
    "- Access: roles, landmarks, keyboard map, focus trap/restore, contrast",
    "- Motion: compositor-only transform/opacity and prefers-reduced-motion fallback",
    "- Metadata: title, description, canonical, OG, favicon, color-scheme",
    "- Tests: node scripts/gate.mjs and component unit assertions",
    "- Acceptance: T1.AC1 renders shell; T1.AC2 keyboard focus order verified",
    "- Conformance: fresh checker audits all fields and identity fidelity",
    "- Pitfalls: anti-cheating - no suppressions, stubs or weakened assertions",
    "- Exit: gate exit 0 and saved report evidence",
    "",
    padding,
    "",
    "## 7. Verification matrix and conformance contract",
    "| AC | Task | Command | Expected |",
    "| T1.AC1 | T1 | npm test | pass |",
    "",
    "## 8. Owner decisions needed and risks",
    "None blocking.",
    "",
    "## 9. Final report evidence schema",
    "Commands, exit codes, identity verdict and blocked items.",
    "",
    "## 10. Quality self-check",
    "- Zero implementer discretion: PASS",
    "",
  ].join("\n");
}

function buildValidTaskSpec({ sizePadding = 8500, id = "T1", ac = "T1.AC1" } = {}) {
  return [
    {
      id,
      title: "Foundation shell",
      stage: "Stage 1",
      kind: "foundation",
      size_estimate_tokens: 40000,
      depends_on: [],
      files_in_scope: ["src/shell.tsx"],
      files_out_of_scope: ["src/server.ts"],
      explicit_spec: {
        goal: "Build the accessible responsive shell with zero implementer discretion.",
        ac_ids: [ac],
        notes: "x".repeat(sizePadding),
      },
    },
  ];
}

test("plan-gate passes on valid full plan + task-spec JSON", () => {
  const dir = makeTempDir();
  try {
    const specFile = path.join(dir, "spec.md");
    fs.writeFileSync(specFile, "# Spec\nscoping two-tier execution protocol asset\n");
    const specMeta = liveFileMeta(specFile);
    const planFile = path.join(dir, "demo-plan.md");
    fs.writeFileSync(planFile, buildValidPlan({ specMeta, mode: "full" }));
    fs.mkdirSync(path.join(dir, "task-specs"));
    fs.writeFileSync(path.join(dir, "task-specs", "demo-task-specs.json"), JSON.stringify(buildValidTaskSpec(), null, 2));

    const outcome = runPlanGate({ targets: [planFile], spec: specFile });
    assert.equal(outcome.ok, true, outcome.results[0].errors.join("\n"));
    assert.equal(outcome.results[0].mode, "full");
    assert.ok(outcome.results[0].pathlines >= 80);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("plan-gate passes on valid delta supplement without task-spec JSON", () => {
  const dir = makeTempDir();
  try {
    const specFile = path.join(dir, "spec.md");
    fs.writeFileSync(specFile, "# Spec\nscoping two-tier execution protocol asset\n");
    const specMeta = liveFileMeta(specFile);
    const planFile = path.join(dir, "demo-delta-supplement.md");
    fs.writeFileSync(planFile, buildValidPlan({ specMeta, mode: "supplement" }));

    const result = gatePlan(planFile, { specMeta });
    assert.equal(result.ok, true, result.errors.join("\n"));
    assert.equal(result.mode, "supplement");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("plan-gate fails on stale hash, missing JSON, undersized JSON, mismatched task/AC ids and missing fields", () => {
  const dir = makeTempDir();
  try {
    const specFile = path.join(dir, "spec.md");
    fs.writeFileSync(specFile, "# Spec\nscoping two-tier execution protocol asset\n");
    const specMeta = liveFileMeta(specFile);

    const planFile = path.join(dir, "bad-plan.md");
    const broken = buildValidPlan({ specMeta, mode: "full" })
      .replace(specMeta.sha256, "deadbeef000000000000")
      .replace("- Motion: compositor-only transform/opacity and prefers-reduced-motion fallback\n", "");
    fs.writeFileSync(planFile, broken);

    const missingJson = gatePlan(planFile, { specMeta });
    assert.equal(missingJson.ok, false);
    assert.ok(missingJson.errors.some((e) => e.includes("sha256")));
    assert.ok(missingJson.errors.some((e) => e.includes("motion")));
    assert.ok(missingJson.errors.some((e) => e.includes("task-specs JSON missing")));

    fs.mkdirSync(path.join(dir, "task-specs"));
    fs.writeFileSync(
      path.join(dir, "task-specs", "bad-task-specs.json"),
      JSON.stringify(buildValidTaskSpec({ sizePadding: 100, id: "T9", ac: "T9.AC9" }), null, 2),
    );
    const badJson = gatePlan(planFile, { specMeta });
    assert.ok(badJson.errors.some((e) => e.includes("explicit spec floor")));
    assert.ok(badJson.errors.some((e) => e.includes("JSON task ids not in plan")));
    assert.ok(badJson.errors.some((e) => e.includes("AC ids not in plan")));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
