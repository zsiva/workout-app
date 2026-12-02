# Workout Plan

A workout-tracking app: create a training plan, check off workouts as you complete them, log real training activities (distance/duration/type), and browse a curated list of upcoming races.

This is an npm workspaces monorepo with three packages:

- **`apps/web`** — the original Vite + React + Tailwind Progressive Web App, installable to a phone's home screen.
- **`apps/mobile`** — a newly scaffolded Expo/React Native app (Android/iOS/web), sharing the same domain logic. Currently has the same 4 tabs stubbed out; only Dashboard and Races pull real shared logic/data so far — see [AGENTS.md](./AGENTS.md) for exact status.
- **`packages/core`** — framework-agnostic TypeScript (types, plan generation, scheduling, stats, races data) with zero DOM/React Native imports, consumed by both apps as `@workout-app/core`.

Everything currently runs client-side, persisted to `localStorage` on web (mobile has no persistence yet) — there is no real backend (see [Current status](#current-status) below).

## Features

- **Dashboard** — overall plan completion %, current streak, workouts completed, plus a rolling last-7-days activity summary (distance, time, daily breakdown)
- **Workout Plan** — generates a multi-week training plan (weeks, goal, intensity, workouts/week) and schedules each workout onto real calendar dates; check workouts off as you go; or import a week-by-week plan from a CSV (any language, icons stripped, rest days skipped)
- **Activities** — a manual training log, decoupled from the plan (date, distance, duration, type), for tracking what you actually did
- **Races** — a browsable list of upcoming races
- Web app installable as a PWA (manifest + icons); login is currently a stub (see below)

## Tech stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/) — web dev server and build
- [Expo](https://expo.dev/) / React Native — the mobile app, using Expo Router (file-based routing)
- [Tailwind CSS v4](https://tailwindcss.com/) (via `@tailwindcss/vite`) — web styling
- [Jest](https://jestjs.io/) + [React Testing Library](https://testing-library.com/react) — testing (web + core)
- [oxlint](https://oxc.rs/) — linting
- `clsx` + `tailwind-merge` — conditional class name composition
- A minimal [Express](https://expressjs.com/) server (`apps/web/server/`) that proxies to the [Anthropic SDK](https://github.com/anthropics/anthropic-sdk-typescript) — built but not currently wired up (plan generation is mocked for now)

## Getting started

```bash
npm install
npm run dev
```

This starts the web app's Vite dev server (and the unused Express proxy alongside it) at `http://localhost:5173`.

To run the mobile app, use Expo directly from its own workspace:

```bash
cd apps/mobile
npm run web    # preview in a browser tab
npm run ios    # requires Xcode / iOS Simulator
npm run android
```

### Available scripts (repo root)

| Script                    | Description                                          |
| ------------------------- | ----------------------------------------------------- |
| `npm run dev`              | Web app: Vite dev server + Express proxy together      |
| `npm run dev:client`       | Web app: Vite dev server only                          |
| `npm run dev:mobile-web`   | Mobile app in a browser tab (`expo start --web`)       |
| `npm run build`            | Web app: type-check and build for production           |
| `npm test`                 | Run every workspace's test suite (web + core)          |
| `npm run lint`             | Run lint in every workspace that defines it            |

## Project structure

```
apps/web/
  src/
    components/
      ui/          reusable, domain-agnostic primitives (Button, Input, Select, Modal, ...)
      workouts/     the plan: form, weekly breakdown, dashboard
      activities/   the manual training log
      races/        the races list
      auth/         login screen
    context/         PlanContext, AuthContext
    utils/           web-only helpers (localStorage persistence, claudeApi client, cn)
  server/            Express proxy for the Claude API (unused for now)
apps/mobile/
  app/               Expo Router screens ((tabs)/ = the 4 tabs, file-based routing)
  components/        RN primitives (Themed Text/View, useColorScheme, ...)
packages/core/
  src/
    types/           Workout, Activity, Race, etc.
    data/            hand-curated races.ts
    utils/           pure helpers (date/duration formatting, plan scheduling, stats, mock plan generation)
```

See [AGENTS.md](./AGENTS.md) for the coding conventions (each package has its own `AGENTS.md` too) and [docs/decisions.md](./docs/decisions.md) for why features work the way they do.

## Current status

A few things are intentionally mocked, simplified, or not yet built, not overlooked:

- **Plan generation** is deterministic/local (`packages/core/src/utils/mockPlan.ts`), not the real Claude API — the Express proxy exists and works, it's just not wired up yet.
- **Login** has no real authentication — any submission (even empty fields) logs you in; nothing is validated or persisted across reloads.
- **Races** are a hand-curated static list, not fetched live.
- **Activities** are logged locally (web only) with no server sync.
- No offline support yet on web (no service worker) — installable, but not yet resilient without a connection.
- **The mobile app has no persistence, auth, or Firebase integration yet** — Workouts and Activities are placeholder screens; Dashboard and Races prove the shared `@workout-app/core` package works, nothing more.
