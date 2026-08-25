import { createFileRoute, Link } from "@tanstack/react-router";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { Card, CardTitle } from "@/components/ui/card";
import { SourceGate } from "@/components/layout/source-gate";

export const Route = createFileRoute("/app/character/$id")({ component: CharacterPage });

function CharacterPage() {
  const { id } = Route.useParams();
  const envelope = useCommandView();
  return (
    <SourceGate envelope={envelope}>
      {(view) => {
        const c = view.character;
        return (
          <div className="space-y-6">
            <h1 className="font-display text-3xl">
              {c.identity.name} <span className="text-muted">{c.identity.realm}</span>
            </h1>
            <p className="text-sm text-muted">Character id {id}</p>
            {c.identity.synthetic ? (
              <p className="text-sm text-accent">Synthetic demo character — not a real player.</p>
            ) : null}
            <div className="grid gap-3 md:grid-cols-3">
              <Card>
                <CardTitle className="text-base">Spec</CardTitle>
                <p className="mt-2 text-sm">
                  {c.identity.specName} {c.identity.className}
                </p>
              </Card>
              <Card>
                <CardTitle className="text-base">Item level</CardTitle>
                <p className="mt-2 font-display text-2xl tabular">{c.itemLevel}</p>
              </Card>
              <Card>
                <CardTitle className="text-base">Rating</CardTitle>
                <p className="mt-2 font-display text-2xl tabular">{c.mythicPlusRating}</p>
              </Card>
            </div>
            <nav className="flex flex-wrap gap-3 text-sm text-accent">
              <Link to="/app/armory">Armory</Link>
              <Link to="/app/gear">Gear</Link>
              <Link to="/app/mythic-plus">Mythic+</Link>
              <Link to="/app/raid">Raid</Link>
            </nav>
          </div>
        );
      }}
    </SourceGate>
  );
}
