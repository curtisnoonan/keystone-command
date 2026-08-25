import { createFileRoute } from "@tanstack/react-router";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SourceGate } from "@/components/layout/source-gate";
import { useCommandStore } from "@/lib/store/command-store";
import type { CommandEnvelope } from "@/lib/data-sources/envelope";
import type {
  EvidenceTier,
  GearCandidate,
  NormalizedCharacter,
  RecommendationMode,
  ScoreWeights,
} from "@/lib/domain/types";
import { useMemo, useState, useEffect } from "react";
export const Route = createFileRoute("/app/gear")({ component: GearPage });

const MODES: { id: RecommendationMode; label: string }[] = [
  { id: "balanced", label: "Balanced" },
  { id: "maximum-performance", label: "Maximum Performance" },
  { id: "fastest-gearing", label: "Fastest Gearing" },
  { id: "mythic-plus-push", label: "Mythic+ Push" },
  { id: "raid-progression", label: "Raid Progression" },
  { id: "low-time", label: "Low-Time" },
];

function GearPage() {
  const envelope = useCommandView();
  return <SourceGate envelope={envelope}>{(view) => <GearReady view={view} />}</SourceGate>;
}

function GearReady({
  view,
}: {
  view: CommandEnvelope & {
    character: NormalizedCharacter;
    engines: NonNullable<CommandEnvelope["engines"]>;
  };
}) {
  const setMode = useCommandStore((s) => s.setRecommendationMode);
  const mode = useCommandStore((s) => s.recommendationMode);
  const weights = useCommandStore((s) => s.weights);
  const setWeight = useCommandStore((s) => s.setWeight);
  const resetWeights = useCommandStore((s) => s.resetWeights);
  const [slot, setSlot] = useState("all");
  const [tier, setTier] = useState<EvidenceTier | "all">("all");
  const [source, setSource] = useState("all");
  const [confidence, setConfidence] = useState("all");
  const [evidenceOpen, setEvidenceOpen] = useState<GearCandidate | null>(null);
  const g = view.engines.gear;
  const filtered = useMemo(
    () =>
      g.topUpgrades.filter((item) => {
        if (slot !== "all" && item.slot !== slot) return false;
        if (tier !== "all" && item.evidenceTier !== tier) return false;
        if (source !== "all" && item.source !== source) return false;
        if (confidence === "high" && item.confidence < 0.7) return false;
        if (confidence === "medium" && (item.confidence < 0.4 || item.confidence >= 0.7))
          return false;
        if (confidence === "low" && item.confidence >= 0.4) return false;
        return true;
      }),
    [g.topUpgrades, slot, tier, source, confidence],
  );
  useEffect(() => {
    if (!evidenceOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setEvidenceOpen(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [evidenceOpen]);
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Gear and upgrades</h1>
      <p className="max-w-2xl text-sm text-muted">
        Evidence hierarchy: A sim, B character-specific estimate, C observational, D heuristic.
        Changing weights reorders this list. Estimates are not simulations.
      </p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Recommendation mode">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`min-h-11 rounded-full border px-3 text-sm ${mode === m.id ? "border-accent bg-accent/15 text-fg" : "border-border text-muted"}`}
          >
            {m.label}
          </button>
        ))}
      </div>
      <Card>
        <CardTitle>Scoring weights</CardTitle>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {(Object.keys(weights) as (keyof ScoreWeights)[]).map((key) => (
            <label key={key} className="text-sm capitalize">
              {key} ({weights[key].toFixed(2)})
              <input
                type="range"
                min={0}
                max={0.5}
                step={0.01}
                value={weights[key]}
                onChange={(e) => setWeight(key, Number(e.target.value))}
                className="mt-1 w-full"
              />
            </label>
          ))}
        </div>
        <Button type="button" variant="secondary" className="mt-3" onClick={resetWeights}>
          Reset to default weights
        </Button>
      </Card>
      <div className="flex flex-wrap gap-3">
        <label className="text-sm">
          Slot
          <select
            className="ml-2 min-h-11 rounded-md border border-border bg-bg px-2"
            value={slot}
            onChange={(e) => setSlot(e.target.value)}
          >
            <option value="all">All</option>
            {g.slotCompare.map((row) => (
              <option key={row.slot} value={row.slot}>
                {row.slot}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          Evidence
          <select
            className="ml-2 min-h-11 rounded-md border border-border bg-bg px-2"
            value={tier}
            onChange={(e) => setTier(e.target.value as EvidenceTier | "all")}
          >
            <option value="all">All</option>
            <option value="B">B</option>
            <option value="D">D</option>
          </select>
        </label>
        <label className="text-sm">
          Source
          <select
            className="ml-2 min-h-11 rounded-md border border-border bg-bg px-2"
            value={source}
            onChange={(e) => setSource(e.target.value)}
          >
            <option value="all">All</option>
            {[...new Set(g.topUpgrades.map((item) => item.source))].map((src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          Confidence
          <select
            className="ml-2 min-h-11 rounded-md border border-border bg-bg px-2"
            value={confidence}
            onChange={(e) => setConfidence(e.target.value)}
          >
            <option value="all">All</option>
            <option value="high">High ≥ 70%</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </label>
      </div>
      <Section title="Filtered upgrades" items={filtered} onEvidence={setEvidenceOpen} />
      <Section title="Quick wins" items={g.quickWins} onEvidence={setEvidenceOpen} />
      <Section title="Dungeon targets" items={g.dungeonTargets} onEvidence={setEvidenceOpen} />
      <Section title="Raid boss targets" items={g.raidTargets} onEvidence={setEvidenceOpen} />
      <Card>
        <CardTitle>Tier-set tracker</CardTitle>
        <p className="mt-2 text-sm text-muted">{g.tier.note}</p>
      </Card>
      {evidenceOpen ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Recommendation evidence"
        >
          <Card className="max-h-[80vh] w-[min(40rem,92vw)] overflow-auto">
            <h2 className="font-display text-2xl">{evidenceOpen.candidateName}</h2>
            <p className="mt-2 text-sm">{evidenceOpen.why}</p>
            <ul className="mt-4 space-y-1 text-sm text-muted">
              {evidenceOpen.components.map((c) => (
                <li key={c.key}>
                  {c.key}: {c.raw} × {c.weight.toFixed(2)} = {c.contribution.toFixed(1)}
                </li>
              ))}
            </ul>
            <Button type="button" className="mt-4" onClick={() => setEvidenceOpen(null)}>
              Close
            </Button>
          </Card>
        </div>
      ) : null}
    </div>
  );
}

function Section({
  title,
  items,
  onEvidence,
}: {
  title: string;
  items: GearCandidate[];
  onEvidence: (item: GearCandidate) => void;
}) {
  return (
    <section>
      <h2 className="mb-3 font-display text-2xl">{title}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-muted">Nothing in this list for the current character.</p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {items.map((item) => (
            <Card key={item.id}>
              <div className="flex items-start justify-between gap-3">
                <CardTitle className="text-base">{item.candidateName}</CardTitle>
                <Badge>Score {item.score}</Badge>
              </div>
              <p className="mt-1 text-xs text-muted">
                {item.slot} · {item.source} · {item.difficultyOrKey ?? "owned"} · Tier{" "}
                {item.evidenceTier}
              </p>
              <p className="mt-2 text-sm">{item.why}</p>
              <p className="mt-2 text-sm text-accent">{item.nextStep}</p>
              <Button
                type="button"
                variant="ghost"
                className="mt-2 px-0"
                onClick={() => onEvidence(item)}
              >
                Open evidence
              </Button>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
