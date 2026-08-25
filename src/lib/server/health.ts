import { existsSync } from "node:fs";
import { join } from "node:path";
import { getReleaseMetadata } from "@/lib/release/metadata";
import { publicConfigStatus } from "@/lib/security/env.server";

export type HealthComponent =
  "HEALTHY" | "DEGRADED" | "UNCONFIGURED" | "ACTIVATION_REQUIRED" | "UNAVAILABLE" | "UNKNOWN";

export async function evaluateHealth() {
  const release = getReleaseMetadata();
  const cfg = publicConfigStatus();
  const addonZip = join(process.cwd(), "release/KeystoneCommandBridge.zip");

  return {
    product: release.product,
    version: release.version,
    buildId: release.buildId,
    deploymentTrack: release.deploymentTrack,
    operatingMode: "DEMO",
    dataSource: "DEMO_FIXTURE",
    artifactVersion: release.artifactVersion,
    implementationCommit: release.implementationCommit,
    publishedCommit: release.publishedCommit,
    buildTimestamp: release.buildTimestamp,
    components: {
      web: "HEALTHY" as HealthComponent,
      releaseMetadata: "HEALTHY" as HealthComponent,
      database: cfg.database ? ("HEALTHY" as HealthComponent) : ("DEGRADED" as HealthComponent),
      databaseType: cfg.database ? "neon" : "pglite-ephemeral",
      persistence: cfg.database ? "durable" : "ephemeral",
      blizzard: cfg.blizzardConfigured
        ? ("ACTIVATION_REQUIRED" as HealthComponent)
        : ("UNCONFIGURED" as HealthComponent),
      raiderio: "UNKNOWN" as HealthComponent,
      warcraftlogs: cfg.warcraftLogsConfigured
        ? ("ACTIVATION_REQUIRED" as HealthComponent)
        : ("UNCONFIGURED" as HealthComponent),
      addonArtifact: existsSync(addonZip)
        ? ("HEALTHY" as HealthComponent)
        : ("UNAVAILABLE" as HealthComponent),
      syncJobs: "HEALTHY" as HealthComponent,
      cache: "UNKNOWN" as HealthComponent,
      circuitBreaker: "HEALTHY" as HealthComponent,
      verification: "UNKNOWN" as HealthComponent,
    },
    providers: {
      blizzard: cfg.blizzardConfigured ? "configured-oauth-disabled" : "missing-credentials",
      raiderio: "public-api",
      warcraftlogs: cfg.warcraftLogsConfigured
        ? "configured-oauth-disabled"
        : "missing-credentials",
    },
    isolationProven: cfg.isolationProven,
    oauthLive: cfg.oauthLive,
    notes: {
      raiderioLiveStatic: "probed by scripts/raiderio-smoke.mjs, not on the health hot path",
    },
  };
}
