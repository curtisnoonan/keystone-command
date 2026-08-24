# Platform capabilities

Selected track: **TRACK B — PUBLISHED_DEMO_PLUS_EXPORTED_FULL_STACK**

| Capability | Test | Evidence | Result | Consequence |
| --- | --- | --- | --- | --- |
| Source workspace | Listed `/workspace` | TanStack Start template, Node 22 | VERIFIED_SUPPORTED | Improve in place; do not replace with Next.js |
| Git repository | `git status` | fatal: not a git repository | VERIFIED_UNSUPPORTED until `git init` | Init during export |
| Terminal | Ran probes | Node, curl, python | VERIFIED_SUPPORTED | |
| File creation | Wrote sentinel | success | VERIFIED_SUPPORTED | |
| Dependency install | `npm` present, node_modules populated | success | VERIFIED_SUPPORTED | |
| Build commands | package.json scripts | success | VERIFIED_SUPPORTED | |
| GitHub export | `gh` binary present; connected GitHub tools | unknown until export call | UNKNOWN_NOT_SAFE_TO_USE until attempted | Try at release |
| Archive / ZIP | `zip` missing; Python zipfile works | python zipfile ok | VERIFIED_SUPPORTED | Addon packaged via Python |
| Publication | Preview proxy 0.0.0.0:8080 | sandbox contract | VERIFIED_SUPPORTED | Demo published via Grok preview |
| Custom domain | Not configurable here | no DNS API | VERIFIED_UNSUPPORTED | |
| Genuine server execution | TanStack `createServerFn` + API routes | server handlers exist; outbound fetch to Raider.IO succeeded from Node | VERIFIED_SUPPORTED in this runtime / Vercel | OAuth still needs isolated secrets |
| Secret isolation | No platform Secrets UI; `XAI_API_KEY` in process.env; `BLIZZARD_*` unset; AGENTS forbids `.env` | cannot prove a sentinel secret is excluded from every client bundle without a dedicated secret store | UNKNOWN_NOT_SAFE_TO_USE | Prohibit live confidential OAuth in the published Grok app |
| OAuth callback routes | `/api/oauth/blizzard/callback` implemented | route exists; no live client | VERIFIED_SUPPORTED as source; live exchange blocked | |
| Persistent DB | PGLite fallback; Neon when DATABASE_URL | dual-mode `getSql` | VERIFIED_SUPPORTED | Auth schema copied |
| Encrypted token storage | DATA_ENCRYPTION_KEY optional | key absent | UNKNOWN_NOT_SAFE_TO_USE | Do not store live tokens here |
| Background jobs | No Redis/cron | sync_jobs table + on-demand | VERIFIED_UNSUPPORTED as a queue | Idempotent table only |
| Tests | node:test, Playwright | vitest/axe not installed | VERIFIED_SUPPORTED for unit/contract | a11y/e2e platform-conditional |
| Lua binary | `lua` missing | addon validated by static scan | VERIFIED_UNSUPPORTED | Static TOC/API scan only |

Because secret isolation is `UNKNOWN_NOT_SAFE_TO_USE`, Track A is forbidden.
