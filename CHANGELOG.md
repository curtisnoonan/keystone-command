# Changelog

## 1.0.1 — 2026-08-24

Hardening of 1.0.0 (baseline `07b05e0fa279142748280a8a1ab24a0cf7b5a922`, tree `0d6054476cb6ba0717550c43c6db8cbf20bbbe8c`). Implementation commit not created yet. Track B retained. Secret isolation not proven. OAuth disabled.

### Source

- Demo/Live/Degraded isolation via `src/lib/data-sources/*`. `useCommandView` switches on `operatingMode`. LIVE/DEGRADED without a snapshot is an empty `activation_required` view (no Nyxara).
- `hydrateCommandStore` single-flight. AppShell gates children until hydrated. `/demo` hydrates, then `enterDemo`, then Navigate to `/app`.
- OAuth start/exchange implemented. Returns `activation_required` unless `KEYSTONE_CONFIDENTIAL_OAUTH=1` and `DATA_ENCRYPTION_KEY`.
- Armory `lookupCharacterBundle`. Demo lookup labeled `SIMULATED DEMO LOOKUP`.
- Canonical season hash excludes `contentHash`, full SHA-256.
- PGLite: Vite `optimizeDeps.exclude` plus `scripts/pglite-assets.mjs` wasm/data copy.
- Scripts split: `build` / `db:test-migrate` / `deploy:migrate`.
- Skip links focus `#app-main`. Mobile nav `aria-label="Mobile"`. CopyButton always shows a textarea fallback.
- Group Finder remains player-controlled.
- Health reads `src/lib/release/metadata.ts` (version 1.0.1, buildId `kc-2026-08-24-101`).
- a11y axe PASS after contrast + h1 hydration fixes.

### Executed this session

- `npm run verify` aggregate PASS (149700ms, 29 gates)
- `format:check` PASS
- `lint` PASS (0 errors, 1 react-refresh warning on `buttonVariants` export)
- `typecheck` PASS
- unit 60/60, contracts 7/7, integration 7/7
- `season:validate` PASS `sha256:105154dc92d8e6b9816aad5713f8e78ef8c581aca5f98bb59912a7406b3faf22`
- `addon:validate` PASS luaparse static (not in-game runtime)
- `db:test-migrate` PASS 0001+0002+0003 on disposable PGLite
- `npm run build` PASS
- two cold starts PASS
- `test:e2e` PASS 40/40
- a11y structural PASS
- a11y axe PASS (after contrast + h1 hydration fixes)
- visual PASS
- `GET /api/health` 200 version 1.0.1 operatingMode DEMO dataSource DEMO_FIXTURE database DEGRADED pglite-ephemeral

### Not executed this session

- `production-database` `NOT_EXECUTED_EXTERNAL_CREDENTIAL_REQUIRED`
- `lua-runtime` `NOT_EXECUTED_PLATFORM_UNSUPPORTED`
- Live OAuth / live provider credential smoke
- Secret isolation proof

### Isolation

Secret isolation not proven. OAuth disabled. `isolationProven` false. Production `DATABASE_URL` unset. Track B.

## 1.0.0 — 2026-08-24

Initial Track B demo release.
