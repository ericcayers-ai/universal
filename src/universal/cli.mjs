import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { exists, isDirectory, isFile, readText, walkFiles } from "./fs-utils.mjs";
import { loadLayoutManifest, packageName, packageVersion } from "./manifest.mjs";
import {
  applyHarnessPlan,
  createContext,
  detectHarnesses,
  findBinary,
  HARNESS_DEFS,
  planHarnessConnect,
  resolveWorkspaceRoot,
  selectHarnesses,
} from "./harnesses.mjs";
import { initWorkspace } from "./workspace.mjs";
import { auditRepo, buildRepo, scaffoldRepo, todayIso, verifyRepo } from "./repo.mjs";
import { capabilityLabel, getAgent, listAgents, loadRoster } from "./agents.mjs";
import { getPreset, loadPresets } from "./presets.mjs";
import { getBundledSkill, loadSkillsPack } from "./skills.mjs";
import { lintDocument, STYLE_LIMITS, summarizeStyle } from "./style.mjs";
import {
  DEFAULT_FALLBACK_CONFIG,
  explainFallbackPlan,
  fallbackSummary,
  loadFallbackConfig,
  parseAvailable,
  syntheticAvailable,
} from "./fallback.mjs";

const BOOLEAN_FLAGS = new Set(["json", "apply", "force", "help", "version"]);

const HELP = `universal ${packageVersion()} - AI-agent workspace and repo toolkit

Usage:
  universal doctor [--json]
  universal detect [--json]
  universal layout [--json]
  universal agents [list] [--json]
  universal agents show <id> [--json]
  universal presets [list] [--json]
  universal presets show <id> [--json]
  universal skills [list] [--json]
  universal skills show <id> [--json]
  universal init [dir] [--profile <name>]
  universal harness list [--json]
  universal harness detect [--json]
  universal harness connect [harness...] [--workspace <dir>] [--apply] [--force] [--json]
  universal repo init <dir> [--name <name>] [--description <text>] [--owner <name>] [--date YYYY-MM-DD]
  universal repo audit <dir> [--json]
  universal repo build <dir> [--name <name>] [--description <text>] [--owner <name>] [--date YYYY-MM-DD] [--apply] [--json]
  universal repo verify <dir> [--json]
  universal style [paths...] [--json]
  universal fallback validate [file]
  universal fallback plan --provider <id> --model <id> [--variant <v>] [--status <code>] [--type <t>] [--message <m>] [--config <file>] [--available <json|file>] [--now <epoch-ms>] [--json]
  universal version [--json]

Commands:
  doctor       Check runtimes and detected agent harnesses.
  detect       Alias for "harness detect": show installed harnesses and evidence.
  layout       Show the curated workspace layout and what is excluded from the public repo.
  agents       List the available subagent roles with capabilities and when to use them.
  presets      List portable model-class presets and recommended harness tuning defaults.
  skills       List the original built-in skills with description, path and references.
  init         Create the portable workspace layout (dirs, starter files, agents, built-in skills).
  harness      Detect and connect supported harnesses. connect is dry-run unless --apply is passed.
  repo         Scaffold, audit, build or verify an agent-managed repository with the full production layout.
               build creates or repairs additively and is dry-run unless --apply is passed.
  style        Check Markdown prose against the Simplified Technical English writing standard.
               Pass files or directories; defaults to the current directory.
  fallback     Validate and test the model-fallback configuration.

Exit codes: 0 success, 1 failed check/operation, 2 usage error.

Docs: README.md, docs/CLI.md, docs/UNIVERSAL-LAYOUT.md, docs/REPO-LAYOUT.md, docs/SKILLS-PACK.md,
      docs/WRITING-STANDARD.md, docs/HARNESS-ADAPTERS.md, docs/MODEL-ROUTING.md, docs/SELF-GOVERNANCE.md.
`;

