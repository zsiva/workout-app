# Workout Plan

A workout-tracking Progressive Web App: create a training plan, check off workouts as you complete them, log real training activities (distance/duration/type), and browse a curated list of upcoming races — all installable to a phone's home screen.

Everything currently runs client-side, persisted to `localStorage` — there is no real backend yet (see [Current status](#current-status) below).

## Features

- **Dashboard** — overall plan completion %, current streak, workouts completed, plus a rolling last-7-days activity summary (distance, time, daily breakdown)
- **Workout Plan** — generates a multi-week training plan (weeks, goal, intensity, workouts/week) and schedules each workout onto real calendar dates; check workouts off as you go
- **Activities** — a manual training log, decoupled from the plan (date, distance, duration, type), for tracking what you actually did
- **Races** — a browsable list of upcoming races
- Installable as a PWA (manifest + icons); login is currently a stub (see below)

## Tech stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/) — dev server and build
- [Tailwind CSS v4](https://tailwindcss.com/) (via `@tailwindcss/vite`)
- [Jest](https://jestjs.io/) + [React Testing Library](https://testing-library.com/react) — testing
- [oxlint](https://oxc.rs/) — linting
- `clsx` + `tailwind-merge` — conditional class name composition
- A minimal [Express](https://expressjs.com/) server (`server/`) that proxies to the [Anthropic SDK](https://github.com/anthropics/anthropic-sdk-typescript) — built but not currently wired up (plan generation is mocked for now)

## Getting started

```bash
npm install
npm run dev
```

This starts the Vite dev server (and the unused Express proxy alongside it) at `http://localhost:5173`.

### Available scripts

| Script               | Description                              |
| -------------------- | ---------------------------------------- |
| `npm run dev`        | Vite dev server + Express proxy together |
| `npm run dev:client` | Vite dev server only                     |
| `npm run dev:server` | Express proxy only                       |
| `npm run build`      | Type-check and build for production      |
| `npm run preview`    | Preview the production build locally     |
| `npm test`           | Run the Jest test suite                  |
| `npm run lint`       | Run oxlint                               |

## Project structure

```
src/
  components/
    ui/          reusable, domain-agnostic primitives (Button, Input, Select, Modal, ...)
    workouts/     the plan: form, weekly breakdown, dashboard
    activities/   the manual training log
    races/        the races list
    auth/         login screen
  context/         PlanContext, AuthContext
  data/            hand-curated races.ts
  types/           Workout, Activity, Race, etc.
  utils/           pure helpers (storage, date/duration formatting, plan scheduling, ...)
server/            Express proxy for the Claude API (unused for now)
```

See [AGENTS.md](./AGENTS.md) for the coding conventions and the reasoning behind several architectural decisions in this codebase.

## Current status

A few things are intentionally mocked or simplified right now, not overlooked:

- **Plan generation** is deterministic/local (`src/utils/mockPlan.ts`), not the real Claude API — the Express proxy exists and works, it's just not wired up yet.
- **Login** has no real authentication — any submission (even empty fields) logs you in; nothing is validated or persisted across reloads.
- **Races** are a hand-curated static list, not fetched live.
- **Activities** are logged locally with no server sync.
- No offline support yet (no service worker) — installable, but not yet resilient without a connection.
