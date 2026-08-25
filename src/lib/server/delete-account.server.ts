const APP_TABLES = [
  "oauth_connections",
  "character_snapshots",
  "application_attempts",
  "addon_imports",
  "provider_connections",
  "sync_jobs",
  "audit_events",
  "oauth_states",
  "characters",
] as const;

export type DeleteAccountResult = {
  status: "activation_required" | "error" | "deleted";
  message: string;
  httpStatus: number;
  tables?: string[];
};

export async function deleteOwnedLiveAccountData(
  input: { databaseConfigured: boolean; userId: string | null },
  deps?: { query: (sql: string, params: unknown[]) => Promise<unknown> },
): Promise<DeleteAccountResult> {
  if (!input.databaseConfigured) {
    return {
      status: "activation_required",
      message:
        "Live account deletion requires a durable production database. This published demo will not pretend the deletion completed.",
      httpStatus: 503,
    };
  }
  if (!input.userId) {
    return {
      status: "error",
      message: "Signed-in deletion is implemented for the durable host; session was missing.",
      httpStatus: 401,
    };
  }

  const query =
    deps?.query ??
    (async (sql, params) => {
      const { getSql } = await import("@/lib/db");
      const client = await getSql();
      await client.query(sql, params);
    });

  const tables: string[] = [];
  for (const table of APP_TABLES) {
    await query(`delete from ${table} where user_id = $1`, [input.userId]);
    tables.push(table);
  }
  await query(`delete from "session" where "userId" = $1`, [input.userId]);
  await query(`delete from "account" where "userId" = $1`, [input.userId]);
  await query(`delete from "user" where "id" = $1`, [input.userId]);
  tables.push("session", "account", "user");

  return {
    status: "deleted",
    message: "Live account data deleted for this user.",
    httpStatus: 200,
    tables,
  };
}
