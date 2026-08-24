# Architecture

TanStack Start + React 19 + Tailwind v4. Server functions in `src/lib/server` dynamically import `*.server.ts` adapters so secrets stay off the client.

- UI: `src/routes`, `src/components`
- Domain: `src/lib/domain`, engines in `src/lib/recommendations` and `src/lib/progression`
- Providers: `src/lib/providers/{blizzard,raiderio,warcraftlogs}`
- Season: `data/seasons/midnight-season-2.json`
- Addon: `addon/KeystoneCommandBridge`
- Auth: Better Auth (Google/X) for app sessions; Battle.net is a data connection
