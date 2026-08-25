import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { useCommandStore } from "@/lib/store/command-store";
import { useState } from "react";
import type { NormalizedCharacter } from "@/lib/domain/types";

export const Route = createFileRoute("/app/characters")({ component: CharactersPage });

type LookupResult = {
  status?: string;
  label?: string;
  message?: string;
  character?: NormalizedCharacter;
};

async function postArmoryLookup(body: Record<string, unknown>): Promise<LookupResult> {
  const res = await fetch("/api/armory/lookup", {
    method: "POST",
    headers: { "content-type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(body),
  });
  return (await res.json()) as LookupResult;
}

function CharactersPage() {
  const envelope = useCommandView();
  const setLiveSnapshot = useCommandStore((s) => s.setLiveSnapshot);
  const enterDemo = useCommandStore((s) => s.enterDemo);
  const [region, setRegion] = useState("us");
  const [realm, setRealm] = useState("");
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [label, setLabel] = useState("");
  const demo = envelope.character?.identity.synthetic ? envelope.character : null;
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Characters</h1>
      {demo ? (
        <Card>
          <CardTitle>Demo character</CardTitle>
          <p className="mt-2 text-sm text-muted">
            {demo.identity.name} · {demo.identity.realm} · synthetic Balance Druid
          </p>
          <Link
            to="/app/character/$id"
            params={{ id: demo.identity.id }}
            className="mt-3 inline-block text-accent"
          >
            Open character
          </Link>
        </Card>
      ) : (
        <Card>
          <CardTitle>No demo character in this mode</CardTitle>
          <p className="mt-2 text-sm text-muted">
            LIVE and DEGRADED views never inject Nyxara Hollowsong. Enter the labeled demo if you
            want the synthetic fixture.
          </p>
          <Button type="button" className="mt-3" onClick={() => enterDemo()}>
            Enter interactive demo
          </Button>
        </Card>
      )}
      <Card>
        <CardTitle>Direct Armory lookup</CardTitle>
        <p className="mt-2 text-sm text-muted">
          Uses server-side Battle.net application credentials. Does not require daily Battle.net
          user reconnection. Live lookup is blocked until credentials exist on a secure host.
        </p>
        <form
          className="mt-4 grid gap-3 md:grid-cols-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setLabel("");
            const result = await postArmoryLookup({ region, realm, name });
            setMsg(result.message ?? result.status ?? "Lookup finished");
            setLabel(result.label ?? "");
            if (
              result.status === "ok" &&
              result.character &&
              !result.character.identity.synthetic
            ) {
              setLiveSnapshot({
                character: result.character,
                capturedAt: new Date().toISOString(),
                providers: ["blizzard"],
              });
            }
          }}
        >
          <label className="text-sm">
            Region
            <input
              className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
            />
          </label>
          <label className="text-sm">
            Realm
            <input
              className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3"
              value={realm}
              onChange={(e) => setRealm(e.target.value)}
              required
            />
          </label>
          <label className="text-sm">
            Character
            <input
              className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
          <Button type="submit" className="self-end">
            Lookup
          </Button>
        </form>
        <Button
          type="button"
          variant="secondary"
          className="mt-3"
          onClick={async () => {
            const result = await postArmoryLookup({
              region: "us",
              realm: "emberwake",
              name: "Nyxara",
              simulateDemo: true,
            });
            setMsg(result.message ?? "");
            setLabel(result.label ?? "SIMULATED DEMO LOOKUP");
          }}
        >
          Run simulated demo lookup
        </Button>
        {label ? (
          <p className="mt-3 text-sm font-medium text-accent" role="status">
            {label}
          </p>
        ) : null}
        {msg ? (
          <p className="mt-2 text-sm text-warn" role="status">
            {msg}
          </p>
        ) : null}
      </Card>
    </div>
  );
}