function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "-h") {
      flags.help = true;
      continue;
    }
    if (token === "-v") {
      flags.version = true;
      continue;
    }
    if (!token.startsWith("--")) {
      positionals.push(token);
      continue;
    }
    const eq = token.indexOf("=");
    const name = (eq === -1 ? token.slice(2) : token.slice(2, eq)).replace(/-/g, "_");
    if (eq !== -1) {
      flags[name] = token.slice(eq + 1);
      continue;
    }
    if (BOOLEAN_FLAGS.has(name)) {
      flags[name] = true;
      continue;
    }
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("--")) {
      flags[name] = true;
    } else {
      flags[name] = next;
      i += 1;
    }
  }
  return { positionals, flags };
}

function bool(flags, name) {
  return flags[name] === true || flags[name] === "true";
}

function printJson(value) {
  process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
}

function table(rows, headers) {
  const widths = headers.map((header, column) => Math.max(header.length, ...rows.map((row) => String(row[column] ?? "").length)));
  const line = (cells) => cells.map((cell, column) => String(cell ?? "").padEnd(widths[column])).join("  ").trimEnd();
  return [line(headers), line(widths.map((w) => "-".repeat(w))), ...rows.map(line)].join("\n");
}

function cmdDetect(flags) {
  const detected = detectHarnesses();
  const installed = detected.filter((item) => item.detected);
  if (flags.json) {
    printJson(installed);
    return 0;
  }
  if (!installed.length) {
    console.log("No supported harness detected. Supported:", HARNESS_DEFS.map((def) => def.id).join(", "));
    return 0;
  }
  console.log(table(installed.map((item) => [item.id, item.name, item.support, item.configDir, item.evidence.map((entry) => entry.type).join("+")]), ["ID", "HARNESS", "SUPPORT", "CONFIG DIR", "EVIDENCE"]));
  return 0;
}

function cmdDoctor(flags) {
  const detected = detectHarnesses();
  const nodeMajor = Number(process.versions.node.split(".")[0]);
  const runtimes = [
    { name: "node", version: process.version, ok: nodeMajor >= 20, required: true },
    { name: "git", path: findBinary("git"), ok: Boolean(findBinary("git")), required: false },
    { name: "python", path: findBinary("python") ?? findBinary("python3"), ok: Boolean(findBinary("python") ?? findBinary("python3")), required: false },
    { name: "gh", path: findBinary("gh"), ok: Boolean(findBinary("gh")), required: false },
    { name: "npm", path: findBinary("npm"), ok: Boolean(findBinary("npm")), required: false },
  ];
  const ok = runtimes.filter((item) => item.required).every((item) => item.ok);
  if (flags.json) {
    printJson({ ok, version: packageVersion(), node: process.version, runtimes, harnesses: detected, agents: loadRoster().roles.map((role) => ({ id: role.id, capabilities: role.capabilities, whenToUse: role.whenToUse })) });
    return ok ? 0 : 1;
  }
  console.log(`universal ${packageVersion()} doctor`);
  console.log("");
  for (const item of runtimes) {
    const detail = item.version ?? item.path ?? "not found";
    console.log(`${item.ok ? "PASS" : item.required ? "FAIL" : "WARN"}  ${item.name.padEnd(8)} ${detail}`);
  }
  console.log("");
  console.log("Harnesses:");
  for (const item of detected) {
    console.log(`  ${item.detected ? "detected" : "not found"}  ${item.id.padEnd(9)} ${item.configDir}${item.detected ? `  [${item.evidence.map((entry) => entry.type).join(", ")}]` : ""}`);
  }
  console.log("");
  console.log(`Workspace root: ${resolveWorkspaceRoot(createContext())}`);
  const roster = loadRoster();
  console.log(`Subagent roles (${roster.roles.length}): ${roster.roles.map((role) => role.id).join(", ")}`);
  console.log("Run \"universal agents\" for capabilities and when to use each role.");
  return ok ? 0 : 1;
}

