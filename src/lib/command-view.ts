import { selectCommandSource } from "@/lib/data-sources/select";
import {
  defaultPreferences,
  type CommandEnvelope,
  type CommandPreferences,
} from "@/lib/data-sources/envelope";
import type { ApplicationRecord } from "@/lib/progression/pug";
import type { LiveSnapshot, OperatingMode } from "@/lib/domain/types";

export type { CommandEnvelope, CommandPreferences };
export { defaultPreferences };

export function buildCommandEnvelope(input: {
  operatingMode: OperatingMode;
  prefs?: CommandPreferences;
  applications?: ApplicationRecord[];
  liveSnapshot?: LiveSnapshot | null;
  providerErrors?: { provider: string; message: string }[];
}): CommandEnvelope {
  return selectCommandSource({
    operatingMode: input.operatingMode,
    prefs: input.prefs ?? defaultPreferences(),
    applications: input.applications ?? [],
    liveSnapshot: input.liveSnapshot ?? null,
    providerErrors: input.providerErrors,
  });
}

export function demoCommandView(prefs?: CommandPreferences): CommandEnvelope {
  return buildCommandEnvelope({ operatingMode: "DEMO", prefs });
}
