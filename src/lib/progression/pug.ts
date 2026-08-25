import type { NormalizedCharacter } from "@/lib/domain/types";
import { getSeasonManifest, nextMilestone } from "@/lib/season/manifest";

export type ApplicationRecord = {
  id: string;
  target: string;
  role: string;
  appliedAt: string;
  outcome: "accepted" | "rejected" | "expired" | "completed" | "timed" | "pending";
  notes: string;
};

export function buildPugNavigator(
  character: NormalizedCharacter,
  applications: ApplicationRecord[],
) {
  const weakest = [...character.dungeonBests].sort(
    (a, b) => a.bestTimedScore - b.bestTimedScore,
  )[0] ?? {
    dungeonKey: getSeasonManifest().dungeons[0]?.key ?? "unknown",
    bestTimedScore: 0,
  };
  const dungeonName =
    getSeasonManifest().dungeons.find((d) => d.key === weakest.dungeonKey)?.name ??
    weakest.dungeonKey;
  const milestone = nextMilestone(character.mythicPlusRating);

  const factors = [
    {
      label: "Item level",
      value: String(character.itemLevel),
      effect: "meets early Heroic / mid-key listings",
    },
    {
      label: "Mythic+ rating",
      value: String(character.mythicPlusRating),
      effect: "below 2,000 Master; above 1,500 Conqueror",
    },
    {
      label: "Weak dungeon",
      value: dungeonName,
      effect: "likely decline reason on that dungeon — estimate only",
    },
    {
      label: "Enchants",
      value: character.missingEnchantSlots.length ? "boots missing" : "complete",
      effect: "visible readiness",
    },
    {
      label: "Sockets",
      value: character.missingSocketSlots.length ? "neck empty" : "complete",
      effect: "visible readiness",
    },
    {
      label: "Role demand",
      value: "ranged DPS",
      effect: "more listings than tanks, more competition than healers",
    },
  ];

  const estimate = {
    label: "Acceptance estimate — not a guarantee",
    band: "moderate on +7, lower on +10 and Heroic after Nek'zali",
    confidence: 0.48,
    factors,
    caveats: [
      "Never guaranteed.",
      "Leaders are not profiled or scraped.",
      "Rejection reasons are not inferred as fact.",
      "Do not write deceptive group notes.",
    ],
  };

  const ladder = [
    { step: 1, title: "Fill the weak dungeon score", detail: `Time ${dungeonName} at +6/+7.` },
    {
      step: 2,
      title: "Secure timed completions",
      detail: "Convert depleted history into timed badges.",
    },
    { step: 3, title: "Reach Vault thresholds", detail: "4/8 this week, then 8/8." },
    { step: 4, title: "Fix Logs Coach items", detail: "Starfall uptime and Voidscar interrupts." },
    {
      step: 5,
      title: "Correct enchants and sockets",
      detail: "Boots and neck before the next apply streak.",
    },
    {
      step: 6,
      title: "Increase item level efficiently",
      detail: "Equip bag upgrades before spending crests.",
    },
    {
      step: 7,
      title: "Push your own key",
      detail: "Host Voidscar rather than applying into a decline loop.",
    },
    {
      step: 8,
      title: "Next seasonal milestone",
      detail: milestone ? `${milestone.name} at ${milestone.rating}` : "Hold rating",
    },
  ];

  return {
    readiness: {
      itemLevel: character.itemLevel,
      rating: character.mythicPlusRating,
      raid: character.raid,
      enchantsReady: character.missingEnchantSlots.length === 0,
      socketsReady: character.missingSocketSlots.length === 0,
      role: character.identity.role,
      utility: "Rebirth, Remove Corruption, Solar Beam, Typhoon, Innervate",
      freshness: "DEMO",
    },
    estimate,
    searchPlan: {
      recommended: `${dungeonName} +6 to +8`,
      conservative: `${dungeonName} +6`,
      stretch: "Murder Row +10 after the hole is filled",
      ownKey: `List personal +${character.personalKeystone?.level ?? 7} ${dungeonName}`,
      copyCriteria: `US · ${dungeonName} · +7 · ranged DPS · Balance Druid`,
    },
    ladder,
    applications,
    contacts: [] as { name: string; note: string; savedAt: string }[],
    buttons: ["View Search Plan", "Copy Search Criteria", "Open Addon Instructions"] as const,
  };
}
