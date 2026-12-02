# packages/core

Framework-agnostic TypeScript shared by `apps/web` and `apps/mobile`, imported as `@workout-app/core`. Shared rules are in the root `AGENTS.md`; the reasons behind behaviour are in `docs/decisions.md`.

## What belongs here

- Pure logic and types only: **no DOM, React, React DOM or React Native imports.**
- Both apps consume the `.ts` source directly through the workspace symlink — there is no build step.
- `src/index.ts` is a barrel. **Add every new module to it**, or the apps can't import it.
- Add a new pure utility or type here directly (with its test), not to `apps/web/src/utils` to move later.
- What stays out: `localStorage` access, `fetch('/api/...')`, Tailwind helpers and the React Contexts. None run in React Native. Don't move them here before mobile's persistence/auth is designed.

## Layout (`src/`)

- `types/` — `activity`, `workout`, `race`. `data/races.ts` — the static races list.
- `utils/` by area:
  - **dates:** `dateUtils` (local-date helpers, Monday-indexed weekday), `dateParts` (day-first date parsing incl. month names), `scheduleDates` (plan weekday patterns).
  - **activities:** `activityStats`, `formatPace`, `paceChart`, `parseActivitiesCsv`, `excludeDuplicateActivities`.
  - **plans:** `mockPlan`, `parsePlanCsv`, `progress`, `workouts`.
  - **shared:** `csv` (`readCsvRows`: delimiter detection, quotes, BOM), `formatDate`, `formatDuration`.

## Conventions

- **Take the clock as a parameter** (`referenceDate`, `startDate`, default `new Date()`) so tests pass a fixed date.
- **Dates are ISO `YYYY-MM-DD` strings, handled in local time** (`toLocalIsoDate`, `parseLocalIsoDate`) — never `toISOString()` for a calendar date.
- **Activity durations are whole seconds (`durationSeconds`).** Minutes, `H:MM:SS` and pace are input/display formats converted at the edges. `Workout.duration` (planned workouts) is still minutes: use `formatDuration` for that, `formatDurationSeconds` for activities.
- **Parsers never create ids** for activities; the caller assigns them. (`parsePlanCsv` builds a whole plan, so it generates temporary ids itself, like `mockPlan`.)
- **CSV parsers share `csv.ts` and `dateParts.ts`** — extend those, not each parser.
- Optional on purpose: `Workout.date`, `Workout.duration`, `Workout.intensity`, `WorkoutPlan.intensity` (imported plans have no durations or intensities). Don't fill them with invented defaults.
- Tests: Jest in a Node environment, next to the source. `npm test --workspace=@workout-app/core`; type-check with `npx tsc --noEmit -p packages/core`.
