# Release receipt

Product: Keystone Command 1.0.1
Package: `keystone-command` 1.0.1
Build ID: `kc-2026-08-25-101`
Track: B — PUBLISHED_DEMO_PLUS_EXPORTED_FULL_STACK
Date: 2026-08-25

## Git identity

| Field                 | Value                                                              |
| --------------------- | ------------------------------------------------------------------ |
| Branch                | `hardening/keystone-command-1.0.1`                                 |
| Baseline commit       | `07b05e0fa279142748280a8a1ab24a0cf7b5a922`                         |
| Baseline tree         | `0d6054476cb6ba0717550c43c6db8cbf20bbbe8c`                         |
| Previous published    | `02bd689f6b5438f8a7b583bf6d078e5d45a2ae1e` (child of baseline)     |
| Implementation commit | `1558cc64782ab7cb9b29d04344e1ea05d6a3095f`                         |
| Implementation tree   | `877fc8df92e6764490c7a6301cf8c62642925756`                         |
| Source-tree SHA-256   | `924e577723951834ae5f5768d8faa5fd013527e3f59c73f71d5978a31e1d9fed` |
| Published commit      | recorded in the external release record after push                 |

This file must not contain the hash of the commit that contains it.

## Status

`npm run verify` aggregate **PASS** (149840ms, 34 gates). Track B labeled demo. Live Battle.net and Warcraft Logs activation requires credentials on a secure backend with proven secret isolation (see `docs/PROVIDER_SETUP.md` and `docs/DEPLOYMENT.md`).

Secret isolation: **not proven**. `isolationProven` false. OAuth disabled. Production `DATABASE_URL` unset.

Source: https://github.com/curtisnoonan/keystone-command

## Archives

| File                                  | SHA-256                                                            |
| ------------------------------------- | ------------------------------------------------------------------ |
| `release/KeystoneCommandBridge.zip`   | `fce4a4648ec60e8df6c53ec61d7ecc9481e83e42a3a2c6a206e36adba9bf3437` |
| `release/keystone-command-source.zip` | `bd9ac892cd8531ae7eb2c0d440b130f1d90241511d354c3bbee13a94768020a2` |

## Executed this session

- `npm run verify` aggregate PASS (149840ms, 34 gates)
- `format:check` PASS
- `lint` PASS (0 errors, 1 react-refresh warning on `buttonVariants` export)
- `typecheck` PASS
- unit PASS 63/63
- contracts PASS 18/18
- integration PASS 7/7
- mode-isolation PASS 6/6
- `season:validate` PASS `sha256:105154dc92d8e6b9816aad5713f8e78ef8c581aca5f98bb59912a7406b3faf22`
- `addon:validate` PASS luaparse static (not in-game runtime)
- `db:test-migrate` PASS 0001–0004 on disposable PGLite
- Raider.IO static-data `LIVE_STATIC_DATA_VERIFIED` (`season-mn-2`)
- `npm run build` PASS
- cold-start-1 PASS
- cold-start-2 PASS
- `test:routes` PASS 22 routes
- `test:e2e` PASS 40/40
- `test:a11y:structural` PASS
- `test:a11y` (axe) PASS — 0 critical/serious
- `test:visual` PASS 37 screenshots
- secret scans PASS
- `GET /api/health` 200 version 1.0.1 operatingMode DEMO dataSource DEMO_FIXTURE database DEGRADED pglite-ephemeral

## Not executed this session

Do not record PASS:

- `production-database` — `NOT_EXECUTED_EXTERNAL_CREDENTIAL_REQUIRED`
- `lua-runtime` — `NOT_EXECUTED_PLATFORM_UNSUPPORTED`
- Live OAuth / live Battle.net character smoke
- Warcraft Logs live smoke
- Secret isolation proof
