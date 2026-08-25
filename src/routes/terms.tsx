import { createFileRoute } from "@tanstack/react-router";
import { LegalLayout } from "@/components/layout/legal";

export const Route = createFileRoute("/terms")({ component: Page });

function Page() {
  return (
    <LegalLayout title="Terms">
      <p>
        This is unofficial fan software. Blizzard API-powered features remain free. The addon is
        free and source-visible.
      </p>
      <p>
        Do not use this app to automate gameplay or Group Finder applications. You remain
        responsible for complying with Blizzard’s terms.
      </p>
    </LegalLayout>
  );
}
