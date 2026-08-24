import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: async () => {
        const { publicConfigStatus } = await import("@/lib/security/env.server");
        const cfg = publicConfigStatus();
        return Response.json({
          version: "1.0.0",
          release: "kc-2026-08-24",
          mode: "DEMO",
          database: cfg.database ? "configured" : "pglite-fallback",
          providers: {
            blizzard: cfg.blizzardConfigured ? "configured" : "missing-credentials",
            raiderio: "public-api",
            warcraftlogs: cfg.warcraftLogsConfigured ? "configured" : "missing-credentials",
          },
        });
      },
    },
  },
});
