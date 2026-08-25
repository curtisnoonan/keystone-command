import type { RecommendationMode, ScoreComponent, ScoreWeights } from "@/lib/domain/types";

export const MODE_WEIGHTS: Record<RecommendationMode, ScoreWeights> = {
  balanced: {
    power: 0.22,
    confidence: 0.1,
    feasibility: 0.14,
    time: 0.1,
    mythic: 0.1,
    raid: 0.1,
    survivability: 0.06,
    currency: 0.08,
    milestone: 0.06,
    lockout: 0.04,
  },
  "maximum-performance": {
    power: 0.4,
    confidence: 0.12,
    feasibility: 0.08,
    time: 0.04,
    mythic: 0.08,
    raid: 0.08,
    survivability: 0.08,
    currency: 0.04,
    milestone: 0.04,
    lockout: 0.04,
  },
  "fastest-gearing": {
    power: 0.14,
    confidence: 0.06,
    feasibility: 0.22,
    time: 0.18,
    mythic: 0.08,
    raid: 0.08,
    survivability: 0.04,
    currency: 0.1,
    milestone: 0.06,
    lockout: 0.04,
  },
  "mythic-plus-push": {
    power: 0.2,
    confidence: 0.08,
    feasibility: 0.1,
    time: 0.08,
    mythic: 0.24,
    raid: 0.04,
    survivability: 0.08,
    currency: 0.06,
    milestone: 0.08,
    lockout: 0.04,
  },
  "raid-progression": {
    power: 0.2,
    confidence: 0.08,
    feasibility: 0.1,
    time: 0.08,
    mythic: 0.04,
    raid: 0.24,
    survivability: 0.1,
    currency: 0.06,
    milestone: 0.06,
    lockout: 0.04,
  },
  "low-time": {
    power: 0.12,
    confidence: 0.08,
    feasibility: 0.16,
    time: 0.28,
    mythic: 0.08,
    raid: 0.08,
    survivability: 0.04,
    currency: 0.08,
    milestone: 0.04,
    lockout: 0.04,
  },
};

export function resolveWeights(
  mode: RecommendationMode,
  override?: Partial<ScoreWeights>,
): ScoreWeights {
  return { ...MODE_WEIGHTS[mode], ...override };
}

export function combineScore(
  parts: Omit<ScoreComponent, "contribution">[],
  penalties: { reason: string; amount: number }[],
): { total: number; components: ScoreComponent[] } {
  const components = parts.map((p) => ({
    ...p,
    contribution: p.raw * p.weight,
  }));
  const penalty = penalties.reduce((s, p) => s + p.amount, 0);
  const total = Math.max(
    0,
    Math.min(100, components.reduce((s, c) => s + c.contribution, 0) - penalty),
  );
  return { total: Math.round(total * 10) / 10, components };
}

export const COMPONENT_LABELS: Record<string, string> = {
  power: "Estimated player-power gain",
  confidence: "Evidence confidence",
  feasibility: "Acquisition feasibility",
  time: "Expected time",
  mythic: "Mythic+ relevance",
  raid: "Raid relevance",
  survivability: "Survivability",
  currency: "Currency efficiency",
  milestone: "Milestone contribution",
  lockout: "Lockout availability",
};
