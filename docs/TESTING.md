# Testing

## Commands that actually run

| Script | Runner | Notes |
| --- | --- | --- |
| `npm run test:unit` | node:test | Season, slug, addon payload, engines, WCL SSRF, auth gate identity |
| `npm run test:contracts` | node:test | Battle.net, Raider.IO, Warcraft Logs fixtures |
| `npm run test:integration` | node:test | Armory without credentials, demo isolation, addon import |
| `npm run test:e2e` | Playwright | 22 routes against a running server; exit 2 if unreachable |
| `npm run test:a11y` | Playwright | lang/h1/main/names/alt on 9 routes; not an axe audit |
| `npm run typecheck` | tsc --noEmit | |
| `npm run season:validate` | custom | Fails on placeholder IDs and missing mappings |
| `npm run addon:validate` | custom | TOC 120100; rejects ApplyToGroup / Search / network |
| `npm run security:scan` | custom | Source + client bundles; never green-passes a skipped scan |
| `npm run verify` | aggregator | season, addon, security, unit, contracts, typecheck |

## Honest non-runs

- **axe-core**: not installed. a11y script still inspects the live DOM; it does not claim axe coverage.
- **Live provider smoke**: `NOT_EXECUTED_EXTERNAL_CREDENTIAL_REQUIRED` — no Battle.net or Warcraft Logs secrets.
- **Lua interpreter**: missing. Addon is statically scanned, not executed.
- **Clean Neon migration**: skipped without `DATABASE_URL`.

Unsupported checks are labeled `NOT_EXECUTED_*`. They are never recorded as `PASS`.
