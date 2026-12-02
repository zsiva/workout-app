import { useState, type ChangeEvent } from 'react'
import { formatDate, parsePlanCsv, type ParsedPlanCsv, type WorkoutPlan } from '@workout-app/core'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'

interface PlanImportProps {
  onImport: (plan: WorkoutPlan) => void
}

const SAMPLE_ROWS_SHOWN = 6

const pluralize = (count: number, one: string, many: string): string =>
  `${count} ${count === 1 ? one : many}`

const toPlanName = (fileName: string): string => fileName.replace(/\.[^.]+$/, '') || 'Imported plan'

export const PlanImport = ({ onImport }: PlanImportProps) => {
  const [preview, setPreview] = useState<ParsedPlanCsv | null>(null)
  const [readError, setReadError] = useState<string | null>(null)

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    try {
      setPreview(parsePlanCsv(await file.text(), { planName: toPlanName(file.name) }))
      setReadError(null)
    } catch {
      setPreview(null)
      setReadError('Could not read that file.')
    }
  }

  const plan = preview?.plan ?? null
  const dates =
    plan?.workouts.map((workout) => workout.date).filter((date) => date !== undefined) ?? []
  const sampleWorkouts = plan?.workouts.slice(0, SAMPLE_ROWS_SHOWN) ?? []
  const hiddenWorkoutCount = plan ? plan.workouts.length - sampleWorkouts.length : 0

  return (
    <div className="flex flex-col gap-4 rounded-xl bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold text-slate-900">Import a plan</h2>
        <p className="text-xs text-slate-500">
          One row per week: the week’s start date, then Monday to Sunday. Each day’s text is kept as
          written (any language) minus icons. Days marked Descanso, Rest or Pause, and blank days,
          are skipped.
        </p>
      </div>

      <Input
        id="plan-import-file"
        label="CSV file"
        type="file"
        accept=".csv,.tsv,.txt,text/csv,text/plain"
        onChange={handleFileChange}
        className="file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-200"
      />

      {readError && <p className="text-sm text-red-600">{readError}</p>}

      {preview && (
        <div className="flex flex-col gap-2 text-sm">
          {plan ? (
            <>
              <p className="font-medium text-slate-900">
                {pluralize(plan.workouts.length, 'workout', 'workouts')} over{' '}
                {pluralize(plan.duration, 'week', 'weeks')}
              </p>
              <p className="text-slate-500">
                {formatDate(dates[0])} to {formatDate(dates[dates.length - 1])}
                {preview.restDayCount > 0 &&
                  ` · ${pluralize(preview.restDayCount, 'rest day', 'rest days')} skipped`}
              </p>

              <ul className="flex flex-col gap-1 rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
                {sampleWorkouts.map((workout) => (
                  <li key={workout.id} className="flex gap-3">
                    <span className="shrink-0 text-slate-400">
                      {workout.date && formatDate(workout.date)}
                    </span>
                    <span>{workout.name}</span>
                  </li>
                ))}
                {hiddenWorkoutCount > 0 && (
                  <li className="text-slate-400">and {hiddenWorkoutCount} more…</li>
                )}
              </ul>
            </>
          ) : (
            <p className="text-slate-500">No workouts found in this file.</p>
          )}

          {preview.errors.length > 0 && (
            <div className="flex flex-col gap-1">
              <p className="font-medium text-red-600">
                {pluralize(preview.errors.length, 'row', 'rows')} can’t be imported
              </p>
              <ul className="max-h-32 overflow-y-auto rounded-lg bg-red-50 p-3 text-xs text-red-700">
                {preview.errors.map((error) => (
                  <li key={error.line}>
                    Line {error.line}: {error.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <Button type="button" disabled={!plan} onClick={() => plan && onImport(plan)}>
        Import plan
      </Button>
    </div>
  )
}
