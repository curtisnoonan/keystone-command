import type { DataSourceStatus, Freshness, ProviderId } from "@/lib/domain/types";
import { Badge } from "@/components/ui/badge";

export function FreshnessBadge({
  source,
  state,
  updated,
}: {
  source: ProviderId | string;
  state: Freshness | DataSourceStatus;
  updated?: string | null;
}) {
  const demo =
    source === "demo" ||
    state === "DEMO_FIXTURE" ||
    state === "DEMO_SNAPSHOT" ||
    (state === "FRESH" && source === "demo");
  const label = demo ? "DEMO SNAPSHOT" : String(state).replaceAll("_", " ");
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
      <Badge>{source}</Badge>
      <Badge className="uppercase">{label}</Badge>
      {updated ? (
        <time dateTime={updated} className="tabular" suppressHydrationWarning>
          {updated.replace("T", " ").replace("Z", " UTC")}
        </time>
      ) : null}
    </div>
  );
}
