import type { LiveSnapshot } from "@/lib/domain/types";
import type { ApplicationRecord } from "@/lib/progression/pug";
import {
  emptyEnvelope,
  buildEngines,
  type CommandEnvelope,
  type CommandPreferences,
} from "./envelope";

export function DegradedCommandDataSource(
  prefs: CommandPreferences,
  applications: ApplicationRecord[],
  snapshot: LiveSnapshot | null,
  providerErrors: { provider: string; message: string }[],
): CommandEnvelope {
  if (!snapshot) {
    return {
      ...emptyEnvelope(
        "DEGRADED",
        "activation_required",
        "UNAVAILABLE",
        [
          "DEGRADED mode requires a previously persisted live snapshot.",
          "No live snapshot exists, so the view is unavailable rather than falling back to demo fixtures.",
        ],
        prefs,
      ),
      providerErrors,
    };
  }
  const ageMs = Date.now() - new Date(snapshot.capturedAt).getTime();
  const hours = Math.max(0, Math.round(ageMs / 3_600_000));
  return {
    operatingMode: "DEGRADED",
    sourceType: "degraded",
    character: snapshot.character,
    snapshotTimestamp: snapshot.capturedAt,
    freshness: "LIVE_STALE",
    limitations: [
      `Showing a stale live snapshot captured ${hours}h ago.`,
      "Provider calls failed or are unconfigured; demo fixtures are not mixed in.",
    ],
    providerErrors,
    health: [
      {
        provider: "blizzard",
        configured: false,
        live: false,
        freshness: "STALE",
        component: "DEGRADED",
        lastSuccessAt: snapshot.capturedAt,
        lastError: providerErrors[0]?.message ?? "Provider unavailable",
      },
    ],
    cached: true,
    engines: buildEngines(
      snapshot.character,
      prefs,
      applications,
      [],
      null,
      new Date(snapshot.capturedAt),
    ),
    season: emptyEnvelope("DEGRADED", "degraded", "LIVE_STALE", [], prefs).season,
    prefs,
  };
}
