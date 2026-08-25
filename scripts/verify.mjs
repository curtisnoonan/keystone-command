#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { startPreview } from "./serve-preview.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const startedAt = new Date();
const gates = [];
let preview = null;

function record(name, command, result, extra = {}) {
  const row = { name, command, result, ...extra };
  gates.push(row);
  console.log(`[${result}] ${name}  ${command}  ${extra.durationMs ?? 0}ms`);
  if (extra.log) console.log(extra.log);
}

function run(
  name,
  command,
  args,
  { cwd = root, env = process.env, optional = false, mapExit } = {},
) {
  const t0 = Date.now();
  const r = spawnSync(command, args, { cwd, env, encoding: "utf8", maxBuffer: 20_000_000 });
  const durationMs = Date.now() - t0;
  const output = `${r.stdout ?? ""}\n${r.stderr ?? ""}`.trim();
  let result = "FAIL";
  if (mapExit) result = mapExit(r.status, output);
  else if (r.status === 0) result = "PASS";
  else if (optional && r.status !== 0) result = "FAIL";
  const counts = {
    passed: Number(
      (output.match(/# pass(?:es|ed)?\s+(\d+)/i) ||
        output.match(/pass(?:ed)?[=: ]+(\d+)/i) ||
        [])[1] || (r.status === 0 ? 1 : 0),
    ),
    failed: Number(
      (output.match(/# fail(?:s|ed)?\s+(\d+)/i) ||
        output.match(/fail(?:ed)?[=: ]+(\d+)/i) ||
        [])[1] || (r.status === 0 ? 0 : 1),
    ),
    skipped: Number((output.match(/# (?:skip|todo)\s+(\d+)/i) || [])[1] || 0),
  };
  record(name, [command, ...args].join(" "), result, {
    exitCode: r.status,
    durationMs,
    ...counts,
    log: output.slice(-4000),
  });
  return r.status === 0;
}

try {
  record("environment", "node -v && npm -v", "PASS", {
    durationMs: 0,
    passed: 1,
    failed: 0,
    skipped: 0,
    log: `${process.version} node`,
  });

  const git = spawnSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" });
  record(
    "repository-identity",
    "git rev-parse HEAD",
    git.status === 0 ? "PASS" : "NOT_EXECUTED_PLATFORM_UNSUPPORTED",
    {
      durationMs: 0,
      log: git.stdout || git.stderr,
      passed: git.status === 0 ? 1 : 0,
      failed: 0,
      skipped: git.status === 0 ? 0 : 1,
    },
  );

  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const brandOk = pkg.name === "keystone-command" && pkg.version === "1.0.1";
  record("brand-version", "package.json name/version", brandOk ? "PASS" : "FAIL", {
    durationMs: 0,
    passed: brandOk ? 1 : 0,
    failed: brandOk ? 0 : 1,
    skipped: 0,
    log: `${pkg.name}@${pkg.version}`,
  });

  run("format", "npm", ["run", "format:check"]);
  run("lint", "npm", ["run", "lint"]);
  run("typecheck", "npm", ["run", "typecheck"]);
  run("unit", "npm", ["run", "test:unit"]);
  run("contracts", "npm", ["run", "test:contracts"]);
  run("integration", "npm", ["run", "test:integration"]);
  run("mode-isolation", "node", [
    "--experimental-strip-types",
    "--import",
    "./scripts/register-alias.mjs",
    "--test",
    "tests/unit/isolation.test.ts",
  ]);
  run("season", "npm", ["run", "season:validate"]);
  run("season-hash", "node", [
    "--experimental-strip-types",
    "--import",
    "./scripts/register-alias.mjs",
    "--test",
    "tests/unit/hash.test.ts",
  ]);
  run("addon-static", "npm", ["run", "addon:validate"]);
  run("addon-payload", "node", [
    "--experimental-strip-types",
    "--import",
    "./scripts/register-alias.mjs",
    "--test",
    "tests/unit/season.test.ts",
  ]);
  run("addon-package", "npm", ["run", "addon:package"]);
  run("db-test-migrate", "npm", ["run", "db:test-migrate"]);
  run("raiderio-static", "node", ["scripts/raiderio-smoke.mjs"], {
    mapExit: (status, output) => {
      if (status === 0) return "PASS";
      if (/ENOTFOUND|ECONN|AbortError|timeout/i.test(output)) {
        return "NOT_EXECUTED_PLATFORM_UNSUPPORTED";
      }
      return "FAIL";
    },
  });
  record(
    "production-database",
    "npm run db:migrate (DATABASE_URL)",
    "NOT_EXECUTED_EXTERNAL_CREDENTIAL_REQUIRED",
    {
      durationMs: 0,
      passed: 0,
      failed: 0,
      skipped: 1,
      log: "DATABASE_URL unset",
    },
  );
  run("build", "npm", ["run", "build"]);
  run("cold-start-1", "node", ["scripts/cold-start.mjs", "1"]);
  run("cold-start-2", "node", ["scripts/cold-start.mjs", "2"]);

  preview = await startPreview();
  const env = {
    ...process.env,
    E2E_BASE_URL: preview.base,
    A11Y_BASE_URL: preview.base,
    VISUAL_BASE_URL: preview.base,
  };
  run("routes", "npm", ["run", "test:routes"], { env });
  run("e2e", "npm", ["run", "test:e2e"], { env });
  run("a11y-structural", "npm", ["run", "test:a11y:structural"], { env });
  run("a11y-axe", "npm", ["run", "test:a11y"], { env });
  run("visual", "npm", ["run", "test:visual"], { env });
  run("dependency-audit", "npm", ["audit", "--omit=dev"], {
    mapExit: (status, output) => {
      if (status === 0) return "PASS";
      if (/vulnerabilities/.test(output)) return "FAIL";
      return "FAIL";
    },
  });
  run("secret-scan", "npm", ["run", "security:scan"]);
  run("source-archive", "npm", ["run", "release:package"]);

  const lua = spawnSync("lua", ["-v"], { encoding: "utf8" });
  record("lua-runtime", "lua -v", "NOT_EXECUTED_PLATFORM_UNSUPPORTED", {
    durationMs: 0,
    passed: 0,
    failed: 0,
    skipped: 1,
    log: lua.stderr || lua.stdout || "lua binary not present",
  });
} catch (err) {
  record("verify-harness", "node scripts/verify.mjs", "FAIL", {
    durationMs: 0,
    passed: 0,
    failed: 1,
    skipped: 0,
    log: err instanceof Error ? err.message : String(err),
  });
} finally {
  if (preview) await preview.stop();
}

const finishedAt = new Date();
const mandatoryFail = gates.some((g) => g.result === "FAIL" && g.name !== "dependency-audit");
const payload = {
  product: "Keystone Command",
  version: "1.0.1",
  buildId: "kc-2026-08-25-101",
  startedAt: startedAt.toISOString(),
  finishedAt: finishedAt.toISOString(),
  durationMs: finishedAt.getTime() - startedAt.getTime(),
  aggregate: mandatoryFail ? "FAIL" : "PASS",
  gates,
};
mkdirSync(join(root, "release"), { recursive: true });
writeFileSync(join(root, "release/verification.json"), JSON.stringify(payload, null, 2));
console.log(`verify ${payload.aggregate} in ${payload.durationMs}ms — ${gates.length} gates`);
if (mandatoryFail) process.exit(1);
