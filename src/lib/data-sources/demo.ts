import { createDemoCharacter, DEMO_AFFIXES, DEMO_PERIOD } from "@/lib/demo/fixture";
import { getSeasonManifest } from "@/lib/season/manifest";
import type { ApplicationRecord } from "@/lib/progression/pug";
import { buildEngines, type CommandEnvelope, type CommandPreferences } from "./envelope";

export const DEMO_FIXTURE_TIMESTAMP = "2026-08-24T16:00:00Z";

export function DemoCommandDataSource(
  prefs: CommandPreferences,
  applications: ApplicationRecord[],
): CommandEnvelope {
  const character = createDemoCharacter();
  return {
    operatingMode: "DEMO",
    sourceType: "demo",
    character,
    snapshotTimestamp: DEMO_FIXTURE_TIMESTAMP,
    freshness: "DEMO_FIXTURE",
    limitations: [
      "Nyxara Hollowsong is a synthetic fixture, not a real player.",
      "Affixes and period are a frozen demo snapshot, not live provider data.",
      "No Battle.net, Raider.IO character, or Warcraft Logs connectivity is implied.",
    ],
    providerErrors: [],
    health: [
      {
        provider: "demo",
        configured: true,
        live: false,
        freshness: "DEMO_SNAPSHOT",
        component: "HEALTHY",
        lastSuccessAt: DEMO_FIXTURE_TIMESTAMP,
      },
      {
        provider: "blizzard",
        configured: false,
        live: false,
        freshness: "NEVER_CONNECTED",
        component: "UNCONFIGURED",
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
      },
    ],
    cached: false,
    engines: buildEngines(
      character,
      { ...prefs, periodEnd: DEMO_PERIOD.end },
      applications,
      DEMO_AFFIXES,
      DEMO_PERIOD,
      new Date(DEMO_FIXTURE_TIMESTAMP),
    ),
    season: getSeasonManifest(),
    prefs,
  };
}
