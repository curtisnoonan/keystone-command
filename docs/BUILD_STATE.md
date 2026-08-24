# Build state

- Product: Keystone Command
- Version: 1.0.0
- Build ID: kc-2026-08-24
- Commit: 07b05e0fa279142748280a8a1ab24a0cf7b5a922
- Source: https://github.com/curtisnoonan/keystone-command
- Track: **PUBLISHED_DEMO_PLUS_EXPORTED_FULL_STACK**
- Final status: **DEMO_RELEASE_COMPLETE_LIVE_ACTIVATION_REQUIRED**
- Build date: 2026-08-24

## Why Track B

Secret isolation of a Grok-hosted confidential OAuth flow is `UNKNOWN_NOT_SAFE_TO_USE`. Battle.net and Warcraft Logs secrets are therefore not loaded into this published preview. The published experience is DEMO. Full-stack adapters, OAuth callbacks, migrations, and activation docs ship in the exported source.

## Implementation

| Workstream | Status |
| --- | --- |
| Application shell | VERIFIED_WITH_FIXTURES |
| Authentication (Grok Google/X; Battle.net is data-only) | IMPLEMENTED_UNVERIFIED |
| Direct Armory lookup | IMPLEMENTED_UNVERIFIED |
| Battle.net account discovery | IMPLEMENTED_UNVERIFIED |
| Battle.net Profile/Game Data adapter | VERIFIED_WITH_FIXTURES |
| Raider.IO adapter | VERIFIED_WITH_FIXTURES |
| Warcraft Logs v2 adapter | VERIFIED_WITH_FIXTURES |
| Normalization layer | VERIFIED_WITH_FIXTURES |
| Gear engine | VERIFIED_WITH_FIXTURES |
| Mythic+ planner | VERIFIED_WITH_FIXTURES |
| Raid planner | VERIFIED_WITH_FIXTURES |
| Logs Coach | VERIFIED_WITH_FIXTURES |
| PUG Navigator | VERIFIED_WITH_FIXTURES |
| Weekly Command Center | VERIFIED_WITH_FIXTURES |
| Addon bridge | VERIFIED_WITH_FIXTURES |
| Group Finder compliance | VERIFIED_WITH_FIXTURES (annotation disabled) |
| Data export/deletion | VERIFIED_WITH_FIXTURES (demo local + account-scoped server path) |

A feature is not `LIVE_VERIFIED` without a real provider request.

See `release/verification.json` and `release/provider-matrix.json`.
