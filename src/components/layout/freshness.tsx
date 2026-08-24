import type { Freshness, ProviderId } from "@/lib/domain/types";
import { Badge } from "@/components/ui/badge";

export function FreshnessBadge({
  source,
  state,
  updated,
}: {
  source: ProviderId | string;
  state: Freshness;
  updated?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
      <Badge>{source}</Badge>
      <Badge className="uppercase">{state}</Badge>
      {updated ? (
        <time dateTime={updated} className="tabular">
          {new Date(updated).toLocaleString()}
        </time>
      ) : null}
    </div>
  );
}
