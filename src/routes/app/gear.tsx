import { createFileRoute } from "@tanstack/react-router";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCommandStore } from "@/lib/store/command-store";
import type { GearCandidate, RecommendationMode } from "@/lib/domain/types";

export const Route = createFileRoute("/app/gear")({ component: GearPage });

const MODES: { id: RecommendationMode; label: string }[] = [
  { id: "balanced", label: "Balanced" },
  { id: "maximum-performance", label: "Maximum Performance" },
  { id: "fastest-gearing", label: "Fastest Gearing" },
  { id: "mythic-plus-push", label: "Mythic+ Push" },
  { id: "raid-progression", label: "Raid Progression" },
  { id: "low-time", label: "Low-Time" },
];

function GearPage() {
  const view = useCommandView();
  const setMode = useCommandStore((s) => s.setRecommendationMode);
  const mode = useCommandStore((s) => s.recommendationMode);
  const g = view.gear;
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Gear and upgrades</h1>
      <p className="max-w-2xl text-sm text-muted">
        Evidence hierarchy: A sim, B character-specific estimate, C observational, D heuristic.
        Drop rates are never fabricated.
      </p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Recommendation mode">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`min-h-11 rounded-full border px-3 text-sm ${mode === m.id ? "border-accent bg-accent/15 text-fg" : "border-border text-muted"}`}
          >
            {m.label}
          </button>
        ))}
      </div>
      <Section title="Top upgrades" items={g.topUpgrades} />
      <Section title="Quick wins" items={g.quickWins} />
      <Section title="Long-term direction" items={g.longTerm} />
      <Section title="Worth upgrading" items={g.worthUpgrading} />
      <Section title="Not worth spending currency on" items={g.notWorthCurrency} />
      <Section title="Dungeon targets" items={g.dungeonTargets} />
      <Section title="Raid boss targets" items={g.raidTargets} />
      <Section title="Crafting" items={g.crafting} />
      <Section title="Great Vault (imported choices only)" items={g.vaultSupport} />
      <Section title="Missing enchants" items={g.missingEnchants} />
      <Section title="Missing sockets" items={g.missingSockets} />
      <Card>
        <CardTitle>Tier-set tracker</CardTitle>
        <p className="mt-2 text-sm text-muted">{g.tier.note}</p>
      </Card>
      <Section title="Owned alternatives" items={g.ownedAlternatives} />
      <div>
        <h2 className="mb-3 font-display text-2xl">Slot by slot</h2>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">Equipped items by slot</caption>
            <thead className="bg-bg-subtle text-muted">
              <tr>
                <th className="px-3 py-2">Slot</th>
                <th className="px-3 py-2">Item</th>
                <th className="px-3 py-2">ilvl</th>
                <th className="px-3 py-2">Track</th>
                <th className="px-3 py-2">Notes</th>
              </tr>
            </thead>
            <tbody>
              {g.slotCompare.map((row) => (
                <tr key={row.slot} className="border-t border-border">
                  <td className="px-3 py-2 capitalize">{row.slot}</td>
                  <td className="px-3 py-2">{row.current.name}</td>
                  <td className="px-3 py-2 tabular">{row.current.itemLevel}</td>
                  <td className="px-3 py-2">
                    {row.current.track} {row.current.rank}/{row.current.maxRank}
                  </td>
                  <td className="px-3 py-2 text-muted">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Section({ title, items }: { title: string; items: GearCandidate[] }) {
  return (
    <section>
      <h2 className="mb-3 font-display text-2xl">{title}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-muted">Nothing in this list for the current character.</p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {items.map((item) => (
            <Card key={item.id}>
              <div className="flex items-start justify-between gap-3">
                <CardTitle className="text-base">{item.candidateName}</CardTitle>
                <Badge>Score {item.score}</Badge>
              </div>
              <p className="mt-1 text-xs text-muted">
                {item.slot} · {item.source} · {item.difficultyOrKey ?? "owned"} · Tier {item.evidenceTier}
              </p>
              <p className="mt-2 text-sm">{item.why}</p>
              <p className="mt-2 text-sm text-accent">{item.nextStep}</p>
              <p className="mt-2 text-xs text-subtle">{item.dropRateLabel}</p>
              <details className="mt-3 text-xs text-muted">
                <summary className="cursor-pointer">Recommendation evidence</summary>
                <ul className="mt-2 space-y-1">
                  {item.components.map((c) => (
                    <li key={c.key}>
                      {c.key}: {c.raw} × {c.weight.toFixed(2)} = {c.contribution.toFixed(1)}
                    </li>
                  ))}
                  {item.penalties.map((p) => (
                    <li key={p.reason}>Penalty: {p.reason} (−{p.amount})</li>
                  ))}
                </ul>
              </details>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
