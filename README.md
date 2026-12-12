# Tab Position Pilot

Precise control over new tab position, close activation and tab sorting.

## How to Use

![How to use](assets/tab-position-pilot.gif)

## Features
- New tab position (configured separately with and without an opener)
- Activation strategy after closing a tab (only intervenes when the active tab closes)
- Foreground/background activation for new tabs
- Alt+T / Alt+U sorting (⌃⇧T / ⌃⇧U on macOS; pinned tabs stay put, tab groups are atomic)


## Known Behavior
- Background opening may flicker briefly (MV3 limitation)
- If Chrome ungroups tabs after sorting, the extension re-groups them automatically
- If the sorting shortcuts conflict with the system, rebind them at chrome://extensions/shortcuts

## Development
pnpm dev
pnpm test
