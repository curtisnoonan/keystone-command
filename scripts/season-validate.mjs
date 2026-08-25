import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const raw = JSON.parse(readFileSync(join(root, "data/seasons/midnight-season-2.json"), "utf8"));

function canonicalize(value, stripHash) {
  if (Array.isArray(value)) return value.map((item) => canonicalize(item, false));
  if (value && typeof value === "object") {
    const out = {};
    for (const key of Object.keys(value).sort()) {
      if (stripHash && key === "contentHash") continue;
      out[key] = canonicalize(value[key], false);
    }
    return out;
  }
  return value;
}

const expected = `sha256:${createHash("sha256")
  .update(JSON.stringify(canonicalize(raw, true)), "utf8")
  .digest("hex")}`;

const errors = [];
const ph = /(changeme|todo|placeholder|xxx|tbd)/i;
if (ph.test(JSON.stringify(raw))) errors.push("placeholder token");
if (raw.dungeons?.length !== 8) errors.push("expected 8 dungeons");
if (raw.raid?.encounters?.length !== 8) errors.push("expected 8 encounters");
const keys = new Set();
for (const d of raw.dungeons ?? []) {
  if (keys.has(d.key)) errors.push(`dup dungeon ${d.key}`);
  keys.add(d.key);
  if (!d.raiderIoId || !d.challengeModeId) errors.push(`missing mapping ${d.key}`);
}
const ekeys = new Set();
for (const e of raw.raid?.encounters ?? []) {
  if (ekeys.has(e.key)) errors.push(`dup encounter ${e.key}`);
  ekeys.add(e.key);
}
const ratings = (raw.milestones ?? []).map((m) => m.rating).filter((n) => typeof n === "number");
for (let i = 1; i < ratings.length; i += 1) {
  if (ratings[i] <= ratings[i - 1]) errors.push("milestone order");
}
for (const n of [1500, 2000, 2500, 3000]) {
  if (!ratings.includes(n)) errors.push(`missing ${n}`);
}
if (!raw.sources?.length) errors.push("missing sources");
if (!raw.contentHash?.startsWith("sha256:")) errors.push("hash prefix");
if (raw.contentHash !== expected)
  errors.push(`contentHash mismatch declared=${raw.contentHash} expected=${expected}`);
if (raw.isFinalSeasonClaim?.asserted) errors.push("final-season claim");
if (!raw.effective?.seasonLiveUs) errors.push("missing dates");

if (errors.length) {
  console.error("season:validate FAIL");
  for (const e of errors) console.error("-", e);
  process.exit(1);
}
console.log("season:validate PASS", expected);
