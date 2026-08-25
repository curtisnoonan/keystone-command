import { createFileRoute } from "@tanstack/react-router";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { SourceGate, type ReadyEnvelope } from "@/components/layout/source-gate";
import { useCommandStore } from "@/lib/store/command-store";
import { parseAddonPayload, buildAddonPlanPayload } from "@/lib/addon-import/payload";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { useMemo, useState } from "react";

export const Route = createFileRoute("/app/addon")({ component: AddonPage });

function AddonPage() {
  const envelope = useCommandView();
  const payload = useCommandStore((s) => s.addonPayload);
  const setPayload = useCommandStore((s) => s.setAddonPayload);
  const [result, setResult] = useState("");
  return (
    <SourceGate envelope={envelope}>
      {(view) => (
        <Ready
          view={view}
          payload={payload}
          setPayload={setPayload}
          result={result}
          setResult={setResult}
        />
      )}
    </SourceGate>
  );
}

function Ready({
  view,
  payload,
  setPayload,
  result,
  setResult,
}: {
  view: ReadyEnvelope;
  payload: string;
  setPayload: (value: string) => void;
  result: string;
  setResult: (value: string) => void;
}) {
  const plan = useMemo(
    () =>
      buildAddonPlanPayload({
        region: view.character.identity.region,
        realm: view.character.identity.realm,
        character: view.character.identity.name,
        actions: view.engines.weekly.nextThree.map((a) => a.title),
        dungeons: [
          view.engines.dashboard.bestKey?.dungeonName ?? view.season.dungeons[0]?.name ?? "",
        ],
        bosses: [view.season.raid.encounters[0]?.name ?? ""],
      }),
    [view],
  );
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Addon bridge</h1>
      <p className="max-w-2xl text-sm text-muted">
        KeystoneCommandBridge is free, source-visible, and does not automate Group Finder. Copy a
        plan into the in-game edit box. The addon never executes imported Lua.
      </p>
      <Card>
        <CardTitle>Install</CardTitle>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-muted">
          <li>
            Download{" "}
            <a className="text-accent" href="/addons/KeystoneCommandBridge.zip">
              KeystoneCommandBridge.zip
            </a>
            . The archive root is the folder <code>KeystoneCommandBridge/</code>.
          </li>
          <li>Extract into World of Warcraft/_retail_/Interface/AddOns/</li>
          <li>Restart the client or type /reload, then /kcmd.</li>
        </ol>
      </Card>
      <Card>
        <CardTitle>Copy plan into the addon</CardTitle>
        <pre className="mt-3 overflow-x-auto rounded-md bg-bg p-3 text-xs">{plan}</pre>
        <div className="mt-3">
          <CopyButton text={plan} label="Copy plan payload" />
        </div>
      </Card>
      <Card>
        <CardTitle>Paste addon export</CardTitle>
        <textarea
          id="addon-import"
          className="mt-3 min-h-32 w-full rounded-md border border-border bg-bg p-3 font-mono text-xs"
          value={payload}
          onChange={(e) => setPayload(e.target.value)}
          aria-label="Addon export payload"
        />
        <Button
          type="button"
          variant="secondary"
          className="mt-3"
          onClick={() => {
            const parsed = parseAddonPayload(payload);
            setResult(parsed.ok ? `Imported ${parsed.data.kind}` : parsed.error);
          }}
        >
          Validate import
        </Button>
        {result ? (
          <p className="mt-2 text-sm" role="status">
            {result}
          </p>
        ) : null}
      </Card>
    </div>
  );
}
