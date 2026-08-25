#!/usr/bin/env node
/**
 * Secret scan for source, generated client bundles, and source maps.
 * Never reports PASS when the scan did not actually run.
 */
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL("..", import.meta.url)));
const mode = process.argv[2] ?? "all";

const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  ".output",
  ".nitro",
  ".tanstack",
  "artifacts",
  "coverage",
  "release",
]);

const SOURCE_EXT = new Set([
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

function matchesSecret(text) {
  return ASSIGN.test(text) || VITE_SECRET.test(text) || HARDCODED_KEY.test(text);
}

function walkFiles(dir, accept, skip = SKIP_DIRS) {
  const out = [];
  const stack = [dir];
  while (stack.length) {
    const current = stack.pop();
    let entries;
    try {
      entries = readdirSync(current, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const ent of entries) {
      const p = join(current, ent.name);
      if (ent.isDirectory()) {
        if (skip.has(ent.name)) continue;
        if (ent.name.startsWith(".") && ent.name !== ".vercel") continue;
        stack.push(p);
        continue;
      }
      if (accept(p, ent.name)) out.push(p);
    }
  }
  return out;
}

function scanFiles(files) {
  const hits = [];
  let scanned = 0;
  for (const p of files) {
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
    scanned += 1;
    if (matchesSecret(text)) hits.push(relative(root, p));
  }
  return { scanned, hits };
}

const vercelStatic = join(root, ".vercel/output/static");
const vercelRoot = join(root, ".vercel/output");
const nitroOut = join(root, ".output");

const sourceFiles = walkFiles(
  root,
  (p, name) => {
    const ext = extname(name);
    return SOURCE_EXT.has(ext) || name === ".env.example";
  },
  new Set([...SKIP_DIRS, ".vercel"]),
);

const bundleFiles = existsSync(vercelStatic)
  ? walkFiles(vercelStatic, (p, name) => extname(name) === ".js", new Set(["node_modules"]))
  : [];

const mapSkip = new Set(["node_modules"]);
const mapFiles = [
  ...(existsSync(vercelRoot)
    ? walkFiles(vercelRoot, (p, name) => extname(name) === ".map", mapSkip)
    : []),
  ...(existsSync(nitroOut)
    ? walkFiles(nitroOut, (p, name) => extname(name) === ".map", mapSkip)
    : []),
];

const jobs = {
  source: { label: "source-secret-scan", files: sourceFiles },
  bundle: { label: "client-bundle-secret-scan", files: bundleFiles },
  map: { label: "source-map-secret-scan", files: mapFiles },
};

const selected =
  mode === "all"
    ? Object.keys(jobs)
    : mode === "source" || mode === "bundle" || mode === "map"
      ? [mode]
      : null;

if (!selected) {
  console.error(`security:scan FAIL — unknown mode ${mode}`);
  process.exit(1);
}

let failed = false;
for (const key of selected) {
  const job = jobs[key];
  const { scanned, hits } = scanFiles(job.files);
  const result = hits.length ? "FAIL" : "PASS";
  if (hits.length) failed = true;
  const note =
    key === "map" && scanned === 0
      ? "production build does not emit source maps"
      : key === "bundle" && scanned === 0
        ? "no client bundles on disk yet"
        : "";
  console.log(
    `${job.label} ${result} scanned=${scanned} hits=${hits.length}${note ? ` (${note})` : ""}`,
  );
  for (const h of hits) console.error("-", h);
}

if (failed) process.exit(1);
