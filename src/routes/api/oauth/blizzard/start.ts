import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/oauth/blizzard/start")({
  server: {
    handlers: {
      GET: async () => {
        const { startBattleNetOAuth } = await import("@/lib/providers/blizzard/oauth.server");
        const result = startBattleNetOAuth({});
        if (result.status === "redirect") {
          return Response.redirect(result.url, 302);
        }
        return Response.json(result, { status: 503 });
      },
    },
  },
});
