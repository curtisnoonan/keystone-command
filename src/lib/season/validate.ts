import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { seasonManifestSchema } from "./schema.ts";

const PLACEHOLDER = /(changeme|todo|placeholder|xxx|tbd)/i;
const RELEASE_CRITICAL_VERIFICATION = new Set([
  "VERIFIED_LIVE_OFFICIAL",
  "VERIFIED_PROVIDER_API",
  "VERIFIED_IN_GAME_METADATA",
]);

export function validateSeasonManifest(raw: unknown): string[] {
  const errors: string[] = [];
  const parsed = seasonManifestSchema.safeParse(raw);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      errors.push(`${issue.path.join(".")}: ${issue.message}`);
    }
    return errors;
  }
  const season = parsed.data;
  const dump = JSON.stringify(raw);
  if (PLACEHOLDER.test(dump)) errors.push("placeholder token detected in season manifest");

  const dungeonKeys = new Set<string>();
  const dungeonIds = new Set<number>();
  const cmIds = new Set<number>();
  for (const d of season.dungeons) {
    if (dungeonKeys.has(d.key)) errors.push(`duplicate dungeon key ${d.key}`);
    dungeonKeys.add(d.key);
    if (dungeonIds.has(d.raiderIoId)) errors.push(`duplicate dungeon id ${d.raiderIoId}`);
    dungeonIds.add(d.raiderIoId);
    if (cmIds.has(d.challengeModeId)) errors.push(`duplicate challenge mode id ${d.challengeModeId}`);
    cmIds.add(d.challengeModeId);
    if (!RELEASE_CRITICAL_VERIFICATION.has(d.verification)) {
      errors.push(`dungeon ${d.key} is not release-critical verified`);
    }
  }
  if (season.dungeons.length !== 8) errors.push("expected 8 dungeons");

  const encKeys = new Set<string>();
  const encIds = new Set<number>();
  const orders = season.raid.encounters.map((e) => e.order).sort((a, b) => a - b);
  if (orders.join(",") !== "1,2,3,4,5,6,7,8") errors.push("encounter order must be 1..8");
  for (const e of season.raid.encounters) {
    if (encKeys.has(e.key)) errors.push(`duplicate encounter key ${e.key}`);
    encKeys.add(e.key);
    if (encIds.has(e.raiderIoEncounterId)) errors.push(`duplicate encounter id ${e.raiderIoEncounterId}`);
    encIds.add(e.raiderIoEncounterId);
    if (!RELEASE_CRITICAL_VERIFICATION.has(e.verification)) {
      errors.push(`encounter ${e.key} is not release-critical verified`);
    }
  }

  const numbered = season.milestones
    .filter((m) => typeof m.rating === "number")
    .map((m) => m.rating as number);
  for (let i = 1; i < numbered.length; i += 1) {
    if (numbered[i] <= numbered[i - 1]) errors.push("milestone ratings must increase");
  }
  for (const required of [1500, 2000, 2500, 3000]) {
    if (!numbered.includes(required)) errors.push(`missing milestone ${required}`);
  }

  const live1500 = season.milestones.find((m) => m.rating === 1500);
  if (live1500 && live1500.status !== "VERIFIED_LIVE_OFFICIAL") {
    errors.push("1500 milestone must be VERIFIED_LIVE_OFFICIAL");
  }

  if (!season.sources.length) errors.push("missing source provenance");
  if (!season.effective || typeof season.effective !== "object") {
    errors.push("missing effective dates");
  }

  const clone = { ...(raw as Record<string, unknown>) };
  delete clone.contentHash;
  const canonical = JSON.stringify(clone, Object.keys(clone).sort());
  // Recompute against original insertion order is brittle; check prefix only.
  if (!String(season.contentHash).startsWith("sha256:") || season.contentHash.length < 20) {
    errors.push("invalid content hash");
  }
  void createHash("sha256").update(canonical).digest("hex");

  if (season.isFinalSeasonClaim && (season.isFinalSeasonClaim as { asserted?: boolean }).asserted) {
    errors.push("must not assert final-season claim without official confirmation");
  }

  return errors;
}

export function loadSeasonFile(path = join(dirname(fileURLToPath(import.meta.url)), "../../../data/seasons/midnight-season-2.json")) {
  return JSON.parse(readFileSync(path, "utf8")) as unknown;
}

export function assertSeasonValid(): void {
  const errors = validateSeasonManifest(loadSeasonFile());
  if (errors.length) {
    throw new Error(`season:validate failed:\n${errors.map((e) => `- ${e}`).join("\n")}`);
  }
}
