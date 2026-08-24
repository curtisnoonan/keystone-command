# Provider setup

## Battle.net

1. Register a client at the Blizzard developer portal.
2. Redirect URL: `{APP_URL}/api/oauth/blizzard/callback`
3. Development: `http://127.0.0.1:8080/api/oauth/blizzard/callback`
4. Scope: `wow.profile` for account-character discovery. Client-credentials for public Profile/Game Data.
5. `openid` only if you need identity claims and current docs still list it.
6. Place `BLIZZARD_CLIENT_ID` and `BLIZZARD_CLIENT_SECRET` in the **server** environment. Never `VITE_`.
7. User tokens follow returned expiry metadata. No invented refresh flow.
8. Reconnect preserves the selected character; public Armory refreshes keep using the application token.

## Warcraft Logs

1. Register an API v2 client.
2. Redirect: `{APP_URL}/api/oauth/warcraftlogs/callback`
3. Public data: client-credentials.
4. Private reports: user authorization, encrypted storage, deletion.
5. Always query `rateLimitData`. Do not hardcode 3600 points/hour.

## Raider.IO

Current public developer API does not require an application key for the endpoints used here. Respect live rate-limit headers. Always link back to Raider.IO.

## Track B activation

Deploy this repository to a host that can keep secrets server-side (Node + Postgres). Set the variables in `.env.example`. Run `npm run db:migrate`, `npm run season:validate`, then a bounded smoke test.
