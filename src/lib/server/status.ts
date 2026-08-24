import { createServerFn } from "@tanstack/react-start";

export const getProviderStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { publicConfigStatus } = await import("@/lib/security/env.server");
  return publicConfigStatus();
});

export const getHealth = createServerFn({ method: "GET" }).handler(async () => {
  const { publicConfigStatus } = await import("@/lib/security/env.server");
  const cfg = publicConfigStatus();
  return {
    version: "1.0.0",
    release: "kc-2026-08-24",
    mode: "DEMO",
    database: cfg.database ? "configured" : "pglite-fallback",
    providers: {
      blizzard: cfg.blizzardConfigured ? "configured" : "missing-credentials",
      raiderio: "public-api",
      warcraftlogs: cfg.warcraftLogsConfigured ? "configured" : "missing-credentials",
    },
  };
});