function cmdAgents(positionals, flags) {
  const sub = positionals[0] ?? "list";
  if (sub === "show") {
    const id = positionals[1];
    if (!id) {
      console.error("Usage: universal agents show <id>");
      return 2;
    }
    try {
      const role = getAgent(id);
      if (flags.json) {
        printJson(role);
        return 0;
      }
      console.log(`${role.id} - ${role.name}`);
      console.log(`Purpose: ${role.purpose}`);
      console.log(`Capabilities: ${capabilityLabel(role)}`);
      console.log(`Modes: ${role.modes.join(", ")}`);
      console.log(`Suggested tier: ${role.tiers.join(", ")}`);
      console.log(`When to use: ${role.whenToUse}`);
      console.log(`Definition: profiles/opencode/${role.file}`);
      return 0;
    } catch (error) {
      console.error(error.message);
      return 2;
    }
  }
  if (sub !== "list") {
    console.error(`Unknown agents subcommand: ${sub}`);
    return 2;
  }
  const roster = loadRoster();
  if (flags.json) {
    printJson(roster);
    return 0;
  }
  console.log(`Subagent roster (${roster.profile}, ${roster.roles.length} roles)`);
  console.log(
    table(
      roster.roles.map((role) => [role.id, capabilityLabel(role), role.modes.join(","), role.whenToUse]),
      ["ID", "CAPABILITIES", "MODES", "WHEN TO USE"],
    ),
  );
  console.log("\nUse \"universal agents show <id>\" for the purpose, suggested tier and definition path.");
  return 0;
}

function cmdPresets(positionals, flags) {
  const sub = positionals[0] ?? "list";
  if (sub === "show") {
    const id = positionals[1];
    if (!id) {
      console.error("Usage: universal presets show <id>");
      return 2;
    }
    try {
      const preset = getPreset(id);
      if (flags.json) {
        printJson(preset);
        return 0;
      }
      console.log(`${preset.id} - ${preset.name}`);
      console.log(`Best for: ${preset.bestFor}`);
      console.log(`Effort: default=${preset.effort.default}, escalateOnBreaker=${preset.effort.escalateOnBreaker}, autoDisarm=${preset.effort.autoDisarmEscalation}`);
      console.log(`Tools: surface=${preset.tools.surface}, mcpMode=${preset.tools.mcpMode}, core=${preset.tools.corePrimitives.join(",")}`);
      console.log(`Context: turn1<=${preset.context.turn1BudgetTokens} tok, skills<=${preset.context.visibleSkillsTarget}, toolOutput=${preset.context.toolOutput.max_lines}L/${preset.context.toolOutput.max_bytes}B, prefix=${preset.context.prefixPolicy}`);
      console.log(`Roles: ${preset.roleAffinities.join(", ")}`);
      console.log(`Harnesses: ${preset.harnessAffinities.join(", ")}`);
      return 0;
    } catch (error) {
      console.error(error.message);
      return 2;
    }
  }
  if (sub !== "list") {
    console.error(`Unknown presets subcommand: ${sub}`);
    return 2;
  }
  const data = loadPresets();
  if (flags.json) {
    printJson(data);
    return 0;
  }
  console.log(`Model-class presets (schema v${data.schemaVersion}, ${data.presets.length} presets)`);
  console.log(
    table(
      data.presets.map((p) => [
        p.id,
        p.effort.default,
        p.tools.surface,
        `${p.context.toolOutput.max_lines}L/${p.context.toolOutput.max_bytes}B`,
        p.harnessAffinities.join(","),
      ]),
      ["ID", "EFFORT", "TOOL SURFACE", "OUTPUT CAP", "HARNESSES"],
    ),
  );
  console.log("\nUse \"universal presets show <id>\" for full context, guardrail and role defaults.");
  return 0;
}

function cmdSkills(positionals, flags) {
  const sub = positionals[0] ?? "list";
  if (sub === "show") {
    const id = positionals[1];
    if (!id) {
      console.error("Usage: universal skills show <id>");
      return 2;
    }
    try {
      const skill = getBundledSkill(id);
      if (flags.json) {
        printJson(skill);
        return 0;
      }
      console.log(`${skill.id} - ${skill.name}`);
      console.log(`Description: ${skill.description}`);
      console.log(`Path: ${skill.path}`);
      console.log(`Files: ${skill.fileCount}`);
      console.log(`References: ${skill.references.length ? skill.references.join(", ") : "none"}`);
      return 0;
    } catch (error) {
      console.error(error.message);
      return 2;
    }
  }
  if (sub !== "list") {
    console.error(`Unknown skills subcommand: ${sub}`);
    return 2;
  }
  const skills = loadSkillsPack();
  if (flags.json) {
    printJson({ count: skills.length, skills });
    return 0;
  }
  console.log(`Built-in skills (${skills.length}, owned by bundledSkills in layout/repo-layout.manifest.json)`);
  console.log(table(skills.map((skill) => [skill.id, skill.path, skill.description]), ["ID", "PATH", "DESCRIPTION"]));
  console.log("\nUse \"universal skills show <id>\" for references and file counts.");
  return 0;
}

