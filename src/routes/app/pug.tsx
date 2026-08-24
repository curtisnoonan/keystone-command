import { createFileRoute } from "@tanstack/react-router";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCommandStore } from "@/lib/store/command-store";
import { useState } from "react";

export const Route = createFileRoute("/app/pug")({ component: PugPage });

function PugPage() {
  const view = useCommandView();
  const pug = view.pug;
  const add = useCommandStore((s) => s.addApplication);
  const [target, setTarget] = useState(pug.searchPlan.recommended);
  const [copied, setCopied] = useState(false);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">PUG Navigator</h1>
      <p className="text-sm text-muted">
        Group Finder Assistance is player-controlled. This app never searches, applies, invites, or
        accepts for you.
      </p>
      <Card>
        <CardTitle>Readiness</CardTitle>
        <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <li>Item level {pug.readiness.itemLevel}</li>
          <li>Rating {pug.readiness.rating}</li>
          <li>Enchants {pug.readiness.enchantsReady ? "ready" : "gap"}</li>
          <li>Sockets {pug.readiness.socketsReady ? "ready" : "gap"}</li>
          <li>Utility: {pug.readiness.utility}</li>
        </ul>
      </Card>
      <Card>
        <CardTitle>{pug.estimate.label}</CardTitle>
        <p className="mt-2">{pug.estimate.band}</p>
        <p className="text-xs text-muted">Confidence {Math.round(pug.estimate.confidence * 100)}%</p>
        <ul className="mt-3 space-y-1 text-sm text-muted">
          {pug.estimate.factors.map((f) => (
            <li key={f.label}>
              <strong className="text-fg">{f.label}:</strong> {f.value} — {f.effect}
            </li>
          ))}
        </ul>
        <ul className="mt-3 list-disc pl-5 text-xs text-subtle">
          {pug.estimate.caveats.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </Card>
      <Card>
        <CardTitle>Search plan</CardTitle>
        <p className="mt-2 text-sm">Recommended: {pug.searchPlan.recommended}</p>
        <p className="text-sm">Conservative: {pug.searchPlan.conservative}</p>
        <p className="text-sm">Stretch: {pug.searchPlan.stretch}</p>
        <p className="text-sm">Own key: {pug.searchPlan.ownKey}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={async () => {
              await navigator.clipboard.writeText(pug.searchPlan.copyCriteria);
              setCopied(true);
            }}
          >
            Copy Search Criteria
          </Button>
          <a href="/app/addon">
            <Button type="button" variant="secondary">
              Open Addon Instructions
            </Button>
          </a>
        </div>
        {copied ? <p className="mt-2 text-sm text-mist">Copied. Paste into Group Finder yourself.</p> : null}
      </Card>
      <Card>
        <CardTitle>PUG ladder</CardTitle>
        <ol className="mt-3 space-y-2 text-sm">
          {pug.ladder.map((s) => (
            <li key={s.step}>
              <span className="text-accent">{s.step}.</span> {s.title} — {s.detail}
            </li>
          ))}
        </ol>
      </Card>
      <Card>
        <CardTitle>Manual application tracker</CardTitle>
        <form
          className="mt-3 grid gap-3 md:grid-cols-[1fr_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            add({
              id: crypto.randomUUID(),
              target,
              role: "ranged",
              appliedAt: new Date().toISOString(),
              outcome: "pending",
              notes: "Recorded by player",
            });
          }}
        >
          <label className="text-sm">
            Target
            <input
              className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
          </label>
          <Button type="submit" className="self-end">
            Record application
          </Button>
        </form>
        <ul className="mt-4 space-y-2 text-sm">
          {pug.applications.map((a) => (
            <li key={a.id} className="border-t border-border pt-2">
              {a.target} · {a.outcome} · {a.notes}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
