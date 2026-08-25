import { createFileRoute } from "@tanstack/react-router";
import { LegalLayout } from "@/components/layout/legal";

export const Route = createFileRoute("/privacy")({ component: Page });

function Page() {
  return (
    <LegalLayout title="Privacy">
      <p>Provider tokens are never stored in localStorage, IndexedDB, or URL parameters.</p>
      <p>Public profiles are off. Analytics are off. Character names are not sent to analytics.</p>
      <p>
        You can export and delete local demo state from the app. Signed-in account deletion is
        scoped to the authenticated user on the server.
      </p>
      <p>Retention: live tokens last until expiry or revocation. Demo data is browser-local.</p>
    </LegalLayout>
  );
}
