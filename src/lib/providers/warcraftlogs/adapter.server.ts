import { z } from "zod";
import { warcraftLogsConfig } from "@/lib/security/env.server";

const TOKEN_URL = "https://www.warcraftlogs.com/oauth/token";
const GQL = "https://www.warcraftlogs.com/api/v2/client";

const rateLimitSchema = z.object({
  limitPerHour: z.number(),
  pointsSpentThisHour: z.number(),
  pointsResetIn: z.number(),
});

let tokenCache: { value: string; exp: number } | null = null;

export function parseReportReference(input: string): { code: string } | { error: string } {
  const trimmed = input.trim();
  const fromUrl = trimmed.match(/warcraftlogs\.com\/reports\/([A-Za-z0-9]{8,32})/i);
  const code = fromUrl?.[1] ?? (/^[A-Za-z0-9]{8,32}$/.test(trimmed) ? trimmed : null);
  if (!code) return { error: "Not a Warcraft Logs report code or supported report URL" };
  return { code };
}

export async function warcraftLogsClientToken() {
  const cfg = warcraftLogsConfig();
  if (!cfg.configured) return { ok: false as const, error: "credentials_missing" };
  if (tokenCache && tokenCache.exp > Date.now() + 30_000) return { ok: true as const, token: tokenCache.value };
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) return { ok: false as const, error: "token_failed" };
  const json = (await res.json()) as { access_token: string; expires_in: number };
  tokenCache = { value: json.access_token, exp: Date.now() + json.expires_in * 1000 };
  return { ok: true as const, token: json.access_token };
}

export async function queryWarcraftLogs<T>(query: string, variables: Record<string, unknown> = {}) {
  const token = await warcraftLogsClientToken();
  if (!token.ok) return { ok: false as const, error: token.error, rateLimit: null };
  const res = await fetch(GQL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
  });
  const json = (await res.json()) as {
    data?: T & { rateLimitData?: unknown };
    errors?: { message: string }[];
  };
  const rateLimit = rateLimitSchema.safeParse(json.data && (json.data as { rateLimitData?: unknown }).rateLimitData);
  if (!res.ok || json.errors?.length) {
    return {
      ok: false as const,
      error: json.errors?.[0]?.message ?? `http_${res.status}`,
      rateLimit: rateLimit.success ? rateLimit.data : null,
    };
  }
  return { ok: true as const, data: json.data, rateLimit: rateLimit.success ? rateLimit.data : null };
}

export const RATE_LIMIT_QUERY = /* GraphQL */ `
  query RateLimit {
    rateLimitData {
      limitPerHour
      pointsSpentThisHour
      pointsResetIn
    }
  }
`;

export const CHARACTER_QUERY = /* GraphQL */ `
  query Character($name: String!, $serverSlug: String!, $serverRegion: String!) {
    rateLimitData {
      limitPerHour
      pointsSpentThisHour
      pointsResetIn
    }
    characterData {
      character(name: $name, serverSlug: $serverSlug, serverRegion: $serverRegion) {
        id
        name
        classID
        hidden
      }
    }
  }
`;
