#!/usr/bin/env node
// Fails (exit 1) when the public build contains any string from public-bundle-forbidden.json.
// Usage: node scripts/check-public-bundle.mjs [--preview] [distDir]   (default: dist)
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const textExtensions = /\.(html|js|mjs|cjs|css|json|txt|svg|map|webmanifest|xml)$|(^|\/)_redirects$|(^|\/)_headers$/;

function loadConfig() {
  return JSON.parse(readFileSync(join(here, "public-bundle-forbidden.json"), "utf8"));
}

export function loadForbiddenPatterns() {
  return loadConfig().patterns.map((entry) => ({ ...entry, regex: new RegExp(entry.pattern, entry.flags) }));
}

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Exact allowed strings, matched as a whole address: no address characters directly before
// it, and nothing that would extend the domain after it.
export function loadAllowedMatchers() {
  return (loadConfig().allowed ?? []).map((entry) => ({
    ...entry,
    regex: new RegExp(`(?<![A-Za-z0-9._%+-])${escapeRegExp(entry.value)}(?![A-Za-z0-9_-]|\\.[A-Za-z0-9])`, "g"),
  }));
}

export function maskAllowed(text, allowed = loadAllowedMatchers()) {
  return allowed.reduce((masked, { regex }) => masked.replace(regex, "[allowed]"), text);
}

function listFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });
}

export function findForbidden(distDir, { preview = false } = {}) {
  const patterns = loadForbiddenPatterns().filter((rule) => !(preview && rule.allowInPreview));
  const allowed = loadAllowedMatchers();
  const hits = [];
  const files = listFiles(distDir).filter((file) => textExtensions.test(file));
  for (const file of files) {
    const text = maskAllowed(readFileSync(file, "utf8"), allowed);
    for (const { pattern, reason, regex } of patterns) {
      const match = regex.exec(text);
      if (match) {
        const at = match.index;
        hits.push({
          file: relative(distDir, file),
          pattern,
          reason,
          excerpt: text.slice(Math.max(0, at - 40), at + match[0].length + 40).replace(/\s+/g, " "),
        });
      }
    }
  }
  return { files: files.length, hits };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const preview = args[0] === "--preview";
  if (preview) args.shift();
  if (args.length > 1 || args[0]?.startsWith("--")) {
    console.error("Usage: check-public-bundle.mjs [--preview] [distDir]");
    process.exit(1);
  }
  const distDir = resolve(args[0] ?? "dist");
  const { files, hits } = findForbidden(distDir, { preview });
  if (files === 0) {
    console.error(`[public-bundle] no text files found in ${distDir}`);
    process.exit(1);
  }
  if (hits.length > 0) {
    console.error(`[public-bundle] ${hits.length} forbidden string(s) in ${distDir}:`);
    for (const hit of hits) {
      console.error(`  ${hit.file}: /${hit.pattern}/ — ${hit.reason}\n    …${hit.excerpt}…`);
    }
    process.exit(1);
  }
  console.log(`[public-bundle] ok (${preview ? "preview" : "production"}): ${files} files, 0 forbidden strings`);
}
