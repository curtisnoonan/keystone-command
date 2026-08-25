# Hardening audit — Keystone Command 1.0.1

Baseline (1.0.0 implementation): `07b05e0fa279142748280a8a1ab24a0cf7b5a922`
Baseline tree: `0d6054476cb6ba0717550c43c6db8cbf20bbbe8c`
Previous published: `02bd689f6b5438f8a7b583bf6d078e5d45a2ae1e` (child of baseline)
1.0.1 implementation commit: pending (not created yet)
Published commit: pending
Branch: `hardening/keystone-command-1.0.1`

Package: `keystone-command` 1.0.1. Build ID: `kc-2026-08-24-101`. Track B. `isolationProven` false.

`npm run verify` aggregate **PASS** (149700ms, 29 gates). Secret isolation still **not proven**. OAuth disabled.

| ID  | Original assertion                    | Observed in 1.0.0 / source                                       | Severity | Resolution                                                                                         | Status this session                                                       |
| --- | ------------------------------------- | ---------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| H1  | One hash is HEAD, tree, and published | `02bd689` is child of `07b05e0`; later commit refreshed receipts | Medium   | Separate BASELINE / IMPLEMENTATION / PUBLISHED fields in metadata + receipts                       | Closed in source. Implementation/published commits still pending          |
| H2  | Format PASS                           | Prettier `--check` failed in 1.0.0                               | High     | `format` + `format:check`                                                                          | Closed by executed gate: `format:check` PASS                              |
| H3  | `useCommandView` always demo          | Confirmed `demoCommandView()` on every mode                      | Critical | Demo/Live/Degraded sources in `src/lib/data-sources/*`; `useCommandView` switches on operatingMode | Closed in source. Isolation unit + integration + E2E 33–34 executed       |
| H4  | `/api/health` hardcoded 1.0.0         | Confirmed                                                        | High     | `src/lib/release/metadata.ts`; health unit test                                                    | Closed. GET `/api/health` 200 version 1.0.1 this session                  |
| H5  | OAuth callback is `not_live` scaffold | Confirmed                                                        | High     | Full start/state/exchange/encrypt source; live exchange off unless isolation flags                 | Closed as source-complete. Live OAuth disabled. Not live-smoke-tested     |
| H6  | E2E is route smoke                    | Confirmed                                                        | High     | `test:routes` (headings) vs `test:e2e` (40 behaviors)                                              | Closed. E2E 40/40 PASS. `test:routes` PASS                                |
| H7  | a11y structural only                  | Confirmed                                                        | High     | `scripts/a11y.mjs` (`@axe-core/playwright`) + `scripts/a11y-structural.mjs`                        | Closed. a11y structural PASS. a11y axe PASS after contrast + h1 hydration |
| H8  | PGLite sidecar missing on first boot  | Confirmed in 1.0.0 preview log                                   | Critical | Vite `optimizeDeps.exclude` + `scripts/pglite-assets.mjs` + two cold-start scripts                 | Closed. `npm run build` PASS. cold-start-1 PASS. cold-start-2 PASS        |
| H9  | Build mutates production DB           | `build` chained `db:migrate`                                     | High     | Split `build` / `db:test-migrate` / `deploy:migrate`                                               | Closed in source. `db:test-migrate` PASS. Production `DATABASE_URL` unset |
| H10 | Secret isolation proven               | Docs mention Secrets; no server/client isolation proof           | High     | Track B retained; OAuth disabled; `publicConfigStatus().isolationProven` hardcoded `false`         | Closed as Track B. Isolation **not** proven. Do not treat as PASS         |

## Executed this session

`npm run verify` aggregate **PASS** (`durationMs` 149700, 29 gates).

| Gate                   | Result                                                                                              |
| ---------------------- | --------------------------------------------------------------------------------------------------- |
| `format:check`         | PASS                                                                                                |
| `lint`                 | PASS — 0 errors, 1 react-refresh warning on `buttonVariants` export                                 |
| `typecheck`            | PASS                                                                                                |
| `test:unit`            | PASS 60/60                                                                                          |
| `test:contracts`       | PASS 7/7                                                                                            |
| `test:integration`     | PASS 7/7                                                                                            |
| `season:validate`      | PASS `sha256:105154dc92d8e6b9816aad5713f8e78ef8c581aca5f98bb59912a7406b3faf22`                      |
| `addon:validate`       | PASS luaparse static (not in-game runtime)                                                          |
| `db:test-migrate`      | PASS 0001 + 0002 + 0003 on disposable PGLite                                                        |
| `npm run build`        | PASS                                                                                                |
| cold-start-1           | PASS                                                                                                |
| cold-start-2           | PASS                                                                                                |
| `test:e2e`             | PASS 40/40                                                                                          |
| `test:a11y:structural` | PASS                                                                                                |
| `test:a11y` (axe)      | PASS after contrast + h1 hydration fixes                                                            |
| `test:visual`          | PASS                                                                                                |
| `GET /api/health`      | 200, version 1.0.1, operatingMode DEMO, dataSource DEMO_FIXTURE, database DEGRADED pglite-ephemeral |

## Not executed this session

Do not record PASS for these:

- `production-database` — `NOT_EXECUTED_EXTERNAL_CREDENTIAL_REQUIRED` (`DATABASE_URL` unset)
- `lua-runtime` — `NOT_EXECUTED_PLATFORM_UNSUPPORTED` (`lua` binary not present)
- Live Battle.net / Warcraft Logs credential smoke
- Secret isolation proof

## Isolation (H3 / H10)

Product isolation (demo sentinels never appear in LIVE/DEGRADED) is implemented and tested:

- `src/lib/data-sources/{demo,live,degraded,select,sentinels,envelope}.ts`
- `useCommandView` reads `operatingMode` from the store and calls `buildCommandEnvelope`
- LIVE/DEGRADED without `liveSnapshot` → empty character, `activation_required`, no Nyxara
- Unit `tests/unit/isolation.test.ts`, integration `tests/integration/modes.test.ts`, E2E behaviors 33–34

Platform secret isolation is **not** proven:

- `publicConfigStatus().isolationProven` is `false`
- No sentinel was planted in a platform secret store
- Confidential OAuth stays off unless `KEYSTONE_CONFIDENTIAL_OAUTH=1` **and** `DATA_ENCRYPTION_KEY`
- Production `DATABASE_URL` is unset

Track A is forbidden while secret isolation is unproven. Track B. OAuth disabled.
