import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/oauth/warcraftlogs/start")({
  server: {
    handlers: {
      GET: async () => {
        const { startWarcraftLogsOAuth } =
          await import("@/lib/providers/warcraftlogs/oauth.server");
        const result = startWarcraftLogsOAuth({});
        if (result.status === "redirect") return Response.redirect(result.url, 302);
        return Response.json(result, { status: 503 });
      },
    },
  },
});
