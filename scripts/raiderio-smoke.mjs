#!/usr/bin/env node
const url = "https://raider.io/api/v1/mythic-plus/static-data?expansion_id=11";
try {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(8000),
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    console.error(`raiderio-smoke FAIL http ${res.status}`);
    process.exit(1);
  }
  const json = await res.json();
  const seasons = Array.isArray(json.seasons) ? json.seasons : [];
  const hit = seasons.find((s) => s.slug === "season-mn-2");
  if (!hit) {
    console.error("raiderio-smoke FAIL season-mn-2 missing from static-data");
    process.exit(1);
  }
  const remaining =
    res.headers.get("x-ratelimit-remaining") ?? res.headers.get("ratelimit-remaining");
  console.log(
    JSON.stringify({
      result: "LIVE_STATIC_DATA_VERIFIED",
      slug: hit.slug,
      rateLimitSource: "response-header",
      remaining: remaining ? Number(remaining) : null,
    }),
  );
} catch (err) {
  console.error("raiderio-smoke FAIL", err instanceof Error ? err.message : err);
  process.exit(1);
}
