import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { evaluateHealth } from "../../src/lib/server/health.ts";
import { RELEASE } from "../../src/lib/release/metadata.ts";

describe("health metadata", () => {
  it("uses release metadata instead of hardcoded 1.0.0", async () => {
    const health = await evaluateHealth();
    assert.equal(health.product, "Keystone Command");
    assert.equal(health.version, RELEASE.version);
    assert.equal(health.buildId, RELEASE.buildId);
    assert.notEqual(health.version, "1.0.0");
    assert.equal(health.components.blizzard, "UNCONFIGURED");
    assert.equal(health.components.warcraftlogs, "UNCONFIGURED");
    assert.equal(health.isolationProven, false);
    assert.equal(health.oauthLive, false);
  });
});
