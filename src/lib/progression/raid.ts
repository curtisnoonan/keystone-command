import type { NormalizedCharacter, RecommendationMode } from "@/lib/domain/types";
import { getSeasonManifest } from "@/lib/season/manifest";

export type RaidPlan = {
  id: string;
  name: string;
  honesty: string;
  targets: { encounterKey: string; name: string; difficulty: string; why: string }[];
};

export function buildRaidCenter(character: NormalizedCharacter, mode: RecommendationMode) {
  const season = getSeasonManifest();
  const encounters = season.raid.encounters.map((e) => {
    const n = character.raidKills.find(
      (k) => k.encounterKey === e.key && k.difficulty === "normal",
    );
    const h = character.raidKills.find(
      (k) => k.encounterKey === e.key && k.difficulty === "heroic",
    );
    const m = character.raidKills.find(
      (k) => k.encounterKey === e.key && k.difficulty === "mythic",
    );
    const locked = character.lockouts.find((l) => l.encounterKey === e.key && l.locked);
    let readiness: "ready" | "learn" | "stretch" = "learn";
    if (n?.killed && (h?.bestPercent ?? 0) >= 60) readiness = "ready";
    if (!n?.killed && e.order > character.raid.normal + 1) readiness = "stretch";
    return {
      ...e,
      normal: n,
      heroic: h,
      mythic: m,
      locked: Boolean(locked),
      readiness,
      pugFeasibility:
        e.order <= 4
          ? ("easy" as const)
          : e.order <= 6
            ? ("moderate" as const)
            : ("stretch" as const),
      nextAction: n?.killed
        ? h?.killed
          ? "Hold for a coordinated Heroic group — do not market Mythic as a casual PUG."
          : `Heroic ${e.name} is the progression step. Expect more wipes than Normal.`
        : `Normal ${e.name} is still open.`,
    };
  });

  const plans: RaidPlan[] = [
    {
      id: "fresh-normal",
      name: "Fresh Normal plan",
      honesty: "Normal PUGs are a first-class workflow.",
      targets: encounters
        .filter((e) => !e.normal?.killed)
        .slice(0, 3)
        .map((e) => ({
          encounterKey: e.key,
          name: e.name,
          difficulty: "Normal",
          why: "Next unkilled Normal boss in encounter order.",
        })),
    },
    {
      id: "normal-clear",
      name: "Normal clear optimization",
      honesty: "Lockout already spent on bosses 1–4. Continue from Sszorak.",
      targets: encounters
        .filter((e) => e.order >= 5)
        .map((e) => ({
          encounterKey: e.key,
          name: e.name,
          difficulty: "Normal",
          why: "Remaining Normal lockout.",
        })),
    },
    {
      id: "heroic-prog",
      name: "Heroic progression plan",
      honesty:
        "Heroic PUGs are slower. Nek'zali is killed; Entombed Sentinels is the next Heroic step.",
      targets: [
        {
          encounterKey: "entombed-sentinels",
          name: "Entombed Sentinels",
          difficulty: "Heroic",
          why: "First unkilled Heroic boss.",
        },
      ],
    },
    {
      id: "aotc",
      name: "AOTC progression plan",
      honesty: "AOTC through organized PUGs is a goal, not a guarantee.",
      targets: encounters.map((e) => ({
        encounterKey: e.key,
        name: e.name,
        difficulty: "Heroic",
        why: "Ahead of the Curve requires Heroic Ula'tek. Build one boss at a time.",
      })),
    },
    {
      id: "early-mythic",
      name: "Early Mythic stretch plan",
      honesty: "Do not market a full Mythic clear as attainable through casual PUGs.",
      targets: [
        {
          encounterKey: "nekzali-the-soulcoiler",
          name: "Nek'zali the Soulcoiler",
          difficulty: "Mythic",
          why: "Only after Heroic comfort and a stable 8-player roster.",
        },
      ],
    },
    {
      id: "gear-target",
      name: "Gear-target boss plan",
      honesty: "Loot tables here are candidate slots, not drop-rate promises.",
      targets: [
        {
          encounterKey: "nekzali-the-soulcoiler",
          name: "Nek'zali the Soulcoiler",
          difficulty: "Heroic",
          why: "Accessible Heroic lockout still available; trinket candidate.",
        },
        {
          encounterKey: "sszorak",
          name: "Sszorak",
          difficulty: "Normal",
          why: "Next fresh Normal boss.",
        },
      ],
    },
    {
      id: "low-time",
      name: "Low-time raid plan",
      honesty: "If you have under 60 minutes, one boss is better than a wipe-fest.",
      targets: [
        {
          encounterKey: "sszorak",
          name: "Sszorak",
          difficulty: "Normal",
          why: "Single-boss PUG, then stop.",
        },
      ],
    },
  ];

  void mode;

  const lootMatrix = encounters.map((e) => ({
    encounterKey: e.key,
    name: e.name,
    gearValue: e.order >= 7 ? 90 : 70 - e.order * 4,
    accessibility: e.pugFeasibility,
    progress: e.normal?.killed ? "killed-normal" : "open",
    lockout: e.locked ? "locked" : "open",
  }));

  return {
    raid: season.raid,
    progress: character.raid,
    encounters,
    plans,
    lootMatrix,
    disclaimer:
      "Normal and Heroic PUG progression are first-class. AOTC is a goal. Early Mythic may be supported when a roster exists. A full Mythic clear is not a casual PUG promise.",
  };
}
