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

function emptyBests(): DungeonBest[] {
  return getSeasonManifest().dungeons.map((d) => ({
    dungeonKey: d.key,
    bestTimedLevel: null,
    bestTimedScore: 0,
    bestUntimedLevel: null,
    highestCompleted: 0,
    timedCount: 0,
    untimedCount: 0,
  }));
}

function scoreGap(bests: DungeonBest[]) {
  const rows = bests.length ? bests : emptyBests();
  const max = Math.max(0, ...rows.map((b) => b.bestTimedScore));
  return [...rows]
    .sort((a, b) => a.bestTimedScore - b.bestTimedScore)
    .map((b) => ({
      ...b,
      gap: max - b.bestTimedScore,
    }));
}

export function buildMythicPlus(character: NormalizedCharacter, mode: RecommendationMode) {
  const season = getSeasonManifest();
  const gaps = scoreGap(character.dungeonBests);
  const weakest = gaps[0]!;
  const strongest = gaps[gaps.length - 1]!;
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
        : weakest.highestCompleted
          ? `untimed +${weakest.highestCompleted}`
          : "no timed or untimed result",
      estimatedGain:
        "Largest missing dungeon contribution — qualitative, not a guaranteed point total",
      utility: "Balance: Solar Beam, Remove Corruption, Rebirth, Typhoon",
      readinessGaps: character.dungeonBests.length
        ? ["Interrupt coverage on caster packs", "Timed history is thin"]
        : ["No dungeon history on this snapshot"],
      gearTargets: ["Tier shoulders", "Neck socket"],
      composition: "Standard 1 tank / 1 healer / 3 DPS; poison/curse dispel valued",
      rationale: `${dungeonName(weakest.dungeonKey)} is the lowest timed score. Filling it moves overall rating more than pushing an already-timed +8.`,
      confidence: character.dungeonBests.length ? 0.7 : 0.3,
      fallback: `If groups decline, run your own +${character.personalKeystone?.level ?? 7} ${dungeonName(character.personalKeystone?.dungeonKey ?? weakest.dungeonKey)}.`,
      qualitative: true,
    },
    {
      id: "safest-timed",
      label: "Safest Timed Upgrade",
      dungeonKey: strongest.dungeonKey,
      dungeonName: dungeonName(strongest.dungeonKey),
      targetRange: `+${(strongest.bestTimedLevel ?? 7) + 1}`,
      currentBest: strongest.bestTimedLevel
        ? `timed +${strongest.bestTimedLevel}`
        : "no timed result",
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
      dungeonKey: weakest.dungeonKey,
      dungeonName: dungeonName(weakest.dungeonKey),
      targetRange: "+8 to +10",
      currentBest: weakest.bestTimedLevel ? `timed +${weakest.bestTimedLevel}` : "no timed result",
      estimatedGain: "Loot + rating overlap",
      utility: "Battle rez still offered",
      readinessGaps: ["Experience gap"],
      gearTargets: ["Owned upgrades first"],
      composition: "Extra interrupt / stop wanted",
      rationale: "Weakest score is the dual-purpose target for a limited session.",
      confidence: 0.62,
      fallback: `${dungeonName(gaps[1]?.dungeonKey ?? weakest.dungeonKey)} if listings are poor.`,
      qualitative: true,
    },
    {
      id: "vault",
      label: "Best Vault Progress",
      dungeonKey: weakest.dungeonKey,
      dungeonName: dungeonName(weakest.dungeonKey),
      targetRange: "+8 (any completion counts)",
      currentBest: `Vault ${character.vault.mythicPlusCompletions}/8`,
      estimatedGain: "Fills dungeon-row slot toward 1/4/8",
      utility: "Any completable timer",
      readinessGaps: [],
      gearTargets: [],
      composition: "Any reasonable PUG",
      rationale: `${character.vault.mythicPlusCompletions} dungeon completions this week. Slot thresholds are 1/4/8.`,
      confidence: 0.74,
      fallback: "Any dungeon at a completable level if the listing quality is better.",
      qualitative: true,
    },
    {
      id: "own-key",
      label: "Best Own-Key Move",
      dungeonKey: character.personalKeystone?.dungeonKey ?? weakest.dungeonKey,
      dungeonName: dungeonName(character.personalKeystone?.dungeonKey ?? weakest.dungeonKey),
      targetRange: `+${character.personalKeystone?.level ?? 7}`,
      currentBest: character.personalKeystone
        ? "personal key imported"
        : "no personal key imported",
      estimatedGain: "Avoids apply-decline loops",
      utility: "You control the listing",
      readinessGaps: character.personalKeystone ? [] : ["Import the in-game key via addon"],
      gearTargets: [],
      composition: "Host, do not auto-list",
      rationale: "Own-key hosting is a player action. This app never creates a listing.",
      confidence: 0.58,
      fallback: "Apply only after the search plan is copied — you click Group Finder.",
      qualitative: true,
    },
    {
      id: "practice",
      label: "Best Practice Run",
      dungeonKey: weakest.dungeonKey,
      dungeonName: dungeonName(weakest.dungeonKey),
      targetRange: "+4 to +6",
      currentBest: weakest.bestTimedLevel ? `timed +${weakest.bestTimedLevel}` : "no timed result",
      estimatedGain: "Route reps, not rating",
      utility: "Practice interrupts and defensives",
      readinessGaps: [],
      gearTargets: [],
      composition: "Low-stress PUG or friends",
      rationale: "A lower key is the honest practice target when timed history is thin.",
      confidence: 0.72,
      fallback: "Stay in the dungeon you already know if the session is short.",
      qualitative: true,
    },
    {
      id: "stretch",
      label: "Stretch Goal",
      dungeonKey: strongest.dungeonKey,
      dungeonName: dungeonName(strongest.dungeonKey),
      targetRange: `+${Math.max(10, (strongest.bestTimedLevel ?? 8) + 2)}`,
      currentBest: strongest.bestTimedLevel
        ? `timed +${strongest.bestTimedLevel}`
        : "no timed result",
      estimatedGain: "Optional; do not treat as required",
      utility: "Only after the hole is filled",
      readinessGaps: ["Stretch keys are decline-prone for this rating"],
      gearTargets: [],
      composition: "Coordinated group preferred",
      rationale:
        mode === "mythic-plus-push"
          ? "Push mode still treats stretch keys as optional, not guaranteed."
          : "Stretch keys wait until the weak dungeon is filled.",
      confidence: 0.4,
      fallback: "Return to the weak-dungeon plan if the first stretch listing looks hostile.",
      qualitative: true,
    },
  ];

  const sessions: SessionPlan[] = [
    {
      durationMinutes: 30,
      primary: "Socket, enchant, or equip owned upgrades",
      fallback: "Import an addon snapshot if bags changed",
      ownKey: character.personalKeystone
        ? `Hold the +${character.personalKeystone.level}`
        : "No personal key imported",
      purpose: "Close free power before a listing",
      estimatedMinutes: 20,
      stopCondition: "Quick wins done",
    },
    {
      durationMinutes: 60,
      primary: `Time ${dungeonName(weakest.dungeonKey)} in +6/+7`,
      fallback: dungeonName(gaps[1]?.dungeonKey ?? weakest.dungeonKey),
      ownKey: character.personalKeystone
        ? `List personal +${character.personalKeystone.level}`
        : "No personal key imported",
      purpose: "Fill the rating hole",
      estimatedMinutes: 50,
      stopCondition: "One completion or two depletes",
    },
    {
      durationMinutes: 90,
      primary: `${dungeonName(weakest.dungeonKey)} then one Vault completion`,
      fallback: "Two completable keys in the weak dungeon",
      ownKey: character.personalKeystone
        ? `+${character.personalKeystone.level}`
        : "No personal key imported",
      purpose: "Rating + vault progress",
      estimatedMinutes: 80,
      stopCondition: "Vault slot filled or 90 minutes",
    },
    {
      durationMinutes: 120,
      primary: `${dungeonName(weakest.dungeonKey)} fill, then the next Normal raid boss`,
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
      ownKey: "Start the night with the personal key if imported",
      purpose: "Standard weeknight",
      estimatedMinutes: 170,
      stopCondition: "Stop after two wipes on the unkilled Normal boss — AOTC is not tonight",
    },
  ];

  return {
    rating: character.mythicPlusRating,
    nextMilestone: next ? { name: next.name, rating: next.rating as number } : null,
    dungeons: season.dungeons.map((d) => ({
      key: d.key,
      name: d.name,
      timerSeconds: d.timerSeconds,
      best: character.dungeonBests.find((b) => b.dungeonKey === d.key),
    })),
    options,
    sessions,
  };
}
