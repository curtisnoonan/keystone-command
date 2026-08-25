import { createFileRoute } from "@tanstack/react-router";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SourceGate } from "@/components/layout/source-gate";
import { useCommandStore } from "@/lib/store/command-store";

export const Route = createFileRoute("/app/weekly")({ component: WeeklyPage });

function WeeklyPage() {
  const envelope = useCommandView();
  const hours = useCommandStore((s) => s.weeklyHours);
  const setHours = useCommandStore((s) => s.setWeeklyHours);
  const toggle = useCommandStore((s) => s.toggleObjective);
  const reset = useCommandStore((s) => s.resetObjectives);
  const completed = useCommandStore((s) => s.completedObjectiveIds);
  return (
    <SourceGate envelope={envelope}>
      {(view) => {
        const w = view.engines.weekly;
        return (
          <div className="space-y-6">
            <h1 className="font-display text-3xl">Weekly Command</h1>
            <p className="text-muted">
              Regional reset in {w.reset.label} · plan intensity {w.intensity} ·{" "}
              {w.completionPercent}% complete
            </p>
            <div className="flex flex-wrap gap-2">
              {[4, 8, 12, 16].map((h) => (
                <button
                  key={h}
                  type="button"
                  className={`min-h-11 rounded-full border px-3 text-sm ${hours === h ? "border-accent bg-accent/15" : "border-border text-muted"}`}
                  onClick={() => setHours(h)}
                >
                  {h}h
                </button>
              ))}
              <label className="text-sm">
                Custom
                <input
                  type="number"
                  min={1}
                  max={40}
                  className="ml-2 min-h-11 w-20 rounded-md border border-border bg-bg px-2"
                  value={hours}
                  onChange={(e) => setHours(Number(e.target.value))}
                />
              </label>
            </div>
            <ol className="grid gap-3 md:grid-cols-3">
              {w.nextThree.map((a, i) => (
                <li key={a.id}>
                  <Card>
                    <p className="text-xs text-accent">0{i + 1}</p>
                    <CardTitle className="text-base">{a.title}</CardTitle>
                    <p className="mt-2 text-sm text-muted">{a.detail}</p>
                  </Card>
                </li>
              ))}
            </ol>
            <div className="grid gap-2">
              {w.objectives.map((o) => (
                <Card key={o.id} className="flex flex-wrap items-center justify-between gap-3">
                  <label className="flex items-center gap-3 text-sm">
                    <input
                      type="checkbox"
                      checked={completed.includes(o.id) || o.class === "Completed"}
                      onChange={() => toggle(o.id)}
                    />
                    <span>
                      <span className="font-medium">{o.title}</span>
                      <span className="mt-1 block text-muted">{o.detail}</span>
                    </span>
                  </label>
                  <Badge>{o.class}</Badge>
                </Card>
              ))}
            </div>
            <Button type="button" variant="secondary" onClick={reset}>
              Reset weekly checklist
            </Button>
          </div>
        );
      }}
    </SourceGate>
  );
}
