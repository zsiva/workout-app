# apps/web

Vite + React 19 + TypeScript + Tailwind v4 PWA. A plain SPA — no Next.js, App Router or RSC conventions. Shared rules are in the root `AGENTS.md`; the reasons behind feature behaviour are in `docs/decisions.md`.

## Components (`src/components/`)

- **`ui/`** — style-only primitives with zero domain knowledge (`Button`, `Input`, `Select`, `Checkbox`, `Modal`, `BottomNav`, `ProgressBar`, `DurationInput`). They never import from domain folders or know what a `Workout` is. `Modal` owns backdrop, close button and Escape/outside-click; it doesn't style its content.
- **`workouts/`, `races/`, `activities/`, `auth/`** — domain components that compose `ui/`.
- **`AppContent.tsx`** sits directly in `components/` (the tab shell composing several domains). Don't put it in a `layout/` folder.
- Rules: arrow-function components; typed props via an `XyzProps` interface, never `any`; keep components presentational and push state/logic into `src/context/` or `src/utils/`; `App.tsx` stays a thin auth-gate composition.

## Navigation

- **No router.** Four tabs, installed standalone, behind auth, no SEO need. Don't reintroduce `react-router-dom` without a concrete new reason (e.g. a genuinely shareable screen).
- Active tab is one `useState<Tab>` in `AppContent`. `BottomNav` is controlled (`tabs`, `activeTab`, `onChange`) and renders plain buttons — no `NavLink`/`Outlet`.
- `renderActiveView()` is a plain `if` chain. The `TABS` array's `label` doubles as nav text and page heading; "Start over" is a direct `activeTab === 'plan'` check — add config only when a second case appears.

## State and data

- App-wide plan state lives in `context/PlanContext.tsx`; no second state manager without a clear reason.
- Persistence goes through `utils/storage.ts` only — components and contexts never touch `localStorage`.
- Progress math (completion %, streak) lives in core's `progress.ts` as pure functions, never inline in a component.
- **A plan is optional.** Dashboard, Workouts and Races work without one; each tab handles "no plan" locally. No global `if (!plan)` gate.
- **Auth gate:** `AuthContext` holds `{ isAuthenticated, login }`; `AppShell` shows `LoginScreen` or the app. `LoginForm`'s fields are decorative — no `required`, no empty check, no logout, no session persistence unless asked. The code has a comment marking it for a future real-auth pass; keep it in sync if you touch that file.
- **Activities state is local `useState`, not a Context.** `ActivitiesView` and `ActivityDashboard` each call `loadActivities()` once; `ActivityDashboard` passes the list to `WeeklyStatsCard` and `PaceChartCard` as props. A *third* consumer of live activity data is the trigger to promote this to a Context — don't add a third `loadActivities()` call.
- `ACTIVITY_TYPES` (core) is the single source for a type's label and icon. Extend its entries; don't add a second map keyed by type.

## Patterns to reuse

- **Add-an-item flow = button → `Modal`.** Hide the trigger while the modal is open (otherwise two "Log activity" buttons are mounted at once).
- **Confirm destructive actions.** Delete goes through `ConfirmDeleteActivity` (there is no undo). Don't remove the confirm step unasked.
- **Popups close via `hooks/useDismiss.ts`** (outside click + Escape). Reuse it; don't write another `mousedown` listener.
- **Numeric inputs:** `type="text"` + `inputMode` + `pattern="[0-9]*"`, filtered with the shared `toDigitsOnly` (`utils/inputFilters.ts`). Never `type="number"` — browsers keep the literal text ("08") visible after React state becomes 8.
- **Activity cards:** `ActivityMenu` ("⋮") holds Delete now and **Edit later — add it to that same menu.** The card's accent bar is clipped in its own layer (not `overflow-hidden` on the `<li>`) so the menu isn't cut off.
- `generateId` is deliberately inlined per file (core `mockPlan`, `parsePlanCsv`, `ActivitiesView`), as a temporary stand-in for server ids. Don't make it a shared util.

## Styling

- Tailwind v4 utility classes in JSX; no per-component CSS files.
- Use `cn()` (`utils/cn.ts`, clsx + tailwind-merge) for conditional classes or a `className` override — never string-concatenate.

## Web-only things to know

- `utils/storage.ts` (localStorage), `utils/claudeApi.ts`, `utils/cn.ts` and the Contexts stay here, not in core: none run in React Native as-is.
- `jest.setup.ts` polyfills `Blob.text()` (jsdom lacks it); CSV import reads files with `file.text()`.
- Dev server proxies `/api` to the unused Express server; set `PORT` to change Vite's port.
