import type { z } from "zod";

export type ProviderResult<T> =
  | { ok: true; data: T; status: number; headers: Headers }
  | { ok: false; status: number; error: string; retryAfterMs: number; headers?: Headers };

function backoff(attempt: number): number {
  const base = Math.min(8000, 250 * 2 ** attempt);
  const jitter = Math.floor(Math.random() * 120);
  return base + jitter;
}

export async function fetchJson<T>(
  url: string,
  opts: {
    schema: z.ZodType<T>;
    headers?: Record<string, string>;
    method?: string;
    body?: string;
    label: string;
    timeoutMs?: number;
  },
): Promise<ProviderResult<T>> {
  let last = 0;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const res = await fetch(url, {
        method: opts.method ?? "GET",
        headers: { Accept: "application/json", ...opts.headers },
        body: opts.body,
        signal: AbortSignal.timeout(opts.timeoutMs ?? 12_000),
      });
      const retryAfter = Number(res.headers.get("retry-after") ?? 0);
      if (res.status === 429) {
        last = res.status;
        await sleep((retryAfter || 1) * 1000 + backoff(attempt));
        continue;
      }
      if (res.status >= 500) {
        last = res.status;
        await sleep(backoff(attempt));
        continue;
      }
      const text = await res.text();
      if (!res.ok) {
        return {
          ok: false,
          status: res.status,
          error: redact(`${opts.label} http ${res.status}`),
          retryAfterMs: retryAfter * 1000,
          headers: res.headers,
        };
      }
      let json: unknown;
      try {
        json = JSON.parse(text);
      } catch {
        return {
          ok: false,
          status: res.status,
          error: "malformed_json",
          retryAfterMs: 0,
          headers: res.headers,
        };
      }
      const parsed = opts.schema.safeParse(json);
      if (!parsed.success) {
        return {
          ok: false,
          status: res.status,
          error: "schema_mismatch",
          retryAfterMs: 0,
          headers: res.headers,
        };
      }
      return { ok: true, data: parsed.data, status: res.status, headers: res.headers };
    } catch (err) {
      last = 0;
      void err;
      await sleep(backoff(attempt));
    }
  }
  return { ok: false, status: last, error: `${opts.label}_exhausted`, retryAfterMs: 5000 };
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export function redact(message: string): string {
  return message
    .replace(/Bearer\s+\S+/gi, "Bearer [redacted]")
    .replace(/client_secret=[^&\s]+/gi, "client_secret=[redacted]");
}

export function rateLimitFromHeaders(headers: Headers) {
  const remaining = headers.get("x-ratelimit-remaining") ?? headers.get("ratelimit-remaining");
  const limit = headers.get("x-ratelimit-limit") ?? headers.get("ratelimit-limit");
  const reset = headers.get("x-ratelimit-reset") ?? headers.get("ratelimit-reset");
  return {
    limit: limit ? Number(limit) : undefined,
    remaining: remaining ? Number(remaining) : undefined,
    resetAt: reset ?? undefined,
    source: "response-header" as const,
  };
}
