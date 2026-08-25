import type { ActionItem, NormalizedCharacter, RecommendationMode } from "@/lib/domain/types";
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

const DEFAULT_PERIOD_END = "2026-08-25T15:00:00.000Z";

export function resetCountdown(now = new Date(), periodEnd = DEFAULT_PERIOD_END) {
  const end = new Date(periodEnd).getTime();
  const ms = Math.max(0, end - now.getTime());
  const hours = Math.floor(ms / 3_600_000);
  const days = Math.floor(hours / 24);
  return {
    ms,
    hours,
    days,
    end: periodEnd,
    label: days >= 1 ? `${days}d ${hours % 24}h` : `${hours}h`,
  };
}

export function buildWeeklyPlan(
  character: NormalizedCharacter,
  gear: GearIntel,
  bestKey: NextKeyOption,
  mode: RecommendationMode,
  now?: Date,
  periodEnd?: string,
  completedIds: string[] = [],
  weeklyHours = 8,
): {
  reset: ReturnType<typeof resetCountdown>;
  objectives: WeeklyObjective[];
  nextThree: ActionItem[];
  intensity: "Casual" | "Standard" | "Focused" | "Custom";
  completionPercent: number;
} {
  const reset = resetCountdown(now, periodEnd);
  const milestone = nextMilestone(character.mythicPlusRating);
  const intensity: "Casual" | "Standard" | "Focused" | "Custom" =
    weeklyHours <= 4
      ? "Casual"
      : weeklyHours >= 16
        ? "Focused"
        : mode === "mythic-plus-push"
          ? "Focused"
          : "Standard";

  const raw: WeeklyObjective[] = [
    {
      id: "enchant",
      title: character.missingEnchantSlots.length
        ? `Enchant ${character.missingEnchantSlots.join(", ")}`
        : "Enchants complete",
      detail: character.missingEnchantSlots.length
        ? "Visible PUG readiness gap."
        : "No missing enchants on the snapshot.",
      class: character.missingEnchantSlots.length ? "Must Do" : "Completed",
      minutes: 10,
    },
    {
      id: "socket",
      title: character.missingSocketSlots.length
        ? `Socket ${character.missingSocketSlots.join(", ")}`
        : "Sockets complete",
      detail: character.missingSocketSlots.length
        ? "Empty prism slots."
        : "No empty sockets on the snapshot.",
      class: character.missingSocketSlots.length ? "Must Do" : "Completed",
      minutes: 5,
    },
    {
      id: "weak-key",
      title: `Time ${bestKey.dungeonName} in ${bestKey.targetRange}`,
      detail: bestKey.rationale,
      class: "High Value",
      minutes: 45,
    },
    {
      id: "vault",
      title: `Dungeon Vault ${character.vault.mythicPlusCompletions}/8`,
      detail:
        character.vault.mythicPlusCompletions >= 8
          ? "Third dungeon vault slot is complete."
          : "Need more timed or untimed completions for the next vault slot.",
      class: character.vault.mythicPlusCompletions >= 8 ? "Completed" : "High Value",
      minutes: 90,
    },
    {
      id: "raid",
      title: "Clear the next unkilled Normal boss",
      detail: "Do not start a fresh Heroic lockout if weekly hours are low.",
      class: character.raid.normal >= 8 ? "Completed" : "High Value",
      minutes: 30,
    },
    {
      id: "logs",
      title: character.logFindings[0]?.title ?? "Review the latest log finding",
      detail: character.logFindings[0]?.nextAction ?? "No log findings on this snapshot.",
      class: "Optional",
      minutes: 15,
    },
    {
      id: "crests",
      title: "Spend crests only after owned upgrades",
      detail: "Equip bag pieces before dumping currency.",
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

  const objectives = raw.map((o) =>
    completedIds.includes(o.id) ? { ...o, class: "Completed" as const } : o,
  );
  const completable = objectives.filter((o) => o.class !== "Defer");
  const done = completable.filter((o) => o.class === "Completed").length;
  const completionPercent = completable.length ? Math.round((done / completable.length) * 100) : 0;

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
      title: topGear ? topGear.nextStep : "Equip bag upgrades",
      detail: topGear?.why ?? "",
      kind: "upgrade",
      href: "/app/gear",
      effort: "low",
      why: "Free or owned upgrades before listings.",
    },
    {
      id: "n3",
      title: "Target the next unkilled Normal boss",
      detail: "Remaining Normal lockout; do not start a fresh Heroic lockout if time is short.",
      kind: "raid",
      href: "/app/raid",
      effort: "medium",
      why: "Lockout-aware raid plan.",
    },
  ];

  return { reset, objectives, nextThree, intensity, completionPercent };
}
