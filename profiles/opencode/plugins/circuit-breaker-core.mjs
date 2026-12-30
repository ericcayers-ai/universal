// Pure deterministic doom-loop circuit breaker and cross-shell syntax guard core.
// No filesystem or provider SDK dependencies; safe to unit-test in isolation.

export const SHELL_TOOLS = new Set(["shell", "bash", "aft_bash"]);
export const EDIT_TOOLS = new Set(["edit", "write", "patch", "apply_patch"]);
export const READ_TOOLS = new Set(["read", "aft_read"]);

export const DEFAULT_CONFIG = Object.freeze({
  thrashWindowMs: 120_000,
  hintCooldownMs: 45_000,
  scatterLimit: 6,
  maxSessions: 200,
  blockWindowsTimeoutInBash: true,
});

function segments(command) {
  return String(command ?? "")
    .split(/[;\n|]+/)
    .flatMap((part) => part.split(/&&|\|\|/))
    .map((s) => s.trim())
    .filter(Boolean);
}

function firstToken(segment) {
  const tokens = segment.replace(/^\(+\s*/, "").split(/\s+/).filter(Boolean);
  let i = 0;
  while (i < tokens.length) {
    const t = tokens[i].replace(/^["']|["']$/g, "");
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(t)) { i += 1; continue; }
    if (["sudo", "env", "command", "exec", "nohup", "time"].includes(t)) { i += 1; continue; }
    const base = t.split(/[\\/]/).pop().toLowerCase().replace(/\.(exe|cmd|bat)$/, "");
    return { name: base, rest: tokens.slice(i + 1) };
  }
  return { name: "", rest: [] };
}

export function normalizeCommand(cmd) {
  return String(cmd ?? "").trim().replace(/\s+/g, " ").toLowerCase();
}

function normalizePathKey(filePath) {
  return String(filePath ?? "").replace(/\\/g, "/").toLowerCase();
}

export function invokesWindowsTimeoutInPosix(command) {
  for (const seg of segments(command)) {
    const { name, rest } = firstToken(seg);
    if (name === "timeout" && rest.some((r) => /^\/t$/i.test(r))) return true;
  }
  return false;
}

export function isBroadExploration(command) {
  const first = segments(command)[0] ?? command;
  const { name } = firstToken(first);
  return ["ls", "dir", "tree", "get-childitem", "gci", "fd", "find"].includes(name);
}

export function isWorkspaceAnchor(command) {
  return /(\.universal[\\/]workspace\.json|package\.json|git\s+(?:-C\s+\S+\s+)?(?:rev-parse|status|worktree|log)|manifest\.json|pyproject\.toml|cargo\.toml|go\.mod)/i.test(
    String(command ?? ""),
  );
}

export function createCircuitBreaker(userConfig = {}) {
  const cfg = { ...DEFAULT_CONFIG, ...userConfig };
  const sessions = new Map();

  function stateFor(sessionID) {
    let s = sessions.get(sessionID);
    if (!s) {
      s = { cmds: [], scatter: 0, reads: new Map(), pending: [], lastHint: new Map(), escalations: [] };
      sessions.set(sessionID, s);
      if (sessions.size > cfg.maxSessions) {
        const oldest = sessions.keys().next().value;
        if (oldest !== undefined) sessions.delete(oldest);
      }
    }
    return s;
  }

  function queueHint(s, kind, text, now, escalate = false) {
    if (s.lastHint.has(kind) && now - s.lastHint.get(kind) < cfg.hintCooldownMs) return false;
    s.lastHint.set(kind, now);
    s.pending.push({ kind, text });
    if (s.pending.length > 4) s.pending.shift();
    if (escalate) s.escalations.push({ kind, at: now });
    return true;
  }

  function checkBefore(tool, input = {}) {
    if (!SHELL_TOOLS.has(String(tool ?? ""))) return { allow: true };
    const cmd = String(input.command ?? "");
    if (cfg.blockWindowsTimeoutInBash && invokesWindowsTimeoutInPosix(cmd)) {
      return {
        allow: false,
        reason: "WINDOWS_TIMEOUT_IN_POSIX",
        message: "circuit-breaker: `timeout /t` fails under POSIX/Git Bash (GNU timeout rejects `/t` with exit 125). Use `sleep <seconds>` or a bounded script instead.",
      };
    }
    return { allow: true };
  }

  function recordAfter(sessionID, tool, input = {}, now = Date.now()) {
    const sid = String(sessionID ?? "");
    if (!sid) return;
    const t = String(tool ?? "");
    const s = stateFor(sid);

    if (EDIT_TOOLS.has(t)) {
      const p = String(input.filePath ?? input.file_path ?? input.path ?? "");
      if (p) s.reads.delete(normalizePathKey(p));
      else s.reads.clear();
      s.cmds = [];
      s.scatter = 0;
      return;
    }

    if (SHELL_TOOLS.has(t)) {
      const cmd = String(input.command ?? "");
      if (!cmd) return;
      const sig = normalizeCommand(cmd);
      s.cmds = s.cmds.filter((c) => now - c.at < cfg.thrashWindowMs);
      const prior = s.cmds.filter((c) => c.sig === sig).length;
      s.cmds.push({ sig, at: now });
      if (s.cmds.length > 64) s.cmds.shift();
      if (prior >= 1) {
        queueHint(
          s,
          "BASH_THRASH",
          `BASH_THRASH: this exact command was already run${prior > 1 ? ` ${prior} times` : ""} recently with no edit in between. Inspect the captured output/exit code and change approach rather than retrying verbatim.`,
          now,
          prior >= 2,
        );
      }
      if (isWorkspaceAnchor(cmd)) {
        s.scatter = 0;
      } else if (isBroadExploration(cmd)) {
        s.scatter += 1;
        if (s.scatter >= cfg.scatterLimit) {
          queueHint(
            s,
            "SCATTER_SEARCH",
            `SCATTER_SEARCH: ${s.scatter} broad directory scans in a row without reading a target or checking workspace markers (.universal/workspace.json, manifest.json, git rev-parse --show-toplevel, package.json). Locate the real root first, then read specific targets.`,
            now,
            true,
          );
          s.scatter = Math.max(0, cfg.scatterLimit - 2);
        }
      } else {
        s.scatter = 0;
      }
      return;
    }

    if (t === "glob") {
      const pattern = String(input.pattern ?? "");
      if (/^\*\*(\/\*)?$/.test(pattern) || pattern === "*" || pattern === "**/*") {
        s.scatter += 1;
        if (s.scatter >= cfg.scatterLimit) {
          queueHint(
            s,
            "SCATTER_SEARCH",
            `SCATTER_SEARCH: ${s.scatter} broad wildcard globs without reading a target or checking workspace markers. Narrow the subtree or inspect workspace root markers first.`,
            now,
            true,
          );
          s.scatter = Math.max(0, cfg.scatterLimit - 2);
        }
      } else {
        s.scatter = 0;
      }
      return;
    }

    if (READ_TOOLS.has(t)) {
      const p = String(input.filePath ?? input.file_path ?? input.path ?? "");
      const ranged =
        input.offset !== undefined ||
        input.limit !== undefined ||
        input.startLine !== undefined ||
        input.endLine !== undefined;
      if (p) {
        const key = normalizePathKey(p);
        const seen = s.reads.get(key) ?? 0;
        if (seen >= 1 && !ranged) {
          queueHint(
            s,
            "REREAD_THRASH",
            `REREAD_THRASH: \`${p}\` was already read in this session with no intervening edit. Reuse prior context or request a targeted line range instead of re-reading the whole file.`,
            now,
            false,
          );
        }
        s.reads.set(key, seen + 1);
      }
      s.scatter = 0;
      return;
    }

    if (t === "grep") {
      s.scatter = 0;
    }
  }

  function drainHints(sessionID) {
    const s = sessions.get(String(sessionID ?? ""));
    if (!s || s.pending.length === 0) return [];
    return s.pending.splice(0, s.pending.length);
  }

  function drainEscalations(sessionID) {
    const s = sessions.get(String(sessionID ?? ""));
    if (!s || s.escalations.length === 0) return [];
    return s.escalations.splice(0, s.escalations.length);
  }

  return { checkBefore, recordAfter, drainHints, drainEscalations };
}
