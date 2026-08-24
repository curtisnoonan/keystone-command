import { createFileRoute } from "@tanstack/react-router";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { useState } from "react";

export const Route = createFileRoute("/app/data-export")({ component: ExportPage });

function ExportPage() {
  const view = useCommandView();
  const [deleted, setDeleted] = useState(false);
  const blob = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      mode: view.operatingMode,
      character: view.character.identity,
      itemLevel: view.character.itemLevel,
      rating: view.character.mythicPlusRating,
    },
    null,
    2,
  );
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Export and deletion</h1>
      <Card>
        <CardTitle>Account export</CardTitle>
        <p className="mt-2 text-sm text-muted">Token-free normalized subset of the active character.</p>
        <Button type="button" className="mt-3" onClick={() => navigator.clipboard.writeText(blob)}>
          Copy export JSON
        </Button>
      </Card>
      <Card>
        <CardTitle>Delete local demo state</CardTitle>
        <p className="mt-2 text-sm text-muted">
          Live account deletion requires a signed-in session and the production database. Demo
          state lives in this browser only.
        </p>
        <Button
          type="button"
          variant="danger"
          className="mt-3"
          onClick={() => {
            localStorage.removeItem("keystone-command-state");
            setDeleted(true);
          }}
        >
          Delete local data
        </Button>
        {deleted ? <p className="mt-2 text-sm">Local demo state cleared. Reload to reset.</p> : null}
      </Card>
    </div>
  );
}
