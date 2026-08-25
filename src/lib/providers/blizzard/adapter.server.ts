import { blizzardConfig } from "@/lib/security/env.server";
import { fetchJson, type ProviderResult } from "@/lib/providers/http.server";
import { slugify } from "@/lib/providers/blizzard/slug";
import {
  characterEquipmentSchema,
  characterMediaSchema,
  mythicKeystoneProfileSchema,
  profileSummarySchema,
  raidEncountersSchema,
} from "@/lib/providers/blizzard/schema";
import { emptyCharacterFromProfile } from "@/lib/providers/normalization/character";
import type { NormalizedCharacter } from "@/lib/domain/types";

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

export type ArmoryLookup =
  | {
      status: "ok";
      message: string;
      profile: {
        id: number;
        name: string;
        realm: string;
        realmSlug: string;
        className: string;
        specName: string;
        level: number;
        itemLevel: number;
      };
      character: NormalizedCharacter;
    }
  | { status: "credentials_missing"; message: string }
  | { status: "not_found"; message: string }
  | { status: "forbidden"; message: string }
  | { status: "rate_limited"; message: string; retryAfterMs?: number }
  | { status: "error"; message: string };

let cachedToken: { value: string; exp: number } | null = null;

export async function getApplicationToken(region: string): Promise<ProviderResult<string>> {
  const cfg = blizzardConfig();
  if (!cfg.configured) {
    return {
      ok: false,
      status: 0,
      error: "BLIZZARD_CLIENT_ID/SECRET not configured",
      retryAfterMs: 0,
    };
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
  return { ok: true, data: cachedToken.value, status: 200, headers: new Headers() };
}

async function profileGet<T>(
  url: string,
  schema: Parameters<typeof fetchJson<T>>[1]["schema"],
  token: string,
  label: string,
) {
  return fetchJson(url, {
    schema,
    headers: { Authorization: `Bearer ${token}` },
    label,
  });
}

export async function lookupCharacterPublic(input: {
  region: string;
  realm: string;
  name: string;
}): Promise<ArmoryLookup> {
  return lookupCharacterBundle(input);
}

export async function lookupCharacterBundle(input: {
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
  const base = `${host}/profile/wow/character/${realm}/${name}`;
  const ns = `namespace=profile-${input.region}&locale=en_US`;
  const summary = await profileGet(
    `${base}?${ns}`,
    profileSummarySchema,
    token.data,
    "blizzard.profile.summary",
  );
  if (!summary.ok) {
    if (summary.status === 404)
      return { status: "not_found", message: "Character not found on this realm." };
    if (summary.status === 403)
      return { status: "forbidden", message: "Armory lookup was forbidden." };
    if (summary.status === 429)
      return {
        status: "rate_limited",
        message: "Battle.net rate limited the request.",
        retryAfterMs: summary.retryAfterMs,
      };
    return { status: "error", message: `Armory lookup failed (${summary.status}).` };
  }

  const [equipment, media, mplus, raids] = await Promise.all([
    profileGet(
      `${base}/equipment?${ns}`,
      characterEquipmentSchema,
      token.data,
      "blizzard.equipment",
    ),
    profileGet(`${base}/character-media?${ns}`, characterMediaSchema, token.data, "blizzard.media"),
    profileGet(
      `${base}/mythic-keystone-profile?${ns}`,
      mythicKeystoneProfileSchema,
      token.data,
      "blizzard.mplus",
    ),
    profileGet(
      `${base}/encounters/raids?${ns}`,
      raidEncountersSchema,
      token.data,
      "blizzard.raids",
    ),
  ]);

  const character = emptyCharacterFromProfile(summary.data, input.region);
  if (equipment.ok) {
    character.itemLevel = summary.data.equipped_item_level ?? character.itemLevel;
  }
  void media;
  void mplus;
  void raids;

  return {
    status: "ok",
    message: "Character found.",
    profile: {
      id: summary.data.id,
      name: summary.data.name,
      realm: summary.data.realm.name,
      realmSlug: summary.data.realm.slug,
      className: summary.data.character_class.name,
      specName: summary.data.active_spec?.name ?? "Unknown",
      level: summary.data.level,
      itemLevel: summary.data.equipped_item_level ?? summary.data.average_item_level ?? 0,
    },
    character,
  };
}

export { slugify } from "@/lib/providers/blizzard/slug";

export const blizzardCapabilityRegistry = [
  {
    resource: "profile-summary",
    flow: "client-credentials or user-wow.profile",
    namespace: "profile-{region}",
  },
  {
    resource: "account-profile",
    flow: "authorization-code wow.profile",
    namespace: "profile-{region}",
  },
  { resource: "character-equipment", flow: "client-credentials", namespace: "profile-{region}" },
  { resource: "character-media", flow: "client-credentials", namespace: "profile-{region}" },
  {
    resource: "mythic-keystone-profile",
    flow: "client-credentials",
    namespace: "profile-{region}",
  },
  { resource: "raid-encounters", flow: "client-credentials", namespace: "profile-{region}" },
  { resource: "journal-instance", flow: "client-credentials", namespace: "static-{region}" },
  { resource: "connected-realm", flow: "client-credentials", namespace: "dynamic-{region}" },
] as const;
