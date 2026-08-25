import { randomUUID } from "node:crypto";
import { confidentialOAuthEnabled, publicConfigStatus } from "@/lib/security/env.server";

export type ConnectionStatus = {
  provider: string;
  connected: boolean;
  expiresAt: string | null;
  keyVersion: string | null;
};

export async function persistOAuthConnection(input: {
  userId: string;
  provider: "blizzard" | "warcraftlogs";
  ciphertext: string;
  keyVersion: string;
  expiresAt: Date | null;
}): Promise<{ status: "stored" } | { status: "activation_required"; reason: string }> {
  if (!confidentialOAuthEnabled()) {
    return { status: "activation_required", reason: "secret_isolation_unproven" };
  }
  if (!publicConfigStatus().database) {
    return { status: "activation_required", reason: "durable_database_required" };
  }
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  await sql.query(
    `insert into oauth_connections (id, user_id, provider, token_ciphertext, key_version, expires_at)
     values ($1, $2, $3, $4, $5, $6)
     on conflict (user_id, provider) do update set
       token_ciphertext = excluded.token_ciphertext,
       key_version = excluded.key_version,
       expires_at = excluded.expires_at`,
    [
      randomUUID(),
      input.userId,
      input.provider,
      input.ciphertext,
      input.keyVersion,
      input.expiresAt?.toISOString() ?? null,
    ],
  );
  await recordAudit({
    userId: input.userId,
    kind: "oauth.stored",
    detail: { provider: input.provider, keyVersion: input.keyVersion },
  });
  return { status: "stored" };
}

export async function deleteOAuthConnection(input: {
  userId: string;
  provider: "blizzard" | "warcraftlogs";
}): Promise<{ status: "deleted" | "activation_required"; reason?: string }> {
  if (!confidentialOAuthEnabled() || !publicConfigStatus().database) {
    return { status: "activation_required", reason: "secret_isolation_unproven" };
  }
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  await sql.query(`delete from oauth_connections where user_id = $1 and provider = $2`, [
    input.userId,
    input.provider,
  ]);
  await recordAudit({
    userId: input.userId,
    kind: "oauth.deleted",
    detail: { provider: input.provider },
  });
  return { status: "deleted" };
}

export async function connectionStatus(input: {
  userId: string;
  provider: string;
}): Promise<ConnectionStatus> {
  if (!publicConfigStatus().database) {
    return { provider: input.provider, connected: false, expiresAt: null, keyVersion: null };
  }
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql.query<{ expires_at: string | null; key_version: string }>(
    `select expires_at, key_version from oauth_connections where user_id = $1 and provider = $2 limit 1`,
    [input.userId, input.provider],
  );
  const row = rows[0];
  return {
    provider: input.provider,
    connected: Boolean(row),
    expiresAt: row?.expires_at ?? null,
    keyVersion: row?.key_version ?? null,
  };
}

export async function recordAudit(input: {
  userId?: string | null;
  kind: string;
  detail: Record<string, unknown>;
}) {
  if (!publicConfigStatus().database) return;
  try {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await sql.query(
      `insert into audit_events (id, user_id, kind, detail) values ($1, $2, $3, $4)`,
      [randomUUID(), input.userId ?? null, input.kind, JSON.stringify(input.detail)],
    );
  } catch {
    // Audit must never break the user path.
  }
}
