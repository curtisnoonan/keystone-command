import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { lookupCharacterPublic } from "../../src/lib/providers/blizzard/adapter.server.ts";
import { buildCommandEnvelope } from "../../src/lib/command-view.ts";
import { findDemoSentinels } from "../../src/lib/data-sources/sentinels.ts";
import { parseAddonPayload, buildAddonPlanPayload } from "../../src/lib/addon-import/payload.ts";

describe("armory and mode integration", () => {
  it("direct lookup without credentials does not return a demo character", async () => {
    const result = await lookupCharacterPublic({ region: "us", realm: "area-52", name: "Kaelen" });
    assert.equal(result.status, "credentials_missing");
    assert.equal("character" in result && result.character, false);
  });

  it("live-to-degraded without a snapshot never injects demo", () => {
    const live = buildCommandEnvelope({ operatingMode: "LIVE" });
    const degraded = buildCommandEnvelope({ operatingMode: "DEGRADED" });
    assert.equal(live.character, null);
    assert.equal(degraded.character, null);
    assert.equal(findDemoSentinels(live).length, 0);
    assert.equal(findDemoSentinels(degraded).length, 0);
  });

  it("addon import round-trip and rejection", () => {
    const raw = buildAddonPlanPayload({
      region: "us",
      realm: "Area 52",
      character: "Kaelen",
      actions: ["Time weakest dungeon"],
      dungeons: ["voidscar-arena"],
      bosses: ["sszorak"],
    });
    assert.equal(parseAddonPayload(raw).ok, true);
    assert.equal(parseAddonPayload(raw.replace("Kaelen", "Other")).ok, false);
    assert.equal(parseAddonPayload("not json").ok, false);
  });
});
