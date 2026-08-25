import { z } from "zod";
import { fetchJson, rateLimitFromHeaders } from "@/lib/providers/http.server";
import { RIO_SEASON_SLUG } from "@/lib/season/manifest";

const BASE = "https://raider.io/api/v1";

const rioRunSchema = z
  .object({
    dungeon: z.string().optional(),
    short_name: z.string().optional(),
    mythic_level: z.number().optional(),
    score: z.number().optional(),
    num_keystone_upgrades: z.number().optional(),
    clear_time_ms: z.number().optional(),
  })
  .passthrough();

const rioRaidProgressSchema = z
  .object({
    summary: z.string().optional(),
    total_bosses: z.number().optional(),
    normal_bosses_killed: z.number().optional(),
    heroic_bosses_killed: z.number().optional(),
    mythic_bosses_killed: z.number().optional(),
  })
  .passthrough();

export const rioCharacterSchema = z
  .object({
    name: z.string(),
    race: z.string().optional(),
    class: z.string(),
    active_spec_name: z.string().optional(),
    active_spec_role: z.string().optional(),
    gender: z.string().optional(),
    faction: z.string().optional(),
    region: z.string(),
    realm: z.string(),
    profile_url: z.string().url(),
    mythic_plus_scores_by_season: z
      .array(
        z
          .object({
            season: z.string(),
            scores: z.object({ all: z.number() }).passthrough(),
          })
          .passthrough(),
      )
      .optional(),
    mythic_plus_best_runs: z.array(rioRunSchema).optional(),
    mythic_plus_recent_runs: z.array(rioRunSchema).optional(),
    raid_progression: z.record(z.string(), rioRaidProgressSchema).optional(),
  })
  .passthrough();

export async function fetchRaiderIoCharacter(input: {
  region: string;
  realm: string;
  name: string;
}) {
  const fields = [
    "mythic_plus_scores_by_season:current",
    "mythic_plus_best_runs",
    "mythic_plus_recent_runs",
    "raid_progression",
    "gear",
  ].join(",");
  const url = `${BASE}/characters/profile?region=${encodeURIComponent(input.region)}&realm=${encodeURIComponent(input.realm)}&name=${encodeURIComponent(input.name)}&fields=${encodeURIComponent(fields)}`;
  const result = await fetchJson(url, { schema: rioCharacterSchema, label: "raiderio.character" });
  if (!result.ok) return result;
  return {
    ...result,
    rateLimit: rateLimitFromHeaders(result.headers),
    seasonSlug: RIO_SEASON_SLUG,
  };
}

export async function fetchRaiderIoAffixes(region: string) {
  const url = `${BASE}/mythic-plus/affixes?region=${encodeURIComponent(region)}&locale=en`;
  return fetchJson(url, {
    schema: z
      .object({
        region: z.string(),
        title: z.string(),
        affix_details: z
          .array(
            z
              .object({
                id: z.number().optional(),
                name: z.string(),
                description: z.string().optional(),
              })
              .passthrough(),
          )
          .optional(),
      })
      .passthrough(),
    label: "raiderio.affixes",
  });
}

export async function fetchRaiderIoStaticData() {
  return fetchJson(`${BASE}/mythic-plus/static-data?expansion_id=11`, {
    schema: z
      .object({
        seasons: z
          .array(
            z
              .object({
                slug: z.string(),
                name: z.string().optional(),
                short_name: z.string().optional(),
              })
              .passthrough(),
          )
          .optional(),
      })
      .passthrough(),
    label: "raiderio.static",
    timeoutMs: 5000,
    attempts: 1,
  });
}

export const RAIDERIO_ATTRIBUTION =
  "Mythic+ scores and runs via Raider.IO. This app is not affiliated with Raider.IO.";