function cmdLayout(flags) {
  const manifest = loadLayoutManifest();
  if (flags.json) {
    printJson(manifest);
    return 0;
  }
  console.log(`${manifest.name} layout (schema v${manifest.schemaVersion})`);
  console.log(manifest.description);
  console.log("");
  for (const group of manifest.groups) {
    console.log(`${group.title} - ${group.purpose}`);
    const entries = manifest.entries.filter((entry) => entry.group === group.id);
    for (const entry of entries) {
      console.log(`  ${entry.kind === "dir" ? "/" : " "}${entry.path.padEnd(28)} ${entry.scope.join(",").padEnd(18)} ${entry.purpose}`);
    }
    console.log("");
  }
  if (manifest.excluded?.length) {
    console.log("Not shipped from the live workspace (see docs/UNIVERSAL-LAYOUT.md):");
    for (const item of manifest.excluded) console.log(`  ${item.path.padEnd(24)} ${item.reason}`);
  }
  return 0;
}

function cmdInit(positionals, flags) {
  const target = positionals[0] ?? process.cwd();
  const profile = typeof flags.profile === "string" ? flags.profile : "default";
  const result = initWorkspace({ target, profile });
  if (flags.json) {
    printJson(result);
    return 0;
  }
  console.log(`Workspace ready: ${result.target}`);
  console.log(`Created ${result.createdDirs.length} directories and ${result.files.length} files${result.skipped.length ? `; kept ${result.skipped.length} existing paths` : ""}.`);
  if (result.createdDirs.length) console.log(`New directories: ${result.createdDirs.join(", ")}`);
  console.log("Next: run \"universal harness connect\" to see how detected harnesses can be wired, or use skills/repo-builder to adopt an existing repository.");
  return 0;
}

function cmdHarness(positionals, flags) {
  const sub = positionals[0] ?? "list";
  const rest = positionals.slice(1);
  if (sub === "detect") return cmdDetect(flags);
  if (sub === "list") {
    const detected = detectHarnesses();
    if (flags.json) {
      printJson(detected);
      return 0;
    }
    console.log(table(detected.map((item) => [item.id, item.name, item.support, item.detected ? "yes" : "no", item.configDir]), ["ID", "HARNESS", "SUPPORT", "DETECTED", "CONFIG DIR"]));
    return 0;
  }
  if (sub !== "connect") {
    console.error(`Unknown harness subcommand: ${sub}`);
    return 2;
  }
  const detected = detectHarnesses();
  let selected;
  try {
    selected = selectHarnesses(detected, rest);
  } catch (error) {
    console.error(error.message);
    return 2;
  }
  const workspaceRoot = resolveWorkspaceRoot(createContext(), typeof flags.workspace === "string" ? flags.workspace : undefined);
  if (!selected.length) {
    console.log("No harness selected or detected. Pass harness ids explicitly, for example: universal harness connect opencode");
    return 0;
  }
  const apply = bool(flags, "apply");
  const force = bool(flags, "force");
  let failures = 0;
  const report = [];
  for (const harness of selected) {
    if (!harness.detected && !rest.length) continue;
    const plan = planHarnessConnect(harness, { workspaceRoot });
    const output = apply ? applyHarnessPlan(plan, { force }) : { harness: plan.harness, name: plan.name, configDir: plan.configDir, roster: plan.roster, changed: 0, conflicts: plan.operations.filter((op) => op.status === "conflict").length, errors: 0, operations: plan.operations.map((op) => ({ op: op.op, target: op.target, source: op.source, result: op.status })) };
    report.push(output);
    if (output.errors) failures += output.errors;
  }
  if (flags.json) {
    printJson({ applied: apply, force, workspaceRoot, results: report });
    return failures ? 1 : 0;
  }
  if (!apply) console.log("Dry run - no files written. Re-run with --apply to create missing links/files.\n");
  for (const item of report) {
    console.log(`${item.name} (${item.harness}) -> ${item.configDir}`);
    if (item.roster) console.log(`  subagent roster: ${item.roster.count} roles (${item.roster.ids.join(", ")})`);
    for (const operation of item.operations) {
      console.log(`  ${operation.result.padEnd(18)} ${operation.target}${operation.op === "link-dir" ? ` -> ${operation.source}` : ""}`);
    }
  }
  const conflicts = report.reduce((sum, item) => sum + item.conflicts, 0);
  if (!apply) {
    console.log(`\nPlanned ${report.reduce((sum, item) => sum + item.operations.length, 0)} operations; ${conflicts} conflict(s) will be left untouched.`);
    console.log("Existing files are never overwritten in dry run; --apply creates missing entries and leaves conflicts unless --force applies to regular files.");
  } else {
    console.log(`\nApplied: ${report.reduce((sum, item) => sum + item.changed, 0)} changed, ${conflicts} conflict(s) skipped.`);
  }
  return failures ? 1 : 0;
}

