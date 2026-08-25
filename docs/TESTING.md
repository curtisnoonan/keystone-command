# Testing

## Commands that actually run

| Script                         | Runner       | Notes                                                              |
| ------------------------------ | ------------ | ------------------------------------------------------------------ |
| `npm run test:unit`            | node:test    | Season, slug, addon payload, engines, WCL SSRF, auth gate identity |
| `npm run test:contracts`       | node:test    | Battle.net, Raider.IO, Warcraft Logs fixtures                      |
| `npm run test:integration`     | node:test    | Armory without credentials, demo isolation, addon import           |
| `npm run test:routes`          | Playwright   | 22 routes render a heading                                         |
| `npm run test:e2e`             | Playwright   | 40 behaviors against a running server; exit 2 if unreachable       |
| `npm run test:a11y:structural` | Playwright   | lang/h1/main/names/alt                                             |
| `npm run test:a11y`            | Playwright   | `@axe-core/playwright`; 0 critical/serious                         |
| `npm run test:visual`          | Playwright   | screenshots under `release/evidence`                               |
| `npm run typecheck`            | tsc --noEmit |                                                                    |
| `npm run season:validate`      | custom       | Fails on placeholder IDs and missing mappings                      |
| `npm run addon:validate`       | custom       | TOC 120100; rejects ApplyToGroup / Search / network                |
| `npm run security:scan`        | custom       | Source + client bundles; never green-passes a skipped scan         |
| `npm run verify`               | aggregator   | 29 gates; aggregate PASS this session (149700ms)                   |

This session: e2e 40/40, a11y structural PASS, a11y axe PASS (after contrast + h1 hydration fixes), visual PASS, two cold starts PASS, build PASS.

## Honest non-runs

- **Live provider smoke**: `NOT_EXECUTED_EXTERNAL_CREDENTIAL_REQUIRED` — no Battle.net or Warcraft Logs secrets.
- **Lua interpreter**: `NOT_EXECUTED_PLATFORM_UNSUPPORTED`. Addon is statically scanned, not executed.
- **Clean Neon migration**: `production-database` `NOT_EXECUTED_EXTERNAL_CREDENTIAL_REQUIRED` without `DATABASE_URL`.
- **Secret isolation**: not proven. Track B. OAuth disabled.

Unsupported checks are labeled `NOT_EXECUTED_*`. They are never recorded as `PASS`.
