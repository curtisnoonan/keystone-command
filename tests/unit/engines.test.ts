import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createDemoCharacter } from "../../src/lib/demo/fixture.ts";
import { buildGearIntel } from "../../src/lib/recommendations/gear.ts";
import { MODE_WEIGHTS } from "../../src/lib/recommendations/scoring.ts";
import { buildWeeklyPlan } from "../../src/lib/progression/weekly.ts";
import { buildMythicPlus } from "../../src/lib/progression/mythic-plus.ts";
import { buildPugNavigator } from "../../src/lib/progression/pug.ts";
import { emptyCharacterFromProfile } from "../../src/lib/providers/normalization/character.ts";

describe("gear weights", () => {
  it("changing weights changes ranking when the fixture supports it", () => {
    const c = createDemoCharacter();
    const balanced = buildGearIntel(c, "balanced", MODE_WEIGHTS.balanced);
    const max = buildGearIntel(c, "maximum-performance", MODE_WEIGHTS["maximum-performance"]);
    const a = balanced.topUpgrades.map((x) => x.id).join(",");
    const b = max.topUpgrades.map((x) => x.id).join(",");
    assert.ok(balanced.topUpgrades.length > 0);
    assert.ok(max.topUpgrades.length > 0);
    assert.notEqual(a, b);
  });
  it("owned upgrades exist for the demo fixture", () => {
    const g = buildGearIntel(createDemoCharacter(), "balanced");
    assert.ok(
      g.quickWins.length +
        g.ownedAlternatives.length +
        g.missingSockets.length +
        g.missingEnchants.length >
        0,
    );
  });
});

describe("weekly hours and checklist", () => {
  it("recalculates completion when objectives are marked done", () => {
    const c = createDemoCharacter();
    const gear = buildGearIntel(c, "balanced");
    const mp = buildMythicPlus(c, "balanced");
    const open = buildWeeklyPlan(
      c,
      gear,
      mp.options[0]!,
      "balanced",
      new Date("2026-08-24T16:00:00Z"),
      undefined,
      [],
      8,
    );
    const done = buildWeeklyPlan(
      c,
      gear,
      mp.options[0]!,
      "balanced",
      new Date("2026-08-24T16:00:00Z"),
      undefined,
      open.objectives.map((o) => o.id),
      8,
    );
    assert.ok(open.completionPercent < 100);
    assert.equal(done.completionPercent, 100);
    const casual = buildWeeklyPlan(
      c,
      gear,
      mp.options[0]!,
      "balanced",
      undefined,
      undefined,
      [],
      3,
    );
    assert.equal(casual.intensity, "Casual");
  });
});

describe("pug tracker records", () => {
  it("returns supplied applications without inventing outcomes", () => {
    const c = createDemoCharacter();
    const rows = [
      {
        id: "user-1",
        target: "+7 test",
        role: "ranged",
        appliedAt: "2026-08-24T16:00:00Z",
        outcome: "pending" as const,
        notes: "manual",
      },
    ];
    const pug = buildPugNavigator(c, rows);
    assert.equal(pug.applications[0]?.id, "user-1");
    assert.equal(pug.estimate.label.includes("not a guarantee"), true);
  });
});

describe("empty live character engines", () => {
  it("do not throw when dungeon history is missing", () => {
    const c = emptyCharacterFromProfile(
      {
        id: 1,
        name: "Kaelen",
        realm: { slug: "area-52", name: "Area 52" },
        character_class: { name: "Mage", id: 8 },
        level: 80,
      },
      "us",
    );
    const mp = buildMythicPlus(c, "balanced");
    assert.equal(mp.options.length, 7);
    const pug = buildPugNavigator(c, []);
    assert.ok(pug.searchPlan.recommended);
  });
});
