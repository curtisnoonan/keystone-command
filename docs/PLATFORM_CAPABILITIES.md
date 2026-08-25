# Platform capabilities

Selected track: **TRACK B — PUBLISHED_DEMO_PLUS_EXPORTED_FULL_STACK**

Official documentation checked 2026-08-24: [x.ai/news/grok-build-for-everyone](https://x.ai/news/grok-build-for-everyone) states Build Mode can store third-party keys outside application code. It does **not** document that secret values are excluded from browser bundles, source maps, or published-app responses.

**Secret isolation is not proven.** `isolationProven` is false. Track A is forbidden while that remains true. OAuth is disabled in this preview.

`npm run verify` aggregate PASS (149700ms, 29 gates). See `docs/BUILD_STATE.md`.

| Capability               | Evidence                                                                                        | Result                                                            |
| ------------------------ | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Source workspace         | `/workspace` TanStack Start                                                                     | VERIFIED_SUPPORTED                                                |
| Git                      | `hardening/keystone-command-1.0.1` → `origin` Keystone Command                                  | VERIFIED_SUPPORTED                                                |
| Server execution         | `createServerFn`, `/api/health`, OAuth routes                                                   | VERIFIED_SUPPORTED                                                |
| Secret documentation     | Official article mentions Secrets; no isolation guarantee                                       | UNKNOWN_NOT_SAFE_TO_USE                                           |
| Sentinel isolation test  | No platform secret store available to plant a sentinel                                          | NOT_EXECUTED_PLATFORM_UNSUPPORTED                                 |
| Proven secret isolation  | No proof. Health `isolationProven: false`. OAuth disabled                                       | NOT_PROVEN                                                        |
| OAuth callback execution | Routes exist; exchange disabled until `KEYSTONE_CONFIDENTIAL_OAUTH=1` and `DATA_ENCRYPTION_KEY` | Source complete; live blocked                                     |
| Durable database         | Neon when `DATABASE_URL` set. Production `DATABASE_URL` unset here                              | `NOT_EXECUTED_EXTERNAL_CREDENTIAL_REQUIRED`                       |
| Ephemeral demo database  | PGLite. Health this session: DEGRADED `pglite-ephemeral`                                        | VERIFIED_SUPPORTED                                                |
| Background jobs          | `sync_jobs` table only                                                                          | VERIFIED_UNSUPPORTED as a queue                                   |
| Dependency install       | npm                                                                                             | VERIFIED_SUPPORTED                                                |
| Browser testing          | Playwright + Chromium. `test:e2e` executed this session (40/40)                                 | VERIFIED_SUPPORTED                                                |
| Automated accessibility  | `@axe-core/playwright` in `scripts/a11y.mjs`                                                    | a11y structural PASS; a11y axe PASS after contrast + h1 hydration |
| Visual capture           | `scripts/visual.mjs` writes Playwright screenshots to `release/evidence`                        | visual PASS                                                       |
| Lua static parsing       | `luaparse`. `addon:validate` PASS this session                                                  | VERIFIED_SUPPORTED                                                |
| Lua runtime              | `lua` binary absent                                                                             | `NOT_EXECUTED_PLATFORM_UNSUPPORTED`                               |
| ZIP generation           | Python zipfile (`scripts/addon-package.mjs`, `scripts/release-package.mjs`)                     | VERIFIED_SUPPORTED                                                |
| Publication              | Preview proxy `0.0.0.0:8080`. E2E ran against `http://127.0.0.1:8080`                           | VERIFIED_SUPPORTED                                                |
| GitHub export            | `https://github.com/curtisnoonan/keystone-command`                                              | VERIFIED_SUPPORTED                                                |
| Production build         | `npm run build` (vite + pglite sidecar copy)                                                    | PASS this session                                                 |
| Cold start sidecars      | `scripts/cold-start.mjs` cycles 1 and 2                                                         | PASS this session                                                 |
| Route-heading smoke      | `scripts/routes.mjs`                                                                            | PASS this session                                                 |
| Aggregated verify        | `npm run verify`                                                                                | PASS (149700ms, 29 gates)                                         |
