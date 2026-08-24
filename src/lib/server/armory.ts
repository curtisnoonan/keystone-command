import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const lookupArmory = createServerFn({ method: "POST" })
  .validator(
    z.object({
      region: z.string().min(2).max(4),
      realm: z.string().min(2).max(64),
      name: z.string().min(2).max(32),
    }),
  )
  .handler(async ({ data }) => {
    const { lookupCharacterPublic } = await import("@/lib/providers/blizzard/adapter.server");
    return lookupCharacterPublic(data);
  });
