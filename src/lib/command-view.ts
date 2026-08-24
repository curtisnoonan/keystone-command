import type {
  NormalizedCharacter,
  OperatingMode,
  ProviderHealth,
  RecommendationMode,
} from "@/lib/domain/types";
import { createDemoCharacter, DEMO_AFFIXES, DEMO_PERIOD } from "@/lib/demo/fixture";
import { buildGearIntel } from "@/lib/recommendations/gear";
import { buildMythicPlus } from "@/lib/progression/mythic-plus";
import { buildRaidCenter } from "@/lib/progression/raid";
import { buildLogsCoach } from "@/lib/progression/logs-coach";
import { buildPugNavigator, type ApplicationRecord } from "@/lib/progression/pug";
import { buildWeeklyPlan } from "@/lib/progression/weekly";
import { getSeasonManifest, nextMilestone } from "@/lib/season/manifest";

export type CommandPreferences = {
  mode: RecommendationMode;
  weeklyHours: number;
  risk: "conservative" | "standard" | "stretch";
  weightsNote: string;
};

export function defaultPreferences(): CommandPreferences {
  return {
    mode: "balanced",
    weeklyHours: 8,
    risk: "standard",
    weightsNote: "Default balanced weights. Adjust on Settings.",
  };
}

export function defaultHealth(mode: OperatingMode): ProviderHealth[] {
  const demo = mode === "DEMO";
  return [
    {
      provider: "blizzard",
      configured: false,
      live: false,
      freshness: demo ? "FRESH" : "NEVER_CONNECTED",
      lastError: demo ? undefined : "Battle.net credentials not configured",
    },
    {
      provider: "raiderio",
      configured: true,
      live: false,
      freshness: demo ? "FRESH" : "NEVER_CONNECTED",
    },
    {
      provider: "warcraftlogs",
      configured: false,
      live: false,
      freshness: demo ? "FRESH" : "NEVER_CONNECTED",
      lastError: demo ? undefined : "Warcraft Logs credentials not configured",
    },
    {
      provider: "addon",
      configured: true,
      live: false,
      freshness: demo ? "CACHED" : "NEVER_CONNECTED",
      lastSuccessAt: demo ? "2026-08-24T15:10:00Z" : undefined,
    },
  ];
}

export function buildCommandView(
  character: NormalizedCharacter,
  operatingMode: OperatingMode,
  prefs: CommandPreferences = defaultPreferences(),
  applications: ApplicationRecord[] = [],
) {
  const season = getSeasonManifest();
  const gear = buildGearIntel(character, prefs.mode);
  const mythicPlus = buildMythicPlus(character, prefs.mode);
  const raid = buildRaidCenter(character, prefs.mode);
  const logs = buildLogsCoach(character);
  const pug = buildPugNavigator(character, applications);
  const weekly = buildWeeklyPlan(character, gear, mythicPlus.options[0]!, prefs.mode);
  const milestone = nextMilestone(character.mythicPlusRating);

  return {
    operatingMode,
    character,
    season,
    prefs,
    health: defaultHealth(operatingMode),
    gear,
    mythicPlus,
    raid,
    logs,
    pug,
    weekly,
    dashboard: {
      itemLevel: character.itemLevel,
      rating: character.mythicPlusRating,
      nextMilestone: milestone,
      raidProgress: `${character.raid.normal}/8 N · ${character.raid.heroic}/8 H`,
      vault: character.vault,
      nextThree: weekly.nextThree,
      topGear: gear.topUpgrades[0],
      bestKey: mythicPlus.options[0],
      topRaid: raid.plans[1],
      topLog: logs.top,
      reset: weekly.reset,
      affixes: operatingMode === "DEMO" ? DEMO_AFFIXES : DEMO_AFFIXES,
      period: DEMO_PERIOD,
    },
  };
}

export type CommandView = ReturnType<typeof buildCommandView>;

export function demoCommandView(prefs?: CommandPreferences): CommandView {
  return buildCommandView(createDemoCharacter(), "DEMO", prefs ?? defaultPreferences(), [
    {
      id: "app-1",
      target: "Voidscar Arena +8",
      role: "ranged",
      appliedAt: "2026-08-23T01:12:00Z",
      outcome: "rejected",
      notes: "No reason given — not inferred.",
    },
    {
      id: "app-2",
      target: "Altar of Fangs +8",
      role: "ranged",
      appliedAt: "2026-08-23T02:40:00Z",
      outcome: "timed",
      notes: "Completed in time.",
    },
  ]);
}
