import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createDemoCharacter } from "@/lib/demo/fixture";

export const lookupArmory = createServerFn({ method: "POST" })
  .validator(
    z.object({
      region: z.string().min(2).max(4),
      realm: z.string().min(2).max(64),
      name: z.string().min(2).max(32),
      simulateDemo: z.boolean().optional(),
    }),
  )
  .handler(async ({ data }) => {
    if (data.simulateDemo) {
      const demo = createDemoCharacter();
      return {
        status: "simulated_demo" as const,
        label: "SIMULATED DEMO LOOKUP",
        message:
          "This is a labeled synthetic lookup of Nyxara Hollowsong. It did not call Battle.net.",
        character: demo,
      };
    }
    const { lookupCharacterBundle } = await import("@/lib/providers/blizzard/adapter.server");
    return lookupCharacterBundle(data);
  });
