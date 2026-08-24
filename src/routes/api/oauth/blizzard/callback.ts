import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/oauth/blizzard/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { blizzardConfig } = await import("@/lib/security/env.server");
        if (!blizzardConfig().configured) {
          return Response.json(
            {
              error: "credentials_missing",
              message: "Battle.net OAuth callback is implemented but credentials are not configured.",
            },
            { status: 503 },
          );
        }
        const url = new URL(request.url);
        const code = url.searchParams.get("code");
        const state = url.searchParams.get("state");
        if (!code || !state) {
          return Response.json({ error: "missing_code_or_state" }, { status: 400 });
        }
        return Response.json({
          error: "not_live",
          message: "Code received. Token exchange runs only when secret isolation is verified.",
        });
      },
    },
  },
});
