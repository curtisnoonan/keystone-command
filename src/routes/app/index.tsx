import { createFileRoute, Link } from "@tanstack/react-router";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FreshnessBadge } from "@/components/layout/freshness";
import { SourceGate } from "@/components/layout/source-gate";
import { formatNumber } from "@/lib/utils";

export const Route = createFileRoute("/app/")({ component: Dashboard });

function Dashboard() {
  const envelope = useCommandView();
  return (
    <SourceGate envelope={envelope}>
      {(view) => {
        const c = view.character;
        const d = view.engines.dashboard;
        return (
          <div className="space-y-6">
            <header className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-muted">Active character</p>
                <h1 className="font-display text-3xl md:text-4xl">
                  {c.identity.name}
                  <span className="ml-3 text-xl text-muted">
                    {c.identity.realm} · {c.identity.specName} {c.identity.className}
                  </span>
                </h1>
                {c.identity.synthetic ? (
                  <p className="mt-1 text-sm text-accent">
                    Synthetic demo character — not a real player.
                  </p>
                ) : null}
              </div>
              <FreshnessBadge
                source={view.sourceType}
                state={view.freshness}
                updated={view.snapshotTimestamp}
              />
            </header>
            <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Stat label="Item level" value={String(c.itemLevel)} />
              <Stat
                label="Mythic+ rating"
                value={formatNumber(c.mythicPlusRating)}
                hint={`Next: ${d.nextMilestone?.rating ?? "—"}`}
              />
              <Stat label="Raid" value={d.raidProgress} />
              <Stat
                label="Great Vault"
                value={`${c.vault.mythicPlusCompletions}/8 M+ · ${c.vault.raidBosses} raid`}
              />
            </section>
            <section>
              <h2 className="mb-3 font-display text-2xl">Next three actions</h2>
              <ol className="grid gap-3 md:grid-cols-3">
                {d.nextThree.map((a, i) => (
                  <li key={a.id}>
                    <Link to={a.href}>
                      <Card className="h-full hover:border-accent/40">
                        <p className="text-xs text-accent">0{i + 1}</p>
                        <CardTitle className="mt-2 text-base">{a.title}</CardTitle>
                        <p className="mt-2 text-sm text-muted">{a.why}</p>
                      </Card>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
            <section className="grid gap-3 lg:grid-cols-3">
              <Link to="/app/gear">
                <Card className="h-full hover:border-accent/40">
                  <p className="text-xs text-muted">Top gear target</p>
                  <CardTitle className="mt-1 text-base">
                    {d.topGear?.candidateName ?? "No upgrade queued"}
                  </CardTitle>
                  <p className="mt-2 text-sm text-muted">{d.topGear?.nextStep}</p>
                  {d.topGear ? <Badge className="mt-3">Tier {d.topGear.evidenceTier}</Badge> : null}
                </Card>
              </Link>
              <Link to="/app/mythic-plus">
                <Card className="h-full hover:border-accent/40">
                  <p className="text-xs text-muted">Best next key</p>
                  <CardTitle className="mt-1 text-base">
                    {d.bestKey?.dungeonName} {d.bestKey?.targetRange}
                  </CardTitle>
                  <p className="mt-2 text-sm text-muted">{d.bestKey?.rationale}</p>
                </Card>
              </Link>
              <Link to="/app/logs">
                <Card className="h-full hover:border-accent/40">
                  <p className="text-xs text-muted">Logs Coach</p>
                  <CardTitle className="mt-1 text-base">
                    {d.topLog?.title ?? "No findings"}
                  </CardTitle>
                  <p className="mt-2 text-sm text-muted">{d.topLog?.nextAction}</p>
                </Card>
              </Link>
            </section>
            <p className="text-xs text-subtle">
              Reset in {d.reset.label} · Affixes:{" "}
              {d.affixes.length ? d.affixes.join(" · ") : "not on this snapshot"}
            </p>
          </div>
        );
      }}
    </SourceGate>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card>
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 font-display text-2xl tabular">{value}</p>
      {hint ? <p className="mt-1 text-xs text-subtle">{hint}</p> : null}
    </Card>
  );
}
