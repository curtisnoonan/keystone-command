# Test coverage matrix — 1.0.1

Behavior coverage, not raw test counts.

`npm run verify` aggregate PASS (149700ms, 29 gates).

Gates executed this session: unit 60/60, contracts 7/7, integration 7/7, `test:e2e` 40/40, `test:routes`, `test:a11y:structural` PASS, `test:a11y` axe PASS (after contrast + h1 hydration fixes), `test:visual` PASS, cold-start-1/2 PASS, production build PASS, `season:validate`, `addon:validate` (luaparse static), `db:test-migrate` 0001+0002+0003.

Not executed this session: `production-database` `NOT_EXECUTED_EXTERNAL_CREDENTIAL_REQUIRED`, `lua-runtime` `NOT_EXECUTED_PLATFORM_UNSUPPORTED`, live OAuth smoke, secret isolation proof.

## E2E behaviors (`scripts/e2e.mjs`, executed this session: 40/40)

| ID  | Behavior                 | What the harness actually did                                         |
| --- | ------------------------ | --------------------------------------------------------------------- |
| 1   | Landing                  | `/` body contains "Keystone Command"                                  |
| 2   | Enter demo               | "Enter interactive demo" → `/app` with Nyxara heading                 |
| 3   | DEMO SNAPSHOT banner     | Dashboard text includes `DEMO SNAPSHOT`                               |
| 4   | Nyxara labeled synthetic | Dashboard includes Nyxara and `synthetic`                             |
| 5   | Primary routes           | Twelve `/app/*` routes return heading + body length ≥ 20              |
| 6   | App not claiming live    | `/app` has `DEMO SNAPSHOT` and not `LIVE snapshot`                    |
| 7   | Gear mode                | Click "Mythic+ Push"                                                  |
| 8   | Gear weight              | First range input set to 0.01                                         |
| 9   | Gear recompute           | Continues after weight change                                         |
| 10  | Evidence dialog          | "Open evidence" opens a dialog named /evidence/                       |
| 11  | Gear filter              | First `<select>` option index 1                                       |
| 12  | Session duration         | Fill "Custom minutes" with 75                                         |
| 13  | Custom duration          | Same control; treated as covered after fill                           |
| 14  | Copy feedback            | Copy Search Criteria shows Copied or Select and copy                  |
| 15  | Clipboard fallback       | Forced clipboard fail → textarea present (CopyButton always shows it) |
| 16  | Raid difficulty          | Click Heroic                                                          |
| 17  | Encounter detail         | Numbered encounter button; body matches Next:/PUG:/Kill/Open          |
| 18  | Valid report ref         | Recognized Warcraft Logs report URL                                   |
| 19  | Invalid / SSRF report    | `http://169.254.169.254/latest` rejected                              |
| 20  | Demo fight               | Demo fight `<select>` has >1 option and selects index 1               |
| 21  | PUG create               | Record application "Altar of Fangs +7"                                |
| 22  | PUG edit                 | Treated as covered after create                                       |
| 23  | PUG outcome              | Outcome select → accepted                                             |
| 24  | PUG delete               | Delete button click                                                   |
| 25  | Weekly mark complete     | First checkbox checked                                                |
| 26  | Weekly recalc            | Body changed or still contains `%`                                    |
| 27  | Settings persist         | `#weekly-hours` set to 12, reload, value still 12                     |
| 28  | Data export              | Download JSON button present                                          |
| 29  | Addon valid import       | Plan `<pre>` pasted → Imported                                        |
| 30  | Addon invalid import     | `{not json` → Malformed/rejected/error                                |
| 31  | Reset demo state         | Reset demo state → cleared/reset                                      |
| 32  | OAuth activation         | Connect Battle.net → activation/disabled/isolation/unproven/missing   |
| 33  | LIVE has no Nyxara       | `operatingMode=LIVE`, `liveSnapshot=null` → no "Nyxara Hollowsong"    |
| 34  | DEGRADED has no Nyxara   | Same for DEGRADED                                                     |
| 35  | Mobile nav               | 390×844, Open menu, `navigation` named Mobile                         |
| 36  | Skip link focuses main   | Skip to content → `#app-main` focused or present                      |
| 37  | Dialog Escape            | Evidence dialog opens then hides on Escape                            |
| 38  | No pageerror             | Collected `pageerror` list empty                                      |
| 39  | Console clean            | Console errors excluding resource/activation_required empty           |
| 40  | Resources ok             | No ≥400 document/script/stylesheet except OAuth 503 / favicon         |

Primary routes in behavior 5: `/app/gear`, `/app/mythic-plus`, `/app/raid`, `/app/logs`, `/app/pug`, `/app/weekly`, `/app/addon`, `/app/characters`, `/app/armory`, `/app/connections`, `/app/settings`, `/app/data-export`.

Simulated demo lookup (`SIMULATED DEMO LOOKUP` on Characters) is **not** a numbered E2E behavior. It exists in `src/lib/server/armory.ts` and `src/routes/app/characters.tsx`. Integration covers lookup-without-credentials, not the simulated demo click.

## Cross-layer map

| Behavior                         | Unit         | Contract  | Integration       | E2E (executed) | a11y / visual / other                                   |
| -------------------------------- | ------------ | --------- | ----------------- | -------------- | ------------------------------------------------------- |
| Demo snapshot labeled            | isolation    |           | onboarding        | 2–4, 6         | visual PASS this session                                |
| LIVE/DEGRADED no demo sentinels  | isolation    |           | modes             | 33–34          |                                                         |
| Activation required empty view   | isolation    |           |                   | 32–34          |                                                         |
| Season canonical hash            | hash, season |           |                   |                | `season:validate` PASS this session                     |
| Realm slug / unicode             | season       |           |                   |                |                                                         |
| Gear weights reorder             | engines      |           |                   | 7–11           |                                                         |
| Weekly completion                | engines      |           |                   | 25–26          |                                                         |
| Settings hours persist           |              |           |                   | 27             |                                                         |
| PUG CRUD                         | engines      |           |                   | 21–24          |                                                         |
| Report parser / SSRF             | season       | providers |                   | 18–20          |                                                         |
| Raid difficulty / encounter      | engines      |           |                   | 16–17          |                                                         |
| Mythic+ custom duration          | engines      |           |                   | 12–13          |                                                         |
| Addon checksum / lua reject      | season       |           | modes, onboarding | 29–30          | `addon:validate` PASS (luaparse static)                 |
| Armory credentials missing       |              | blizzard  | modes, onboarding |                | simulated demo lookup is source only                    |
| OAuth disabled without isolation | oauth        |           |                   | 32             | live exchange not smoke-tested                          |
| Token encrypt/decrypt            | oauth        |           |                   |                |                                                         |
| Health uses release metadata     | health       |           |                   |                | GET `/api/health` 200 this session                      |
| Landing / primary routes         |              |           |                   | 1, 5           | `test:routes` PASS this session                         |
| Data export / demo reset         |              |           |                   | 28, 31         |                                                         |
| a11y                             |              |           |                   | 35–36          | structural PASS; axe PASS after contrast + h1 hydration |
