import assert from "node:assert/strict";
import { describe, it, beforeEach, afterEach } from "node:test";
import {
  encryptSecret,
  decryptSecret,
  safeEqual,
} from "../../src/lib/providers/oauth/crypto.server.ts";
import {
  createOAuthState,
  consumeOAuthState,
  __resetOAuthStatesForTests,
} from "../../src/lib/providers/oauth/state.server.ts";
import {
  startBattleNetOAuth,
  exchangeBattleNetCode,
} from "../../src/lib/providers/blizzard/oauth.server.ts";
import { startWarcraftLogsOAuth } from "../../src/lib/providers/warcraftlogs/oauth.server.ts";

describe("oauth crypto", () => {
  const UNIT_ENCRYPTION_KEY = [
    "unit",
    "test",
    "encryption",
    "key",
    "not",
    "a",
    "real",
    "secret",
  ].join("-");
  const prev = process.env.DATA_ENCRYPTION_KEY;
  beforeEach(() => {
    process.env.DATA_ENCRYPTION_KEY = UNIT_ENCRYPTION_KEY;
  });
  afterEach(() => {
    if (prev === undefined) delete process.env.DATA_ENCRYPTION_KEY;
    else process.env.DATA_ENCRYPTION_KEY = prev;
  });
  it("round-trips", () => {
    const packed = encryptSecret("hello-token");
    assert.equal(packed.keyVersion, "v1");
    assert.equal(decryptSecret(packed.ciphertext), "hello-token");
  });
  it("rejects tampering", () => {
    const packed = encryptSecret("hello-token");
    const buf = Buffer.from(packed.ciphertext, "base64");
    buf[30] = buf[30] ^ 0xff;
    assert.throws(() => decryptSecret(buf.toString("base64")));
  });
  it("timing-safe equal", () => {
    assert.equal(safeEqual("abc", "abc"), true);
    assert.equal(safeEqual("abc", "abd"), false);
    assert.equal(safeEqual("abc", "ab"), false);
  });
});

describe("oauth state", () => {
  beforeEach(() => __resetOAuthStatesForTests());
  it("consumes a matching state once", () => {
    const rec = createOAuthState({
      provider: "blizzard",
      redirectUri: "http://127.0.0.1:8080/api/oauth/blizzard/callback",
    });
    const ok = consumeOAuthState(rec.state, "blizzard");
    assert.equal(ok.ok, true);
    const again = consumeOAuthState(rec.state, "blizzard");
    assert.equal(again.ok, false);
  });
  it("rejects provider mismatch and missing state", () => {
    const rec = createOAuthState({ provider: "blizzard", redirectUri: "http://127.0.0.1:8080/x" });
    const mismatch = consumeOAuthState(rec.state, "warcraftlogs");
    assert.equal(mismatch.ok, false);
    assert.equal(consumeOAuthState(null, "blizzard").ok, false);
  });
});

describe("oauth start stays disabled without isolation", () => {
  it("Battle.net start returns activation_required", () => {
    const result = startBattleNetOAuth({});
    assert.equal(result.status, "activation_required");
  });
  it("Warcraft Logs start returns activation_required", () => {
    const result = startWarcraftLogsOAuth({});
    assert.equal(result.status, "activation_required");
  });
  it("exchange without isolation does not call the provider", async () => {
    const result = await exchangeBattleNetCode({ code: "abc", state: "nope" });
    assert.equal(result.status, "activation_required");
  });
});
