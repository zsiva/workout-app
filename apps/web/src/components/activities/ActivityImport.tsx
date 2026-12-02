import { useMemo, useState, type ChangeEvent } from 'react'
import {
  ACTIVITY_TYPES,
  excludeDuplicateActivities,
  parseActivitiesCsv,
  type Activity,
  type ActivityInput,
  type ActivityType,
} from '@workout-app/core'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'

interface ActivityImportProps {
  existingActivities: Activity[]
  onImport: (activities: ActivityInput[]) => void
}

const formatActivityCount = (count: number): string =>
  `${count} ${count === 1 ? 'activity' : 'activities'}`

export const ActivityImport = ({ existingActivities, onImport }: ActivityImportProps) => {
  const [csvText, setCsvText] = useState<string | null>(null)
  const [readError, setReadError] = useState<string | null>(null)
  const [defaultType, setDefaultType] = useState<ActivityType>('other')

  // Re-parsed when the fallback type changes, so the user can pick it after
  // seeing the file — activities can't be edited once imported.
  const preview = useMemo(() => {
    if (csvText === null) {
      return null
    }

    const { activities, errors } = parseActivitiesCsv(csvText, { defaultType })
    const { activities: newActivities, duplicateCount } = excludeDuplicateActivities(
      existingActivities,
      activities,
    )

    return { newActivities, duplicateCount, errors }
  }, [csvText, defaultType, existingActivities])

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    try {
      setCsvText(await file.text())
      setReadError(null)
    } catch {
      setCsvText(null)
      setReadError('Could not read that file.')
    }
  }

  const newCount = preview?.newActivities.length ?? 0
  const isEmptyFile =
    preview !== null &&
    newCount === 0 &&
    preview.duplicateCount === 0 &&
    preview.errors.length === 0

  return (
    <div className="flex flex-col gap-4 rounded-xl bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold text-slate-900">Import activities</h2>
        <p className="text-xs text-slate-500">
          Columns: date, distance (km), total time (H:MM:SS), type (optional). Dates without a year
          use the most recent matching date.
        </p>
      </div>

      <Input
        id="activity-import-file"
        label="CSV file"
        type="file"
        accept=".csv,.tsv,.txt,text/csv,text/plain"
        onChange={handleFileChange}
        className="file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-200"
      />

      <Select
        id="activity-import-default-type"
        label="Type for rows without one"
        value={defaultType}
        onChange={(value) => setDefaultType(value as ActivityType)}
        options={ACTIVITY_TYPES}
      />

      {readError && <p className="text-sm text-red-600">{readError}</p>}

      {preview && (
        <div className="flex flex-col gap-2 text-sm">
          {isEmptyFile ? (
            <p className="text-slate-500">No activities found in this file.</p>
          ) : (
            <p className="font-medium text-slate-900">{formatActivityCount(newCount)} to import</p>
          )}

          {preview.duplicateCount > 0 && (
            <p className="text-slate-500">
              {formatActivityCount(preview.duplicateCount)} already logged, will be skipped.
            </p>
          )}

          {preview.errors.length > 0 && (
            <div className="flex flex-col gap-1">
              <p className="font-medium text-red-600">
                {preview.errors.length === 1 ? '1 row' : `${preview.errors.length} rows`} can’t be
                imported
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

      <Button
        type="button"
        disabled={newCount === 0}
        onClick={() => preview && onImport(preview.newActivities)}
      >
        {newCount === 0 ? 'Import' : `Import ${formatActivityCount(newCount)}`}
      </Button>
    </div>
  )
}
