import { DEMO_BANNER } from "@/lib/demo/fixture";
import type { OperatingMode } from "@/lib/domain/types";

export function ModeBanner({ mode }: { mode: OperatingMode }) {
  if (mode === "LIVE") {
    return (
      <div
        className="border-b border-mist/30 bg-mist/10 px-4 py-2 text-center text-sm text-mist"
        role="status"
      >
        LIVE data — provider freshness is shown on each panel.
      </div>
    );
  }
  if (mode === "DEGRADED") {
    return (
      <div
        className="border-b border-warn/40 bg-warn/10 px-4 py-2 text-center text-sm text-warn"
        role="status"
      >
        DEGRADED — cached or partial provider data. Fixtures are not mixed into live characters.
      </div>
    );
  }
  return (
    <div
      className="border-b border-accent/40 bg-accent/10 px-4 py-2 text-center text-sm text-accent"
      role="status"
    >
      {DEMO_BANNER}
    </div>
  );
}
