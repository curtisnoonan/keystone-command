import { createFileRoute, Navigate } from "@tanstack/react-router";
import { hydrateCommandStore, useCommandStore } from "@/lib/store/command-store";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/demo")({ component: DemoEntry });

function DemoEntry() {
  const enterDemo = useCommandStore((s) => s.enterDemo);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    void hydrateCommandStore().then(() => {
      enterDemo();
      setReady(true);
    });
  }, [enterDemo]);
  if (!ready)
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="font-display text-3xl">Entering labeled demo</h1>
        <p role="status">Loading the synthetic demo snapshot.</p>
      </main>
    );
  return <Navigate to="/app" />;
}
