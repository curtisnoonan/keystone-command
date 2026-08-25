import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { publicConfigStatus } from "@/lib/security/env.server";

export const deleteLiveAccount = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const cfg = publicConfigStatus();
    if (!cfg.database) {
      return {
        status: "activation_required" as const,
        message:
          "Live account deletion requires a durable production database. This published demo only stores ephemeral PGLite data and will not pretend the deletion completed.",
      };
    }
    const userId = context.userId;
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await sql.query(`delete from oauth_connections where user_id = $1`, [userId]);
    await sql.query(`delete from character_snapshots where user_id = $1`, [userId]);
    await sql.query(`delete from characters where user_id = $1`, [userId]);
    await sql.query(`delete from application_attempts where user_id = $1`, [userId]);
    await sql.query(`delete from addon_imports where user_id = $1`, [userId]);
    await sql.query(`delete from provider_connections where user_id = $1`, [userId]);
    await sql.query(`delete from sync_jobs where user_id = $1`, [userId]);
    await sql.query(`delete from audit_events where user_id = $1`, [userId]);
    return { status: "deleted" as const, message: "Live account data deleted for this user." };
  });
