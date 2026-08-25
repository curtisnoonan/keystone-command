import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

export const RELEASE = {
  product: "Keystone Command",
  version: "1.0.1",
  buildId: "kc-2026-08-25-101",
  previousVersion: "1.0.0",
  previousBuildId: "kc-2026-08-24",
  baselineCommit: "07b05e0fa279142748280a8a1ab24a0cf7b5a922",
  baselineTree: "0d6054476cb6ba0717550c43c6db8cbf20bbbe8c",
  deploymentTrack: "TRACK_B_PUBLISHED_DEMO_PLUS_EXPORTED_FULL_STACK",
  artifactVersion: "1.0.1",
} as const;

export type ReleaseMetadata = typeof RELEASE & {
  implementationCommit: string | null;
  publishedCommit: string | null;
  sourceTreeSha256: string | null;
  buildTimestamp: string;
};

const PROCESS_STARTED_AT = new Date().toISOString();

function gitRev(arg: string): string | null {
  if (!existsSync(".git")) return null;
  try {
    return execFileSync("git", ["rev-parse", arg], {
      encoding: "utf8",
      timeout: 2000,
    }).trim();
  } catch {
    return null;
  }
}

export function getReleaseMetadata(): ReleaseMetadata {
  return {
    ...RELEASE,
    implementationCommit: process.env.KEYSTONE_IMPLEMENTATION_COMMIT ?? gitRev("HEAD") ?? null,
    publishedCommit: process.env.KEYSTONE_PUBLISHED_COMMIT ?? null,
    sourceTreeSha256: process.env.KEYSTONE_SOURCE_TREE_SHA256 ?? gitRev("HEAD^{tree}") ?? null,
    buildTimestamp: process.env.KEYSTONE_BUILD_TIMESTAMP ?? PROCESS_STARTED_AT,
  };
}
