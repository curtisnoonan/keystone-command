#!/usr/bin/env node
/**
 * Nitro's Vercel bundle inlines @electric-sql/pglite but does not copy the
 * sidecar WASM/data files the runtime opens by relative path. Copy them next to
 * the bundled chunk so `vite preview` of the production output can boot PGLite
 * when DATABASE_URL is unset. No-op when the function output is missing.
 */
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dest = join(root, ".vercel/output/functions/__server.func/_libs");
const src = join(root, "node_modules/@electric-sql/pglite/dist");
if (!existsSync(dest) || !existsSync(src)) process.exit(0);
mkdirSync(dest, { recursive: true });
for (const f of ["pglite.data", "pglite.wasm", "initdb.wasm"]) {
  const from = join(src, f);
  if (existsSync(from)) copyFileSync(from, join(dest, f));
}
console.log("pglite-assets: copied WASM/data sidecars into the server function bundle");
