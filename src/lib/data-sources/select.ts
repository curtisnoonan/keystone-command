import type { LiveSnapshot, OperatingMode } from "@/lib/domain/types";
import type { ApplicationRecord } from "@/lib/progression/pug";
import { DemoCommandDataSource } from "./demo";
import { LiveCommandDataSource } from "./live";
import { DegradedCommandDataSource } from "./degraded";
import { emptyEnvelope, type CommandEnvelope, type CommandPreferences } from "./envelope";

export function selectCommandSource(input: {
  operatingMode: OperatingMode;
  prefs: CommandPreferences;
  applications: ApplicationRecord[];
  liveSnapshot: LiveSnapshot | null;
  providerErrors?: { provider: string; message: string }[];
}): CommandEnvelope {
  switch (input.operatingMode) {
    case "DEMO":
      return DemoCommandDataSource(input.prefs, input.applications);
    case "LIVE":
      return LiveCommandDataSource(input.prefs, input.applications, input.liveSnapshot);
    case "DEGRADED":
      return DegradedCommandDataSource(
        input.prefs,
        input.applications,
        input.liveSnapshot,
        input.providerErrors ?? [{ provider: "blizzard", message: "Live providers unavailable" }],
      );
    case "LOADING":
      return emptyEnvelope(
        "LOADING",
        "loading",
        "UNAVAILABLE",
        ["Loading character snapshot."],
        input.prefs,
      );
    case "ERROR":
      return emptyEnvelope(
        "ERROR",
        "error",
        "UNAVAILABLE",
        ["The command view failed to load."],
        input.prefs,
      );
    case "ACTIVATION_REQUIRED":
    default:
      return emptyEnvelope(
        "ACTIVATION_REQUIRED",
        "activation_required",
        "ACTIVATION_REQUIRED",
        ["Connect a real character or enter the labeled interactive demo."],
        input.prefs,
      );
  }
}
