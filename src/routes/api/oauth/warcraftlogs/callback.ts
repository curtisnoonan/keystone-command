import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/oauth/warcraftlogs/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { warcraftLogsConfig } = await import("@/lib/security/env.server");
        if (!warcraftLogsConfig().configured) {
          return Response.json(
            {
              error: "credentials_missing",
              message: "Warcraft Logs OAuth callback is implemented but credentials are not configured.",
            },
            { status: 503 },
          );
        }
        const url = new URL(request.url);
        if (!url.searchParams.get("code")) {
          return Response.json({ error: "missing_code" }, { status: 400 });
        }
        return Response.json({
          error: "not_live",
          message: "Code received. Private-report flow stays disabled without isolated secrets.",
        });
      },
    },
  },
});
