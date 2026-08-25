#!/usr/bin/env node
/**
 * Official PGLite bundler guidance: keep @electric-sql/pglite out of Vite
 * optimizeDeps and copy wasm/data sidecars next to the server chunk.
 */
import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dests = [
  join(root, ".vercel/output/functions/__server.func/_libs"),
  join(root, ".vercel/output/functions/__server.func"),
  join(root, ".output/server"),
];
const src = join(root, "node_modules/@electric-sql/pglite/dist");
const files = ["pglite.data", "pglite.wasm", "initdb.wasm"];
if (!existsSync(src)) {
  console.error("pglite-assets FAIL — @electric-sql/pglite dist missing");
  process.exit(1);
}
let copied = 0;
for (const dest of dests) {
  if (!existsSync(dirname(dest)) && !existsSync(dest)) continue;
  mkdirSync(dest, { recursive: true });
  for (const f of files) {
    const from = join(src, f);
    if (!existsSync(from)) continue;
    copyFileSync(from, join(dest, f));
    copied += 1;
  }
}
const required = dests.filter((d) => existsSync(d)).flatMap((d) => files.map((f) => join(d, f)));
const missing = required.filter((p) => !existsSync(p) || statSync(p).size < 1000);
if (existsSync(join(root, ".vercel/output/functions/__server.func")) && missing.length) {
  console.error("pglite-assets FAIL — sidecars missing after copy");
  for (const p of missing) console.error("-", p);
  process.exit(1);
}
if (!copied && existsSync(join(root, ".vercel/output"))) {
  console.error("pglite-assets FAIL — production output present but no sidecars copied");
  process.exit(1);
}
console.log(`pglite-assets PASS — copied ${copied} WASM/data sidecars`);
