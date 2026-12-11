# Tab Position Pilot

Precise control over new tab position, close activation and tab sorting.

## Features
- New tab position (configured separately with and without an opener)
- Activation strategy after closing a tab (only intervenes when the active tab closes)
- Foreground/background activation for new tabs
- Alt+T / Alt+U sorting (pinned tabs stay put, tab groups are atomic)

## Known behavior
- Background opening may flicker briefly (MV3 limitation)
- If Chrome ungroups tabs after sorting, the extension re-groups them automatically
- If Alt+T / Alt+U conflict with the system, rebind them at chrome://extensions/shortcuts

## Development
pnpm dev
pnpm test
