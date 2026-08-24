import { createFileRoute } from "@tanstack/react-router";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/app/weekly")({ component: WeeklyPage });

function WeeklyPage() {
  const view = useCommandView();
  const w = view.weekly;
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Weekly Command</h1>
      <p className="text-muted">
        Regional reset in {w.reset.label} · plan intensity {w.intensity}
      </p>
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
            <div>
              <p className="font-medium">{o.title}</p>
              <p className="text-sm text-muted">{o.detail}</p>
            </div>
            <Badge>{o.class}</Badge>
          </Card>
        ))}
      </div>
    </div>
  );
}