function cmdRepo(positionals, flags) {
  const sub = positionals[0];
  if (sub === "init") {
    const target = positionals[1];
    if (!target) {
      console.error("Usage: universal repo init <dir> --name <project-name>");
      return 2;
    }
    try {
      const result = scaffoldRepo({
        target,
        name: typeof flags.name === "string" ? flags.name : path.basename(path.resolve(target)),
        description: typeof flags.description === "string" ? flags.description : "",
        owner: typeof flags.owner === "string" ? flags.owner : "",
        date: typeof flags.date === "string" ? flags.date : todayIso(),
      });
      if (flags.json) {
        printJson({ target: result.target, files: result.files.length, extraDirs: result.extraDirs, skills: result.skills, skillFiles: result.skillFiles, tokens: result.tokens });
        return 0;
      }
      console.log(`Scaffolded ${result.target}`);
      console.log(`${result.files.length} blueprint files, ${result.extraDirs.length} extra directories and ${result.skillFiles} built-in skill files (${result.skills.length} skills) written.`);
      console.log(`Next:\n  cd "${result.target}"\n  node scripts/gate.mjs\n  git init`);
      return 0;
    } catch (error) {
      console.error(`repo init failed: ${error.message}`);
      return 1;
    }
  }
  if (sub === "verify") {
    const target = positionals[1] ?? ".";
    const result = verifyRepo(target);
    if (flags.json) {
      printJson(result);
      return result.ok ? 0 : 1;
    }
    console.log(`Repository gate: ${result.target}`);
    for (const check of result.checks) {
      console.log(`${check.ok ? "PASS" : "FAIL"}  ${check.name}${check.detail ? ` - ${check.detail}` : ""}`);
    }
    console.log(result.ok ? "\nPASS" : "\nFAIL");
    return result.ok ? 0 : 1;
  }
  if (sub === "audit") {
    const target = positionals[1] ?? ".";
    try {
      const result = auditRepo(target);
      if (flags.json) {
        printJson(result);
        return result.ok ? 0 : 1;
      }
      console.log(`Repository audit: ${result.target}`);
      console.log(`State: ${result.state} (suggested action: ${result.suggestedAction})`);
      if (result.missingFiles.length) console.log(`Missing files (${result.missingFiles.length}): ${result.missingFiles.slice(0, 10).join(", ")}${result.missingFiles.length > 10 ? ", ..." : ""}`);
      if (result.missingDirs.length) console.log(`Missing directories (${result.missingDirs.length}): ${result.missingDirs.slice(0, 10).join(", ")}${result.missingDirs.length > 10 ? ", ..." : ""}`);
      if (result.missingSkillFiles.length) console.log(`Missing skill files (${result.missingSkillFiles.length})`);
      if (result.checks.length) {
        console.log("Verification checks:");
        for (const check of result.checks) console.log(`${check.ok ? "PASS" : "FAIL"}  ${check.name}${check.detail ? ` - ${check.detail}` : ""}`);
      }
      console.log(result.ok ? "\nPASS" : "\nFAIL");
      if (!result.ok) console.log(`Next: run "universal repo build ${target}" to preview the additive repair.`);
      return result.ok ? 0 : 1;
    } catch (error) {
      console.error(`repo audit failed: ${error.message}`);
      return 1;
    }
  }
  if (sub === "build") {
    const target = positionals[1];
    if (!target) {
      console.error("Usage: universal repo build <dir> [--name <name>] [--description <text>] [--owner <name>] [--date YYYY-MM-DD] [--apply] [--json]");
      return 2;
    }
    try {
      const apply = bool(flags, "apply");
      const result = buildRepo({
        target,
        name: typeof flags.name === "string" ? flags.name : undefined,
        description: typeof flags.description === "string" ? flags.description : undefined,
        owner: typeof flags.owner === "string" ? flags.owner : undefined,
        date: typeof flags.date === "string" ? flags.date : todayIso(),
        apply,
      });
      if (flags.json) {
        printJson(result);
        return result.ok ? 0 : 1;
      }
      console.log(`Repository build: ${result.target}`);
      console.log(`State: ${result.state}; mode: ${result.mode}`);
      console.log(`Planned: ${result.planned.files.length} files, ${result.planned.dirs.length} directories, ${result.planned.skillFiles.length} skill files (${result.planned.skills.length} skills).`);
      if (result.planned.files.length) console.log(`Files: ${result.planned.files.slice(0, 10).join(", ")}${result.planned.files.length > 10 ? ", ..." : ""}`);
      if (!apply) {
        console.log("\nDry run - no files written. Existing files are kept and nothing is overwritten.");
        console.log(`Re-run with --apply to create or repair the layout: universal repo build "${target}" --apply`);
        return 0;
      }
      const written = result.written;
      console.log(`Applied: ${written.writtenFileCount} files written (${written.writtenFiles.length} blueprint, ${written.writtenSkillFiles.length} skill), ${written.writtenDirs.length} directories created.`);
      console.log("Verification:");
      for (const check of result.verification.checks) console.log(`${check.ok ? "PASS" : "FAIL"}  ${check.name}${check.detail ? ` - ${check.detail}` : ""}`);
      console.log(result.verification.ok ? "\nPASS" : "\nFAIL");
      if (result.verification.ok) console.log(`Next: cd "${result.target}" && node scripts/gate.mjs`);
      return result.ok ? 0 : 1;
    } catch (error) {
      console.error(`repo build failed: ${error.message}`);
      return 1;
    }
  }
  console.error("Usage: universal repo <init|audit|build|verify> ...");
  return 2;
}

