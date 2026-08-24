import type { DungeonBest, NormalizedCharacter, RecommendationMode } from "@/lib/domain/types";
import { getSeasonManifest } from "@/lib/season/manifest";

export type NextKeyOption = {
  id: string;
  label: string;
  dungeonKey: string;
  dungeonName: string;
  targetRange: string;
  currentBest: string;
  estimatedGain: string;
  utility: string;
  readinessGaps: string[];
  gearTargets: string[];
  composition: string;
  rationale: string;
  confidence: number;
  fallback: string;
  qualitative: boolean;
};

export type SessionPlan = {
  durationMinutes: number;
  primary: string;
  fallback: string;
  ownKey: string;
  purpose: string;
  estimatedMinutes: number;
  stopCondition: string;
};

function dungeonName(key: string) {
  return getSeasonManifest().dungeons.find((d) => d.key === key)?.name ?? key;
}

function scoreGap(bests: DungeonBest[]) {
  const max = Math.max(...bests.map((b) => b.bestTimedScore));
  return [...bests].sort((a, b) => a.bestTimedScore - b.bestTimedScore).map((b) => ({
    ...b,
    gap: max - b.bestTimedScore,
  }));
}

export function buildMythicPlus(character: NormalizedCharacter, mode: RecommendationMode) {
  const season = getSeasonManifest();
  const gaps = scoreGap(character.dungeonBests);
  const weakest = gaps[0];
  const strongest = gaps[gaps.length - 1];
  const next = season.milestones
    .filter((m) => typeof m.rating === "number")
    .find((m) => (m.rating ?? 0) > character.mythicPlusRating);

  const options: NextKeyOption[] = [
    {
      id: "best-rating",
      label: "Best Rating Gain",
      dungeonKey: weakest.dungeonKey,
      dungeonName: dungeonName(weakest.dungeonKey),
      targetRange: "+6 to +8",
      currentBest: weakest.bestTimedLevel
        ? `timed +${weakest.bestTimedLevel}`
        : `untimed +${weakest.highestCompleted}`,
      estimatedGain: "Largest missing dungeon contribution — qualitative, not a guaranteed point total",
      utility: "Balance: Solar Beam, Remove Corruption, Rebirth, Typhoon",
      readinessGaps: ["Interrupt coverage on caster packs", "Timed history is thin"],
      gearTargets: ["Tier shoulders", "Neck socket"],
      composition: "Standard 1 tank / 1 healer / 3 DPS; poison/curse dispel valued",
      rationale: `${dungeonName(weakest.dungeonKey)} is the lowest timed score. Filling it moves overall rating more than pushing an already-timed +8.`,
      confidence: 0.7,
      fallback: `If groups decline, run your own +${character.personalKeystone?.level ?? 7} ${dungeonName(character.personalKeystone?.dungeonKey ?? weakest.dungeonKey)}.`,
      qualitative: true,
    },
    {
      id: "safest-timed",
      label: "Safest Timed Upgrade",
      dungeonKey: strongest.dungeonKey,
      dungeonName: dungeonName(strongest.dungeonKey),
      targetRange: `+${(strongest.bestTimedLevel ?? 7) + 1}`,
      currentBest: `timed +${strongest.bestTimedLevel}`,
      estimatedGain: "Smaller rating, higher completion probability",
      utility: "Known route confidence",
      readinessGaps: [],
      gearTargets: [],
      composition: "Comfortable PUG bar for this dungeon",
      rationale: "Best-timed dungeon is the least likely to deplete when stepping one level.",
      confidence: 0.66,
      fallback: "Stay at current timed level if the first two packs go long.",
      qualitative: true,
    },
    {
      id: "loot",
      label: "Best Loot Target",
      dungeonKey: "voidscar-arena",
      dungeonName: "Voidscar Arena",
      targetRange: "+8 to +10",
      currentBest: "timed +5 / depleted +7",
      estimatedGain: "Loot + rating overlap",
      utility: "Battle rez still offered",
      readinessGaps: ["Experience gap", "Logs interrupt finding"],
      gearTargets: ["Tier shoulders"],
      composition: "Extra interrupt / stop wanted",
      rationale: "Weakest score and a tier-shoulder candidate. Dual purpose for a limited session.",
      confidence: 0.62,
      fallback: "Altar of Fangs +8 if Voidscar listings are toxic or undersupplied.",
      qualitative: true,
    },
    {
      id: "vault",
      label: "Best Vault Progress",
      dungeonKey: "altar-of-fangs",
      dungeonName: "Altar of Fangs",
      targetRange: "+8 (any completion counts)",
      currentBest: `Vault ${character.vault.mythicPlusCompletions}/8`,
      estimatedGain: "Fills dungeon-row slot 4→5 toward 8",
      utility: "Short 30:00 timer",
      readinessGaps: [],
      gearTargets: [],
      composition: "Any reasonable PUG",
      rationale: `${character.vault.mythicPlusCompletions} dungeon completions this week. Slot thresholds are 1/4/8 (established structure; confirm with addon import).`,
      confidence: 0.74,
      fallback: "Any dungeon at a completable level if the listing quality is better.",
      qualitative: true,
    },
    {
      id: "own-key",
      label: "Best Own-Key Move",
      dungeonKey: character.personalKeystone?.dungeonKey ?? "voidscar-arena",
      dungeonName: dungeonName(character.personalKeystone?.dungeonKey ?? "voidscar-arena"),
      targetRange: `+${character.personalKeystone?.level ?? 7}`,
      currentBest: "Personal key imported from addon fixture",
      estimatedGain: "Host control; listing quality is yours",
      utility: "You set notes honestly — no deceptive ilvl",
      readinessGaps: ["Need a tank at this key"],
      gearTargets: [],
      composition: "List as ranged DPS host; do not auto-invite via addon",
      rationale: "Own key avoids application rejection on the weak dungeon.",
      confidence: 0.68,
      fallback: "Drop the key one level if the first list sits 10 minutes.",
      qualitative: true,
    },
    {
      id: "practice",
      label: "Best Practice Run",
      dungeonKey: "voidscar-arena",
      dungeonName: "Voidscar Arena",
      targetRange: "+6",
      currentBest: "depleted +7",
      estimatedGain: "Learning value, not rating",
      utility: "Solar Beam practice",
      readinessGaps: ["Mechanic familiarity"],
      gearTargets: [],
      composition: "Low-pressure group",
      rationale: "The Logs Coach finding is interrupt coverage here. A +6 is for execution, not score padding.",
      confidence: 0.6,
      fallback: "Watch a prior log instead if playtime is under 30 minutes.",
      qualitative: true,
    },
    {
      id: "stretch",
      label: "Stretch Goal",
      dungeonKey: "murder-row",
      dungeonName: "Murder Row",
      targetRange: "+10",
      currentBest: "timed +8",
      estimatedGain: "Toward 2,000 Keystone Master — not guaranteed",
      utility: "Long 34:00 timer",
      readinessGaps: ["ilvl 301 may be declined", "Starfall uptime finding"],
      gearTargets: ["Weapon already strong"],
      composition: "Bloodlust/hero and battle rez still expected",
      rationale: mode === "mythic-plus-push" ? "Push mode accepts decline risk." : "Only after the weak dungeon is filled.",
      confidence: 0.38,
      fallback: "Do not force a +10 if two listings decline — fill Voidscar first.",
      qualitative: true,
    },
  ];

  const sessions: SessionPlan[] = [
    {
      durationMinutes: 30,
      primary: "Socket the neck, enchant or swap boots",
      fallback: "Import addon snapshot if bags changed",
      ownKey: "Hold the +7 Voidscar",
      purpose: "Close free power before a listing",
      estimatedMinutes: 20,
      stopCondition: "Both quick wins done",
    },
    {
      durationMinutes: 60,
      primary: "Time a +6 or +7 Voidscar Arena",
      fallback: "Altar of Fangs +8",
      ownKey: "List personal +7 Voidscar",
      purpose: "Fill the rating hole",
      estimatedMinutes: 50,
      stopCondition: "One completion or two depletes",
    },
    {
      durationMinutes: 90,
      primary: "Voidscar + own-key, then one Vault +8",
      fallback: "Two Altar of Fangs completions",
      ownKey: "Voidscar +7",
      purpose: "Rating + vault 5/8",
      estimatedMinutes: 80,
      stopCondition: "Vault slot filled or 90 minutes",
    },
    {
      durationMinutes: 120,
      primary: "Voidscar fill, then Normal raid bosses 5–6",
      fallback: "Two more dungeon completions",
      ownKey: "Hold for a second key if the first times",
      purpose: "Mixed PUG night",
      estimatedMinutes: 110,
      stopCondition: "Raid lockout or two timed keys",
    },
    {
      durationMinutes: 180,
      primary: "Dungeon fill, Normal clear attempt, one log review",
      fallback: "Skip raid if tank listings are empty",
      ownKey: "Start the night with the personal key",
      purpose: "Standard weeknight",
      estimatedMinutes: 170,
      stopCondition: "AOTC is not tonight — stop after Sszorak wipes twice",
    },
  ];

  return {
    rating: character.mythicPlusRating,
    nextMilestone: next,
    dungeons: season.dungeons.map((d) => ({
      ...d,
      best: character.dungeonBests.find((b) => b.dungeonKey === d.key),
    })),
    options,
    sessions,
    timedRate:
      character.recentRuns.filter((r) => r.timed).length /
      Math.max(1, character.recentRuns.length),
    composition:
      "Balance Druid utility (live abilities, not a required comp): Rebirth, Remove Corruption (curse/poison), Solar Beam, Typhoon, Innervate, off-heals. Do not prescribe a rigid 2-melee-2-ranged split unless a dungeon mechanic requires it.",
  };
}
