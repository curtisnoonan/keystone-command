#!/usr/bin/env node
import { existsSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { startPreview } from "./serve-preview.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cycle = Number(process.argv[2] ?? "1");
const sidecars = [
  join(root, ".vercel/output/functions/__server.func/_libs/pglite.data"),
  join(root, ".vercel/output/functions/__server.func/_libs/pglite.wasm"),
  join(root, ".vercel/output/functions/__server.func/_libs/initdb.wasm"),
];
const missing = sidecars.filter((p) => !existsSync(p) || statSync(p).size < 1000);
if (missing.length) {
  console.error("cold-start FAIL — missing PGLite sidecars");
  for (const p of missing) console.error("-", p);
  process.exit(1);
}

const preview = await startPreview();
try {
  const res = await fetch(preview.base + "/api/health");
  const body = await res.json();
  if (!res.ok || body.version !== "1.0.1") {
    console.error("cold-start FAIL — health", res.status, body);
    process.exit(1);
  }
  console.log(`cold-start cycle ${cycle} PASS — ${preview.base} version ${body.version}`);
} finally {
  await preview.stop();
}
