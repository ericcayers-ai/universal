import fs from "node:fs";
import path from "node:path";

function stripInlineCode(line) {
  return line.replace(/`+[^`]*`+/g, "");
}

export function stripCodeBlocks(markdown) {
  const lines = String(markdown).split(/\r?\n/);
  let inFence = false;
  const kept = [];
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (!inFence) kept.push(line);
  }
  return kept.join("\n");
}

export function extractLocalLinks(markdown) {
  const text = stripCodeBlocks(markdown).split(/\r?\n/).map(stripInlineCode).join("\n");
  const links = [];
  const re = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let match;
  while ((match = re.exec(text))) {
    let target = match[1].trim().replace(/^<|>$/g, "");
    if (!target || target.startsWith("#")) continue;
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(target)) continue;
    if (target.includes("{{") || target.includes("}}") || target.includes("<")) continue;
    target = target.split("#")[0].split("?")[0];
    if (!target) continue;
    try {
      target = decodeURIComponent(target);
    } catch {
      // Keep raw target if it is not valid percent-encoding.
    }
    links.push(target);
  }
  return links;
}

export function checkMarkdownLinks(root, files, { fsModule = fs } = {}) {
  const broken = [];
  for (const relativeFile of files) {
    const absolute = path.join(root, relativeFile);
    let content;
    try {
      content = fsModule.readFileSync(absolute, "utf8");
    } catch {
      continue;
    }
    for (const link of extractLocalLinks(content)) {
      if (/^[a-zA-Z]:[\\/]/.test(link) || link.startsWith("/")) continue;
      const targetPath = path.resolve(path.dirname(absolute), link);
      let ok = false;
      try {
        fsModule.statSync(targetPath);
        ok = true;
      } catch {
        ok = false;
      }
      if (!ok) broken.push({ file: relativeFile, link });
    }
  }
  return broken;
}
