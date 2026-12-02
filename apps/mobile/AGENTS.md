# apps/mobile

Expo (SDK 57) + Expo Router (file-based routing) app, scaffolded from the `tabs` template. Shared rules are in the root `AGENTS.md`.

## State

- Dashboard passes an empty activity list on purpose (it proves the `@workout-app/core` wiring), so its "0 km" is not a bug.
- **Workouts and Activities are "Coming soon" placeholders.** Don't build forms or state there unasked.
- **No persistence, auth, Firebase, tests or lint yet** — deliberate; don't add them unasked.

## Things to know

- `metro.config.js` adds the repo root to `watchFolders` and `nodeModulesPaths` so Metro sees `packages/core` and the hoisted root `node_modules`. Keep it when changing the Metro config.
- Tab icons (`expo-symbols` `SymbolView`) are written inline per `Tabs.Screen`. Pulling them into a helper function breaks the contextual typing of `tabBarIcon` — don't extract it without solving that first.
- Type-check with `npx tsc --noEmit` in this folder. The template's `components/ExternalLink.tsx` has a known type error once Expo has generated typed routes; it isn't from our code.
