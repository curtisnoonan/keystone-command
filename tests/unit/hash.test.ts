import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  assertSeasonContentHash,
  computeSeasonContentHash,
  canonicalSeasonPayload,
} from "../../src/lib/season/hash.ts";

describe("canonical season hash", () => {
  const raw = JSON.parse(
    readFileSync(new URL("../../data/seasons/midnight-season-2.json", import.meta.url), "utf8"),
  );
  it("matches the declared full SHA-256", () => {
    assert.deepEqual(assertSeasonContentHash(raw), []);
    assert.equal(raw.contentHash, computeSeasonContentHash(raw));
    assert.equal(raw.contentHash.startsWith("sha256:"), true);
    assert.equal(raw.contentHash.length, "sha256:".length + 64);
  });
  it("excludes contentHash from the canonical payload", () => {
    const canon = canonicalSeasonPayload(raw);
    assert.equal(canon.includes("contentHash"), false);
  });
  it("fails on a prefix-only or mutated hash", () => {
    assert.ok(
      assertSeasonContentHash({ ...raw, contentHash: raw.contentHash.slice(0, 20) }).length > 0,
    );
    assert.ok(assertSeasonContentHash({ ...raw, officialDisplayName: "mutated" }).length > 0);
  });
});
