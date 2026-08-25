import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { lookupCharacterPublic } from "../../src/lib/providers/blizzard/adapter.server.ts";
import { parseAddonPayload } from "../../src/lib/addon-import/payload.ts";
import { createDemoCharacter } from "../../src/lib/demo/fixture.ts";
import { demoCommandView } from "../../src/lib/command-view.ts";

describe("onboarding without credentials", () => {
  it("armory lookup reports credentials missing instead of mixing demo data", async () => {
    const result = await lookupCharacterPublic({ region: "us", realm: "area-52", name: "Nyxara" });
    assert.equal(result.status, "credentials_missing");
    assert.equal(result.profile, undefined);
  });
  it("demo view never uses a live player name", () => {
    const v = demoCommandView();
    assert.ok(v.character);
    assert.equal(v.character.identity.synthetic, true);
    assert.equal(v.operatingMode, "DEMO");
    assert.notEqual(v.character.identity.realm.toLowerCase(), "illidan");
  });
  it("malformed addon import is rejected", () => {
    const r = parseAddonPayload("{not json");
    assert.equal(r.ok, false);
  });
  it("demo character stays internally consistent", () => {
    const c = createDemoCharacter();
    assert.equal(
      c.raid.normal,
      c.raidKills.filter((k) => k.difficulty === "normal" && k.killed).length,
    );
  });
});
