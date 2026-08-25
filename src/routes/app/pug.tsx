import { createFileRoute, Link } from "@tanstack/react-router";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SourceGate } from "@/components/layout/source-gate";
import { CopyButton } from "@/components/ui/copy-button";
import { useCommandStore } from "@/lib/store/command-store";
import { useState } from "react";
import type { ApplicationRecord } from "@/lib/progression/pug";

export const Route = createFileRoute("/app/pug")({ component: PugPage });

const OUTCOMES: ApplicationRecord["outcome"][] = [
  "pending",
  "accepted",
  "rejected",
  "expired",
  "completed",
  "timed",
];

function PugPage() {
  const envelope = useCommandView();
  const add = useCommandStore((s) => s.addApplication);
  const update = useCommandStore((s) => s.updateApplication);
  const remove = useCommandStore((s) => s.deleteApplication);
  const applications = useCommandStore((s) => s.applications);
  const [target, setTarget] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("");
  return (
    <SourceGate envelope={envelope}>
      {(view) => {
        const pug = view.engines.pug;
        const rows = [
          ...applications,
          ...pug.applications.filter((a) => !applications.some((x) => x.id === a.id)),
        ];
        return (
          <div className="space-y-6">
            <h1 className="font-display text-3xl">PUG Navigator</h1>
            <p className="text-sm text-muted">
              Group Finder Assistance is player-controlled. This app never searches, applies,
              invites, or accepts for you.
            </p>
            <Card>
              <CardTitle>Readiness</CardTitle>
              <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                <li>Item level {pug.readiness.itemLevel}</li>
                <li>Rating {pug.readiness.rating}</li>
                <li>Enchants {pug.readiness.enchantsReady ? "ready" : "gap"}</li>
                <li>Sockets {pug.readiness.socketsReady ? "ready" : "gap"}</li>
              </ul>
            </Card>
            <Card>
              <CardTitle>{pug.estimate.label}</CardTitle>
              <p className="mt-2">{pug.estimate.band}</p>
              <p className="text-xs text-muted">
                Confidence {Math.round(pug.estimate.confidence * 100)}%
              </p>
            </Card>
            <Card>
              <CardTitle>Search plan</CardTitle>
              <p className="mt-2 text-sm">Recommended: {pug.searchPlan.recommended}</p>
              <p className="text-sm">Conservative: {pug.searchPlan.conservative}</p>
              <p className="text-sm">Stretch: {pug.searchPlan.stretch}</p>
              <p className="text-sm">Own key: {pug.searchPlan.ownKey}</p>
              <div className="mt-4">
                <CopyButton text={pug.searchPlan.copyCriteria} label="Copy Search Criteria" />
              </div>
              <Link to="/app/addon" className="mt-3 inline-block text-sm text-accent">
                Open Addon Instructions
              </Link>
            </Card>
            <Card>
              <CardTitle>Manual application tracker</CardTitle>
              <form
                className="mt-3 grid gap-3 md:grid-cols-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  add({
                    id: crypto.randomUUID(),
                    target: target || pug.searchPlan.recommended,
                    role: "ranged",
                    appliedAt: new Date().toISOString(),
                    outcome: "pending",
                    notes: notes || "Recorded by player",
                  });
                  setStatus(`Recorded ${target || pug.searchPlan.recommended}`);
                  setNotes("");
                }}
              >
                <label className="text-sm" htmlFor="pug-target">
                  Target
                  <input
                    id="pug-target"
                    className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3"
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                  />
                </label>
                <label className="text-sm">
                  Notes
                  <input
                    className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </label>
                <Button type="submit">Record application</Button>
              </form>
              {status ? (
                <p className="mt-2 text-sm" role="status">
                  {status}
                </p>
              ) : null}
              <ul className="mt-4 space-y-3 text-sm">
                {rows.map((a) => (
                  <li key={a.id} className="border-t border-border pt-3">
                    <p>
                      {a.target} · {a.outcome}
                    </p>
                    <p className="text-xs text-muted">{a.notes}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <label className="text-xs" htmlFor={`outcome-${a.id}`}>
                        Outcome
                        <select
                          id={`outcome-${a.id}`}
                          className="ml-2 rounded-md border border-border bg-bg px-2 py-1"
                          value={a.outcome}
                          onChange={(e) =>
                            update(a.id, {
                              outcome: e.target.value as ApplicationRecord["outcome"],
                            })
                          }
                        >
                          {OUTCOMES.map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                      </label>
                      <Button type="button" variant="danger" onClick={() => remove(a.id)}>
                        Delete
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        );
      }}
    </SourceGate>
  );
}
