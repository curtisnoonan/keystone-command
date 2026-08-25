import { z } from "zod";
import {
  allowedCallback,
  appUrl,
  confidentialOAuthEnabled,
  warcraftLogsConfig,
} from "@/lib/security/env.server";
import { consumeOAuthState, createOAuthState } from "@/lib/providers/oauth/state.server";
import { encryptSecret } from "@/lib/providers/oauth/crypto.server";

const tokenSchema = z.object({
  access_token: z.string(),
  expires_in: z.number(),
  token_type: z.string().optional(),
});

export function warcraftLogsRedirectUri() {
  return new URL("/api/oauth/warcraftlogs/callback", appUrl()).toString();
}

export function startWarcraftLogsOAuth(input: { userId?: string | null }) {
  const cfg = warcraftLogsConfig();
  if (!cfg.configured)
    return { status: "activation_required" as const, reason: "missing_credentials" };
  if (!confidentialOAuthEnabled()) {
    return { status: "activation_required" as const, reason: "secret_isolation_unproven" };
  }
  const redirectUri = warcraftLogsRedirectUri();
  if (!allowedCallback(redirectUri, "/api/oauth/warcraftlogs/callback")) {
    return { status: "error" as const, reason: "callback_not_allowlisted" };
  }
  const state = createOAuthState({ provider: "warcraftlogs", redirectUri, userId: input.userId });
  const url = new URL("https://www.warcraftlogs.com/oauth/authorize");
  url.searchParams.set("client_id", cfg.clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("state", state.state);
  return { status: "redirect" as const, url: url.toString(), state: state.state };
}

export async function exchangeWarcraftLogsCode(input: {
  code: string | null;
  state: string | null;
}) {
  if (!confidentialOAuthEnabled()) {
    return { status: "activation_required" as const, reason: "secret_isolation_unproven" };
  }
  const cfg = warcraftLogsConfig();
  if (!cfg.configured)
    return { status: "activation_required" as const, reason: "missing_credentials" };
  const consumed = consumeOAuthState(input.state, "warcraftlogs");
  if (!consumed.ok) return { status: "error" as const, reason: consumed.error };
  if (!input.code) return { status: "error" as const, reason: "missing_code" };
  const res = await fetch("https://www.warcraftlogs.com/oauth/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code: input.code,
      redirect_uri: consumed.record.redirectUri,
    }),
  });
  if (!res.ok) return { status: "error" as const, reason: `token_http_${res.status}` };
  const parsed = tokenSchema.safeParse(await res.json());
  if (!parsed.success) return { status: "error" as const, reason: "token_schema_mismatch" };
  const packed = encryptSecret(
    JSON.stringify({
      access_token: parsed.data.access_token,
      expires_at: Date.now() + parsed.data.expires_in * 1000,
    }),
  );
  if (consumed.record.userId) {
    const { persistOAuthConnection } = await import("@/lib/providers/oauth/store.server");
    await persistOAuthConnection({
      userId: consumed.record.userId,
      provider: "warcraftlogs",
      ciphertext: packed.ciphertext,
      keyVersion: packed.keyVersion,
      expiresAt: new Date(Date.now() + parsed.data.expires_in * 1000),
    });
  }
  return {
    status: "stored" as const,
    keyVersion: packed.keyVersion,
    expiresIn: parsed.data.expires_in,
  };
}
