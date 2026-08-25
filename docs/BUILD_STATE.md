# Build state — 1.0.1

Record of **this session**. Implementation and published commits are pending until `git commit` / push. Do not write a future commit hash into this file in the same commit that creates it.

## Identity

| Field                     | Value                                                          |
| ------------------------- | -------------------------------------------------------------- |
| Product                   | Keystone Command                                               |
| Package                   | `keystone-command` 1.0.1                                       |
| Build ID                  | `kc-2026-08-24-101`                                            |
| Track                     | TRACK B — published demo + exported full stack                 |
| Branch                    | `hardening/keystone-command-1.0.1`                             |
| Baseline commit           | `07b05e0fa279142748280a8a1ab24a0cf7b5a922`                     |
| Baseline tree             | `0d6054476cb6ba0717550c43c6db8cbf20bbbe8c`                     |
| Previous published        | `02bd689f6b5438f8a7b583bf6d078e5d45a2ae1e` (child of baseline) |
| Implementation commit     | pending                                                        |
| Published commit          | pending                                                        |
| Public experience         | labeled interactive demo (Nyxara Hollowsong, synthetic)        |
| Confidential OAuth        | implemented in source, disabled in this preview                |
| Secret isolation          | **not proven**. `isolationProven` false                        |
| Production `DATABASE_URL` | unset                                                          |
| Database here             | PGLite ephemeral (`pglite-ephemeral`, health DEGRADED)         |
| Health source             | `src/lib/release/metadata.ts` via `src/lib/server/health.ts`   |

## Product (source)

- Demo/Live/Degraded isolation via `src/lib/data-sources/*`. `useCommandView` switches on `operatingMode`.
- LIVE/DEGRADED without a snapshot = `activation_required` empty view. No Nyxara.
- `hydrateCommandStore` is single-flight. `AppShell` gates children until hydrated. `/demo` hydrates, then `enterDemo`, then `Navigate` to `/app`.
- OAuth start/exchange exist. They return `activation_required` unless `KEYSTONE_CONFIDENTIAL_OAUTH=1` **and** `DATA_ENCRYPTION_KEY`.
- Armory `lookupCharacterBundle` exists. Demo lookup is labeled `SIMULATED DEMO LOOKUP`.
- Canonical season hash excludes `contentHash`, full SHA-256.
- PGLite: Vite `optimizeDeps.exclude` + `scripts/pglite-assets.mjs` copies wasm/data.
- Scripts split: `build` / `db:test-migrate` / `deploy:migrate`. `build` does not run production migrate.
- Skip links focus `#app-main`. Mobile nav `aria-label="Mobile"`. `CopyButton` always shows a textarea fallback.
- Group Finder remains player-controlled.
- a11y axe PASS after contrast + h1 hydration fixes.

## Executed this session

`npm run verify` aggregate **PASS** (`durationMs` 149700, 29 gates). `release/verification.json` `startedAt` `2026-08-25T03:29:57.623Z` `finishedAt` `2026-08-25T03:32:27.323Z`.

| Gate                   | Result                                                                                          |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| `format:check`         | PASS                                                                                            |
| `lint`                 | PASS — 0 errors, 1 react-refresh warning on `buttonVariants` export                             |
| `typecheck`            | PASS                                                                                            |
| `test:unit`            | PASS 60/60                                                                                      |
| `test:contracts`       | PASS 7/7                                                                                        |
| `test:integration`     | PASS 7/7                                                                                        |
| `season:validate`      | PASS `sha256:105154dc92d8e6b9816aad5713f8e78ef8c581aca5f98bb59912a7406b3faf22`                  |
| `addon:validate`       | PASS luaparse static (not in-game runtime)                                                      |
| `db:test-migrate`      | PASS 0001 + 0002 + 0003 on disposable PGLite                                                    |
| `npm run build`        | PASS                                                                                            |
| cold-start-1           | PASS                                                                                            |
| cold-start-2           | PASS                                                                                            |
| `test:routes`          | PASS 22 routes                                                                                  |
| `test:e2e`             | PASS 40/40                                                                                      |
| `test:a11y:structural` | PASS                                                                                            |
| `test:a11y` (axe)      | PASS after contrast + h1 hydration fixes — 0 critical/serious on 21 routes                      |
| `test:visual`          | PASS 37 screenshots                                                                             |
| `GET /api/health`      | 200 version 1.0.1 operatingMode DEMO dataSource DEMO_FIXTURE database DEGRADED pglite-ephemeral |

## Not executed this session

Do not record PASS:

- `production-database` — `NOT_EXECUTED_EXTERNAL_CREDENTIAL_REQUIRED` (`DATABASE_URL` unset)
- `lua-runtime` — `NOT_EXECUTED_PLATFORM_UNSUPPORTED` (`lua` binary not present)
- Live Battle.net / Warcraft Logs OAuth smoke
- Secret isolation proof (`isolationProven` remains false)

## Isolation and track

Secret isolation is **not proven**. Track B. OAuth disabled. Production `DATABASE_URL` unset. `publicConfigStatus().isolationProven` is `false`.

## Health observation this session

```
GET /api/health 200
version 1.0.1
operatingMode DEMO
dataSource DEMO_FIXTURE
database DEGRADED
databaseType pglite-ephemeral
isolationProven false
oauthLive false
```
