# Changelog

## 1.0.1 — 2026-08-25

Hardening of 1.0.0 (baseline `07b05e0fa279142748280a8a1ab24a0cf7b5a922`, tree `0d6054476cb6ba0717550c43c6db8cbf20bbbe8c`). Implementation commit `1558cc64782ab7cb9b29d04344e1ea05d6a3095f`. Track B retained. Secret isolation not proven. OAuth disabled.

### Source

- Demo/Live/Degraded isolation via `src/lib/data-sources/*`. `useCommandView` switches on `operatingMode`. LIVE/DEGRADED without a snapshot is an empty `activation_required` view (no Nyxara).
- Client pages do not import `createServerFn`. Health, provider status, Armory lookup, and live deletion are API routes (`/api/health`, `/api/providers/status`, `/api/armory/lookup`, `/api/account/delete`).
- OAuth start/exchange implemented. Returns `activation_required` unless `KEYSTONE_CONFIDENTIAL_OAUTH=1` and `DATA_ENCRYPTION_KEY`.
- Armory `lookupCharacterBundle`. Demo lookup labeled `SIMULATED DEMO LOOKUP`.
- Canonical season hash excludes `contentHash`, full SHA-256 `105154dc92d8e6b9816aad5713f8e78ef8c581aca5f98bb59912a7406b3faf22`.
- PGLite: Vite `optimizeDeps.exclude` plus `scripts/pglite-assets.mjs` wasm/data copy.
- Scripts split: `build` / `db:test-migrate` / `deploy:migrate`.
- Health reads `src/lib/release/metadata.ts` (version 1.0.1, buildId `kc-2026-08-25-101`). Health does not fetch Raider.IO; `scripts/raiderio-smoke.mjs` is the live static-data gate.
- Group Finder remains player-controlled.

### Executed this session

- `npm run verify` aggregate PASS (149840ms, 34 gates)
- `format:check` PASS
- `lint` PASS (0 errors, 1 react-refresh warning on `buttonVariants` export)
- `typecheck` PASS
- unit 63/63, contracts 18/18, integration 7/7, mode-isolation 6/6
- `season:validate` PASS
- `addon:validate` PASS luaparse static (not in-game runtime)
- `db:test-migrate` PASS 0001–0004 on disposable PGLite
- Raider.IO `LIVE_STATIC_DATA_VERIFIED` `season-mn-2`
- `npm run build` PASS
- two cold starts PASS
- `test:e2e` PASS 40/40
- a11y structural PASS 21 routes
- a11y axe PASS (0 critical/serious on 21 routes)
- visual PASS 37 screenshots
- `GET /api/health` 200 version 1.0.1 operatingMode DEMO dataSource DEMO_FIXTURE database DEGRADED pglite-ephemeral

### Not executed this session

- `production-database` `NOT_EXECUTED_EXTERNAL_CREDENTIAL_REQUIRED`
- `lua-runtime` `NOT_EXECUTED_PLATFORM_UNSUPPORTED`
- Live OAuth / live Battle.net character smoke
- Warcraft Logs live smoke
- Secret isolation proof
