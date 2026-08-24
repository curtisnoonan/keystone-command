import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { lookupArmory } from "@/lib/server/armory";
import { useState } from "react";

export const Route = createFileRoute("/app/characters")({ component: CharactersPage });

function CharactersPage() {
  const view = useCommandView();
  const demo = view.character;
  const [region, setRegion] = useState("us");
  const [realm, setRealm] = useState("");
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Characters</h1>
      <Card>
        <CardTitle>Demo character</CardTitle>
        <p className="mt-2 text-sm text-muted">
          {demo.identity.name} · {demo.identity.realm} · synthetic Balance Druid
        </p>
        <Link to="/app/character/$id" params={{ id: demo.identity.id }} className="mt-3 inline-block text-accent">
          Open character
        </Link>
      </Card>
      <Card>
        <CardTitle>Direct Armory lookup</CardTitle>
        <p className="mt-2 text-sm text-muted">
          Uses server-side Battle.net application credentials. Does not require daily Battle.net
          user reconnection. Live lookup is blocked until credentials exist.
        </p>
        <form
          className="mt-4 grid gap-3 md:grid-cols-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const result = (await lookupArmory({ data: { region, realm, name } })) as {
              message: string;
            };
            setMsg(result.message);
          }}
        >
          <label className="text-sm">
            Region
            <input className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3" value={region} onChange={(e) => setRegion(e.target.value)} />
          </label>
          <label className="text-sm">
            Realm
            <input className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3" value={realm} onChange={(e) => setRealm(e.target.value)} required />
          </label>
          <label className="text-sm">
            Character
            <input className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3" value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <Button type="submit" className="self-end">
            Lookup
          </Button>
        </form>
        {msg ? <p className="mt-3 text-sm text-warn">{msg}</p> : null}
      </Card>
    </div>
  );
}
