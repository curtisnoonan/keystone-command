import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/oauth/blizzard/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { exchangeBattleNetCode } = await import("@/lib/providers/blizzard/oauth.server");
        const url = new URL(request.url);
        const result = await exchangeBattleNetCode({
          code: url.searchParams.get("code"),
          state: url.searchParams.get("state"),
          error: url.searchParams.get("error"),
        });
        const status =
          result.status === "activation_required" ? 503 : result.status === "error" ? 400 : 200;
        return Response.json(result, { status });
      },
    },
  },
});
