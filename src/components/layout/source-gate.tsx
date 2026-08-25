import type { CommandEnvelope } from "@/lib/data-sources/envelope";
import type { NormalizedCharacter } from "@/lib/domain/types";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export type ReadyEnvelope = CommandEnvelope & {
  character: NormalizedCharacter;
  engines: NonNullable<CommandEnvelope["engines"]>;
};

export function ActivationPanel({ envelope }: { envelope: CommandEnvelope }) {
  return (
    <Card role="status" className="max-w-2xl">
      <p className="text-xs uppercase tracking-[0.18em] text-accent">
        {envelope.freshness.replaceAll("_", " ")}
      </p>
      <h1 className="mt-2 font-display text-lg font-medium tracking-tight">
        {envelope.sourceType === "error" ? "Command view error" : "Activation required"}
      </h1>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted">
        {envelope.limitations.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link to="/demo" className={buttonVariants()}>
          Enter interactive demo
        </Link>
        <Link to="/app/characters" className={buttonVariants({ variant: "secondary" })}>
          Connect a real character
        </Link>
      </div>
    </Card>
  );
}

export function SourceGate({
  envelope,
  children,
}: {
  envelope: CommandEnvelope;
  children: (ready: ReadyEnvelope) => ReactNode;
}) {
  if (!envelope.character || !envelope.engines) {
    return <ActivationPanel envelope={envelope} />;
  }
  return <>{children(envelope as ReadyEnvelope)}</>;
}
