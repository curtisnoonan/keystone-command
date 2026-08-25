# Platform capabilities

Selected track: **TRACK B — PUBLISHED_DEMO_PLUS_EXPORTED_FULL_STACK**

## Official documentation (checked 2026-08-25)

Sources:

- [Introducing Build Mode](https://x.ai/news/grok-build-mode) / [Grok Build for everyone](https://x.ai/news/grok-build-for-everyone)
- [Grok Build CLI](https://x.ai/news/grok-build-cli)
- [x.ai/build](https://x.ai/build)

Exact documented claims used here:

- Build Mode can “Store API keys for third-party services outside your app's code.”
- Published apps can be shared as a link; projects can be exported to GitHub.

**Not documented** in those official pages (as of this check):

- Whether secret values are excluded from browser bundles, source maps, or published-app responses
- The token-exchange model for OAuth callbacks on a published grok.me app
- Isolation guarantees for confidential client secrets
- Durable multi-user database semantics for published apps vs preview PGLite

A third-party July 2026 CLI repository-upload report is **not** used as evidence in this product. Isolation is decided only from official docs plus tests we can run here.

## Sentinel test

No writable platform secret store was available in this workspace to plant a non-production sentinel. `isolationProven` remains `false`. Confidential OAuth stays disabled (`KEYSTONE_CONFIDENTIAL_OAUTH` unset).

A client-bundle scan still runs: provider secret **values** must not appear in source, generated JS, or source maps. Server-only env names without a `VITE_` prefix are not injected into the browser by the Vite env contract.

## Capability table

| Capability                   | Evidence                                                                     | Result                                      |
| ---------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------- |
| Source workspace             | `/workspace` TanStack Start                                                  | VERIFIED_SUPPORTED                          |
| Git                          | `hardening/keystone-command-1.0.1` → `origin` Keystone Command               | VERIFIED_SUPPORTED                          |
| Server execution             | `createServerFn`, `/api/health`, OAuth routes                                | VERIFIED_SUPPORTED                          |
| Secret documentation         | Official article mentions Secrets; no isolation guarantee                    | UNKNOWN_NOT_SAFE_TO_USE                     |
| Sentinel isolation test      | No plantable secret store                                                    | NOT_EXECUTED_PLATFORM_UNSUPPORTED           |
| Proven secret isolation      | Health `isolationProven: false`. OAuth disabled                              | NOT_PROVEN                                  |
| OAuth callback execution     | Start/exchange/disconnect/encrypt/persist source complete; live exchange off | Source complete; live blocked               |
| Durable database             | Neon when `DATABASE_URL` set                                                 | `NOT_EXECUTED_EXTERNAL_CREDENTIAL_REQUIRED` |
| Ephemeral demo database      | PGLite. Health: DEGRADED `pglite-ephemeral`                                  | VERIFIED_SUPPORTED                          |
| Background jobs              | `sync_jobs` table only                                                       | VERIFIED_UNSUPPORTED as a queue             |
| Browser testing              | Playwright                                                                   | VERIFIED_SUPPORTED                          |
| Automated accessibility      | `@axe-core/playwright`                                                       | VERIFIED_SUPPORTED                          |
| Visual capture               | `scripts/visual.mjs`                                                         | VERIFIED_SUPPORTED                          |
| Lua static parsing           | `luaparse`                                                                   | VERIFIED_SUPPORTED                          |
| Lua runtime                  | `lua` binary absent                                                          | `NOT_EXECUTED_PLATFORM_UNSUPPORTED`         |
| ZIP generation               | Python zipfile                                                               | VERIFIED_SUPPORTED                          |
| Publication                  | Grok preview on the app host                                                 | VERIFIED_SUPPORTED                          |
| GitHub export                | https://github.com/curtisnoonan/keystone-command                             | VERIFIED_SUPPORTED                          |
| Raider.IO public static-data | `scripts/raiderio-smoke.mjs` against expansion_id=11                         | LIVE_STATIC_DATA_VERIFIED (`season-mn-2`)   |

Track A is forbidden while secret isolation is unproven. Track B. OAuth disabled.
