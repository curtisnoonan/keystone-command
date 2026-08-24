import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, CardTitle } from "@/components/ui/card";
import { useCommandStore } from "@/lib/store/command-store";
import type { RecommendationMode } from "@/lib/domain/types";

export const Route = createFileRoute("/app/settings")({ component: SettingsPage });

function SettingsPage() {
  const store = useCommandStore();
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Settings</h1>
      <Card>
        <CardTitle>Recommendation mode</CardTitle>
        <label className="mt-3 block text-sm">
          Mode
          <select
            className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3"
            value={store.recommendationMode}
            onChange={(e) => store.setRecommendationMode(e.target.value as RecommendationMode)}
          >
            <option value="balanced">Balanced</option>
            <option value="maximum-performance">Maximum Performance</option>
            <option value="fastest-gearing">Fastest Gearing</option>
            <option value="mythic-plus-push">Mythic+ Push</option>
            <option value="raid-progression">Raid Progression</option>
            <option value="low-time">Low-Time</option>
          </select>
        </label>
        <label className="mt-3 block text-sm">
          Weekly hours
          <input
            type="number"
            min={1}
            max={40}
            className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3"
            value={store.weeklyHours}
            onChange={(e) => store.setWeeklyHours(Number(e.target.value))}
          />
        </label>
        <label className="mt-3 block text-sm">
          Craft cost (user-entered; no live auction data)
          <input
            className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3"
            value={store.craftCost}
            onChange={(e) => store.setCraftCost(e.target.value)}
          />
        </label>
      </Card>
      <Card>
        <CardTitle>Privacy</CardTitle>
        <p className="mt-2 text-sm text-muted">Public profiles are off by default. Analytics are off by default.</p>
        <div className="mt-3 flex gap-4 text-sm text-accent">
          <Link to="/app/data-export">Export / delete</Link>
          <Link to="/app/characters">Characters</Link>
          <Link to="/app/connections">Connections</Link>
          <Link to="/privacy">Privacy policy</Link>
        </div>
      </Card>
    </div>
  );
}
