# Release receipt

Product: Keystone Command 1.0.1
Package: `keystone-command` 1.0.1
Build ID: `kc-2026-08-24-101`
Track: B — PUBLISHED_DEMO_PLUS_EXPORTED_FULL_STACK
Date: 2026-08-24

## Git identity

| Field                 | Value                                                          |
| --------------------- | -------------------------------------------------------------- |
| Branch                | `hardening/keystone-command-1.0.1`                             |
| Baseline commit       | `07b05e0fa279142748280a8a1ab24a0cf7b5a922`                     |
| Baseline tree         | `0d6054476cb6ba0717550c43c6db8cbf20bbbe8c`                     |
| Previous published    | `02bd689f6b5438f8a7b583bf6d078e5d45a2ae1e` (child of baseline) |
| Implementation commit | pending — not created yet                                      |
| Published commit      | pending                                                        |

Implementation and published hashes are filled only after the corresponding git commit exists. This file in the implementation commit must not contain that commit's own hash.

## Status

`npm run verify` aggregate **PASS** (149700ms, 29 gates). Track B demo release pending implementation commit and push.

Published experience: interactive DEMO with labeled synthetic Balance Druid Nyxara Hollowsong. Live Battle.net and Warcraft Logs activation requires credentials on a secure backend (see `docs/PROVIDER_SETUP.md` and `docs/DEPLOYMENT.md`).

Secret isolation: **not proven**. `isolationProven` false. OAuth disabled. Production `DATABASE_URL` unset.

Source: https://github.com/curtisnoonan/keystone-command

## Executed this session

- `npm run verify` aggregate PASS (149700ms, 29 gates)
- `format:check` PASS
- `lint` PASS (0 errors, 1 react-refresh warning on `buttonVariants` export)
- `typecheck` PASS
- unit PASS 60/60
- contracts PASS 7/7
- integration PASS 7/7
- `season:validate` PASS `sha256:105154dc92d8e6b9816aad5713f8e78ef8c581aca5f98bb59912a7406b3faf22`
- `addon:validate` PASS luaparse static (not in-game runtime)
- `db:test-migrate` PASS 0001+0002+0003 on disposable PGLite
- `npm run build` PASS
- cold-start-1 PASS
- cold-start-2 PASS
- `test:e2e` PASS 40/40
- `test:a11y:structural` PASS
- `test:a11y` (axe) PASS after contrast + h1 hydration fixes
- `test:visual` PASS
- `GET /api/health` 200 version 1.0.1 operatingMode DEMO dataSource DEMO_FIXTURE database DEGRADED pglite-ephemeral

## Not executed this session

Do not record PASS:

- `production-database` — `NOT_EXECUTED_EXTERNAL_CREDENTIAL_REQUIRED`
- `lua-runtime` — `NOT_EXECUTED_PLATFORM_UNSUPPORTED`
- Live OAuth / live provider credential smoke
- Secret isolation proof
