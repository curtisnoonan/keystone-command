import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCommandStore } from "@/lib/store/command-store";
import type { RecommendationMode } from "@/lib/domain/types";
import { useState } from "react";

export const Route = createFileRoute("/app/settings")({ component: SettingsPage });

function SettingsPage() {
  const store = useCommandStore();
  const [saved, setSaved] = useState("");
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
            onChange={(e) => {
              store.setRecommendationMode(e.target.value as RecommendationMode);
              setSaved("Mode saved in this browser");
            }}
          >
            <option value="balanced">Balanced</option>
            <option value="maximum-performance">Maximum Performance</option>
            <option value="fastest-gearing">Fastest Gearing</option>
            <option value="mythic-plus-push">Mythic+ Push</option>
            <option value="raid-progression">Raid Progression</option>
            <option value="low-time">Low-Time</option>
          </select>
        </label>
        <label className="mt-3 block text-sm" htmlFor="weekly-hours">
          Weekly hours
          <input
            id="weekly-hours"
            type="number"
            min={1}
            max={40}
            className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3"
            value={store.weeklyHours}
            onChange={(e) => store.setWeeklyHours(Number(e.target.value))}
            onInput={(e) => store.setWeeklyHours(Number(e.currentTarget.value))}
          />
        </label>
        <label className="mt-3 block text-sm">
          Risk tolerance
          <select
            className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3"
            value={store.risk}
            onChange={(e) => store.setRisk(e.target.value as typeof store.risk)}
          >
            <option value="conservative">Conservative</option>
            <option value="standard">Standard</option>
            <option value="stretch">Stretch</option>
          </select>
        </label>
        <label className="mt-3 block text-sm">
          Time zone
          <input
            className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3"
            value={store.timezone}
            onChange={(e) => store.setTimezone(e.target.value)}
          />
        </label>
        <label className="mt-3 block text-sm">
          Locale
          <input
            className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3"
            value={store.locale}
            onChange={(e) => store.setLocale(e.target.value)}
          />
        </label>
        <label className="mt-3 block text-sm">
          Main character
          <input
            className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3"
            value={store.mainCharacter}
            onChange={(e) => store.setMainCharacter(e.target.value)}
          />
        </label>
        <label className="mt-3 block text-sm">
          Preferred specialization
          <input
            className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3"
            value={store.preferredSpec}
            onChange={(e) => store.setPreferredSpec(e.target.value)}
          />
        </label>
        <label className="mt-3 block text-sm">
          Mythic+ target
          <input
            className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3"
            value={store.mythicPlusTarget}
            onChange={(e) => store.setMythicPlusTarget(e.target.value)}
          />
        </label>
        <label className="mt-3 block text-sm">
          Raid target
          <input
            className="mt-1 min-h-11 w-full rounded-md border border-border bg-bg px-3"
            value={store.raidTarget}
            onChange={(e) => store.setRaidTarget(e.target.value)}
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
        {saved ? (
          <p className="mt-2 text-sm text-mist" role="status">
            {saved}
          </p>
        ) : null}
      </Card>
      <Card>
        <CardTitle>Privacy</CardTitle>
        <p className="mt-2 text-sm text-muted">
          Public profiles are off by default. Analytics are off by default.
        </p>
        <label className="mt-3 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={store.publicProfile}
            onChange={(e) => store.setPublicProfile(e.target.checked)}
          />
          Public profile opt-in
        </label>
        <label className="mt-3 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={store.analytics}
            onChange={(e) => store.setAnalytics(e.target.checked)}
          />
          Analytics opt-in
        </label>
        <div className="mt-3 flex gap-4 text-sm text-accent">
          <Link to="/app/data-export">Export / delete</Link>
          <Link to="/app/characters">Characters</Link>
          <Link to="/app/connections">Connections</Link>
          <Link to="/privacy">Privacy policy</Link>
        </div>
      </Card>
      <Card>
        <CardTitle>Demo reset</CardTitle>
        <p className="mt-2 text-sm text-muted">
          Clears this browser's demo persistence. It is not live account deletion.
        </p>
        <Button
          type="button"
          variant="secondary"
          className="mt-3"
          onClick={() => {
            store.resetDemo();
            setSaved("Demo state reset");
          }}
        >
          Reset demo state
        </Button>
      </Card>
    </div>
  );
}
