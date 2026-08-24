# Deployment

## Track B published demo (this host)

The Grok preview runs `startup.sh` → `npm run dev` and is the DEMO experience. Do not place Battle.net or Warcraft Logs secrets in this environment.

## Exported full-stack production

1. Provision Node 22 hosting (Vercel-compatible Nitro output from `npm run build`).
2. Provision Postgres and set `DATABASE_URL`.
3. Set `SESSION_SECRET` and `DATA_ENCRYPTION_KEY` (not `VITE_`-prefixed).
4. Register Battle.net and Warcraft Logs applications. Callbacks:
   - `{APP_URL}/api/oauth/blizzard/callback`
   - `{APP_URL}/api/oauth/warcraftlogs/callback`
   - `{APP_URL}/api/auth/*` for the app session (Google / X via Better Auth)
5. Copy `.env.example` names into the host secret store. Never commit values.
6. `npm run db:migrate` (also runs at the end of `npm run build` when `DATABASE_URL` is set).
7. `npm run db:seed` seeds **reference/season data only** — never demo users.
8. Confirm `/api/health` reports configured providers without secret values.
9. Confirm `/demo` still shows **DEMO DATA — NOT A REAL CHARACTER**.
10. Confirm a signed-in Armory lookup uses the server adapter and does not mix the demo fixture.

Native stack is TanStack Start (required by this Grok Build workspace), not Next.js.

## PGLite sidecars

`scripts/pglite-assets.mjs` copies `pglite.data` / `pglite.wasm` into the Nitro function bundle so local `vite preview` of the production output can boot without `DATABASE_URL`. Deployed production should use Neon via `DATABASE_URL`.
