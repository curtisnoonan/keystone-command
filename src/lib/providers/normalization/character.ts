import type { NormalizedCharacter, Provenance } from "@/lib/domain/types";
import type { ProfileSummary } from "@/lib/providers/blizzard/schema";
import { slugify } from "@/lib/providers/blizzard/slug";

const NV = "1.0.0";

export function provenance(
  provider: Provenance["provider"],
  at = new Date().toISOString(),
): Provenance {
  return {
    provider,
    observedAt: at,
    freshness: "FRESH",
    confidence: 0.9,
    normalizationVersion: NV,
  };
}

export function emptyCharacterFromProfile(
  profile: ProfileSummary,
  region: string,
): NormalizedCharacter {
  return {
    identity: {
      id: `blz-${region}-${profile.realm.slug}-${profile.id}`,
      region: region as NormalizedCharacter["identity"]["region"],
      realm: profile.realm.name,
      realmSlug: profile.realm.slug || slugify(profile.realm.name),
      name: profile.name,
      className: profile.character_class.name,
      specName: profile.active_spec?.name ?? "Unknown",
      role: "ranged",
      level: profile.level,
      faction:
        profile.faction?.type === "HORDE"
          ? "horde"
          : profile.faction?.type === "ALLIANCE"
            ? "alliance"
            : "unknown",
      synthetic: false,
    },
    itemLevel: profile.equipped_item_level ?? profile.average_item_level ?? 0,
    mythicPlusRating: 0,
    raid: { normal: 0, heroic: 0, mythic: 0, total: 8 },
    vault: { mythicPlusCompletions: 0, raidBosses: 0, world: 0, importedChoices: [] },
    currencies: [],
    equipped: [],
    inventory: [],
    dungeonBests: [],
    recentRuns: [],
    raidKills: [],
    logFindings: [],
    missingEnchantSlots: [],
    missingSocketSlots: [],
    tierPieces: 0,
    lockouts: [],
    talents: { loadoutName: "Unknown", summary: "Not yet imported" },
  };
}
