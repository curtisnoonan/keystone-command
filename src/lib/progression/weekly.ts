import type { ActionItem, NormalizedCharacter, RecommendationMode } from "@/lib/domain/types";
import { DEMO_PERIOD } from "@/lib/demo/fixture";
import { nextMilestone } from "@/lib/season/manifest";
import type { GearIntel } from "@/lib/recommendations/gear";
import type { NextKeyOption } from "@/lib/progression/mythic-plus";

export type WeeklyObjective = {
  id: string;
  title: string;
  detail: string;
  class: "Must Do" | "High Value" | "Optional" | "Defer" | "Completed";
  minutes: number;
};

export function resetCountdown(now = new Date(), periodEnd = DEMO_PERIOD.end) {
  const end = new Date(periodEnd).getTime();
  const ms = Math.max(0, end - now.getTime());
  const hours = Math.floor(ms / 3_600_000);
  const days = Math.floor(hours / 24);
  return { ms, hours, days, end: periodEnd, label: days >= 1 ? `${days}d ${hours % 24}h` : `${hours}h` };
}

export function buildWeeklyPlan(
  character: NormalizedCharacter,
  gear: GearIntel,
  bestKey: NextKeyOption,
  mode: RecommendationMode,
  now?: Date,
): {
  reset: ReturnType<typeof resetCountdown>;
  objectives: WeeklyObjective[];
  nextThree: ActionItem[];
  intensity: "Casual" | "Standard" | "Focused" | "Custom";
} {
  const reset = resetCountdown(now);
  const milestone = nextMilestone(character.mythicPlusRating);
  const intensity =
    mode === "low-time" ? "Casual" : mode === "mythic-plus-push" ? "Focused" : "Standard";

  const objectives: WeeklyObjective[] = [
    {
      id: "enchant",
      title: "Enchant or swap boots",
      detail: "Feet are unenchanted; bag boots are already enchanted.",
      class: "Must Do",
      minutes: 10,
    },
    {
      id: "socket",
      title: "Socket the neck",
      detail: "Empty prism slot on Coil-Strung Amber Pendant.",
      class: "Must Do",
      minutes: 5,
    },
    {
      id: "voidscar",
      title: `Time ${bestKey.dungeonName} in ${bestKey.targetRange}`,
      detail: bestKey.rationale,
      class: "High Value",
      minutes: 45,
    },
    {
      id: "vault",
      title: `Dungeon Vault ${character.vault.mythicPlusCompletions}/8`,
      detail: "Need four more completions for the third dungeon slot.",
      class: character.vault.mythicPlusCompletions >= 8 ? "Completed" : "High Value",
      minutes: 90,
    },
    {
      id: "raid",
      title: "Normal Sszorak",
      detail: "First unkilled Normal boss this lockout.",
      class: "High Value",
      minutes: 30,
    },
    {
      id: "logs",
      title: "Review Starfall uptime on Murder Row +8",
      detail: character.logFindings[0]?.nextAction ?? "",
      class: "Optional",
      minutes: 15,
    },
    {
      id: "crests",
      title: "Do not dump Champion crests into the neck yet",
      detail: "Hero-track slots outrank a Champion rank bump.",
      class: "Defer",
      minutes: 0,
    },
    {
      id: "milestone",
      title: milestone ? `Toward ${milestone.name}` : "Hold rating",
      detail: milestone ? `${character.mythicPlusRating} / ${milestone.rating}` : "",
      class: "Optional",
      minutes: 60,
    },
  ];

  const topGear = gear.quickWins[0] ?? gear.topUpgrades[0];
  const nextThree: ActionItem[] = [
    {
      id: "n1",
      title: `Run ${bestKey.dungeonName} in ${bestKey.targetRange}`,
      detail: bestKey.rationale,
      kind: "dungeon",
      href: "/app/mythic-plus",
      effort: "medium",
      why: "Weakest timed score and own-key overlap.",
    },
    {
      id: "n2",
      title: topGear ? `${topGear.nextStep}` : "Equip bag upgrades",
      detail: topGear?.why ?? "",
      kind: "upgrade",
      href: "/app/gear",
      effort: "low",
      why: "Free or owned upgrades before listings.",
    },
    {
      id: "n3",
      title: "Target Normal Sszorak",
      detail: "Remaining Normal lockout; do not start a fresh Heroic lockout if time is short.",
      kind: "raid",
      href: "/app/raid",
      effort: "medium",
      why: "First unkilled Normal boss this week.",
    },
  ];

  return { reset, objectives, nextThree, intensity };
}
