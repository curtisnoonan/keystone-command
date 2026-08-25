import seasonJson from "../../../data/seasons/midnight-season-2.json" with { type: "json" };
import { seasonManifestSchema, type SeasonManifest } from "./schema";

export type { SeasonManifest };
export { seasonManifestSchema };

export function getSeasonManifest(): SeasonManifest {
  return seasonManifestSchema.parse(seasonJson);
}

export function dungeonByKey(key: string) {
  return getSeasonManifest().dungeons.find((d) => d.key === key);
}

export function encounterByKey(key: string) {
  return getSeasonManifest().raid.encounters.find((e) => e.key === key);
}

export function nextMilestone(rating: number) {
  const numbered = getSeasonManifest()
    .milestones.filter((m) => typeof m.rating === "number")
    .sort((a, b) => (a.rating ?? 0) - (b.rating ?? 0));
  return numbered.find((m) => (m.rating ?? 0) > rating) ?? numbered[numbered.length - 1];
}

const rio = (
  getSeasonManifest() as SeasonManifest & {
    providerSeasonIds: {
      raiderio: { slug: string; blizzardSeasonId: number; expansionId: number };
    };
  }
).providerSeasonIds.raiderio;

export const RIO_SEASON_SLUG = rio.slug;
export const RIO_EXPANSION_ID = rio.expansionId;
export const BLIZZARD_SEASON_ID = rio.blizzardSeasonId;
