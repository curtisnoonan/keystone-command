#!/usr/bin/env node
import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { pendingMigrations } from "./migration-plan.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const migrationsDir = join(root, "migrations");

try {
  const entries = await readdir(migrationsDir);
  const pending = pendingMigrations(entries, []);
  if (pending.length === 0) {
    console.error("db:test-migrate FAIL — no migrations found");
    process.exit(1);
  }
  const db = new PGlite();
  await db.exec(
    "CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())",
  );
  let count = 0;
  for (const { name } of pending) {
    const text = await readFile(join(migrationsDir, name), "utf8");
    await db.exec(text);
    await db.query("INSERT INTO _migrations (name) VALUES ($1)", [name]);
    count += 1;
    console.log(`[db:test-migrate] applied ${name}`);
  }
  const rows = await db.query("SELECT name FROM _migrations ORDER BY name");
  if (rows.rows.length !== count) {
    console.error("db:test-migrate FAIL — migration table mismatch");
    process.exit(1);
  }
  console.log(
    `db:test-migrate PASS — ${count} migration(s) applied to a disposable PGLite database`,
  );
  await db.close();
} catch (err) {
  console.error("db:test-migrate FAIL", err instanceof Error ? err.message : err);
  process.exit(1);
}
