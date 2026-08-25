# Hardening audit — Keystone Command 1.0.1

Baseline (1.0.0 implementation): `07b05e0fa279142748280a8a1ab24a0cf7b5a922`
Baseline tree: `0d6054476cb6ba0717550c43c6db8cbf20bbbe8c`
Previous published: `02bd689f6b5438f8a7b583bf6d078e5d45a2ae1e` (child of baseline)
Prior 1.0.1 commits on this branch: `9c4c56a` (implementation), `74a33ed` (artifacts)
This pass continues 1.0.1 on `hardening/keystone-command-1.0.1`. New implementation/artifact hashes are recorded after the corresponding git commits exist.

Package: `keystone-command` 1.0.1. Build ID: `kc-2026-08-25-101`. Track B. `isolationProven` false.

| ID  | Original assertion                       | Observed                                                        | Severity | Resolution                                                                           | Final status                                                     |
| --- | ---------------------------------------- | --------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| H1  | One hash is HEAD, tree, and published    | `02bd689` is child of `07b05e0`                                 | Medium   | Separate BASELINE / IMPLEMENTATION / PUBLISHED fields                                | Closed                                                           |
| H2  | Format PASS                              | Prettier failed in 1.0.0                                        | High     | `format` + `format:check`, ignore platform chrome                                    | Closed — format:check PASS                                       |
| H3  | `useCommandView` always demo             | Confirmed in 1.0.0                                              | Critical | Demo/Live/Degraded sources                                                           | Closed — isolation tests PASS                                    |
| H4  | `/api/health` hardcoded 1.0.0            | Confirmed                                                       | High     | `src/lib/release/metadata.ts`; env-only commit fields (no `child_process` in SSR)    | Closed                                                           |
| H5  | OAuth callback is `not_live` scaffold    | Confirmed in 1.0.0                                              | High     | Start/state/exchange/encrypt/persist/disconnect                                      | Closed as source-complete; live disabled                         |
| H6  | E2E is route smoke                       | Confirmed                                                       | High     | `test:routes` vs `test:e2e` (40 behaviors)                                           | Closed in 9c4c56a                                                |
| H7  | a11y structural only                     | Confirmed                                                       | High     | axe + structural                                                                     | Closed in 9c4c56a                                                |
| H8  | PGLite sidecar missing                   | Confirmed                                                       | Critical | `pglite-assets.mjs` + two cold starts                                                | Closed in 9c4c56a                                                |
| H9  | Build mutates production DB              | `build` chained migrate                                         | High     | Split migrate scripts                                                                | Closed                                                           |
| H10 | Secret isolation proven                  | Docs mention Secrets                                            | High     | Official-docs check 2026-08-25; no sentinel store                                    | Closed as Track B; isolation **not** proven                      |
| H11 | Contract tests too narrow                | 7 schema tests only                                             | High     | `tests/contracts/http.test.ts` 400/401/403/404/429/500/timeout/malformed/drift       | Closed this pass                                                 |
| H12 | Raider.IO listed credential-blocked      | Public API needs no key                                         | High     | Live static-data smoke `season-mn-2`                                                 | Closed this pass — `LIVE_STATIC_DATA_VERIFIED`                   |
| H13 | OAuth encrypt did not persist/disconnect | Exchange returned ciphertext only                               | High     | `store.server.ts` + disconnect routes + 0004 unique index                            | Closed this pass (source). Durable persist requires DATABASE_URL |
| H14 | Health raiderio UNKNOWN                  | Live RIO fetch made health miss 2s window                       | Medium   | Probe moved to `scripts/raiderio-smoke.mjs`; health stays off the live hot path      | Closed — smoke is the live gate; health reports `UNKNOWN`        |
| H15 | Settings missing targets                 | Spec/M+/raid/main missing                                       | Medium   | Settings fields persisted in demo store                                              | Closed this pass                                                 |
| H16 | Live deletion was a fake message         | Button set a string                                             | High     | POST `/api/account/delete` (not a client-imported server fn); 503 without durable DB | Closed this pass                                                 |
| H17 | Cold-start `ssr_exports` SyntaxError     | Client imported `createServerFn` + `child_process` git metadata | Critical | Delete `account.ts` server fn; env-only metadata; API route for deletion             | Closed this pass — two clean cold starts required after the fix  |

## Isolation (H3 / H10)

Product isolation: LIVE/DEGRADED never contain Nyxara sentinels. Tested.

Platform secret isolation: **not proven**. Official Build Mode docs say keys can be stored outside app code; they do not document the server/client boundary for published apps. No writable secret store existed here for a sentinel. Confidential OAuth remains off.

## Raider.IO (H12)

Public unauthenticated static-data request succeeded this session:

`LIVE_STATIC_DATA_VERIFIED` for `season-mn-2` (expansion_id=11). Rate-limit taken from response headers. Character-specific live data: `LIVE_CHARACTER_DATA_NOT_TESTED_NO_AUTHORIZED_CHARACTER`.

## Cold start / SSR graph (H17)

`createServerFn` + `authMiddleware` in `src/lib/server/account.ts` was statically imported from `src/routes/app/data-export.tsx`. Combined with `node:child_process` git lookups in `src/lib/release/metadata.ts`, the production server failed first-request with `SyntaxError: Export 'ssr_exports' is not defined`.

Repair: metadata is env-only; live deletion is `POST /api/account/delete` with dynamic server imports; the client only `fetch`es. Remaining client-imported `createServerFn` modules (`lookupArmory`, `getHealth`, `getProviderStatus`) were converted to `/api/armory/lookup`, `/api/health`, and `/api/providers/status`. Health does not call Raider.IO (2s waitForHealth window). Dedicated gate: `scripts/raiderio-smoke.mjs`. `scripts/serve-preview.mjs` prepends `node_modules/.bin` to PATH so cold-start does not depend on an `npm`-injected PATH.
