import type {
  EquippedItem,
  GearCandidate,
  NormalizedCharacter,
  RecommendationMode,
  Slot,
} from "@/lib/domain/types";
import { combineScore, MODE_WEIGHTS } from "./scoring";

function ilvlDelta(current: number, next: number) {
  return Math.max(0, next - current);
}

export type GearIntel = {
  mode: RecommendationMode;
  topUpgrades: GearCandidate[];
  quickWins: GearCandidate[];
  longTerm: GearCandidate[];
  worthUpgrading: GearCandidate[];
  notWorthCurrency: GearCandidate[];
  dungeonTargets: GearCandidate[];
  raidTargets: GearCandidate[];
  crafting: GearCandidate[];
  vaultSupport: GearCandidate[];
  missingEnchants: GearCandidate[];
  missingSockets: GearCandidate[];
  tier: { pieces: number; nextBreakpoint: number; note: string };
  ownedAlternatives: GearCandidate[];
  slotCompare: { slot: Slot; current: EquippedItem; notes: string }[];
};

function candidate(
  partial: Omit<GearCandidate, "score" | "components" | "penalties"> & {
    components: { key: string; raw: number }[];
    penalties?: GearCandidate["penalties"];
    mode: RecommendationMode;
  },
): GearCandidate {
  const weights = MODE_WEIGHTS[partial.mode];
  const scored = combineScore(
    partial.components.map((c) => ({
      key: c.key,
      label: c.key,
      raw: c.raw,
      weight: weights[c.key] ?? 0,
    })),
    partial.penalties ?? [],
  );
  const { mode: _mode, ...rest } = partial;
  void _mode;
  return {
    ...rest,
    penalties: partial.penalties ?? [],
    score: scored.total,
    components: scored.components,
  };
}

