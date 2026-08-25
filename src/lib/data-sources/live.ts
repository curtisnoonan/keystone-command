import type { LiveSnapshot } from "@/lib/domain/types";
import type { ApplicationRecord } from "@/lib/progression/pug";
import {
  emptyEnvelope,
  buildEngines,
  type CommandEnvelope,
  type CommandPreferences,
} from "./envelope";

export function LiveCommandDataSource(
  prefs: CommandPreferences,
  applications: ApplicationRecord[],
  snapshot: LiveSnapshot | null,
): CommandEnvelope {
  if (!snapshot) {
    return {
      ...emptyEnvelope(
        "ACTIVATION_REQUIRED",
        "activation_required",
        "ACTIVATION_REQUIRED",
        [
          "No live character snapshot is present.",
          "Connect Battle.net application credentials on a secure backend, or run a real Armory lookup.",
          "Demo fixtures are not used in LIVE mode.",
        ],
        prefs,
      ),
      operatingMode: "LIVE",
    };
  }
  return {
    operatingMode: "LIVE",
    sourceType: "live",
    character: snapshot.character,
    snapshotTimestamp: snapshot.capturedAt,
    freshness: "LIVE_FRESH",
    limitations: [
      "Values come only from normalized provider, addon, or user-entered data.",
      "Missing provider fields stay empty; they are not filled from the demo fixture.",
    ],
    providerErrors: [],
    health: [
      {
        provider: "blizzard",
        configured: true,
        live: true,
        freshness: "FRESH",
        component: "HEALTHY",
        lastSuccessAt: snapshot.capturedAt,
      },
    ],
    cached: false,
    engines: buildEngines(
      snapshot.character,
      prefs,
      applications,
      [],
      null,
      new Date(snapshot.capturedAt),
    ),
    season: emptyEnvelope("LIVE", "live", "LIVE_FRESH", [], prefs).season,
    prefs,
  };
}
