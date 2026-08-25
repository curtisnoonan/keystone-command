import { useMemo } from "react";
import { buildCommandEnvelope, defaultPreferences } from "@/lib/command-view";
import { useCommandStore } from "@/lib/store/command-store";

export function useCommandView() {
  const operatingMode = useCommandStore((s) => s.operatingMode);
  const recommendationMode = useCommandStore((s) => s.recommendationMode);
  const weeklyHours = useCommandStore((s) => s.weeklyHours);
  const applications = useCommandStore((s) => s.applications);
  const weights = useCommandStore((s) => s.weights);
  const completedObjectiveIds = useCommandStore((s) => s.completedObjectiveIds);
  const liveSnapshot = useCommandStore((s) => s.liveSnapshot);
  const providerErrors = useCommandStore((s) => s.providerErrors);
  const customSessionMinutes = useCommandStore((s) => s.customSessionMinutes);
  const risk = useCommandStore((s) => s.risk);

  return useMemo(
    () =>
      buildCommandEnvelope({
        operatingMode,
        liveSnapshot,
        applications,
        providerErrors,
        prefs: {
          ...defaultPreferences(),
          mode: recommendationMode,
          weeklyHours,
          weights,
          completedObjectiveIds,
          customSessionMinutes: customSessionMinutes ?? undefined,
          risk,
        },
      }),
    [
      operatingMode,
      recommendationMode,
      weeklyHours,
      applications,
      weights,
      completedObjectiveIds,
      liveSnapshot,
      providerErrors,
      customSessionMinutes,
      risk,
    ],
  );
}
