import { z } from "zod";
import { fetchJson, rateLimitFromHeaders } from "@/lib/providers/http.server";
import { RIO_SEASON_SLUG } from "@/lib/season/manifest";

const BASE = "https://raider.io/api/v1";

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
    mythic_plus_best_runs: z.array(z.any()).optional(),
    raid_progression: z.record(z.string(), z.any()).optional(),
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
      .object({ region: z.string(), title: z.string(), affix_details: z.array(z.any()) })
      .passthrough(),
    label: "raiderio.affixes",
  });
}

export const RAIDERIO_ATTRIBUTION =
  "Mythic+ scores and runs via Raider.IO. This app is not affiliated with Raider.IO.";
