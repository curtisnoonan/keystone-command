import { randomToken, safeEqual } from "@/lib/providers/oauth/crypto.server";

export type OAuthStateRecord = {
  state: string;
  provider: "blizzard" | "warcraftlogs";
  redirectUri: string;
  userId: string | null;
  codeVerifier: string | null;
  expiresAt: number;
};

const memory = new Map<string, OAuthStateRecord>();

export function createOAuthState(input: {
  provider: "blizzard" | "warcraftlogs";
  redirectUri: string;
  userId?: string | null;
  ttlMs?: number;
}): OAuthStateRecord {
  const record: OAuthStateRecord = {
    state: randomToken(24),
    provider: input.provider,
    redirectUri: input.redirectUri,
    userId: input.userId ?? null,
    codeVerifier: null,
    expiresAt: Date.now() + (input.ttlMs ?? 10 * 60_000),
  };
  memory.set(record.state, record);
  return record;
}

export function consumeOAuthState(
  state: string | null,
  provider: "blizzard" | "warcraftlogs",
): { ok: true; record: OAuthStateRecord } | { ok: false; error: string } {
  if (!state) return { ok: false, error: "missing_state" };
  const record = memory.get(state);
  if (!record) return { ok: false, error: "unknown_state" };
  memory.delete(state);
  if (Date.now() > record.expiresAt) return { ok: false, error: "expired_state" };
  if (record.provider !== provider) return { ok: false, error: "provider_mismatch" };
  if (!safeEqual(record.state, state)) return { ok: false, error: "state_mismatch" };
  return { ok: true, record };
}

export function __resetOAuthStatesForTests() {
  memory.clear();
}
