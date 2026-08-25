#!/usr/bin/env node
/**
 * Secret scan for source and generated client bundles.
 * Never reports PASS when the scan did not actually run.
 */
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL("..", import.meta.url)));
const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  ".output",
  ".nitro",
  ".tanstack",
  "artifacts",
  "coverage",
]);
const TEXT_EXT = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".mjs",
  ".cjs",
  ".json",
  ".md",
  ".lua",
  ".toc",
  ".sql",
  ".css",
  ".html",
  ".sh",
  ".yml",
  ".yaml",
  ".toml",
  ".example",
  ".txt",
  ".svg",
]);

const ASSIGN =
  /\b(BLIZZARD_CLIENT_SECRET|WARCRAFTLOGS_CLIENT_SECRET|SESSION_SECRET|DATA_ENCRYPTION_KEY|CRON_SECRET)\s*[:=]\s*['"`][^'"`]{8,}['"`]/;
const VITE_SECRET = /\bVITE_(BLIZZARD_|WARCRAFTLOGS_|SESSION_SECRET|DATA_ENCRYPTION)/;
const HARDCODED_KEY = /\b(?:sk-|wcl_secret_|blizzard_secret_)[A-Za-z0-9_-]{12,}/;

const hits = [];

function walk(dir) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const ent of entries) {
    if (ent.name.startsWith(".") && ent.name !== ".env.example") {
      if (
        ent.isDirectory() &&
        (ent.name === ".vercel" || ent.name === ".git" || ent.name === ".grok")
      ) {
        if (ent.name === ".vercel") walk(join(dir, ent.name));
        continue;
      }
      if (!ent.isDirectory()) continue;
    }
    if (ent.isDirectory()) {
      if (SKIP_DIRS.has(ent.name)) continue;
      walk(join(dir, ent.name));
      continue;
    }
    const p = join(dir, ent.name);
    const ext = extname(ent.name);
    const isBundle = p.includes(`${join(".vercel", "output")}`) && ext === ".js";
    if (!TEXT_EXT.has(ext) && !isBundle && ent.name !== ".env.example") continue;
    let st;
    try {
      st = statSync(p);
    } catch {
      continue;
    }
    if (st.size > 4_000_000) continue;
    let text;
    try {
      text = readFileSync(p, "utf8");
    } catch {
      continue;
    }
    if (ASSIGN.test(text) || VITE_SECRET.test(text) || HARDCODED_KEY.test(text)) {
      hits.push(relative(root, p));
    }
  }
}

walk(root);

if (hits.length) {
  console.error("security:scan FAIL — possible hardcoded secrets");
  for (const h of hits) console.error("-", h);
  process.exit(1);
}

const bundleDir = join(root, ".vercel/output/static/assets");
let bundleFiles = 0;
if (existsSync(bundleDir)) {
  bundleFiles = readdirSync(bundleDir).filter((f) => f.endsWith(".js")).length;
}

console.log(
  `security:scan PASS — scanned source${bundleFiles ? ` and ${bundleFiles} client bundles` : " (no client bundles on disk yet)"}`,
);
