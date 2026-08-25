import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildCommandEnvelope } from "../../src/lib/command-view.ts";
import { findDemoSentinels } from "../../src/lib/data-sources/sentinels.ts";
import { emptyCharacterFromProfile } from "../../src/lib/providers/normalization/character.ts";
import { getSeasonManifest } from "../../src/lib/season/manifest.ts";
import type { LiveSnapshot } from "../../src/lib/domain/types.ts";

function liveSnapshot(): LiveSnapshot {
  const season = getSeasonManifest();
  const character = emptyCharacterFromProfile(
    {
      id: 4242,
      name: "Kaelen",
      realm: { slug: "area-52", name: "Area 52" },
      character_class: { name: "Mage", id: 8 },
      active_spec: { name: "Fire", id: 63 },
      level: 80,
      equipped_item_level: 661,
      average_item_level: 658,
    },
    "us",
  );
  character.dungeonBests = season.dungeons.map((d) => ({
    dungeonKey: d.key,
    bestTimedLevel: 6,
    bestTimedScore: 180,
    bestUntimedLevel: 7,
    highestCompleted: 7,
    timedCount: 2,
    untimedCount: 1,
  }));
  return { character, capturedAt: "2026-08-24T12:00:00Z", providers: ["blizzard"] };
}

describe("demo/live/degraded isolation", () => {
  it("DEMO envelope contains the labeled synthetic character", () => {
    const env = buildCommandEnvelope({ operatingMode: "DEMO" });
    assert.equal(env.operatingMode, "DEMO");
    assert.equal(env.freshness, "DEMO_FIXTURE");
    assert.equal(env.character?.identity.synthetic, true);
    assert.ok(findDemoSentinels(env).includes("Nyxara Hollowsong"));
  });

  it("LIVE without a snapshot does not contain demo sentinels", () => {
    const env = buildCommandEnvelope({ operatingMode: "LIVE", liveSnapshot: null });
    assert.equal(env.character, null);
    assert.equal(findDemoSentinels(env).length, 0);
  });

  it("LIVE with a real snapshot does not contain demo sentinels", () => {
    const env = buildCommandEnvelope({ operatingMode: "LIVE", liveSnapshot: liveSnapshot() });
    assert.equal(env.character?.identity.name, "Kaelen");
    assert.equal(env.character?.identity.synthetic, false);
    assert.equal(findDemoSentinels(env).length, 0);
  });

  it("DEGRADED without a snapshot does not fall back to demo", () => {
    const env = buildCommandEnvelope({ operatingMode: "DEGRADED", liveSnapshot: null });
    assert.equal(env.character, null);
    assert.equal(env.freshness, "UNAVAILABLE");
    assert.equal(findDemoSentinels(env).length, 0);
  });

  it("DEGRADED with a live snapshot stays sentinel-free", () => {
    const env = buildCommandEnvelope({ operatingMode: "DEGRADED", liveSnapshot: liveSnapshot() });
    assert.equal(env.operatingMode, "DEGRADED");
    assert.equal(env.character?.identity.name, "Kaelen");
    assert.equal(findDemoSentinels(env).length, 0);
  });

  it("ACTIVATION_REQUIRED and ERROR stay empty", () => {
    for (const operatingMode of ["ACTIVATION_REQUIRED", "LOADING", "ERROR"] as const) {
      const env = buildCommandEnvelope({ operatingMode });
      assert.equal(env.character, null);
      assert.equal(env.engines, null);
      assert.equal(findDemoSentinels(env).length, 0);
    }
  });
});
