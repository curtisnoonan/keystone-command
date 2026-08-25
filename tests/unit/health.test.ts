import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { evaluateHealth } from "../../src/lib/server/health.ts";
import { RELEASE } from "../../src/lib/release/metadata.ts";

const origFetch = globalThis.fetch;
globalThis.fetch = (async (input: RequestInfo | URL) => {
  const url = String(input);
  if (url.includes("raider.io")) {
    return new Response(JSON.stringify({ seasons: [{ slug: "season-mn-2", name: "Season 2" }] }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  }
  return origFetch(input);
}) as typeof fetch;

after(() => {
  globalThis.fetch = origFetch;
});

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
    assert.equal(health.components.raiderio, "HEALTHY");
  });
});
