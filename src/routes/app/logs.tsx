import { createFileRoute } from "@tanstack/react-router";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SourceGate } from "@/components/layout/source-gate";
import { parseReportReference } from "@/lib/providers/warcraftlogs/report-ref";
import { useState } from "react";

export const Route = createFileRoute("/app/logs")({ component: LogsPage });

function LogsPage() {
  const envelope = useCommandView();
  const [ref, setRef] = useState("");
  const parsed = ref ? parseReportReference(ref) : null;
  const [fight, setFight] = useState("");
  return (
    <SourceGate envelope={envelope}>
      {(view) => {
        const logs = view.engines.logs;
        const selected = logs.findings.find((f) => f.fight === fight) ?? logs.findings[0];
        return (
          <div className="space-y-6">
            <h1 className="font-display text-3xl">Logs Coach</h1>
            <p className="max-w-2xl text-sm text-muted">{logs.disclaimer}</p>
            <label className="block text-sm" htmlFor="report-ref">
              Report code or Warcraft Logs URL
              <input
                id="report-ref"
                className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3"
                value={ref}
                onChange={(e) => setRef(e.target.value)}
                placeholder="https://www.warcraftlogs.com/reports/…"
              />
            </label>
            {parsed && "error" in parsed ? (
              <p className="text-sm text-danger">{parsed.error}</p>
            ) : null}
            {parsed && "code" in parsed ? (
              <p className="text-sm text-mist">Recognized report {parsed.code}</p>
            ) : null}
            <label className="block text-sm" htmlFor="demo-fight">
              Demo fight (synthetic)
              <select
                id="demo-fight"
                className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3"
                value={fight}
                onChange={(e) => setFight(e.target.value)}
              >
                <option value="">Select a synthetic fight</option>
                {logs.findings.map((f) => (
                  <option key={f.id} value={f.fight ?? f.id}>
                    {f.fight} ({f.reportCode})
                  </option>
                ))}
              </select>
            </label>
            {selected ? (
              <Card>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-base">{selected.title}</CardTitle>
                  <Badge>confidence {Math.round(selected.confidence * 100)}%</Badge>
                  {view.character.identity.synthetic ? <Badge>synthetic</Badge> : null}
                </div>
                <p className="mt-2 text-sm">{selected.observation}</p>
                <p className="mt-2 text-sm text-fg">{selected.nextAction}</p>
                <p className="mt-2 text-xs text-subtle">
                  {selected.provider} · {selected.reportCode} · {selected.limitation}
                </p>
              </Card>
            ) : (
              <p className="text-sm text-muted">No findings on this snapshot.</p>
            )}
          </div>
        );
      }}
    </SourceGate>
  );
}