function cmdStyle(positionals, flags) {
  const targets = positionals.length ? positionals : ["."];
  const files = [];
  for (const target of targets) {
    const absolute = path.resolve(target);
    if (isFile(absolute)) {
      if (absolute.toLowerCase().endsWith(".md")) files.push(absolute);
    } else if (isDirectory(absolute)) {
      for (const file of walkFiles(absolute)) {
        if (file.toLowerCase().endsWith(".md")) files.push(file);
      }
    } else {
      console.error(`style target not found: ${target}`);
      return 1;
    }
  }
  const unique = [...new Set(files)].sort();
  const findings = [];
  for (const file of unique) {
    const relative = path.relative(process.cwd(), file).split(path.sep).join("/") || path.basename(file);
    findings.push(...lintDocument(readText(file), { file: relative }));
  }
  const summary = summarizeStyle(findings, unique.length);
  if (flags.json) {
    printJson(summary);
    return summary.ok ? 0 : 1;
  }
  for (const finding of findings) {
    console.log(`${finding.file}:${finding.line}  ${finding.rule}  ${finding.message}`);
    console.log(`    ${finding.excerpt}`);
  }
  console.log(
    summary.ok
      ? `PASS: writing standard - ${summary.files} files, 0 findings`
      : `FAIL: writing standard - ${summary.findings} finding(s) in ${summary.files} files`,
  );
  if (!summary.ok) console.log(`Limits: ${STYLE_LIMITS.instructionWords} words per instruction, ${STYLE_LIMITS.proseWords} words per descriptive sentence.`);
  return summary.ok ? 0 : 1;
}

