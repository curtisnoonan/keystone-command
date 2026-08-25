import { createFileRoute } from "@tanstack/react-router";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { useCommandStore } from "@/lib/store/command-store";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { useState } from "react";

export const Route = createFileRoute("/app/data-export")({ component: ExportPage });

function ExportPage() {
  const envelope = useCommandView();
  const resetDemo = useCommandStore((s) => s.resetDemo);
  const { user } = useCurrentUserState();
  const [deleted, setDeleted] = useState(false);
  const [confirmLive, setConfirmLive] = useState(false);
  const [liveMsg, setLiveMsg] = useState("");
  const blob = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      mode: envelope.operatingMode,
      sourceType: envelope.sourceType,
      character: envelope.character
        ? {
            identity: envelope.character.identity,
            itemLevel: envelope.character.itemLevel,
            rating: envelope.character.mythicPlusRating,
          }
        : null,
      limitations: envelope.limitations,
    },
    null,
    2,
  );
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Export and deletion</h1>
      <Card>
        <CardTitle>Normalized export</CardTitle>
        <p className="mt-2 text-sm text-muted">
          Token-free subset of the active snapshot. Secrets are never included.
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          <CopyButton text={blob} label="Copy export JSON" />
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              const url = URL.createObjectURL(new Blob([blob], { type: "application/json" }));
              const a = document.createElement("a");
              a.href = url;
              a.download = "keystone-command-export.json";
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Download JSON
          </Button>
        </div>
      </Card>
      <Card>
        <CardTitle>Reset local demo state</CardTitle>
        <p className="mt-2 text-sm text-muted">
          Demo state lives in this browser only. Clearing it is not the same as deleting a signed-in
          live account.
        </p>
        <Button
          type="button"
          variant="danger"
          className="mt-3"
          onClick={() => {
            resetDemo();
            localStorage.removeItem("keystone-command-state");
            setDeleted(true);
          }}
        >
          Reset demo state
        </Button>
        {deleted ? (
          <p className="mt-2 text-sm" role="status">
            Local demo state cleared. Reload to restore the labeled demo snapshot.
          </p>
        ) : null}
      </Card>
      <Card>
        <CardTitle>Live account deletion</CardTitle>
        <p className="mt-2 text-sm text-muted">
          Live deletion requires a signed-in session and the production database. It removes
          server-side character snapshots, encrypted provider tokens, private report references, and
          audit rows owned by that account. Browser localStorage is not a substitute.
        </p>
        {user ? (
          <>
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={confirmLive}
                onChange={(e) => setConfirmLive(e.target.checked)}
              />
              I understand this deletes the live account and cannot be undone from the demo.
            </label>
            <Button
              type="button"
              variant="danger"
              className="mt-3"
              disabled={!confirmLive}
              onClick={async () => {
                try {
                  const res = await fetch("/api/account/delete", {
                    method: "POST",
                    credentials: "same-origin",
                  });
                  const result = (await res.json()) as { status?: string; message?: string };
                  setLiveMsg(result.message ?? result.status ?? `HTTP ${res.status}`);
                } catch (err) {
                  setLiveMsg(
                    err instanceof Error
                      ? err.message
                      : "Live deletion requires a signed-in session on a durable host.",
                  );
                }
              }}
            >
              Delete live account
            </Button>
          </>
        ) : (
          <p className="mt-3 text-sm text-warn">
            Sign in on a production host to delete a live account.
          </p>
        )}
        {liveMsg ? (
          <p className="mt-2 text-sm" role="status">
            {liveMsg}
          </p>
        ) : null}
      </Card>
    </div>
  );
}
