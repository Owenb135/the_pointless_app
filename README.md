# The Pointless App

A tiny React Native (Expo) clicker built by Owen.

## Overview
- Persistent click counter (uses BigInt for huge counts)
- Progressive 10× upgrades every 1000 clicks; costs double each level
- UPD.jpg used as the upgraded button (assets/images/UPD.jpg)
- Auto-upgrade toggle to auto-purchase affordable upgrades

## Quick start
Requirements: Node.js, npm (or yarn), and optionally Expo CLI.

1. Install:

```bash
npm install
```

2. Start (web):

```bash
npm start
```

3. Start (device/emulator):

```bash
npx expo start
```

## Notes
- To clear app storage: uninstall the app on device/emulator, or run `await AsyncStorage.clear()` from debug code.
- Main app logic is in `app/index.tsx`.

## Development tips
- The click count is stored under key `click_count` and upgrades under `upgrade_level` in AsyncStorage.
- If experimenting with very large numbers, BigInt is used to avoid precision loss.
