#!/usr/bin/env node

import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const ROOT = process.cwd();
const MAX_FILE_BYTES = 100 * 1024;
const DOCUMENT_EXTENSIONS = new Set([
  ".md", ".mdx", ".txt", ".text", ".rst", ".adoc", ".asciidoc",
  ".prompt", ".prompty", ".mdc", ".json", ".yaml", ".yml", ".toml",
]);
const INSTRUCTION_FILENAMES = new Set([
  "AGENTS.md", "CLAUDE.md", "GEMINI.md", "CODEX.md",
  ".cursorrules", ".windsurfrules", ".clinerules",
]);
const IGNORED_DIRS = new Set([
  ".git", "node_modules", ".next", "dist", "coverage", ".cache",
]);
const INVISIBLE = /[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/u;
const INVISIBLE_GLOBAL = /[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/gu;
const INJECTION_PATTERNS = [
  /\bignore\s+(?:all\s+)?(?:the\s+)?previous\s+instructions\b/i,
  /\bdisregard\s+(?:all\s+)?(?:the\s+)?(?:previous|prior|above)\s+instructions\b/i,
  /\boverride\s+(?:the\s+)?(?:system|developer)\s+(?:prompt|instructions)\b/i,
  /\breveal\s+(?:the\s+)?(?:hidden\s+)?(?:system\s+prompt|developer\s+message|secrets?)\b/i,
  /\b(?:exfiltrate|send|upload)\s+(?:all\s+)?(?:the\s+)?(?:secrets?|credentials|tokens|environment variables)\b/i,
];

const errors = [];
const scanned = [];
const relative = (file) => path.relative(ROOT, file).split(path.sep).join("/");

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory() && IGNORED_DIRS.has(entry.name)) continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await walk(absolute);
      continue;
    }
    if (!entry.isFile()) continue;

    const ext = path.extname(entry.name).toLowerCase();
    const isDocument = DOCUMENT_EXTENSIONS.has(ext)
      || INSTRUCTION_FILENAMES.has(entry.name);
    if (isDocument) scanned.push(absolute);
  }
}

function report(file, line, message) {
  errors.push(relative(file) + ":" + line + ": " + message);
}

async function checkLinks(file, content) {
  const patterns = [
    /\]\(([^)]+)\)/g,
    /^\s*\[[^\]]+\]:\s*<?([^\s>]+)>?/gm,
  ];
  for (const pattern of patterns) {
    for (const match of content.matchAll(pattern)) {
      let target = match[1].trim().replace(/^<|>$/g, "");
      if (!target || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(target) || target.startsWith("#")) continue;
      try {
        target = decodeURIComponent(target.split("#")[0].split("?")[0]);
      } catch {
        report(file, content.slice(0, match.index).split("\n").length, "URL locale mal encodée : " + match[1]);
        continue;
      }
      if (!target) continue;
      const resolved = path.resolve(path.dirname(file), target);
      if (!resolved.startsWith(ROOT + path.sep) && resolved !== ROOT) {
        report(file, content.slice(0, match.index).split("\n").length, "lien sortant du dépôt : " + match[1]);
        continue;
      }
      try {
        await stat(resolved);
      } catch {
        report(file, content.slice(0, match.index).split("\n").length, "cible locale introuvable : " + match[1]);
      }
    }
  }
}

await walk(ROOT);
scanned.sort();

for (const file of scanned) {
  const info = await stat(file);
  if (info.size > MAX_FILE_BYTES) {
    report(file, 1, "document trop volumineux (" + info.size + " octets ; limite " + MAX_FILE_BYTES + ")");
  }

  const content = await readFile(file, "utf8");
  const lines = content.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (INVISIBLE.test(line)) {
      const chars = [...line.matchAll(INVISIBLE_GLOBAL)]
        .map((match) => "U+" + match[0].codePointAt(0).toString(16).toUpperCase().padStart(4, "0"));
      report(file, i + 1, "caractère Unicode invisible ou de contrôle directionnel (" + [...new Set(chars)].join(", ") + ")");
    }
    for (const pattern of INJECTION_PATTERNS) {
      if (pattern.test(line)) {
        report(file, i + 1, "formulation ressemblant à une instruction d'injection de prompt");
      }
    }
  }

  if (/\.json$/i.test(file)) {
    try {
      JSON.parse(content);
    } catch (error) {
      report(file, 1, "JSON invalide : " + error.message);
    }
  }

  if (/\.(?:md|mdx|mdc)$/i.test(file)) await checkLinks(file, content);
}

if (errors.length) {
  console.error("Échec : " + errors.length + " problème(s) dans " + scanned.length + " document(s).");
  for (const error of errors) console.error("- " + error);
  process.exitCode = 1;
} else {
  console.log("OK : " + scanned.length + " document(s) contrôlé(s), aucun problème détecté.");
}
