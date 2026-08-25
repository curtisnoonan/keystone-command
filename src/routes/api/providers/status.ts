import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/providers/status")({
  server: {
    handlers: {
      GET: async () => {
        const { publicConfigStatus } = await import("@/lib/security/env.server");
        return Response.json(publicConfigStatus());
      },
    },
  },
});
