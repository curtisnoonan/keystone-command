import { createFileRoute } from "@tanstack/react-router";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/app/logs")({ component: LogsPage });

function LogsPage() {
  const view = useCommandView();
  const logs = view.logs;
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Logs Coach</h1>
      <p className="max-w-2xl text-sm text-muted">{logs.disclaimer}</p>
      <div className="grid gap-3">
        {logs.findings.map((f) => (
          <Card key={f.id}>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-base">{f.title}</CardTitle>
              <Badge>confidence {Math.round(f.confidence * 100)}%</Badge>
            </div>
            <p className="mt-2 text-sm">{f.observation}</p>
            <dl className="mt-3 grid gap-2 text-sm text-muted md:grid-cols-2">
              <div>
                <dt className="text-xs uppercase">Why it matters</dt>
                <dd>{f.whyItMatters}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase">Next action</dt>
                <dd className="text-fg">{f.nextAction}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase">Source</dt>
                <dd>
                  {f.provider} · {f.reportCode} · {f.fight}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase">Limitation</dt>
                <dd>{f.limitation}</dd>
              </div>
            </dl>
          </Card>
        ))}
      </div>
    </div>
  );
}
