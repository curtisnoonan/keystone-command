import { createFileRoute } from "@tanstack/react-router";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

export const Route = createFileRoute("/app/connections")({ component: ConnectionsPage });

function ConnectionsPage() {
  const q = useQuery({
    queryKey: ["provider-status"],
    queryFn: async () => {
      const res = await fetch("/api/providers/status", { credentials: "same-origin" });
      return res.json() as Promise<{
        blizzardConfigured?: boolean;
        oauthLive?: boolean;
        warcraftLogsConfigured?: boolean;
      }>;
    },
  });
  const s = q.data;
  const [blizzardMsg, setBlizzardMsg] = useState("");
  const [wclMsg, setWclMsg] = useState("");
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Connections</h1>
      <p className="text-sm text-muted">
        Environment variable names may be listed. Values are never shown. Battle.net user tokens
        expire according to provider metadata — there is no invented refresh flow.
      </p>
      <Card>
        <CardTitle>Battle.net application</CardTitle>
        <p className="mt-2 text-sm">Implementation: complete source path, fixture-tested.</p>
        <p className="text-sm">Configured: {s?.blizzardConfigured ? "yes" : "no"}</p>
        <p className="text-sm">
          Live OAuth: {s?.oauthLive ? "enabled" : "disabled (secret isolation unproven)"}
        </p>
        <p className="text-xs text-subtle">
          Requires BLIZZARD_CLIENT_ID and BLIZZARD_CLIENT_SECRET on a secure host.
        </p>
        <Badge className="mt-2">
          {s?.blizzardConfigured ? "ACTIVATION_REQUIRED" : "UNCONFIGURED"}
        </Badge>
        <Button
          type="button"
          className="mt-3"
          onClick={async () => {
            const res = await fetch("/api/oauth/blizzard/start");
            if (res.redirected) {
              window.location.assign(res.url);
              return;
            }
            const body = (await res.json()) as {
              status?: string;
              reason?: string;
              message?: string;
            };
            setBlizzardMsg(body.message ?? body.reason ?? body.status ?? `HTTP ${res.status}`);
          }}
        >
          Connect Battle.net account
        </Button>
        {blizzardMsg ? (
          <p className="mt-2 text-sm text-warn" role="status">
            Disabled: {blizzardMsg}. Confidential OAuth stays off in this published demo.
          </p>
        ) : (
          <p className="mt-2 text-xs text-subtle">
            The start route returns activation_required until KEYSTONE_CONFIDENTIAL_OAUTH=1 and
            DATA_ENCRYPTION_KEY exist on a proven-isolation host.
          </p>
        )}
        <Button
          type="button"
          variant="secondary"
          className="mt-3"
          onClick={async () => {
            const res = await fetch("/api/oauth/blizzard/disconnect", { method: "POST" });
            const body = (await res.json()) as { message?: string; status?: string };
            setBlizzardMsg(body.message ?? body.status ?? `HTTP ${res.status}`);
          }}
        >
          Disconnect Battle.net
        </Button>
      </Card>
      <Card>
        <CardTitle>Battle.net account discovery</CardTitle>
        <p className="mt-2 text-sm text-muted">
          Authorization-code flow with wow.profile. Callback: /api/oauth/blizzard/callback. PKCE is
          not enabled unless Blizzard documents it for this client type.
        </p>
        <p className="mt-2 text-sm">User connection: disconnected</p>
      </Card>
      <Card>
        <CardTitle>Raider.IO</CardTitle>
        <p className="mt-2 text-sm">
          Official developer API. Unauthenticated requests are rate-limited by the provider; this
          app reads response headers at runtime and does not hardcode the allowance as an invariant.
        </p>
        <p className="mt-2 text-sm">
          Public connectivity: not live-smoke-tested in this session unless verify ran it.
        </p>
        <a className="text-sm text-accent" href="https://raider.io" rel="noreferrer">
          Raider.IO
        </a>
      </Card>
      <Card>
        <CardTitle>Warcraft Logs</CardTitle>
        <p className="mt-2 text-sm">Configured: {s?.warcraftLogsConfigured ? "yes" : "no"}</p>
        <p className="text-xs text-subtle">
          Requires WARCRAFTLOGS_CLIENT_ID and WARCRAFTLOGS_CLIENT_SECRET
        </p>
        <p className="mt-2 text-sm text-muted">
          Public GraphQL uses client credentials. Private reports require explicit user
          authorization, encryption at rest, and deletion support.
        </p>
        <Button
          type="button"
          className="mt-3"
          variant="secondary"
          onClick={async () => {
            const res = await fetch("/api/oauth/warcraftlogs/start");
            if (res.redirected) {
              window.location.assign(res.url);
              return;
            }
            const body = (await res.json()) as {
              status?: string;
              reason?: string;
              message?: string;
            };
            setWclMsg(body.message ?? body.reason ?? body.status ?? `HTTP ${res.status}`);
          }}
        >
          Authorize private Warcraft Logs
        </Button>
        {wclMsg ? (
          <p className="mt-2 text-sm text-warn" role="status">
            Disabled: {wclMsg}
          </p>
        ) : null}
        <Button
          type="button"
          variant="secondary"
          className="mt-3"
          onClick={async () => {
            const res = await fetch("/api/oauth/warcraftlogs/disconnect", { method: "POST" });
            const body = (await res.json()) as { message?: string; status?: string };
            setWclMsg(body.message ?? body.status ?? `HTTP ${res.status}`);
          }}
        >
          Disconnect Warcraft Logs
        </Button>
      </Card>
    </div>
  );
}
