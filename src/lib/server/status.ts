import { createServerFn } from "@tanstack/react-start";

export const getProviderStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { publicConfigStatus } = await import("@/lib/security/env.server");
  return publicConfigStatus();
});

export const getHealth = createServerFn({ method: "GET" }).handler(async () => {
  const { evaluateHealth } = await import("@/lib/server/health");
  return evaluateHealth();
});
