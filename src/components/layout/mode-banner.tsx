import { DEMO_BANNER } from "@/lib/demo/fixture";
import { DEMO_FIXTURE_TIMESTAMP } from "@/lib/data-sources/demo";
import type { CommandEnvelope } from "@/lib/data-sources/envelope";

export function ModeBanner({ envelope }: { envelope: CommandEnvelope }) {
  if (envelope.sourceType === "live") {
    return (
      <div
        className="border-b border-mist/30 bg-mist/10 px-4 py-2 text-center text-sm text-mist"
        role="status"
      >
        LIVE snapshot {envelope.snapshotTimestamp} — provider freshness is shown on each panel.
      </div>
    );
  }
  if (envelope.sourceType === "degraded") {
    return (
      <div
        className="border-b border-warn/40 bg-warn/10 px-4 py-2 text-center text-sm text-warn"
        role="status"
      >
        DEGRADED — stale live snapshot only. Demo fixtures are not mixed in.
      </div>
    );
  }
  if (envelope.sourceType === "activation_required" || envelope.sourceType === "error") {
    return (
      <div
        className="border-b border-warn/40 bg-warn/10 px-4 py-2 text-center text-sm text-warn"
        role="status"
      >
        {envelope.freshness.replaceAll("_", " ")} — demo fixtures are not shown in this mode.
      </div>
    );
  }
  return (
    <div
      className="border-b border-accent/40 bg-accent/10 px-4 py-2 text-center text-sm text-accent"
      role="status"
    >
      {DEMO_BANNER} · DEMO SNAPSHOT {DEMO_FIXTURE_TIMESTAMP} · synthetic fixture, not live provider
      data
    </div>
  );
}
