# Workout app

A workout planner and training log for one person: generate or import a training plan, log activities, browse races. An npm-workspaces monorepo. Write small, well-tested, dependency-light code, favour clarity over cleverness, and leave things easier to extend than you found them.

## Commands

Run from the repo root:

- `npm install` — installs every workspace.
- `npm run dev` — web app (Vite) at http://localhost:5173. `npm run dev:client` is the same without the unused Express proxy.
- `npm run dev:mobile-web` — mobile app in a browser tab. For a simulator/device: `cd apps/mobile && npm run ios` / `npm run android`.
- `npm test` — every workspace's Jest suite. One workspace: `npm test --workspace=@workout-app/core`.
- `npm run build` — type-check + build the web app. `npm run lint` — oxlint per workspace.
- `npm run format` — Prettier over all code; `npm run format:check` verifies it. Run `format` before committing.

## Layout

```
apps/web/       Vite + React + Tailwind PWA
apps/mobile/    Expo / React Native app (Android, iOS, web)
packages/core/  framework-agnostic TypeScript: domain logic + types, shared by both apps
```

- Pure logic and types (no DOM, React or React Native) go in `packages/core` with their test. Browser-only code stays in `apps/web`.
- **Each package has its own `AGENTS.md` — read it before working there.** Why a feature works the way it does: `docs/decisions.md`.

## Code rules (all packages)

1. **Modular and reusable.** A component does one thing. Anything used (or plausibly used) in more than one place gets its own file, not a copy. Extract a shared helper when a real second or third use appears, not before.
2. **Clean over clever.** Explicit, readable code. No commented-out code, no dead branches, no speculative abstractions.
3. **Small single-purpose functions.** If a function needs "and" to describe it, split it. Prefer pure functions.
4. **No chained ternaries.** One `a ? x : y` is fine; never `a ? x : b ? y : z` — use `if`/`else` with early returns or a lookup. `cond && <X />` is fine.
5. **Always brace `if` blocks, with room around them.** Never `if (x) return`. Put a blank line before every `if` (unless first in its block) and after its closing `}` (unless last in its block):

   ```ts
   const name = input.trim()

   if (!name) {
     return
   }

   save(name)
   ```

6. **Formatting is Prettier's job** (`.prettierrc.json`: single quotes, no semicolons, width 100). Don't hand-format or fight it; if your editor formats on save it will pick up the same config.
7. **Calendar dates are local, never UTC.** Use `toLocalIsoDate` / `parseLocalIsoDate` (core), not `toISOString()` or `new Date('YYYY-MM-DD')`, which shift a day near midnight.

## Testing

- Jest. Tests sit **next to the file they cover** (`progress.ts` + `progress.test.ts`), never in a separate `__tests__/` folder.
- Every utility has tests for its normal path, edge cases (empty, zero, malformed) and failure path. New code ships with its tests in the same change.
- Components (web): test what the user sees and does with Testing Library (`getByRole`, `getByText`) — no snapshots or internal state.
- Mock external calls (`fetch`, `localStorage` when needed). Time-dependent code takes the date as a parameter so tests don't use the real clock.

## Intentional stubs — don't "fix" these unless asked

- **Auth is a stub.** Any login click succeeds; nothing is validated or persisted.
- **Plan generation is a local mock** (`generateMockPlan`). Don't switch it to the Claude API silently. The Express proxy (`apps/web/server`) and `claudeApi.ts` exist but are unused; never call the Anthropic API from client code, only via that server.
- **Data lives in `localStorage` on web only.** Mobile has no persistence. A server (and likely Firebase) comes later and will replace this on both apps — don't start it unprompted.
- **Races are a hand-curated static list**, not a live API.
- **No offline support** — a static PWA manifest only. If asked, use `vite-plugin-pwa`.
- **Activities and plan workouts are decoupled** today: logging an activity never ticks a workout. A link between them has been designed but not built (see `docs/decisions.md`).
