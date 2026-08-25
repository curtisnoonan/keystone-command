import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  profileSummarySchema,
  accountProfileSchema,
} from "../../src/lib/providers/blizzard/schema.ts";
import { rioCharacterSchema } from "../../src/lib/providers/raiderio/adapter.server.ts";
import { emptyCharacterFromProfile } from "../../src/lib/providers/normalization/character.ts";
import { parseReportReference } from "../../src/lib/providers/warcraftlogs/adapter.server.ts";

const blizzardOk = JSON.parse(
  readFileSync(new URL("../fixtures/blizzard-profile-summary.json", import.meta.url), "utf8"),
);
const blizzardGuildNull = JSON.parse(
  readFileSync(new URL("../fixtures/blizzard-profile-guild-null.json", import.meta.url), "utf8"),
);
const rioOk = JSON.parse(
  readFileSync(new URL("../fixtures/raiderio-character.json", import.meta.url), "utf8"),
);
const wclRate = JSON.parse(
  readFileSync(new URL("../fixtures/wcl-rate-limit.json", import.meta.url), "utf8"),
);

describe("blizzard contracts", () => {
  it("normalizes a profile summary", () => {
    const p = profileSummarySchema.parse(blizzardOk);
    const n = emptyCharacterFromProfile(p, "us");
    assert.equal(n.identity.name, "Nyxara");
    assert.equal(n.identity.synthetic, false);
  });
  it("allows a null guild", () => {
    const p = profileSummarySchema.parse(blizzardGuildNull);
    assert.equal(p.guild, null);
  });
  it("account profile optional characters", () => {
    const parsed = accountProfileSchema.parse({ wow_accounts: [{ characters: [] }] });
    assert.equal(parsed.wow_accounts?.[0]?.characters?.length, 0);
  });
});

describe("raiderio contracts", () => {
  it("parses character payload", () => {
    const p = rioCharacterSchema.parse(rioOk);
    assert.equal(p.profile_url.startsWith("https://raider.io/"), true);
  });
  it("missing optional runs", () => {
    const p = rioCharacterSchema.parse({
      name: "x",
      class: "Druid",
      region: "us",
      realm: "area-52",
      profile_url: "https://raider.io/characters/us/area-52/x",
    });
    assert.equal(p.mythic_plus_best_runs, undefined);
  });
});

describe("warcraft logs contracts", () => {
  it("reads dynamic rate limit fields", () => {
    assert.equal(typeof wclRate.limitPerHour, "number");
    assert.equal(typeof wclRate.pointsSpentThisHour, "number");
  });
  it("rejects arbitrary urls", () => {
    const r = parseReportReference("https://evil.example/reports/abc");
    assert.equal("error" in r, true);
  });
});
