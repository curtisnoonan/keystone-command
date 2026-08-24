# Group Finder compliance

Inspected: Warcraft Wiki `C_LFGList.ApplyToGroup` (hardware event / protected), restricted API category, Patch 12.0+ addon policy, Interface 120100 for 12.1.0.

## Allowed

- Display a web-generated search plan
- Copy search criteria for the player to paste
- Player-initiated `/kcmd` window
- Inspect listings only after a player search, if a future proven-safe API exists

## Disabled in this release

- Automatic search, refresh, apply, invite, accept, decline
- `C_LFGList.ApplyToGroup`
- Listing annotation (taint not proven in this environment)
- Simulated input

Addon static scan rejects those APIs. Web buttons are `View Search Plan`, `Copy Search Criteria`, and `Open Addon Instructions` only.
