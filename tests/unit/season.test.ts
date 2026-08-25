import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { validateSeasonManifest } from "../../src/lib/season/validate.ts";
import { slugify } from "../../src/lib/providers/blizzard/slug.ts";
import {
  checksumOf,
  parseAddonPayload,
  buildAddonPlanPayload,
} from "../../src/lib/addon-import/payload.ts";
import { createDemoCharacter } from "../../src/lib/demo/fixture.ts";
import { buildGearIntel } from "../../src/lib/recommendations/gear.ts";
import { buildMythicPlus } from "../../src/lib/progression/mythic-plus.ts";
import { resetCountdown } from "../../src/lib/progression/weekly.ts";
import { parseReportReference } from "../../src/lib/providers/warcraftlogs/report-ref.ts";
import { combineScore } from "../../src/lib/recommendations/scoring.ts";

describe("season manifest", () => {
  it("validates the checked-in midnight season 2 file", () => {
    const raw = JSON.parse(
      readFileSync(new URL("../../data/seasons/midnight-season-2.json", import.meta.url), "utf8"),
    );
    assert.deepEqual(validateSeasonManifest(raw), []);
  });
  it("orders milestones", () => {
    const raw = JSON.parse(
      readFileSync(new URL("../../data/seasons/midnight-season-2.json", import.meta.url), "utf8"),
    );
    const numbered = raw.milestones.filter(
      (m: { rating: number | null }) => typeof m.rating === "number",
    );
    const next = numbered.find((m: { rating: number }) => m.rating > 1800);
    assert.equal(next.rating, 2000);
  });
});

describe("realm slug", () => {
  it("handles unicode apostrophes", () => {
    assert.equal(slugify("Zul’jin"), "zuljin");
    assert.equal(slugify("Area 52"), "area-52");
  });
});

describe("addon payload", () => {
  it("round-trips checksum", () => {
    const raw = buildAddonPlanPayload({
      region: "us",
      realm: "Emberwake",
      character: "Nyxara",
      actions: ["a"],
      dungeons: ["voidscar-arena"],
      bosses: ["sszorak"],
    });
    const parsed = parseAddonPayload(raw);
    assert.equal(parsed.ok, true);
  });
  it("rejects lua", () => {
    const parsed = parseAddonPayload('{"schemaVersion":1, function() end}');
    assert.equal(parsed.ok, false);
  });
  it("rejects tamper", () => {
    const raw = buildAddonPlanPayload({
      region: "us",
      realm: "x",
      character: "y",
      actions: [],
      dungeons: [],
      bosses: [],
    });
    const parsed = parseAddonPayload(raw.replace("us", "eu"));
    assert.equal(parsed.ok, false);
  });
  it("checksum is stable", () => {
    assert.equal(checksumOf("abc").length, 8);
  });
});

describe("engines", () => {
  const c = createDemoCharacter();
  it("demo character is synthetic and consistent", () => {
    assert.equal(c.identity.synthetic, true);
    assert.equal(c.equipped.length, 16);
    assert.ok(c.mythicPlusRating > 1500);
    assert.ok(c.missingEnchantSlots.includes("feet"));
  });
  it("gear engine ranks owned upgrades", () => {
    const g = buildGearIntel(c, "balanced");
    assert.ok(g.topUpgrades.length > 0);
    assert.ok(g.quickWins.length > 0);
    assert.equal(g.tier.pieces, 2);
  });
  it("next key engine has seven labeled options", () => {
    const mp = buildMythicPlus(c, "balanced");
    assert.equal(mp.options.length, 7);
    assert.ok(mp.options[0]?.qualitative);
  });
  it("reset countdown is non-negative", () => {
    const r = resetCountdown(new Date("2026-08-24T16:00:00Z"));
    assert.ok(r.ms >= 0);
  });
  it("score components stay in range", () => {
    const s = combineScore(
      [{ key: "power", label: "p", raw: 50, weight: 1 }],
      [{ reason: "x", amount: 5 }],
    );
    assert.ok(s.total <= 100);
  });
});

describe("warcraft logs SSRF guard", () => {
  it("accepts report codes and urls only", () => {
    assert.equal(
      parseReportReference("https://www.warcraftlogs.com/reports/AbCdEfGh1234").code,
      "AbCdEfGh1234",
    );
    assert.equal("error" in parseReportReference("http://169.254.169.254/latest"), true);
  });
});
