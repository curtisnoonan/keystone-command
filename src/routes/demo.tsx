import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useCommandStore } from "@/lib/store/command-store";
import { useEffect } from "react";

export const Route = createFileRoute("/demo")({ component: DemoEntry });

function DemoEntry() {
  const enterDemo = useCommandStore((s) => s.enterDemo);
  useEffect(() => {
    enterDemo();
  }, [enterDemo]);
  return <Navigate to="/app" />;
}
