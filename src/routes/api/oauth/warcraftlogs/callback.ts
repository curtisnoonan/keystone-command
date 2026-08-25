import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/oauth/warcraftlogs/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { exchangeWarcraftLogsCode } =
          await import("@/lib/providers/warcraftlogs/oauth.server");
        const url = new URL(request.url);
        const result = await exchangeWarcraftLogsCode({
          code: url.searchParams.get("code"),
          state: url.searchParams.get("state"),
        });
        const status =
          result.status === "activation_required" ? 503 : result.status === "error" ? 400 : 200;
        return Response.json(result, { status });
      },
    },
  },
});
