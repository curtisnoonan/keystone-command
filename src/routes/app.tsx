import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/app-shell";
import { useCommandStore } from "@/lib/store/command-store";

export const Route = createFileRoute("/app")({ component: AppLayout });

function AppLayout() {
  const mode = useCommandStore((s) => s.operatingMode);
  return (
    <AppShell mode={mode}>
      <Outlet />
    </AppShell>
  );
}