function cmdFallback(positionals, flags) {
  const sub = positionals[0];
  if (sub === "validate") {
    const file = restFile(positionals, 1, flags);
    try {
      const { file: absolute, config } = loadFallbackConfig(file);
      const routes = fallbackSummary(config);
      if (flags.json) {
        printJson({ ok: true, file: absolute, config, routes });
        return 0;
      }
      console.log(`PASS  ${absolute}`);
      for (const route of routes) console.log(`  route ${route.id}: ${route.chain}${Object.keys(route.defaultModels).length ? ` (defaults: ${JSON.stringify(route.defaultModels)})` : ""}`);
      return 0;
    } catch (error) {
      console.error(`FAIL  ${error.message}`);
      return 1;
    }
  }
  if (sub === "plan") {
    const provider = flags.provider;
    const model = flags.model;
    if (typeof provider !== "string" || typeof model !== "string") {
      console.error("Usage: universal fallback plan --provider <id> --model <id> [--variant <v>] [--status <code>] [--type <t>] [--message <m>] [--config <file>] [--available <json|file>] [--now <epoch-ms>] [--json]");
      return 2;
    }
    try {
      const configFile = typeof flags.config === "string" ? flags.config : DEFAULT_FALLBACK_CONFIG;
      const { config } = loadFallbackConfig(configFile);
      const available = parseAvailable(flags.available) ?? syntheticAvailable(config, model);
      const status = typeof flags.status === "string" ? Number(flags.status) : 429;
      const error = {
        status: Number.isFinite(status) ? status : 429,
        type: typeof flags.type === "string" ? flags.type : undefined,
        message: typeof flags.message === "string" ? flags.message : "rate limit exceeded",
      };
      const now = typeof flags.now === "string" ? Number(flags.now) : Date.now();
      const result = explainFallbackPlan(config, { providerID: provider, modelID: model, variant: flags.variant, error }, available, { failures: {} }, Number.isFinite(now) ? now : Date.now());
      if (flags.json) {
        printJson(result);
        return 0;
      }
      console.log(`action: ${result.action}${result.targetRef ? ` -> ${result.targetRef}` : ""}`);
      console.log(`reason: ${result.reason}${result.routeId ? ` (route ${result.routeId})` : ""}`);
      return 0;
    } catch (error) {
      console.error(`fallback plan failed: ${error.message}`);
      return 1;
    }
  }
  console.error("Usage: universal fallback <validate|plan> ...");
  return 2;
}

function restFile(positionals, index, flags) {
  if (typeof flags.config === "string") return flags.config;
  return positionals[index] ?? DEFAULT_FALLBACK_CONFIG;
}

export async function runCli(argv) {
  const { positionals, flags } = parseArgs(argv);
  if (flags.version || (positionals[0] === "version" && positionals.length === 1)) {
    if (flags.json) printJson({ name: packageName(), version: packageVersion() });
    else console.log(packageVersion());
    return 0;
  }
  if (flags.help || positionals.length === 0 || positionals[0] === "help") {
    console.log(HELP);
    return 0;
  }
  const command = positionals[0];
  const rest = positionals.slice(1);
  try {
    if (command === "doctor") return cmdDoctor(flags);
    if (command === "detect") return cmdDetect(flags);
    if (command === "layout") return cmdLayout(flags);
    if (command === "agents") return cmdAgents(rest, flags);
    if (command === "presets") return cmdPresets(rest, flags);
    if (command === "skills") return cmdSkills(rest, flags);
    if (command === "init") return cmdInit(rest, flags);
    if (command === "harness") return cmdHarness(rest, flags);
    if (command === "repo") return cmdRepo(rest, flags);
    if (command === "style") return cmdStyle(rest, flags);
    if (command === "fallback") return cmdFallback(rest, flags);
    console.error(`Unknown command: ${command}\n`);
    console.log(HELP);
    return 2;
  } catch (error) {
    console.error(`${command} failed: ${error.message}`);
    return 1;
  }
}
