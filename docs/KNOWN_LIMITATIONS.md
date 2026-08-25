# Known limitations — 1.0.1

## Platform

- Secret isolation is **not proven**. `isolationProven` is false. Official Grok Build docs mention storing keys outside app code but do not document a server-only boundary for published apps. No sentinel isolation test was run. Track B. OAuth disabled.
- OAuth is implemented in source and disabled in this preview. Start/exchange return `activation_required` unless `KEYSTONE_CONFIDENTIAL_OAUTH=1` **and** `DATA_ENCRYPTION_KEY`.
- Production `DATABASE_URL` is unset. No durable multi-user Postgres is configured here. Health reports database DEGRADED / `pglite-ephemeral`. `production-database` is `NOT_EXECUTED_EXTERNAL_CREDENTIAL_REQUIRED`.
- No Lua runtime or WoW client is available. `addon:validate` is `luaparse` static plus forbidden-API scan. `lua-runtime` is `NOT_EXECUTED_PLATFORM_UNSUPPORTED`.
- `npm run verify` aggregate PASS (149700ms, 29 gates): e2e 40/40, a11y structural PASS, a11y axe PASS (after contrast + h1 hydration fixes), visual PASS, two cold starts PASS, build PASS.

## External credentials

- Battle.net application credentials are unset. Public Armory lookup and account OAuth are not live-smoke-tested. `lookupCharacterBundle` exists in source; without credentials it reports missing credentials rather than mixing demo data.
- Warcraft Logs client credentials are unset. GraphQL and private OAuth are not live-smoke-tested.
- Raider.IO character-data smoke is not run (no authorized real character). A public static-data smoke may run when outbound networking is allowed.

## Product honesty

- LIVE and DEGRADED never fall back to Nyxara or other demo sentinels. Without a live snapshot the view is empty `activation_required`.
- Demo findings, reports, and gear candidates are labeled synthetic. Demo character is Nyxara Hollowsong.
- Demo lookup on Characters is labeled `SIMULATED DEMO LOOKUP` and does not call Battle.net.
- Group Finder search, listing, apply, invite, accept, and decline remain player-controlled.
- Acceptance estimates are estimates. They are not guarantees and do not scrape other players.

## Lint

- `lint` PASS this session with 0 errors. One react-refresh warning remains on the `buttonVariants` export in `src/components/ui/button.tsx`.

## Secondary season data

- Crest costs, catalyst rules, drop rates, and late-season currencies that lack a current official source stay excluded or user-entered.
- Midnight Season 2 is not claimed to be the expansion's final season.
