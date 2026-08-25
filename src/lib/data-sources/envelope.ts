import type {
  DataSourceStatus,
  NormalizedCharacter,
  OperatingMode,
  ProviderHealth,
  RecommendationMode,
  ScoreWeights,
  SourceType,
} from "@/lib/domain/types";
import { MODE_WEIGHTS } from "@/lib/recommendations/scoring";
import { buildGearIntel, type GearIntel } from "@/lib/recommendations/gear";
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
  weights: ScoreWeights;
  completedObjectiveIds: string[];
  customSessionMinutes?: number;
  periodEnd?: string;
};

export function defaultPreferences(): CommandPreferences {
  return {
    mode: "balanced",
    weeklyHours: 8,
    risk: "standard",
    weights: { ...MODE_WEIGHTS.balanced },
    completedObjectiveIds: [],
  };
}

export type CommandEngines = {
  gear: GearIntel;
  mythicPlus: ReturnType<typeof buildMythicPlus>;
  raid: ReturnType<typeof buildRaidCenter>;
  logs: ReturnType<typeof buildLogsCoach>;
  pug: ReturnType<typeof buildPugNavigator>;
  weekly: ReturnType<typeof buildWeeklyPlan>;
  dashboard: {
    itemLevel: number;
    rating: number;
    nextMilestone: ReturnType<typeof nextMilestone>;
    raidProgress: string;
    vault: NormalizedCharacter["vault"];
    nextThree: ReturnType<typeof buildWeeklyPlan>["nextThree"];
    topGear: GearIntel["topUpgrades"][number] | undefined;
    bestKey: ReturnType<typeof buildMythicPlus>["options"][number] | undefined;
    topRaid: ReturnType<typeof buildRaidCenter>["plans"][number] | undefined;
    topLog: ReturnType<typeof buildLogsCoach>["top"];
    reset: ReturnType<typeof buildWeeklyPlan>["reset"];
    affixes: string[];
    period: {
      region: string;
      period: number;
      start: string;
      end: string;
      snapshotNote: string;
    } | null;
  };
};

export type CommandEnvelope = {
  operatingMode: OperatingMode;
  sourceType: SourceType;
  character: NormalizedCharacter | null;
  snapshotTimestamp: string | null;
  freshness: DataSourceStatus;
  limitations: string[];
  providerErrors: { provider: string; message: string }[];
  health: ProviderHealth[];
  cached: boolean;
  engines: CommandEngines | null;
  season: ReturnType<typeof getSeasonManifest>;
  prefs: CommandPreferences;
};

export function activationHealth(): ProviderHealth[] {
  return [
    {
      provider: "blizzard",
      configured: false,
      live: false,
      freshness: "NEVER_CONNECTED",
      component: "UNCONFIGURED",
      lastError: "Battle.net credentials not configured",
    },
    {
      provider: "raiderio",
      configured: true,
      live: false,
      freshness: "NEVER_CONNECTED",
      component: "UNKNOWN",
    },
    {
      provider: "warcraftlogs",
      configured: false,
      live: false,
      freshness: "NEVER_CONNECTED",
      component: "UNCONFIGURED",
      lastError: "Warcraft Logs credentials not configured",
    },
    {
      provider: "addon",
      configured: true,
      live: false,
      freshness: "NEVER_CONNECTED",
      component: "UNKNOWN",
    },
  ];
}

export function buildEngines(
  character: NormalizedCharacter,
  prefs: CommandPreferences,
  applications: ApplicationRecord[],
  affixes: string[],
  period: CommandEngines["dashboard"]["period"],
  now?: Date,
): CommandEngines {
  const gear = buildGearIntel(character, prefs.mode, prefs.weights);
  const mythicPlus = buildMythicPlus(character, prefs.mode);
  const raid = buildRaidCenter(character, prefs.mode);
  const logs = buildLogsCoach(character);
  const pug = buildPugNavigator(character, applications);
  const weekly = buildWeeklyPlan(
    character,
    gear,
    mythicPlus.options[0]!,
    prefs.mode,
    now,
    prefs.periodEnd,
    prefs.completedObjectiveIds,
    prefs.weeklyHours,
  );
  const milestone = nextMilestone(character.mythicPlusRating);
  return {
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
      topRaid: raid.plans[1] ?? raid.plans[0],
      topLog: logs.top,
      reset: weekly.reset,
      affixes,
      period,
    },
  };
}

export function emptyEnvelope(
  operatingMode: OperatingMode,
  sourceType: SourceType,
  freshness: DataSourceStatus,
  limitations: string[],
  prefs: CommandPreferences,
): CommandEnvelope {
  return {
    operatingMode,
    sourceType,
    character: null,
    snapshotTimestamp: null,
    freshness,
    limitations,
    providerErrors: [],
    health: activationHealth(),
    cached: false,
    engines: null,
    season: getSeasonManifest(),
    prefs,
  };
}