export function buildGearIntel(
  character: NormalizedCharacter,
  mode: RecommendationMode = "balanced",
): GearIntel {
  const bySlot = new Map(character.equipped.map((i) => [i.slot, i]));
  const neck = bySlot.get("neck");
  const feet = bySlot.get("feet");
  const trinket2 = bySlot.get("trinket2");
  const bagSundial = character.inventory.find((i) => i.itemId === 910101);
  const bagBoots = character.inventory.find((i) => i.itemId === 910102);

  const items: GearCandidate[] = [];

  if (neck) {
    items.push(
      candidate({
        mode,
        id: "socket-neck",
        slot: "neck",
        current: neck,
        candidateName: "Missive Prism on Coil-Strung Amber Pendant",
        candidateItemId: neck.itemId,
        candidateIlvl: neck.itemLevel,
        source: "Owned — socket action",
        track: neck.track,
        estimatedGain: "One secondary socket (deterministic, no sim)",
        evidenceTier: "B",
        simulationState: "estimated",
        confidence: 0.7,
        effort: "low",
        pugFeasibility: "easy",
        lockoutState: "available",
        currencyCost: null,
        dropRateLabel: "Drop rate not reliably available",
        why: "Empty neck socket is a free secondary that does not require a key or raid lockout.",
        nextStep: "Socket the neck before the next timed key.",
        components: [
          { key: "power", raw: 38 },
          { key: "confidence", raw: 80 },
          { key: "feasibility", raw: 95 },
          { key: "time", raw: 92 },
          { key: "mythic", raw: 60 },
          { key: "raid", raw: 60 },
          { key: "survivability", raw: 30 },
          { key: "currency", raw: 70 },
          { key: "milestone", raw: 20 },
          { key: "lockout", raw: 100 },
        ],
      }),
    );
  }

  if (feet) {
    items.push(
      candidate({
        mode,
        id: "enchant-feet",
        slot: "feet",
        current: feet,
        candidateName: "Enchant currently unequipped boots",
        candidateItemId: feet.itemId,
        candidateIlvl: feet.itemLevel,
        source: "Owned — missing enchant",
        track: feet.track,
        estimatedGain: "Boot enchant (heuristic — no sim)",
        evidenceTier: "B",
        simulationState: "estimated",
        confidence: 0.66,
        effort: "low",
        pugFeasibility: "easy",
        lockoutState: "available",
        dropRateLabel: "Drop rate not reliably available",
        why: "Unenchanted boots are a PUG-visible readiness gap and a cheap power tick.",
        nextStep:
          "Enchant Treads of the Blinding Bloom, or swap the bag boots that already have an enchant.",
        components: [
          { key: "power", raw: 28 },
          { key: "confidence", raw: 74 },
          { key: "feasibility", raw: 96 },
          { key: "time", raw: 94 },
          { key: "mythic", raw: 50 },
          { key: "raid", raw: 50 },
          { key: "survivability", raw: 20 },
          { key: "currency", raw: 80 },
          { key: "milestone", raw: 10 },
          { key: "lockout", raw: 100 },
        ],
      }),
    );
  }

  if (bagBoots && feet) {
    items.push(
      candidate({
        mode,
        id: "equip-bag-boots",
        slot: "feet",
        current: feet,
        candidateName: bagBoots.name,
        candidateItemId: bagBoots.itemId,
        candidateIlvl: bagBoots.itemLevel,
        source: "Owned — bags",
        track: bagBoots.track,
        estimatedGain: `+${ilvlDelta(feet.itemLevel, bagBoots.itemLevel)} item level on feet`,
        evidenceTier: "B",
        simulationState: "estimated",
        confidence: 0.8,
        effort: "low",
        pugFeasibility: "easy",
        lockoutState: "available",
        dropRateLabel: "Already owned",
        why: "Bag boots are higher item level, already enchanted, and cost no crest.",
        nextStep: "Equip Runed Boots of Sethraliss from bags.",
        components: [
          { key: "power", raw: 44 },
          { key: "confidence", raw: 86 },
          { key: "feasibility", raw: 98 },
          { key: "time", raw: 98 },
          { key: "mythic", raw: 55 },
          { key: "raid", raw: 50 },
          { key: "survivability", raw: 25 },
          { key: "currency", raw: 100 },
          { key: "milestone", raw: 15 },
          { key: "lockout", raw: 100 },
        ],
      }),
    );
  }

  if (bagSundial && trinket2) {
    items.push(
      candidate({
        mode,
        id: "equip-sundial",
        slot: "trinket2",
        current: trinket2,
        candidateName: bagSundial.name,
        candidateItemId: bagSundial.itemId,
        candidateIlvl: bagSundial.itemLevel,
        source: "Owned — bags",
        track: bagSundial.track,
        estimatedGain: `+${ilvlDelta(trinket2.itemLevel, bagSundial.itemLevel)} item level trinket swap`,
        evidenceTier: "B",
        simulationState: "estimated",
        confidence: 0.62,
        effort: "low",
        pugFeasibility: "easy",
        lockoutState: "available",
        dropRateLabel: "Already owned",
        why: "On-use trinkets are spec-sensitive; this is a bounded item-level estimate, not a sim.",
        nextStep:
          "Compare the Sundial on a dummy, then replace Voidscar Arena Medallion if the proc lines up with Eclipse.",
        components: [
          { key: "power", raw: 52 },
          { key: "confidence", raw: 58 },
          { key: "feasibility", raw: 90 },
          { key: "time", raw: 90 },
          { key: "mythic", raw: 70 },
          { key: "raid", raw: 55 },
          { key: "survivability", raw: 20 },
          { key: "currency", raw: 100 },
          { key: "milestone", raw: 20 },
          { key: "lockout", raw: 100 },
        ],
      }),
    );
  }

  items.push(
    candidate({
      mode,
      id: "upgrade-neck",
      slot: "neck",
      current: neck,
      candidateName: `${neck?.name} Champion ${Math.min(6, (neck?.rank ?? 3) + 1)}/6`,
      candidateItemId: neck?.itemId ?? 910002,
      candidateIlvl: (neck?.itemLevel ?? 298) + 3,
      source: "Upgrade track — Champion Mistcrests",
      track: "champion",
      estimatedGain: "+1 Champion rank (crest spend)",
      evidenceTier: "B",
      simulationState: "estimated",
      confidence: 0.6,
      effort: "low",
      pugFeasibility: "easy",
      lockoutState: "available",
      currencyCost: { crest: "Champion Mistcrest", amount: 20 },
      dropRateLabel: "Drop rate not reliably available",
      why: "Small rank bump. Crest cost is from Wowhead’s Midnight upgrade guide (secondary source), not Blizzard API.",
      nextStep:
        "Hold Champion crests unless the neck is still equipped after socketing — Hero-track slots are higher priority.",
      penalties: [{ reason: "Currency could serve a Hero-track slot first", amount: 12 }],
      components: [
        { key: "power", raw: 22 },
        { key: "confidence", raw: 55 },
        { key: "feasibility", raw: 80 },
        { key: "time", raw: 80 },
        { key: "mythic", raw: 40 },
        { key: "raid", raw: 40 },
        { key: "survivability", raw: 20 },
        { key: "currency", raw: 35 },
        { key: "milestone", raw: 10 },
        { key: "lockout", raw: 100 },
      ],
    }),
  );

  items.push(
    candidate({
      mode,
      id: "dungeon-voidscar-chest",
      slot: "shoulder",
      current: bySlot.get("shoulder"),
      candidateName: "Void-Hardened Dreamwatcher Spaulders (tier)",
      candidateItemId: 910201,
      candidateIlvl: 308,
      source: "Voidscar Arena",
      difficultyOrKey: "+8 to +10",
      track: "hero",
      estimatedGain: "Tier piece 3/4 (breakpoint) + item level",
      evidenceTier: "B",
      simulationState: "estimated",
      confidence: 0.68,
      effort: "medium",
      pugFeasibility: "moderate",
      lockoutState: "available",
      dropRateLabel: "Drop rate not reliably available",
      why: "2-piece is active; a third tier slot is a breakpoint. Voidscar is also the weakest score.",
      nextStep: "Run own +7 Voidscar, then apply to +8 groups with the filled score.",
      components: [
        { key: "power", raw: 70 },
        { key: "confidence", raw: 64 },
        { key: "feasibility", raw: 55 },
        { key: "time", raw: 48 },
        { key: "mythic", raw: 88 },
        { key: "raid", raw: 40 },
        { key: "survivability", raw: 35 },
        { key: "currency", raw: 70 },
        { key: "milestone", raw: 75 },
        { key: "lockout", raw: 100 },
      ],
    }),
  );

  items.push(
    candidate({
      mode,
      id: "raid-heroic-nekzali-trinket",
      slot: "trinket2",
      current: trinket2,
      candidateName: "Soulcoil Hourglass",
      candidateItemId: 910301,
      candidateIlvl: 315,
      source: "The Venomous Abyss — Nek'zali the Soulcoiler",
      difficultyOrKey: "Heroic",
      track: "hero",
      estimatedGain: "Heroic trinket ilvl jump (estimate)",
      evidenceTier: "D",
      simulationState: "none",
      confidence: 0.4,
      effort: "medium",
      pugFeasibility: "moderate",
      lockoutState: "available",
      dropRateLabel: "Drop rate not reliably available",
      why: "Heroic Nek'zali is the only Heroic kill so far — accessible PUG target. LOW-CONFIDENCE HEURISTIC without a sim.",
      nextStep: "Join a Heroic Nek'zali PUG after Normal lockout clears, or list your own.",
      components: [
        { key: "power", raw: 64 },
        { key: "confidence", raw: 40 },
        { key: "feasibility", raw: 58 },
        { key: "time", raw: 50 },
        { key: "mythic", raw: 30 },
        { key: "raid", raw: 90 },
        { key: "survivability", raw: 25 },
        { key: "currency", raw: 60 },
        { key: "milestone", raw: 35 },
        { key: "lockout", raw: 90 },
      ],
    }),
  );

  const vashnikLocked = character.lockouts.find(
    (l) => l.encounterKey === "vashnik-the-malignant" && l.locked,
  );
  items.push(
    candidate({
      mode,
      id: "raid-normal-sszorak",
      slot: "chest",
      current: bySlot.get("chest"),
      candidateName: "Serpent-Warren Starplate",
      candidateItemId: 910302,
      candidateIlvl: 305,
      source: "The Venomous Abyss — Sszorak",
      difficultyOrKey: "Normal",
      track: "hero",
      estimatedGain: "Chest track upgrade if Heroic-equivalent vault/track",
      evidenceTier: "D",
      simulationState: "none",
      confidence: 0.42,
      effort: "medium",
      pugFeasibility: "easy",
      lockoutState: vashnikLocked ? "locked" : "available",
      dropRateLabel: "Drop rate not reliably available",
      why: "Sszorak is the next un-killed Normal boss in encounter order after the current 4/8.",
      nextStep: "PUG Normal from Vashnik onward; Sszorak is the first fresh boss this lockout.",
      penalties: vashnikLocked
        ? [{ reason: "Earlier Normal bosses already locked this week", amount: 6 }]
        : [],
      components: [
        { key: "power", raw: 48 },
        { key: "confidence", raw: 42 },
        { key: "feasibility", raw: 70 },
        { key: "time", raw: 58 },
        { key: "mythic", raw: 25 },
        { key: "raid", raw: 85 },
        { key: "survivability", raw: 30 },
        { key: "currency", raw: 55 },
        { key: "milestone", raw: 40 },
        { key: "lockout", raw: 70 },
      ],
    }),
  );

  items.push(
    candidate({
      mode,
      id: "craft-embellish",
      slot: "waist",
      current: bySlot.get("waist"),
      candidateName: "Crafted Waist (embellished)",
      candidateItemId: 910401,
      candidateIlvl: 318,
      source: "Crafting — player-entered cost",
      track: "hero",
      estimatedGain: "Crafted waist if market cost is acceptable",
      evidenceTier: "D",
      simulationState: "none",
      confidence: 0.35,
      effort: "high",
      pugFeasibility: "easy",
      lockoutState: "available",
      dropRateLabel: "Drop rate not reliably available",
      why: "LOW-CONFIDENCE HEURISTIC. Embellishment limits and spark costs are not live-priced here.",
      nextStep: "Enter your realm craft cost in Settings before treating this as a buy.",
      components: [
        { key: "power", raw: 58 },
        { key: "confidence", raw: 30 },
        { key: "feasibility", raw: 40 },
        { key: "time", raw: 35 },
        { key: "mythic", raw: 50 },
        { key: "raid", raw: 50 },
        { key: "survivability", raw: 20 },
        { key: "currency", raw: 25 },
        { key: "milestone", raw: 20 },
        { key: "lockout", raw: 100 },
      ],
    }),
  );

  if (character.vault.importedChoices.length) {
    items.push(
      candidate({
        mode,
        id: "vault-staff",
        slot: "mainhand",
        current: bySlot.get("mainhand"),
        candidateName: character.vault.importedChoices[0]?.label ?? "Vault choice",
        candidateItemId: 910501,
        candidateIlvl: 305,
        source: "Great Vault — imported choice",
        track: "hero",
        estimatedGain: "Compare only imported vault rows",
        evidenceTier: "B",
        simulationState: "estimated",
        confidence: 0.5,
        effort: "low",
        pugFeasibility: "easy",
        lockoutState: "available",
        dropRateLabel: "Guaranteed if selected at reset",
        why: "Vault choices are limited to imported/user-entered rows. Unopened slots are not invented.",
        nextStep:
          "Keep the weapon row if it is Hero 1/6; take shoulders only if 3-piece tier is otherwise blocked.",
        components: [
          { key: "power", raw: 36 },
          { key: "confidence", raw: 60 },
          { key: "feasibility", raw: 88 },
          { key: "time", raw: 90 },
          { key: "mythic", raw: 40 },
          { key: "raid", raw: 40 },
          { key: "survivability", raw: 20 },
          { key: "currency", raw: 90 },
          { key: "milestone", raw: 25 },
          { key: "lockout", raw: 100 },
        ],
      }),
    );
  }

  const sorted = [...items].sort((a, b) => b.score - a.score);
  const quickWins = sorted.filter((i) => i.effort === "low").slice(0, 4);
  const worthUpgrading = sorted.filter((i) => i.id.startsWith("upgrade"));
  const notWorthCurrency = sorted.filter((i) =>
    i.penalties.some((p) => p.reason.toLowerCase().includes("currency")),
  );
  const dungeonTargets = sorted.filter(
    (i) =>
      i.source.toLowerCase().includes("arena") ||
      i.source.toLowerCase().includes("altar") ||
      i.id.startsWith("dungeon"),
  );
  const raidTargets = sorted.filter((i) => i.source.includes("Venomous"));
  const crafting = sorted.filter((i) => i.id.startsWith("craft"));
  const vaultSupport = sorted.filter((i) => i.id.startsWith("vault"));

  return {
    mode,
    topUpgrades: sorted.slice(0, 6),
    quickWins,
    longTerm: sorted.filter((i) => i.effort !== "low").slice(0, 4),
    worthUpgrading,
    notWorthCurrency,
    dungeonTargets,
    raidTargets,
    crafting,
    vaultSupport,
    missingEnchants: sorted.filter((i) => i.id.startsWith("enchant")),
    missingSockets: sorted.filter((i) => i.id.startsWith("socket")),
    tier: {
      pieces: character.tierPieces,
      nextBreakpoint: 4,
      note: `Bark of the Enigmatic Dreamwatcher — ${character.tierPieces}/4 equipped (official S2 set name). 4-piece is the next breakpoint; 2-piece is active.`,
    },
    ownedAlternatives: sorted.filter((i) => i.source.startsWith("Owned")),
    slotCompare: character.equipped.map((current) => ({
      slot: current.slot,
      current,
      notes: `${current.track} ${current.rank}/${current.maxRank} · ${current.itemLevel} ilvl · ${current.enchanted ? "enchanted" : "NO ENCHANT"}`,
    })),
  };
}

export function secondaryWeightsForSpec(
  spec: string,
): { stat: string; weight: number; evidence: string }[] {
  if (spec === "Balance") {
    return [
      { stat: "haste", weight: 1, evidence: "LOW-CONFIDENCE HEURISTIC — not a sim" },
      { stat: "mastery", weight: 0.92, evidence: "LOW-CONFIDENCE HEURISTIC — not a sim" },
      { stat: "crit", weight: 0.84, evidence: "LOW-CONFIDENCE HEURISTIC — not a sim" },
      { stat: "versatility", weight: 0.76, evidence: "LOW-CONFIDENCE HEURISTIC — not a sim" },
    ];
  }
  return [
    { stat: "primary", weight: 1, evidence: "LOW-CONFIDENCE HEURISTIC" },
    { stat: "haste", weight: 0.85, evidence: "LOW-CONFIDENCE HEURISTIC" },
    { stat: "mastery", weight: 0.8, evidence: "LOW-CONFIDENCE HEURISTIC" },
    { stat: "crit", weight: 0.8, evidence: "LOW-CONFIDENCE HEURISTIC" },
    { stat: "versatility", weight: 0.75, evidence: "LOW-CONFIDENCE HEURISTIC" },
  ];
}
