function read(name: string): string | undefined {
  const value = typeof process !== "undefined" ? process.env[name] : undefined;
  if (!value || !value.trim()) return undefined;
  return value.trim();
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

export function publicConfigStatus() {
  return {
    blizzardConfigured: blizzardConfig().configured,
    warcraftLogsConfigured: warcraftLogsConfig().configured,
    database: Boolean(read("DATABASE_URL")),
  };
}
