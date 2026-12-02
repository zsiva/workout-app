# Design decisions

Why things work the way they do. This is reference material — it is not loaded automatically, so open it when you're changing one of these areas. Rules for day-to-day work are in the `AGENTS.md` files.

## Activities

- An `Activity` is `{ id, date, distanceKm, durationSeconds, type }`. `ACTIVITY_TYPES` in core is the single source for each type's label and icon.
- Stored on web under their own `localStorage` key (`workout-app:activities`), independent of the plan.
- **Decoupled from the plan:** logging an activity never ticks a planned workout, and vice versa. (A link is designed but not built — see the last section.)
- **Dates are ISO `YYYY-MM-DD` in state and storage.** `DD-MM-YY` is display-only (`formatDate`). Sorting (`localeCompare`) and `<input type="date">` both rely on ISO. Don't store the display form.
- **Duration is whole seconds** (`durationSeconds`). Activities saved by older builds with `durationMinutes` are converted (×60) on load in `storage.ts`; keep that until no old data can exist. Re-importing a file after the switch can't restore seconds lost earlier, so older rounded rows may show up as near-duplicates.
- **The manual form takes three boxes: Hours / Minutes / Seconds** (digits only, 2 digits each, blank = 0), summed with core's `hmsToSeconds`. Chosen over one masked `H:MM:SS` field because masks misbehave on mobile and need format errors. Parts aren't capped at 59 (75 minutes = 1:15:00), so the only rule is total > 0.
- **Deleting needs confirmation** (no undo or backup). The "⋮" menu on each card holds Delete; Edit is planned for the same menu.

## Activity cards

- Layout follows a run-tracker reference: green accent bar, round icon + type label + date, and a pill with Distance (emerald), Time and Pace.
- Pace is shown for every type (not just runs); `—` when it can't be computed (distance or time ≤ 0). Swimming/cycling would more naturally use per-100 m or km/h — not done.
- Stat labels are visually hidden below the `sm` breakpoint so the pill fits a phone; screen readers still get them.
- Deliberately omitted from the reference: the `>` chevron (there's no detail screen) and a title / time of day (the model has neither).

## Dashboard

- **Activity summary window is the last 7 days ending today** (`getLast7DaysStats`), not a Monday–Sunday week — chosen to match a design reference. This is a different concept from the Monday-first calendar week that plan imports use to place days; don't unify them.
- Distance is the headline number, total time secondary, plus a per-day distance bar chart. No "+" quick-add button and no streak footer.
- **Running-pace chart** (hand-written SVG, no chart library): runs only, because pace/km isn't comparable across types; one point per run, oldest first, current year; slower paces plot higher; y-axis snaps to 30 s gridlines (60 s when the spread exceeds 4 min). Points are spaced evenly per run, not by date, so gaps between runs aren't visible.
- Both cards read the activity list that `ActivityDashboard` loads once.

## Activity CSV import

- "Import CSV" sits next to "Log activity" and opens a modal: pick a file → preview → confirm. Nothing is saved until "Import N activities".
- `parseActivitiesCsv` returns `{ activities, errors }`; bad rows are skipped with a 1-based line number, never fatal. `excludeDuplicateActivities` drops rows matching an existing activity (or an earlier row) on date + distance + duration + type.
- Format: date, distance (km, `.` or `,` decimal), total time `H:MM:SS`, optional type. Delimiter (tab / `;` / `,`) is detected; quote cells that contain the delimiter.
- After date and distance, cells are matched by **content**, not position: the `H:MM:SS`-looking cell is the time, the first other non-empty cell is the type. That tolerates blank columns and either order. A header row is skipped if its first cell starts with "date".
- Year-less dates resolve to the most recent matching date that isn't in the future. A type matches its value or label, case-insensitively; an unknown one is an error, not silently "other".
- The modal has a "Type for rows without one" picker (default Other), because activities can't be edited after import — a wrong fallback would be permanent.
- Ids are assigned by `ActivitiesView`, never by the parser.

## Plan CSV import

- **CSV import is the only way to get a plan** (the generator and "Create a plan" form were removed). "Import CSV" appears only in the "no plan yet" state: the app holds exactly one plan, so replacing it goes through "Start over" first and nothing is overwritten silently.
- Format: one row per week — week-start date, then Monday…Sunday columns of free text (Monday-first and seven columns are assumed, not read from the header). Delimiter and quoting as above.
- Day text is kept as written, in any language, minus emoji and symbols. A day is **skipped** when it's blank or `—`-only, or when its **first word** is a rest word (descanso, pausa, pause, rest, repos, ruhe/ruhetag, riposo; accents and case ignored). First word only, so "5×1 km, rest 2 min" is kept. Rest days are counted in the preview; blanks aren't.
- Dates are the week-start's **Monday + column offset**, so a first row starting on a Friday still puts Friday's text on that Friday. A year-less week start picks the year closest to today for the first week, then rolls into the next year when later weeks pass December. Month names: English and Spanish, plus close Portuguese/Italian/German abbreviations.
- The header row is the first row whose first cell has no digits (any language); a mangled first date is reported, not swallowed.
- Plan name = the file name. A workout is just `id`, `week`, `day`, optional `date`, `name` and `completed`: the file has no durations, intensities or goal, so the model doesn't either (the badges and fields the old generator needed were removed). `Workout.day` is the weekday (Mon=1…Sun=7); nothing displays it. A plan saved by the removed generator still loads — the extra stored fields are simply ignored.

## Plans and workouts

- **A plan is optional.** Dashboard, Workouts and Races all work without one; each tab handles "no plan" locally, and there is no global "if there's no plan" gate.
- Progress math (completion %, streak) lives in `progress.ts`. There's deliberately no per-week breakdown on the dashboard (`getWeeklySummary` was removed) — don't add it back unasked.

## Scope and known gaps

- Races are a hand-curated static list (`data/races.ts`), not a live API.
- No offline support: a static PWA manifest only. If it's added, use `vite-plugin-pwa` rather than a hand-rolled service worker.
- Mobile has no persistence yet; when storage arrives it should replace the web app's `storage.ts` and mocked auth too, not be mobile-only.
- Activities and plan workouts are decoupled today (see "Activities" and the section below).

## Planned, not built: linking activities to workouts

The agreed direction, for when it's built:

- In the **Log activity modal**, if the chosen date has open (not-done) workouts, list each under the form with an **unticked** checkbox showing the workout text. Workouts themselves keep their current shape.
- Store the link as an optional **`workoutId` on the activity** (one activity completes at most one workout, so the boxes behave exclusively). A workout counts as done when it was ticked by hand **or** an activity points at it — derived, not stored. This suits a later server: logging is a single write, and deleting an activity un-ticks the workout automatically.
- Keep the manual tick on the Workouts tab (strength/climbing sessions often have no activity). Unticking a linked workout there removes the link; the activity stays.
- Activities then become shared state for the Workouts tab, Dashboard and the modal — the trigger to move them into a Context.
- Known limits: "Start over" or re-importing a plan orphans old links (ignored); CSV-imported activities stay unlinked unless a review step is added.
- Still open: pre-tick when exactly one workout is open that day? A review step after CSV import?
