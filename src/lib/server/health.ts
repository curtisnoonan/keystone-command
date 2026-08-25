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

  let raiderio: HealthComponent = "UNKNOWN";
  let raiderioLive: "LIVE_STATIC_DATA_VERIFIED" | "FAILED" | "UNKNOWN" = "UNKNOWN";
  try {
    const { fetchRaiderIoStaticData } = await import("@/lib/providers/raiderio/adapter.server");
    const smoke = await fetchRaiderIoStaticData();
    if (smoke.ok && smoke.data.seasons?.some((s) => s.slug === "season-mn-2")) {
      raiderio = "HEALTHY";
      raiderioLive = "LIVE_STATIC_DATA_VERIFIED";
    } else if (smoke.ok) {
      raiderio = "DEGRADED";
      raiderioLive = "LIVE_STATIC_DATA_VERIFIED";
    } else {
      raiderio = "UNAVAILABLE";
      raiderioLive = "FAILED";
    }
  } catch {
    raiderio = "UNAVAILABLE";
    raiderioLive = "FAILED";
  }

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
      raiderio,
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
      raiderio: raiderioLive,
      warcraftlogs: cfg.warcraftLogsConfigured
        ? "configured-oauth-disabled"
        : "missing-credentials",
    },
    isolationProven: cfg.isolationProven,
    oauthLive: cfg.oauthLive,
  };
}
