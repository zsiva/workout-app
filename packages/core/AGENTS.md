# packages/core

Framework-agnostic TypeScript shared by `apps/web` and `apps/mobile`, imported as `@workout-app/core`. Shared rules are in the root `AGENTS.md`; the reasons behind behaviour are in `docs/decisions.md`.

## What belongs here

- Pure logic and types only: **no DOM, React, React DOM or React Native imports.**
- Both apps consume the `.ts` source directly through the workspace symlink — there is no build step.
- `src/index.ts` is a barrel. **Add every new module to it**, or the apps can't import it.
- Add a new pure utility or type here directly (with its test), not to `apps/web/src/utils` to move later.
- What stays out: `localStorage` access, Tailwind helpers and the React Contexts. None run in React Native. Don't move them here before mobile's persistence/auth is designed.

## Layout (`src/`)

- `types/` — `activity`, `workout`, `race`. `data/races.ts` — the static races list.
- `utils/` by area:
  - **dates:** `dateUtils` (local-date helpers, Monday-indexed weekday), `dateParts` (day-first date parsing incl. month names).
  - **activities:** `activityStats`, `formatPace`, `paceChart`, `parseActivitiesCsv`, `excludeDuplicateActivities`.
  - **plans:** `parsePlanCsv`, `progress`, `workouts`.
  - **shared:** `csv` (`readCsvRows`: delimiter detection, quotes, BOM), `formatDate`, `formatDuration.ts` (`formatDurationSeconds` → `HH:MM:SS`, and `hmsToSeconds`).

## Conventions

- **Take the clock as a parameter** (`referenceDate`, `startDate`, default `new Date()`) so tests pass a fixed date.
- **Dates are ISO `YYYY-MM-DD` strings, handled in local time** (`toLocalIsoDate`, `parseLocalIsoDate`) — never `toISOString()` for a calendar date.
- **Activity durations are whole seconds (`durationSeconds`).** Minutes, `H:MM:SS` and pace are input/display formats converted at the edges.
- **Parsers never create ids** for activities; the caller assigns them. (`parsePlanCsv` builds a whole plan, so it generates temporary ids itself.)
- **CSV parsers share `csv.ts` and `dateParts.ts`** — extend those, not each parser.
- Tests: Jest in a Node environment, next to the source. `npm test --workspace=@workout-app/core`; type-check with `npx tsc --noEmit -p packages/core`.
