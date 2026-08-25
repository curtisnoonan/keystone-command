import { createFileRoute } from "@tanstack/react-router";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SourceGate, type ReadyEnvelope } from "@/components/layout/source-gate";
import { CopyButton } from "@/components/ui/copy-button";
import { formatDuration, formatNumber } from "@/lib/utils";
import { useCommandStore } from "@/lib/store/command-store";
import { useState } from "react";

export const Route = createFileRoute("/app/mythic-plus")({ component: MythicPage });

function MythicPage() {
  const envelope = useCommandView();
  return <SourceGate envelope={envelope}>{(view) => <Ready view={view} />}</SourceGate>;
}

function Ready({ view }: { view: ReadyEnvelope }) {
  const mp = view.engines.mythicPlus;
  const custom = useCommandStore((s) => s.customSessionMinutes);
  const setCustom = useCommandStore((s) => s.setCustomSessionMinutes);
  const [duration, setDuration] = useState(custom ?? 60);
  const plan = mp.sessions.find((s) => s.durationMinutes === duration) ?? {
    durationMinutes: duration,
    purpose: `Custom ${duration}-minute session`,
    primary: mp.options[0]?.dungeonName ?? "Weakest dungeon",
    fallback: mp.options[1]?.dungeonName ?? "Next weakest",
    ownKey: view.character.personalKeystone
      ? `Push personal +${view.character.personalKeystone.level}`
      : "No personal key imported",
    estimatedMinutes: duration,
    stopCondition: "Stop after the timed upgrade or the hour budget.",
  };
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Mythic+ Command</h1>
      <p className="text-muted">
        Rating {formatNumber(mp.rating)}
        {mp.nextMilestone ? ` · next ${mp.nextMilestone.name} at ${mp.nextMilestone.rating}` : ""}
      </p>
      <div
        className="overflow-x-auto rounded-xl border border-border"
        tabIndex={0}
        aria-label="Season 2 dungeon scores"
      >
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
          </Card>
        ))}
      </div>
      <h2 className="font-display text-2xl">Session plan</h2>
      <div className="flex flex-wrap gap-2">
        {[30, 60, 90, 120, 180].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setDuration(m);
              setCustom(m);
            }}
            className={`min-h-11 rounded-full border px-3 text-sm ${duration === m ? "border-accent bg-accent/15" : "border-border text-muted"}`}
          >
            {m >= 120 ? `${m / 60} hours` : `${m} min`}
          </button>
        ))}
      </div>
      <label className="block text-sm">
        Custom minutes
        <input
          type="number"
          min={15}
          max={300}
          className="ml-2 min-h-11 w-24 rounded-md border border-border bg-bg px-2"
          value={duration}
          onChange={(e) => {
            const value = Number(e.target.value);
            setDuration(value);
            setCustom(value);
          }}
        />
      </label>
      <Card>
        <CardTitle>{plan.purpose}</CardTitle>
        <ul className="mt-3 space-y-1 text-sm text-muted">
          <li>Primary: {plan.primary}</li>
          <li>Fallback: {plan.fallback}</li>
          <li>Own key: {plan.ownKey}</li>
          <li>Stop: {plan.stopCondition}</li>
        </ul>
        <div className="mt-4">
          <CopyButton
            text={`${plan.primary} · ${duration} min · ranged DPS · Balance Druid`}
            label="Copy Search Criteria"
          />
        </div>
      </Card>
    </div>
  );
}
