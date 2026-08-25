import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { deleteOwnedLiveAccountData } from "../../src/lib/server/delete-account.server.ts";

describe("live account deletion", () => {
  it("does not pretend deletion completed without a durable database", async () => {
    const queries: string[] = [];
    const result = await deleteOwnedLiveAccountData(
      { databaseConfigured: false, userId: "user-1" },
      {
        query: async (sql) => {
          queries.push(sql);
        },
      },
    );
    assert.equal(result.status, "activation_required");
    assert.equal(result.httpStatus, 503);
    assert.equal(queries.length, 0);
  });

  it("requires a signed-in session on a durable host", async () => {
    const queries: string[] = [];
    const result = await deleteOwnedLiveAccountData(
      { databaseConfigured: true, userId: null },
      {
        query: async (sql) => {
          queries.push(sql);
        },
      },
    );
    assert.equal(result.status, "error");
    assert.equal(result.httpStatus, 401);
    assert.equal(queries.length, 0);
  });

  it("deletes owned app rows and the auth user when a session exists", async () => {
    const statements: { sql: string; params: unknown[] }[] = [];
    const result = await deleteOwnedLiveAccountData(
      { databaseConfigured: true, userId: "user-42" },
      {
        query: async (sql, params) => {
          statements.push({ sql, params });
        },
      },
    );
    assert.equal(result.status, "deleted");
    assert.equal(result.httpStatus, 200);
    assert.ok(statements.some((s) => s.sql.includes("oauth_connections")));
    assert.ok(statements.some((s) => s.sql.includes("character_snapshots")));
    assert.ok(statements.some((s) => /delete from characters /.test(s.sql)));
    assert.ok(statements.some((s) => s.sql.includes('"user"')));
    assert.ok(statements.every((s) => s.params[0] === "user-42"));
    const snapshotIdx = statements.findIndex((s) => s.sql.includes("character_snapshots"));
    const characterIdx = statements.findIndex((s) => /delete from characters /.test(s.sql));
    assert.ok(snapshotIdx >= 0 && characterIdx > snapshotIdx);
  });
});
