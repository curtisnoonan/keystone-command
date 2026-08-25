import { createFileRoute } from "@tanstack/react-router";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { Card, CardTitle } from "@/components/ui/card";
import { FreshnessBadge } from "@/components/layout/freshness";
import { SourceGate } from "@/components/layout/source-gate";
import { CopyButton } from "@/components/ui/copy-button";

export const Route = createFileRoute("/app/armory")({ component: ArmoryPage });

function ArmoryPage() {
  const envelope = useCommandView();
  return (
    <SourceGate envelope={envelope}>
      {(view) => {
        const c = view.character;
        const categories = [
          {
            name: "Identity",
            body: `${c.identity.name} · ${c.identity.realm} · ${c.identity.specName}`,
          },
          { name: "Equipment", body: `${c.equipped.length} equipped items · ilvl ${c.itemLevel}` },
          {
            name: "Mythic+ profile",
            body: `Rating ${c.mythicPlusRating} · ${c.recentRuns.length} recent runs`,
          },
          { name: "Raid encounters", body: `${c.raid.normal}/8 N · ${c.raid.heroic}/8 H` },
          { name: "Talents", body: `${c.talents.loadoutName}: ${c.talents.summary}` },
          {
            name: "Currencies",
            body:
              c.currencies.map((x) => `${x.name} ${x.amount}`).join(" · ") || "None on snapshot",
          },
          {
            name: "Vault import",
            body: `${c.vault.importedChoices.length} imported choices (none invented)`,
          },
          { name: "Guild", body: "Not required. This snapshot does not invent a guild." },
        ];
        const exportPayload = JSON.stringify(
          {
            identity: c.identity,
            itemLevel: c.itemLevel,
            rating: c.mythicPlusRating,
            equipped: c.equipped.map((i) => ({
              slot: i.slot,
              name: i.name,
              itemLevel: i.itemLevel,
            })),
          },
          null,
          2,
        );
        return (
          <div className="space-y-6">
            <h1 className="font-display text-3xl">Armory data</h1>
            <FreshnessBadge
              source={view.sourceType}
              state={view.freshness}
              updated={view.snapshotTimestamp}
            />
            {c.identity.synthetic ? (
              <p className="text-sm text-accent">
                Synthetic demo character — not retrieved from Battle.net.
              </p>
            ) : null}
            <div className="grid gap-3 md:grid-cols-2">
              {categories.map((cat) => (
                <Card key={cat.name}>
                  <CardTitle className="text-base">{cat.name}</CardTitle>
                  <p className="mt-2 text-sm text-muted">{cat.body}</p>
                </Card>
              ))}
            </div>
            <CopyButton text={exportPayload} label="Copy token-free normalized export" />
          </div>
        );
      }}
    </SourceGate>
  );
}
