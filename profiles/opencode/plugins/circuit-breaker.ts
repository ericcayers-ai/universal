// Portable deterministic circuit-breaker plugin for OpenCode.
// Injects tail-only pivot hints on BASH_THRASH, SCATTER_SEARCH and REREAD_THRASH without
// mutating the static system prefix (preserving append-only KV prompt-cache hits).
import { createCircuitBreaker } from "./circuit-breaker-core.mjs";

export default {
  id: "universal-circuit-breaker",
  async setup(ctx: any) {
    const breaker = createCircuitBreaker();

    if (ctx?.tool?.hook) {
      await ctx.tool.hook("execute.before", (event: any) => {
        const verdict = breaker.checkBefore(event?.tool, event?.input);
        if (!verdict.allow) {
          throw new Error(verdict.message);
        }
      });

      await ctx.tool.hook("execute.after", (event: any) => {
        breaker.recordAfter(event?.sessionID, event?.tool, event?.input, Date.now());
      });
    }

    if (ctx?.session?.hook) {
      await ctx.session.hook("experimental.step", (event: any) => {
        const sid = String(event?.sessionID ?? "");
        if (!sid || !Array.isArray(event?.messages)) return;
        const hints = breaker.drainHints(sid);
        for (const h of hints) {
          event.messages.push({
            text: h.text,
            metadata: { source: "universal-circuit-breaker", kind: h.kind },
          });
        }
      });
    }
  },
};
