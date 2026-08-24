import { z } from "zod";

export const verification = z.enum([
  "VERIFIED_LIVE_OFFICIAL",
  "VERIFIED_PROVIDER_API",
  "VERIFIED_IN_GAME_METADATA",
  "SECONDARY_SOURCE_ONLY",
  "UNVERIFIED_EXCLUDED",
]);

const dungeonSchema = z.object({
  key: z.string().min(1),
  name: z.string().min(1),
  shortName: z.string().min(1),
  raiderIoId: z.number().int().positive(),
  challengeModeId: z.number().int().positive(),
  wowInstanceId: z.number().int().positive(),
  timerSeconds: z.number().int().positive(),
  slug: z.string().min(1),
  order: z.number().int().positive(),
  verification: verification,
  origin: z.string(),
  patch: z.string(),
  numBosses: z.number().int().positive(),
});

const encounterSchema = z.object({
  order: z.number().int().positive(),
  key: z.string().min(1),
  name: z.string().min(1),
  raiderIoEncounterId: z.number().int().positive(),
  verification: verification,
});

export const seasonManifestSchema = z
  .object({
    schemaVersion: z.string(),
    internalSeasonKey: z.literal("midnight-season-2"),
    officialDisplayName: z.string(),
    expansion: z.string(),
    contentUpdate: z.string(),
    patch: z.string(),
    supportedRegions: z.array(z.string()).min(1),
    dungeons: z.array(dungeonSchema).length(8),
    raid: z.object({
      key: z.string(),
      name: z.string(),
      encounters: z.array(encounterSchema).length(8),
      lfrWings: z.array(z.any()).length(4),
      raiderIoId: z.number().int().positive(),
    }),
    milestones: z.array(
      z
        .object({
          rating: z.number().nullable(),
          key: z.string(),
          name: z.string(),
          reward: z.string(),
          status: verification,
        })
        .passthrough(),
    ),
    upgradeTracks: z.array(z.object({ key: z.string(), name: z.string() }).passthrough()).length(5),
    contentHash: z.string().startsWith("sha256:"),
    verificationTimestamp: z.string(),
    sources: z.array(
      z.object({ title: z.string(), url: z.string(), status: verification, type: z.string() }),
    ),
  })
  .passthrough();

export type SeasonManifest = z.infer<typeof seasonManifestSchema>;
