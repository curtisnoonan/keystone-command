import { createFileRoute } from "@tanstack/react-router";
import { LegalLayout } from "@/components/layout/legal";
import { useQuery } from "@tanstack/react-query";

export const Route = createFileRoute("/status")({ component: Page });

function Page() {
  const q = useQuery({
    queryKey: ["health"],
    queryFn: async () => {
      const res = await fetch("/api/health", { credentials: "same-origin" });
      return res.json();
    },
  });
  return (
    <LegalLayout title="Status">
      <p>Deployment track: PUBLISHED_DEMO_PLUS_EXPORTED_FULL_STACK</p>
      <p>Published experience is DEMO until live credentials are activated on a secure backend.</p>
      <pre className="overflow-x-auto rounded-md border border-border bg-bg-elevated p-4 text-xs text-fg">
        {JSON.stringify(q.data ?? { loading: true }, null, 2)}
      </pre>
    </LegalLayout>
  );
}
