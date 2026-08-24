import { createFileRoute } from "@tanstack/react-router";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/app/raid")({ component: RaidPage });

function RaidPage() {
  const view = useCommandView();
  const r = view.raid;
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">{r.raid.name}</h1>
      <p className="text-sm text-muted">{r.disclaimer}</p>
      <p>
        {view.character.raid.normal}/8 Normal · {view.character.raid.heroic}/8 Heroic ·{" "}
        {view.character.raid.mythic}/8 Mythic
      </p>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[800px] text-left text-sm">
          <caption className="sr-only">Encounter progress</caption>
          <thead className="bg-bg-subtle text-muted">
            <tr>
              <th className="px-3 py-2">#</th>
              <th className="px-3 py-2">Encounter</th>
              <th className="px-3 py-2">Normal</th>
              <th className="px-3 py-2">Heroic</th>
              <th className="px-3 py-2">Mythic</th>
              <th className="px-3 py-2">PUG</th>
              <th className="px-3 py-2">Next</th>
            </tr>
          </thead>
          <tbody>
            {r.encounters.map((e) => (
              <tr key={e.key} className="border-t border-border">
                <td className="px-3 py-2 tabular">{e.order}</td>
                <td className="px-3 py-2">{e.name}</td>
                <td className="px-3 py-2">{e.normal?.killed ? "Kill" : "Open"}</td>
                <td className="px-3 py-2">{e.heroic?.killed ? "Kill" : "Open"}</td>
                <td className="px-3 py-2">{e.mythic?.killed ? "Kill" : "Open"}</td>
                <td className="px-3 py-2 capitalize">{e.pugFeasibility}</td>
                <td className="px-3 py-2 text-muted">{e.nextAction}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 className="font-display text-2xl">Plans</h2>
      <div className="grid gap-3 lg:grid-cols-2">
        {r.plans.map((p) => (
          <Card key={p.id}>
            <CardTitle className="text-base">{p.name}</CardTitle>
            <p className="mt-2 text-sm text-muted">{p.honesty}</p>
            <ul className="mt-3 space-y-1 text-sm">
              {p.targets.slice(0, 4).map((t) => (
                <li key={t.encounterKey + t.difficulty}>
                  {t.name} · {t.difficulty} — {t.why}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
      <h2 className="font-display text-2xl">Loot priority matrix</h2>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {r.lootMatrix.map((row) => (
          <Card key={row.encounterKey} className="p-3">
            <p className="font-medium">{row.name}</p>
            <Badge className="mt-2">{row.accessibility}</Badge>
            <p className="mt-2 text-xs text-muted">
              Value {row.gearValue} · {row.lockout}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
