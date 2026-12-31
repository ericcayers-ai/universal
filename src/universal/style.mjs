// Simplified Technical English (ASD-STE100) inspired style checks for Markdown prose.
// Pure text in, findings out. File walking belongs to callers (CLI, scripts, tests).

export const DEFAULT_STYLE_SCOPE = [
  "skills-pack",
  "docs/WRITING-STANDARD.md",
  "docs/SKILLS-PACK.md",
  "blueprints/repo/docs/WRITING-STANDARD.md",
];

export const STYLE_LIMITS = {
  instructionWords: 20,
  proseWords: 25,
};

const BANNED_PATTERNS = [
  { rule: "banned-word", re: /\b(?:simply|easily|quickly|obviously|utilize|utilizes|utilized|utilizing)\b/gi, message: "Use a short, common word." },
  { rule: "banned-word", re: /\bplease\b/gi, message: "Remove polite filler from procedures." },
  { rule: "banned-word", re: /\bnote that\b/gi, message: "State the fact directly." },
  { rule: "ambiguous-connector", re: /\band\/or\b/gi, message: "Choose and, or, or name both cases." },
  { rule: "latin-abbreviation", re: /\b(?:e\.g\.|i\.e\.|etc\.)/gi, message: "Use for example, that is, or a complete list." },
  { rule: "semicolon", re: /;/g, message: "Split the sentence into two sentences." },
  { rule: "em-dash", re: /\u2014/g, message: "Use a period, comma, or colon." },
  { rule: "slash-pair", re: /\b[a-z]+\/[a-z]+\b(?![\w./-])/gi, message: "Name the alternatives with words." },
];

const LIST_ITEM_RE = /^\s*(?:[-*+]|\d+[.)])\s+(.*)$/;
const HEADING_RE = /^\s*#{1,6}\s+/;
const TABLE_RE = /^\s*\|/;
const RULE_RE = /^\s*(?:[-*_]\s*){3,}$/;
const FENCE_RE = /^\s*(```|~~~)/;
const COMMENT_RE = /^\s*<!--/;

function cleanInline(text) {
  let value = String(text);
  value = value.replace(/`[^`]*`/g, " CODE ");
  value = value.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1");
  value = value.replace(/https?:\/\/[^\s)]+/g, " URL ");
  value = value.replace(/<[^>]+>/g, " ");
  value = value.replace(/[*_~]{1,3}/g, "");
  return value.replace(/\s+/g, " ").trim();
}

function countWords(sentence) {
  return sentence.split(/\s+/).filter((word) => /[A-Za-z0-9]/.test(word)).length;
}

function splitSentences(text) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

function collectBlocks(markdown) {
  const lines = String(markdown).replace(/^\uFEFF/, "").split(/\r?\n/);
  const blocks = [];
  let current = null;
  let inFrontmatter = false;
  let frontmatterDone = false;
  let inFence = false;
  let inComment = false;

  const flush = () => {
    if (current) {
      blocks.push(current);
      current = null;
    }
  };

  for (let index = 0; index < lines.length; index += 1) {
    const raw = lines[index];
    const lineNumber = index + 1;
    if (index === 0 && raw.trim() === "---") {
      inFrontmatter = true;
      continue;
    }
    if (inFrontmatter) {
      if (raw.trim() === "---") {
        inFrontmatter = false;
        frontmatterDone = true;
      }
      continue;
    }
    if (FENCE_RE.test(raw)) {
      inFence = !inFence;
      flush();
      continue;
    }
    if (inFence) continue;
    if (inComment) {
      if (raw.includes("-->")) inComment = false;
      continue;
    }
    if (COMMENT_RE.test(raw)) {
      if (!raw.includes("-->")) inComment = true;
      flush();
      continue;
    }
    if (!raw.trim()) {
      flush();
      continue;
    }
    if (HEADING_RE.test(raw) || TABLE_RE.test(raw) || RULE_RE.test(raw)) {
      flush();
      continue;
    }
    const listMatch = LIST_ITEM_RE.exec(raw);
    if (listMatch) {
      flush();
      current = { kind: "list", line: lineNumber, text: listMatch[1] };
      continue;
    }
    const continuation = /^\s+\S/.test(raw) && current;
    if (continuation) {
      current.text += ` ${raw.trim()}`;
      continue;
    }
    if (current && current.kind === "prose") {
      current.text += ` ${raw.trim()}`;
    } else {
      flush();
      current = { kind: "prose", line: lineNumber, text: raw.trim() };
    }
  }
  flush();
  void frontmatterDone;
  return blocks;
}

export function lintDocument(markdown, { file = "<input>" } = {}) {
  const findings = [];
  for (const block of collectBlocks(markdown)) {
    const cleaned = cleanInline(block.text);
    if (!cleaned) continue;
    const limit = block.kind === "list" ? STYLE_LIMITS.instructionWords : STYLE_LIMITS.proseWords;
    for (const sentence of splitSentences(cleaned)) {
      const words = countWords(sentence);
      if (words > limit) {
        findings.push({
          file,
          line: block.line,
          rule: block.kind === "list" ? "instruction-length" : "sentence-length",
          message: `${words} words exceeds the ${limit}-word limit.`,
          excerpt: sentence.length > 100 ? `${sentence.slice(0, 97)}...` : sentence,
        });
      }
      for (const pattern of BANNED_PATTERNS) {
        pattern.re.lastIndex = 0;
        let match;
        while ((match = pattern.re.exec(sentence))) {
          findings.push({
            file,
            line: block.line,
            rule: pattern.rule,
            message: `${pattern.message} Found "${match[0]}".`,
            excerpt: sentence.length > 100 ? `${sentence.slice(0, 97)}...` : sentence,
          });
          if (match[0].length === 0) pattern.re.lastIndex += 1;
        }
      }
    }
  }
  return findings;
}

export function summarizeStyle(findings, fileCount = 0) {
  return {
    ok: findings.length === 0,
    files: fileCount,
    findings: findings.length,
    errors: findings,
  };
}
