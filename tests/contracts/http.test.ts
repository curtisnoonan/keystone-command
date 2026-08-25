import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { z } from "zod";
import { fetchJson, redact } from "../../src/lib/providers/http.server.ts";

const schema = z.object({ ok: z.boolean() });
const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

function jsonResponse(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(typeof body === "string" ? body : JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

describe("provider http contracts", () => {
  it("parses a valid response", async () => {
    globalThis.fetch = (async () => jsonResponse(200, { ok: true })) as typeof fetch;
    const r = await fetchJson("https://example.test/ok", { schema, label: "t", attempts: 1 });
    assert.equal(r.ok, true);
    if (r.ok) assert.equal(r.data.ok, true);
  });
  it("handles malformed JSON", async () => {
    globalThis.fetch = (async () => jsonResponse(200, "{not-json")) as typeof fetch;
    const r = await fetchJson("https://example.test/bad", { schema, label: "t", attempts: 1 });
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.error, "malformed_json");
  });
  it("handles schema drift", async () => {
    globalThis.fetch = (async () => jsonResponse(200, { nope: 1 })) as typeof fetch;
    const r = await fetchJson("https://example.test/drift", { schema, label: "t", attempts: 1 });
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.error, "schema_mismatch");
  });
  it("maps 400", async () => {
    globalThis.fetch = (async () => jsonResponse(400, { error: "bad" })) as typeof fetch;
    const r = await fetchJson("https://example.test/400", { schema, label: "t", attempts: 1 });
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.status, 400);
  });
  it("maps 401", async () => {
    globalThis.fetch = (async () => jsonResponse(401, {})) as typeof fetch;
    const r = await fetchJson("https://example.test/401", { schema, label: "t", attempts: 1 });
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.status, 401);
  });
  it("maps 403", async () => {
    globalThis.fetch = (async () => jsonResponse(403, {})) as typeof fetch;
    const r = await fetchJson("https://example.test/403", { schema, label: "t", attempts: 1 });
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.status, 403);
  });
  it("maps 404", async () => {
    globalThis.fetch = (async () => jsonResponse(404, {})) as typeof fetch;
    const r = await fetchJson("https://example.test/404", { schema, label: "t", attempts: 1 });
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.status, 404);
  });
  it("maps 429 and Retry-After", async () => {
    globalThis.fetch = (async () => jsonResponse(429, {}, { "retry-after": "2" })) as typeof fetch;
    const r = await fetchJson("https://example.test/429", { schema, label: "t", attempts: 1 });
    assert.equal(r.ok, false);
    if (!r.ok) {
      assert.equal(r.status, 429);
      assert.equal(r.retryAfterMs, 2000);
    }
  });
  it("maps 500 after exhaustion", async () => {
    globalThis.fetch = (async () => jsonResponse(500, {})) as typeof fetch;
    const r = await fetchJson("https://example.test/500", { schema, label: "t", attempts: 1 });
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.status, 500);
  });
  it("maps timeout", async () => {
    globalThis.fetch = (async () => {
      const err = new Error("aborted");
      err.name = "TimeoutError";
      throw err;
    }) as typeof fetch;
    const r = await fetchJson("https://example.test/slow", {
      schema,
      label: "t",
      attempts: 1,
      timeoutMs: 20,
    });
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.error.includes("timeout") || r.status === 408, true);
  });
  it("redacts bearer tokens", () => {
    assert.equal(redact("Bearer super-secret-token"), "Bearer [redacted]");
  });
});
