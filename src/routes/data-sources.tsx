import { createFileRoute } from "@tanstack/react-router";
import { LegalLayout } from "@/components/layout/legal";

export const Route = createFileRoute("/data-sources")({ component: Page });

function Page() {
  return (
    <LegalLayout title="Data sources">
      <p>Battle.net / WoW Profile and Game Data APIs — character identity and equipped gear.</p>
      <p>Raider.IO developer API — scores, rankings, run history. Link-back required.</p>
      <p>Warcraft Logs API v2 GraphQL — reports, parses, rateLimitData. No v1. No scraping.</p>
      <p>Addon import — bags, vault, keystone, lockouts when the client API exposes them.</p>
      <p>
        Season names, raid, and dungeon pool verified from official Blizzard news (18 Aug 2026) plus
        Raider.IO static data.
      </p>
    </LegalLayout>
  );
}
