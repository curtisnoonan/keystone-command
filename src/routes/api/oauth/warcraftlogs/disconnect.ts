import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/oauth/warcraftlogs/disconnect")({
  server: {
    handlers: {
      POST: async () => {
        const { deleteOAuthConnection } = await import("@/lib/providers/oauth/store.server");
        const result = await deleteOAuthConnection({
          userId: "anonymous",
          provider: "warcraftlogs",
        });
        const status = result.status === "activation_required" ? 503 : 200;
        return Response.json(
          {
            ...result,
            message:
              result.status === "activation_required"
                ? "Disconnect of live tokens requires a durable backend with proven secret isolation."
                : "Warcraft Logs connection deleted for this account.",
          },
          { status },
        );
      },
    },
  },
});
