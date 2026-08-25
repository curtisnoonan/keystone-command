import { z } from "zod";
import {
  allowedCallback,
  appUrl,
  blizzardConfig,
  confidentialOAuthEnabled,
} from "@/lib/security/env.server";
import { createOAuthState, consumeOAuthState } from "@/lib/providers/oauth/state.server";
import { encryptSecret } from "@/lib/providers/oauth/crypto.server";
import { accountProfileSchema } from "@/lib/providers/blizzard/schema";

const tokenSchema = z.object({
  access_token: z.string(),
  token_type: z.string().optional(),
  expires_in: z.number(),
  scope: z.string().optional(),
  refresh_token: z.string().optional(),
});

const AUTHORIZE: Record<string, string> = {
  us: "https://oauth.battle.net/authorize",
  eu: "https://oauth.battle.net/authorize",
  kr: "https://oauth.battle.net/authorize",
  tw: "https://oauth.battle.net/authorize",
  cn: "https://oauth.battlenet.com.cn/authorize",
};

const TOKEN: Record<string, string> = {
  us: "https://oauth.battle.net/token",
  eu: "https://oauth.battle.net/token",
  kr: "https://oauth.battle.net/token",
  tw: "https://oauth.battle.net/token",
  cn: "https://oauth.battlenet.com.cn/token",
};

export function blizzardRedirectUri() {
  return new URL("/api/oauth/blizzard/callback", appUrl()).toString();
}

export function startBattleNetOAuth(input: { region?: string; userId?: string | null }) {
  const cfg = blizzardConfig();
  if (!cfg.configured) {
    return { status: "activation_required" as const, reason: "missing_credentials" };
  }
  if (!confidentialOAuthEnabled()) {
    return {
      status: "activation_required" as const,
      reason: "secret_isolation_unproven",
      message:
        "Authorization-code exchange stays disabled until confidential OAuth is enabled on a secure host.",
    };
  }
  const redirectUri = blizzardRedirectUri();
  if (!allowedCallback(redirectUri, "/api/oauth/blizzard/callback")) {
    return { status: "error" as const, reason: "callback_not_allowlisted" };
  }
  const state = createOAuthState({
    provider: "blizzard",
    redirectUri,
    userId: input.userId,
  });
  const region = input.region ?? cfg.defaultRegion;
  const url = new URL(AUTHORIZE[region] ?? AUTHORIZE.us);
  url.searchParams.set("client_id", cfg.clientId);
  url.searchParams.set("scope", "wow.profile");
  url.searchParams.set("state", state.state);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  return { status: "redirect" as const, url: url.toString(), state: state.state };
}

export async function exchangeBattleNetCode(input: {
  code: string | null;
  state: string | null;
  error?: string | null;
  region?: string;
}) {
  if (input.error === "access_denied") {
    return {
      status: "cancelled" as const,
      message: "The player cancelled Battle.net authorization.",
    };
  }
  if (!confidentialOAuthEnabled()) {
    return { status: "activation_required" as const, reason: "secret_isolation_unproven" };
  }
  const cfg = blizzardConfig();
  if (!cfg.configured)
    return { status: "activation_required" as const, reason: "missing_credentials" };
  const consumed = consumeOAuthState(input.state, "blizzard");
  if (!consumed.ok) return { status: "error" as const, reason: consumed.error };
  if (!input.code) return { status: "error" as const, reason: "missing_code" };

  const region = input.region ?? cfg.defaultRegion;
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code: input.code,
    redirect_uri: consumed.record.redirectUri,
  });
  const res = await fetch(TOKEN[region] ?? TOKEN.us, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });
  if (res.status === 400) return { status: "error" as const, reason: "expired_or_invalid_code" };
  if (!res.ok) return { status: "error" as const, reason: `token_http_${res.status}` };
  const parsed = tokenSchema.safeParse(await res.json());
  if (!parsed.success) return { status: "error" as const, reason: "token_schema_mismatch" };
  const packed = encryptSecret(
    JSON.stringify({
      access_token: parsed.data.access_token,
      expires_at: Date.now() + parsed.data.expires_in * 1000,
      scope: parsed.data.scope,
    }),
  );
  if (consumed.record.userId) {
    const { persistOAuthConnection } = await import("@/lib/providers/oauth/store.server");
    await persistOAuthConnection({
      userId: consumed.record.userId,
      provider: "blizzard",
      ciphertext: packed.ciphertext,
      keyVersion: packed.keyVersion,
      expiresAt: new Date(Date.now() + parsed.data.expires_in * 1000),
    });
  }
  return {
    status: "stored" as const,
    keyVersion: packed.keyVersion,
    expiresIn: parsed.data.expires_in,
    hasRefresh: Boolean(parsed.data.refresh_token),
    ciphertextLength: packed.ciphertext.length,
  };
}

export async function discoverWowCharacters(accessToken: string, region: string) {
  const host =
    region === "cn" ? "https://gateway.battlenet.com.cn" : `https://${region}.api.blizzard.com`;
  const res = await fetch(`${host}/profile/user/wow?namespace=profile-${region}&locale=en_US`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (res.status === 401) return { status: "revoked" as const };
  if (!res.ok) return { status: "error" as const, reason: `http_${res.status}` };
  const parsed = accountProfileSchema.safeParse(await res.json());
  if (!parsed.success) return { status: "error" as const, reason: "schema_mismatch" };
  const characters =
    parsed.data.wow_accounts?.flatMap((account) =>
      (account.characters ?? []).map((c) => ({
        name: c.name,
        realm: c.realm.name,
        realmSlug: c.realm.slug,
        className: c.playable_class?.name,
        level: c.level,
      })),
    ) ?? [];
  return { status: "ok" as const, characters };
}
