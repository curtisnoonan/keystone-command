import { useMemo } from "react";
import { demoCommandView, defaultPreferences } from "@/lib/command-view";
import { useCommandStore } from "@/lib/store/command-store";

export function useCommandView() {
  const operatingMode = useCommandStore((s) => s.operatingMode);
  const recommendationMode = useCommandStore((s) => s.recommendationMode);
  const weeklyHours = useCommandStore((s) => s.weeklyHours);
  const applications = useCommandStore((s) => s.applications);
  return useMemo(() => {
    const view = demoCommandView({
      ...defaultPreferences(),
      mode: recommendationMode,
      weeklyHours,
    });
    return {
      ...view,
      operatingMode,
      pug: { ...view.pug, applications: [...applications, ...view.pug.applications] },
    };
  }, [operatingMode, recommendationMode, weeklyHours, applications]);
}
