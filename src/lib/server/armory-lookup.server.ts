import { z } from "zod";
import { createDemoCharacter } from "@/lib/demo/fixture";

const inputSchema = z.object({
  region: z.string().min(2).max(4),
  realm: z.string().min(2).max(64),
  name: z.string().min(2).max(32),
  simulateDemo: z.boolean().optional(),
});

export async function lookupArmory(input: unknown) {
  const data = inputSchema.parse(input);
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
}

export function armoryHttpStatus(status: string): number {
  switch (status) {
    case "ok":
    case "simulated_demo":
      return 200;
    case "credentials_missing":
      return 503;
    case "not_found":
      return 404;
    case "forbidden":
      return 403;
    case "rate_limited":
      return 429;
    default:
      return 400;
  }
}
