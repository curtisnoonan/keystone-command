import { blizzardConfig } from "@/lib/security/env.server";
import { fetchJson, type ProviderResult } from "@/lib/providers/http.server";
import { slugify } from "@/lib/providers/blizzard/slug";
import { profileSummarySchema } from "@/lib/providers/blizzard/schema";

const HOSTS: Record<string, string> = {
  us: "https://us.api.blizzard.com",
  eu: "https://eu.api.blizzard.com",
  kr: "https://kr.api.blizzard.com",
  tw: "https://tw.api.blizzard.com",
  cn: "https://gateway.battlenet.com.cn",
};

const OAUTH: Record<string, string> = {
  us: "https://oauth.battle.net/token",
  eu: "https://oauth.battle.net/token",
  kr: "https://oauth.battle.net/token",
  tw: "https://oauth.battle.net/token",
  cn: "https://oauth.battlenet.com.cn/token",
};

export type ArmoryLookup = {
  status: "ok" | "credentials_missing" | "error";
  message: string;
  profile?: {
    id: number;
    name: string;
    realm: string;
    realmSlug: string;
    className: string;
    specName: string;
    level: number;
    itemLevel: number;
  };
};

let cachedToken: { value: string; exp: number } | null = null;

export async function getApplicationToken(region: string): Promise<ProviderResult<string>> {
  const cfg = blizzardConfig();
  if (!cfg.configured) {
    return { ok: false, status: 0, error: "BLIZZARD_CLIENT_ID/SECRET not configured", retryAfterMs: 0 };
  }
  if (cachedToken && cachedToken.exp > Date.now() + 30_000) {
    return { ok: true, data: cachedToken.value, status: 200, headers: new Headers() };
  }
  const body = new URLSearchParams({ grant_type: "client_credentials" });
  const res = await fetch(OAUTH[region] ?? OAUTH.us, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });
  if (!res.ok) {
    return { ok: false, status: res.status, error: "token_request_failed", retryAfterMs: 5000 };
  }
  const json = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = { value: json.access_token, exp: Date.now() + json.expires_in * 1000 };
  return { ok: true, data: json.access_token, status: 200, headers: new Headers() };
}

export async function lookupCharacterPublic(input: {
  region: string;
  realm: string;
  name: string;
}): Promise<ArmoryLookup> {
  const cfg = blizzardConfig();
  if (!cfg.configured) {
    return {
      status: "credentials_missing",
      message:
        "Battle.net application credentials are not configured. Direct Armory lookup is implemented and contract-tested; live calls require BLIZZARD_CLIENT_ID and BLIZZARD_CLIENT_SECRET on the server.",
    };
  }
  const token = await getApplicationToken(input.region);
  if (!token.ok) {
    return { status: "error", message: "Could not obtain an application token." };
  }
  const realm = slugify(input.realm);
  const name = encodeURIComponent(input.name.toLowerCase());
  const host = HOSTS[input.region] ?? HOSTS.us;
  const url = `${host}/profile/wow/character/${realm}/${name}?namespace=profile-${input.region}&locale=en_US`;
  const result = await fetchJson(url, {
    schema: profileSummarySchema,
    headers: { Authorization: `Bearer ${token.data}` },
    label: "blizzard.profile.summary",
  });
  if (!result.ok) {
    return { status: "error", message: `Armory lookup failed (${result.status}).` };
  }
  return {
    status: "ok",
    message: "Character found.",
    profile: {
      id: result.data.id,
      name: result.data.name,
      realm: result.data.realm.name,
      realmSlug: result.data.realm.slug,
      className: result.data.character_class.name,
      specName: result.data.active_spec?.name ?? "Unknown",
      level: result.data.level,
      itemLevel: result.data.equipped_item_level ?? result.data.average_item_level ?? 0,
    },
  };
}

export { slugify } from "@/lib/providers/blizzard/slug";

export const blizzardCapabilityRegistry = [
  { resource: "profile-summary", flow: "client-credentials or user-wow.profile", namespace: "profile-{region}" },
  { resource: "account-profile", flow: "authorization-code wow.profile", namespace: "profile-{region}" },
  { resource: "character-equipment", flow: "client-credentials", namespace: "profile-{region}" },
  { resource: "mythic-keystone-profile", flow: "client-credentials", namespace: "profile-{region}" },
  { resource: "journal-instance", flow: "client-credentials", namespace: "static-{region}" },
  { resource: "connected-realm", flow: "client-credentials", namespace: "dynamic-{region}" },
] as const;
