import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: async () => {
        const { evaluateHealth } = await import("@/lib/server/health");
        return Response.json(await evaluateHealth());
      },
    },
  },
});
