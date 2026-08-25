import { z } from "zod";

const blizzardRun = z
  .object({
    dungeon: z
      .object({ name: z.string().optional(), id: z.number().optional() })
      .passthrough()
      .optional(),
    keystone_level: z.number().optional(),
    duration: z.number().optional(),
    is_completed_within_time: z.boolean().optional(),
  })
  .passthrough();

export const profileSummarySchema = z
  .object({
    id: z.number(),
    name: z.string(),
    realm: z.object({ slug: z.string(), name: z.string() }).passthrough(),
    character_class: z.object({ name: z.string(), id: z.number() }).passthrough(),
    active_spec: z.object({ name: z.string(), id: z.number() }).passthrough().optional(),
    level: z.number(),
    equipped_item_level: z.number().optional(),
    average_item_level: z.number().optional(),
    last_login_timestamp: z.number().optional(),
    guild: z.object({ name: z.string() }).passthrough().nullable().optional(),
    faction: z.object({ type: z.string() }).passthrough().optional(),
  })
  .passthrough();

export type ProfileSummary = z.infer<typeof profileSummarySchema>;

export const accountProfileSchema = z
  .object({
    wow_accounts: z
      .array(
        z
          .object({
            id: z.number().optional(),
            characters: z
              .array(
                z
                  .object({
                    name: z.string(),
                    realm: z.object({ slug: z.string(), name: z.string() }).passthrough(),
                    playable_class: z.object({ name: z.string() }).passthrough().optional(),
                    level: z.number().optional(),
                  })
                  .passthrough(),
              )
              .optional(),
          })
          .passthrough(),
      )
      .optional(),
  })
  .passthrough();

export const characterEquipmentSchema = z
  .object({
    equipped_items: z
      .array(
        z
          .object({
            item: z.object({ id: z.number() }).passthrough(),
            slot: z.object({ type: z.string(), name: z.string() }).passthrough(),
            name: z.string().optional(),
            level: z.object({ value: z.number() }).passthrough().optional(),
          })
          .passthrough(),
      )
      .optional(),
  })
  .passthrough();

export const characterMediaSchema = z
  .object({
    assets: z.array(z.object({ key: z.string(), value: z.string() }).passthrough()).optional(),
  })
  .passthrough();

export const mythicKeystoneProfileSchema = z
  .object({
    current_period: z
      .object({
        period: z.object({ id: z.number() }).passthrough().optional(),
        best_runs: z.array(blizzardRun).optional(),
      })
      .passthrough()
      .optional(),
    current_mythic_rating: z.object({ rating: z.number() }).passthrough().optional(),
  })
  .passthrough();

export const raidEncountersSchema = z
  .object({
    expansions: z
      .array(
        z
          .object({
            expansion: z
              .object({ name: z.string().optional(), id: z.number().optional() })
              .passthrough()
              .optional(),
            instances: z
              .array(
                z
                  .object({
                    instance: z
                      .object({ name: z.string().optional(), id: z.number().optional() })
                      .passthrough()
                      .optional(),
                  })
                  .passthrough(),
              )
              .optional(),
          })
          .passthrough(),
      )
      .optional(),
  })
  .passthrough();
