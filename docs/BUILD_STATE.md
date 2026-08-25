# Build state — 1.0.1

Record of this session after `npm run verify` PASS. Implementation commit exists. Published commit is recorded only after the artifacts commit is created and pushed.

## Identity

| Field                     | Value                                                              |
| ------------------------- | ------------------------------------------------------------------ |
| Product                   | Keystone Command                                                   |
| Package                   | `keystone-command` 1.0.1                                           |
| Build ID                  | `kc-2026-08-25-101`                                                |
| Track                     | TRACK B — published demo + exported full stack                     |
| Branch                    | `hardening/keystone-command-1.0.1`                                 |
| Baseline commit           | `07b05e0fa279142748280a8a1ab24a0cf7b5a922`                         |
| Baseline tree             | `0d6054476cb6ba0717550c43c6db8cbf20bbbe8c`                         |
| Previous published        | `02bd689f6b5438f8a7b583bf6d078e5d45a2ae1e` (child of baseline)     |
| Implementation commit     | `1558cc64782ab7cb9b29d04344e1ea05d6a3095f`                         |
| Implementation tree       | `877fc8df92e6764490c7a6301cf8c62642925756`                         |
| Source-tree SHA-256       | `924e577723951834ae5f5768d8faa5fd013527e3f59c73f71d5978a31e1d9fed` |
| Published commit          | recorded after artifacts commit                                    |
| Public experience         | labeled interactive demo (Nyxara Hollowsong, synthetic)            |
| Confidential OAuth        | implemented in source, disabled in this preview                    |
| Secret isolation          | **not proven**. `isolationProven` false                            |
| Production `DATABASE_URL` | unset                                                              |
| Database here             | PGLite ephemeral (`pglite-ephemeral`, health DEGRADED)             |
| Health source             | `src/lib/release/metadata.ts` via `src/lib/server/health.ts`       |

## Product (source)

- Demo/Live/Degraded isolation via `src/lib/data-sources/*`. `useCommandView` switches on `operatingMode`.
- LIVE/DEGRADED without a snapshot = `activation_required` empty view. No Nyxara.
- Client pages do not import `createServerFn`. Health, provider status, Armory lookup, and live deletion are API routes.
- OAuth start/exchange exist. They return `activation_required` unless `KEYSTONE_CONFIDENTIAL_OAUTH=1` **and** `DATA_ENCRYPTION_KEY`.
- Armory `lookupCharacterBundle` exists. Demo lookup is labeled `SIMULATED DEMO LOOKUP`.
- Canonical season hash excludes `contentHash`, full SHA-256 `105154dc92d8e6b9816aad5713f8e78ef8c581aca5f98bb59912a7406b3faf22`.
- PGLite: Vite `optimizeDeps.exclude` + `scripts/pglite-assets.mjs` copies wasm/data.
- Scripts split: `build` / `db:test-migrate` / `deploy:migrate`. `build` does not run production migrate.
- Group Finder remains player-controlled.

## Executed this session

`npm run verify` aggregate **PASS** (`durationMs` 149840, 34 gates). `release/verification.json` `startedAt` `2026-08-25T06:11:33.922Z` `finishedAt` `2026-08-25T06:14:03.762Z`.

| Gate                          | Result                                                                                          |
| ----------------------------- | ----------------------------------------------------------------------------------------------- |
| `format:check`                | PASS                                                                                            |
| `lint`                        | PASS — 0 errors, 1 react-refresh warning on `buttonVariants` export                             |
| `typecheck`                   | PASS                                                                                            |
| `test:unit`                   | PASS 63/63                                                                                      |
| `test:contracts`              | PASS 18/18                                                                                      |
| `test:integration`            | PASS 7/7                                                                                        |
| mode-isolation                | PASS 6/6                                                                                        |
| `season:validate`             | PASS `sha256:105154dc92d8e6b9816aad5713f8e78ef8c581aca5f98bb59912a7406b3faf22`                  |
| `addon:validate`              | PASS luaparse static (not in-game runtime)                                                      |
| `db:test-migrate`             | PASS 0001–0004 on disposable PGLite                                                             |
| `raiderio:smoke`              | PASS `LIVE_STATIC_DATA_VERIFIED` `season-mn-2`                                                  |
| `npm run build`               | PASS                                                                                            |
| cold-start-1                  | PASS `http://127.0.0.1:33709`                                                                   |
| cold-start-2                  | PASS `http://127.0.0.1:42265`                                                                   |
| `test:routes`                 | PASS 22 routes                                                                                  |
| `test:e2e`                    | PASS 40/40 behaviors                                                                            |
| `test:a11y:structural`        | PASS 21 routes                                                                                  |
| `test:a11y` (axe)             | PASS — 0 critical/serious on 21 routes                                                          |
| `test:visual`                 | PASS 37 screenshots                                                                             |
| dependency-audit              | PASS 0 vulnerabilities                                                                          |
| source/bundle/map secret scan | PASS (0 source maps emitted)                                                                    |
| checksums                     | PASS                                                                                            |
| `GET /api/health`             | 200 version 1.0.1 operatingMode DEMO dataSource DEMO_FIXTURE database DEGRADED pglite-ephemeral |

## Not executed this session

Do not record PASS:

- `production-database` — `NOT_EXECUTED_EXTERNAL_CREDENTIAL_REQUIRED` (`DATABASE_URL` unset)
- `lua-runtime` — `NOT_EXECUTED_PLATFORM_UNSUPPORTED` (`lua` binary not present)
- Live Battle.net / Warcraft Logs OAuth smoke
- Secret isolation proof (`isolationProven` remains false)
- Raider.IO character-specific live data (`LIVE_CHARACTER_DATA_NOT_TESTED_NO_AUTHORIZED_CHARACTER`)

## Isolation and track

Secret isolation is **not proven**. Track B. OAuth disabled. Production `DATABASE_URL` unset. `publicConfigStatus().isolationProven` is `false`. LIVE/DEGRADED serialized output contains no Nyxara sentinels.
