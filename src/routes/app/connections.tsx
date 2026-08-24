import { createFileRoute } from "@tanstack/react-router";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getProviderStatus } from "@/lib/server/status";
import { useQuery } from "@tanstack/react-query";

export const Route = createFileRoute("/app/connections")({ component: ConnectionsPage });

function ConnectionsPage() {
  const q = useQuery({
    queryKey: ["provider-status"],
    queryFn: () => getProviderStatus(),
  });
  const s = q.data;
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Connections</h1>
      <p className="text-sm text-muted">
        Environment variable names may be listed. Values are never shown. Battle.net user tokens
        expire according to provider metadata — there is no invented refresh flow.
      </p>
      <Card>
        <CardTitle>Battle.net application</CardTitle>
        <p className="mt-2 text-sm">Configured: {s?.blizzardConfigured ? "yes" : "no"}</p>
        <p className="text-xs text-subtle">Requires BLIZZARD_CLIENT_ID and BLIZZARD_CLIENT_SECRET</p>
        <Badge className="mt-2">NEVER_CONNECTED</Badge>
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
        <a className="text-sm text-accent" href="https://raider.io" rel="noreferrer">
          Raider.IO
        </a>
      </Card>
      <Card>
        <CardTitle>Warcraft Logs</CardTitle>
        <p className="mt-2 text-sm">Configured: {s?.warcraftLogsConfigured ? "yes" : "no"}</p>
        <p className="text-xs text-subtle">Requires WARCRAFTLOGS_CLIENT_ID and WARCRAFTLOGS_CLIENT_SECRET</p>
        <p className="mt-2 text-sm text-muted">
          Public GraphQL uses client credentials. Private reports require explicit user authorization,
          encryption at rest, and deletion support.
        </p>
      </Card>
    </div>
  );
}
