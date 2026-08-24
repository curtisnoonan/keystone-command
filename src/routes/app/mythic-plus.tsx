import { createFileRoute } from "@tanstack/react-router";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDuration, formatNumber } from "@/lib/utils";
import { useState } from "react";

export const Route = createFileRoute("/app/mythic-plus")({ component: MythicPage });

function MythicPage() {
  const view = useCommandView();
  const mp = view.mythicPlus;
  const [duration, setDuration] = useState(60);
  const plan = mp.sessions.find((s) => s.durationMinutes === duration) ?? mp.sessions[1];
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Mythic+ Command</h1>
      <p className="text-muted">
        Rating {formatNumber(mp.rating)}
        {mp.nextMilestone ? ` · next ${mp.nextMilestone.name} at ${mp.nextMilestone.rating}` : ""}
      </p>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[720px] text-left text-sm">
          <caption className="sr-only">Season 2 dungeon scores</caption>
          <thead className="bg-bg-subtle text-muted">
            <tr>
              <th className="px-3 py-2">Dungeon</th>
              <th className="px-3 py-2">Timer</th>
              <th className="px-3 py-2">Best timed</th>
              <th className="px-3 py-2">Best untimed</th>
              <th className="px-3 py-2">Score</th>
            </tr>
          </thead>
          <tbody>
            {mp.dungeons.map((d) => (
              <tr key={d.key} className="border-t border-border">
                <td className="px-3 py-2">{d.name}</td>
                <td className="px-3 py-2 tabular">{formatDuration(d.timerSeconds)}</td>
                <td className="px-3 py-2 tabular">{d.best?.bestTimedLevel ?? "—"}</td>
                <td className="px-3 py-2 tabular">{d.best?.bestUntimedLevel ?? "—"}</td>
                <td className="px-3 py-2 tabular">{d.best?.bestTimedScore ?? 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 className="font-display text-2xl">Best next key</h2>
      <div className="grid gap-3 lg:grid-cols-2">
        {mp.options.map((o) => (
          <Card key={o.id}>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base">{o.label}</CardTitle>
              <Badge>{Math.round(o.confidence * 100)}% conf.</Badge>
            </div>
            <p className="mt-2 font-medium">
              {o.dungeonName} {o.targetRange}
            </p>
            <p className="mt-1 text-sm text-muted">{o.rationale}</p>
            <p className="mt-2 text-xs text-subtle">Fallback: {o.fallback}</p>
            <p className="mt-2 text-xs">Gain is qualitative — rating is not guaranteed.</p>
          </Card>
        ))}
      </div>
      <h2 className="font-display text-2xl">Session plan</h2>
      <div className="flex flex-wrap gap-2">
        {[30, 60, 90, 120, 180].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setDuration(m)}
            className={`min-h-11 rounded-full border px-3 text-sm ${duration === m ? "border-accent bg-accent/15" : "border-border text-muted"}`}
          >
            {m >= 120 ? `${m / 60} hours` : `${m} min`}
          </button>
        ))}
      </div>
      {plan ? (
        <Card>
          <CardTitle>{plan.purpose}</CardTitle>
          <ul className="mt-3 space-y-1 text-sm text-muted">
            <li>Primary: {plan.primary}</li>
            <li>Fallback: {plan.fallback}</li>
            <li>Own-key: {plan.ownKey}</li>
            <li>Stop: {plan.stopCondition}</li>
          </ul>
        </Card>
      ) : null}
      <p className="text-sm text-muted">{mp.composition}</p>
    </div>
  );
}
