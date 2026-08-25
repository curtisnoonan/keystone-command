import { createFileRoute } from "@tanstack/react-router";
import { LegalLayout } from "@/components/layout/legal";

export const Route = createFileRoute("/methodology")({ component: Page });

function Page() {
  return (
    <LegalLayout title="Methodology">
      <p>Tier A — actual simulation only when a sim ran or a validated result was imported.</p>
      <p>Tier B — character-specific deterministic estimates (ilvl, sockets, enchants, tracks).</p>
      <p>Tier C — observational Warcraft Logs evidence with sample size and bias warnings.</p>
      <p>Tier D — labeled LOW-CONFIDENCE HEURISTIC.</p>
      <p>
        Drop rates are never invented. Rating gains are qualitative unless a verified formula is
        implemented.
      </p>
    </LegalLayout>
  );
}
