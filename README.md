# Keystone Command

Unofficial PUG-first companion for World of Warcraft: Midnight Season 2.

This is not affiliated with, endorsed by, or sponsored by Blizzard Entertainment. World of Warcraft, Warcraft, Battle.net, and related marks are trademarks of Blizzard Entertainment. Mythic+ scores via [Raider.IO](https://raider.io). Logs via Warcraft Logs.

## What it does

- Gear and upgrade recommendations with evidence tiers
- Mythic+ next-key planning for the Season 2 pool
- The Venomous Abyss PUG raid plans
- Logs Coach (improvement, not parse padding)
- Group Finder **assistance** — you click Blizzard’s buttons
- Optional KeystoneCommandBridge addon (free, no network, no automation)
- Interactive demo with a synthetic Balance Druid

## Modes

- **DEMO** — labeled synthetic character. Default published experience.
- **LIVE** — requires server secrets and isolated OAuth. Not activated in this host.
- **DEGRADED** — cached/partial providers, no silent fixture mixing.

## Scripts

```
npm run dev
npm run build
npm run typecheck
npm run test:unit
npm run test:contracts
npm run test:e2e
npm run test:a11y
npm run season:validate
npm run addon:validate
npm run addon:package
npm run security:scan
npm run verify
```

## Live activation

See `docs/PROVIDER_SETUP.md` and `.env.example`. Do not put Battle.net or Warcraft Logs secrets in `VITE_` variables.
