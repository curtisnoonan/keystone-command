import { createFileRoute } from "@tanstack/react-router";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SourceGate } from "@/components/layout/source-gate";
import { useState } from "react";

export const Route = createFileRoute("/app/raid")({ component: RaidPage });

function RaidPage() {
  const envelope = useCommandView();
  return (
    <SourceGate envelope={envelope}>
      {(view) => {
        const r = view.engines.raid;
        return <RaidReady view={view} raid={r} />;
      }}
    </SourceGate>
  );
}

function RaidReady({
  view,
  raid: r,
}: {
  view: { character: { raid: { normal: number; heroic: number; mythic: number } } };
  raid: ReturnType<typeof useCommandView>["engines"] extends infer E
    ? E extends { raid: infer R }
      ? R
      : never
    : never;
}) {
  const [difficulty, setDifficulty] = useState<"normal" | "heroic" | "mythic">("normal");
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">{r.raid.name}</h1>
      <p className="text-sm text-muted">{r.disclaimer}</p>
      <p>
        {view.character.raid.normal}/8 Normal · {view.character.raid.heroic}/8 Heroic ·{" "}
        {view.character.raid.mythic}/8 Mythic
      </p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Difficulty">
        {(["normal", "heroic", "mythic"] as const).map((d) => (
          <button
            key={d}
            type="button"
            className={`min-h-11 rounded-full border px-3 text-sm capitalize ${difficulty === d ? "border-accent bg-accent/15" : "border-border text-muted"}`}
            onClick={() => setDifficulty(d)}
          >
            {d}
          </button>
        ))}
      </div>
      <div className="grid gap-2">
        {r.encounters.map((e) => (
          <Card key={e.key}>
            <button
              type="button"
              className="flex w-full items-center justify-between text-left"
              onClick={() => setOpen(open === e.key ? null : e.key)}
            >
              <span>
                {e.order}. {e.name}
              </span>
              <Badge className="capitalize">{difficulty}</Badge>
            </button>
            {open === e.key ? (
              <div className="mt-3 text-sm text-muted">
                <p>Next: {e.nextAction}</p>
                <p>PUG: {e.pugFeasibility}</p>
                <p>
                  Normal {e.normal?.killed ? "Kill" : "Open"} · Heroic{" "}
                  {e.heroic?.killed ? "Kill" : "Open"} · Mythic {e.mythic?.killed ? "Kill" : "Open"}
                </p>
              </div>
            ) : null}
          </Card>
        ))}
      </div>
      <h2 className="font-display text-2xl">Plans</h2>
      <div className="grid gap-3 lg:grid-cols-2">
        {r.plans.map((p) => (
          <Card key={p.id}>
            <CardTitle className="text-base">{p.name}</CardTitle>
            <p className="mt-2 text-sm text-muted">{p.honesty}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
