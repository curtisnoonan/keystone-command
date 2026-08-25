function read(name: string): string | undefined {
  const value = typeof process !== "undefined" ? process.env[name] : undefined;
  if (!value || !value.trim()) return undefined;
  return value.trim();
}

export function assertNoClientSecretPrefix(): string[] {
  const env = typeof process !== "undefined" ? process.env : {};
  const hits: string[] = [];
  for (const name of Object.keys(env)) {
    if (!name.startsWith("VITE_")) continue;
    if (/(SECRET|TOKEN|PRIVATE_KEY|ENCRYPTION)/i.test(name) && env[name]) {
      hits.push(name);
    }
  }
  return hits;
}

export function blizzardConfig() {
  const clientId = read("BLIZZARD_CLIENT_ID");
  const clientSecret = read("BLIZZARD_CLIENT_SECRET");
  return {
    configured: Boolean(clientId && clientSecret),
    clientId: clientId ?? "",
    clientSecret: clientSecret ?? "",
    defaultRegion: read("BLIZZARD_DEFAULT_REGION") ?? "us",
  };
}

export function warcraftLogsConfig() {
  const clientId = read("WARCRAFTLOGS_CLIENT_ID");
  const clientSecret = read("WARCRAFTLOGS_CLIENT_SECRET");
  return {
    configured: Boolean(clientId && clientSecret),
    clientId: clientId ?? "",
    clientSecret: clientSecret ?? "",
  };
}

export function appUrl() {
  return read("APP_URL") ?? "http://127.0.0.1:8080";
}

export function encryptionKey() {
  return read("DATA_ENCRYPTION_KEY");
}

export function sessionSecret() {
  return read("SESSION_SECRET");
}

export function confidentialOAuthEnabled() {
  return read("KEYSTONE_CONFIDENTIAL_OAUTH") === "1" && Boolean(encryptionKey());
}

export function publicConfigStatus() {
  return {
    blizzardConfigured: blizzardConfig().configured,
    warcraftLogsConfigured: warcraftLogsConfig().configured,
    database: Boolean(read("DATABASE_URL")),
    encryptionConfigured: Boolean(encryptionKey()),
    oauthLive: confidentialOAuthEnabled(),
    isolationProven: false,
  };
}

export function allowedCallback(url: string, path: string): boolean {
  try {
    const parsed = new URL(url);
    const expected = new URL(path, appUrl());
    return parsed.origin === expected.origin && parsed.pathname === expected.pathname;
  } catch {
    return false;
  }
}
