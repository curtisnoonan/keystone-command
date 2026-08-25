import type {
  EquippedItem,
  GearCandidate,
  NormalizedCharacter,
  RecommendationMode,
  ScoreWeights,
  Slot,
} from "@/lib/domain/types";
import { combineScore, resolveWeights } from "./scoring";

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
    weights: ScoreWeights;
  },
): GearCandidate {
  const scored = combineScore(
    partial.components.map((c) => ({
      key: c.key,
      label: c.key,
      raw: c.raw,
      weight: partial.weights[c.key as keyof ScoreWeights] ?? 0,
    })),
    partial.penalties ?? [],
  );
  const { mode: _mode, weights: _weights, ...rest } = partial;
  void _mode;
  void _weights;
  return {
    ...rest,
    penalties: partial.penalties ?? [],
    score: scored.total,
    components: scored.components,
  };
}

const BASE_COMPONENTS = {
  power: 40,
  confidence: 60,
  feasibility: 70,
  time: 70,
  mythic: 50,
  raid: 50,
  survivability: 25,
  currency: 60,
  milestone: 20,
  lockout: 90,
};

export function buildGearIntel(
  character: NormalizedCharacter,
  mode: RecommendationMode = "balanced",
  weightOverride?: Partial<ScoreWeights>,
): GearIntel {
  const weights = resolveWeights(mode, weightOverride);
  const bySlot = new Map(character.equipped.map((i) => [i.slot, i]));
  const items: GearCandidate[] = [];
  const pack = (raw: Record<string, number>) =>
    Object.entries({ ...BASE_COMPONENTS, ...raw }).map(([key, value]) => ({ key, raw: value }));

  for (const slot of character.missingSocketSlots) {
    const current = bySlot.get(slot);
    items.push(
      candidate({
        mode,
        weights,
        id: `socket-${slot}`,
        slot,
        current,
        candidateName: `Socket ${current?.name ?? slot}`,
        candidateItemId: current?.itemId ?? 0,
        candidateIlvl: current?.itemLevel ?? character.itemLevel,
        source: "Owned — socket action",
        track: current?.track ?? "champion",
        estimatedGain: "One secondary socket (deterministic, no sim)",
        evidenceTier: "B",
        simulationState: "estimated",
        confidence: 0.7,
        effort: "low",
        pugFeasibility: "easy",
        lockoutState: "available",
        currencyCost: null,
        dropRateLabel: "Drop rate not reliably available",
        why: `Empty ${slot} socket is a free secondary that does not require a key or raid lockout.`,
        nextStep: `Socket ${current?.name ?? slot} before the next timed key.`,
        components: pack({
          power: 38,
          confidence: 80,
          feasibility: 95,
          time: 92,
          currency: 70,
          lockout: 100,
        }),
      }),
    );
  }

  for (const slot of character.missingEnchantSlots) {
    const current = bySlot.get(slot);
    items.push(
      candidate({
        mode,
        weights,
        id: `enchant-${slot}`,
        slot,
        current,
        candidateName: `Enchant ${current?.name ?? slot}`,
        candidateItemId: current?.itemId ?? 0,
        candidateIlvl: current?.itemLevel ?? character.itemLevel,
        source: "Owned — missing enchant",
        track: current?.track ?? "champion",
        estimatedGain: "Missing enchant (heuristic — no sim)",
        evidenceTier: "B",
        simulationState: "estimated",
        confidence: 0.66,
        effort: "low",
        pugFeasibility: "easy",
        lockoutState: "available",
        dropRateLabel: "Drop rate not reliably available",
        why: `Unenchanted ${slot} is a PUG-visible readiness gap.`,
        nextStep: `Enchant ${current?.name ?? slot} or swap an already-enchanted owned piece.`,
        components: pack({
          power: 28,
          confidence: 74,
          feasibility: 96,
          time: 94,
          currency: 80,
          lockout: 100,
        }),
      }),
    );
  }

  for (const bag of character.inventory.filter((i) => i.location === "bag")) {
    const current = bySlot.get(bag.slot);
    if (!current || bag.itemLevel <= current.itemLevel) continue;
    items.push(
      candidate({
        mode,
        weights,
        id: `equip-bag-${bag.slot}-${bag.itemId}`,
        slot: bag.slot,
        current,
        candidateName: bag.name,
        candidateItemId: bag.itemId,
        candidateIlvl: bag.itemLevel,
        source: "Owned — bags",
        track: bag.track,
        estimatedGain: `+${ilvlDelta(current.itemLevel, bag.itemLevel)} item level on ${bag.slot}`,
        evidenceTier: "B",
        simulationState: "estimated",
        confidence: 0.8,
        effort: "low",
        pugFeasibility: "easy",
        lockoutState: "available",
        dropRateLabel: "Already owned",
        why: "Owned bag piece is higher item level and costs no crest.",
        nextStep: `Equip ${bag.name} from bags.`,
        components: pack({
          power: 20 + ilvlDelta(current.itemLevel, bag.itemLevel) * 4,
          confidence: 86,
          feasibility: 98,
          time: 98,
          currency: 100,
          lockout: 100,
        }),
      }),
    );
  }

  if (character.identity.synthetic) {
    items.push(
      candidate({
        mode,
        weights,
        id: "upgrade-neck",
        slot: "neck",
        current: bySlot.get("neck"),
        candidateName: `${bySlot.get("neck")?.name ?? "Neck"} Champion rank`,
        candidateItemId: bySlot.get("neck")?.itemId ?? 0,
        candidateIlvl: (bySlot.get("neck")?.itemLevel ?? 298) + 3,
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
        nextStep: "Hold Champion crests unless Hero-track slots are already complete.",
        penalties: [{ reason: "Currency could serve a Hero-track slot first", amount: 12 }],
        components: pack({ power: 22, confidence: 55, feasibility: 80, currency: 35 }),
      }),
      candidate({
        mode,
        weights,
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
        components: pack({ power: 70, mythic: 88, milestone: 75, feasibility: 55 }),
      }),
      candidate({
        mode,
        weights,
        id: "raid-heroic-nekzali-trinket",
        slot: "trinket2",
        current: bySlot.get("trinket2"),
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
        why: "LOW-CONFIDENCE HEURISTIC without a sim.",
        nextStep: "Join a Heroic Nek'zali PUG after Normal lockout clears, or list your own.",
        components: pack({ power: 64, confidence: 40, raid: 90, mythic: 30 }),
      }),
      candidate({
        mode,
        weights,
        id: "raid-normal-sszorak",
        slot: "chest",
        current: bySlot.get("chest"),
        candidateName: "Serpent-Warren Starplate",
        candidateItemId: 910302,
        candidateIlvl: 305,
        source: "The Venomous Abyss — Sszorak",
        difficultyOrKey: "Normal",
        track: "hero",
        estimatedGain: "Chest track upgrade",
        evidenceTier: "D",
        simulationState: "none",
        confidence: 0.42,
        effort: "medium",
        pugFeasibility: "easy",
        lockoutState: "available",
        dropRateLabel: "Drop rate not reliably available",
        why: "Sszorak is the next un-killed Normal boss in encounter order after the current 4/8.",
        nextStep: "PUG Normal from Vashnik onward; Sszorak is the first fresh boss this lockout.",
        components: pack({ power: 48, raid: 85, feasibility: 70 }),
      }),
      candidate({
        mode,
        weights,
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
        components: pack({ power: 58, confidence: 30, feasibility: 40, currency: 25 }),
      }),
    );
  }

  if (character.vault.importedChoices.length) {
    items.push(
      candidate({
        mode,
        weights,
        id: "vault-imported",
        slot: "mainhand",
        current: bySlot.get("mainhand"),
        candidateName: character.vault.importedChoices[0]?.label ?? "Vault choice",
        candidateItemId: 0,
        candidateIlvl: character.itemLevel,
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
        nextStep: "Keep the imported vault row that matches the weakest equipped slot.",
        components: pack({ power: 36, feasibility: 88, currency: 90 }),
      }),
    );
  }

  const sorted = [...items].sort((a, b) => b.score - a.score);
  return {
    mode,
    topUpgrades: sorted.slice(0, 6),
    quickWins: sorted.filter((i) => i.effort === "low").slice(0, 4),
    longTerm: sorted.filter((i) => i.effort !== "low").slice(0, 4),
    worthUpgrading: sorted.filter((i) => i.id.startsWith("upgrade")),
    notWorthCurrency: sorted.filter((i) =>
      i.penalties.some((p) => p.reason.toLowerCase().includes("currency")),
    ),
    dungeonTargets: sorted.filter(
      (i) => i.id.startsWith("dungeon") || /arena|altar/i.test(i.source),
    ),
    raidTargets: sorted.filter((i) => /Venomous|raid-/i.test(i.source + i.id)),
    crafting: sorted.filter((i) => i.id.startsWith("craft")),
    vaultSupport: sorted.filter((i) => i.id.startsWith("vault")),
    missingEnchants: sorted.filter((i) => i.id.startsWith("enchant")),
    missingSockets: sorted.filter((i) => i.id.startsWith("socket")),
    tier: {
      pieces: character.tierPieces,
      nextBreakpoint: 4,
      note: character.identity.synthetic
        ? `Bark of the Enigmatic Dreamwatcher — ${character.tierPieces}/4 equipped (official S2 set name). 4-piece is the next breakpoint; 2-piece is active.`
        : `${character.tierPieces}/4 tier pieces equipped. Next breakpoint is 4-piece.`,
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
