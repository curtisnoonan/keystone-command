import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/oauth/blizzard/disconnect")({
  server: {
    handlers: {
      POST: async () => {
        const { deleteOAuthConnection } = await import("@/lib/providers/oauth/store.server");
        const result = await deleteOAuthConnection({ userId: "anonymous", provider: "blizzard" });
        const status = result.status === "activation_required" ? 503 : 200;
        return Response.json(
          {
            ...result,
            message:
              result.status === "activation_required"
                ? "Disconnect of live tokens requires a durable backend with proven secret isolation."
                : "Battle.net connection deleted for this account.",
          },
          { status },
        );
      },
    },
  },
});
