#!/usr/bin/env node
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  statSync,
  copyFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
mkdirSync(join(root, "release"), { recursive: true });
mkdirSync(join(root, "public/addons"), { recursive: true });

const addonZip = join(root, "release/KeystoneCommandBridge.zip");
if (existsSync(addonZip)) {
  copyFileSync(addonZip, join(root, "public/addons/KeystoneCommandBridge.zip"));
}

const dest = join(root, "release/keystone-command-source.zip");
execFileSync("python3", [
  "-c",
  `
import zipfile, pathlib, hashlib, json, os
root = pathlib.Path(${JSON.stringify(root)})
dest = pathlib.Path(${JSON.stringify(dest)})
skip_dirs = {".git", "node_modules", ".vercel", ".output", ".nitro", ".tanstack", ".grok", "coverage", "artifacts", "db"}
skip_files = {"keystone-command-source.zip"}
skip_suffix = {".png", ".jpg", ".jpeg", ".webp", ".wasm", ".data", ".sqlite"}
with zipfile.ZipFile(dest, "w", zipfile.ZIP_DEFLATED) as z:
    for p in root.rglob("*"):
        if not p.is_file():
            continue
        rel = p.relative_to(root).as_posix()
        if any(part in skip_dirs for part in p.relative_to(root).parts):
            continue
        if p.name in skip_files or p.suffix in skip_suffix:
            continue
        if rel.startswith("release/") and rel.endswith(".zip"):
            continue
        if p.name == ".env" or p.name.endswith(".pem"):
            continue
        z.write(p, arcname=rel)
    names = z.namelist()
print("source entries", len(names))
assert "package.json" in names
assert "src/routes/index.tsx" in names
assert not any(n.endswith(".env") for n in names)
`,
]);

function sha256(file) {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

const files = ["release/KeystoneCommandBridge.zip", "release/keystone-command-source.zip"].filter(
  (f) => existsSync(join(root, f)),
);
const sums = files.map((f) => `${sha256(join(root, f))}  ${f}`).join("\n") + "\n";
writeFileSync(join(root, "release/SHA256SUMS"), sums);

const manifest = {
  product: "Keystone Command",
  version: "1.0.1",
  buildId: "kc-2026-08-24-101",
  generatedAt: new Date().toISOString(),
  files: files.map((f) => ({
    path: f,
    sha256: sha256(join(root, f)),
    bytes: statSync(join(root, f)).size,
  })),
};
writeFileSync(join(root, "release/release-manifest.json"), JSON.stringify(manifest, null, 2));
writeFileSync(
  join(root, "release/provider-matrix.json"),
  JSON.stringify(
    {
      blizzard: {
        implementation: "IMPLEMENTED_UNVERIFIED",
        live: "NOT_CONFIGURED",
        oauth: "BLOCKED_PLATFORM",
      },
      raiderio: {
        implementation: "IMPLEMENTED_UNVERIFIED",
        publicApi: "NOT_EXECUTED_IN_THIS_COMMAND",
        character: "LIVE_CHARACTER_DATA_NOT_TESTED_NO_AUTHORIZED_CHARACTER",
      },
      warcraftlogs: {
        implementation: "IMPLEMENTED_UNVERIFIED",
        live: "NOT_CONFIGURED",
        oauth: "BLOCKED_PLATFORM",
      },
    },
    null,
    2,
  ),
);
console.log("release:package PASS", dest);
