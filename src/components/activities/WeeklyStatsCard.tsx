import { useState } from 'react'
import { loadActivities } from '../../utils/storage'
import { getLast7DaysStats } from '../../utils/activityStats'
import { formatDuration } from '../../utils/formatDuration'
import { parseLocalIsoDate } from '../../utils/dateUtils'

const RANGE_FORMATTER = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short' })
const WEEKDAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

const BAR_MAX_HEIGHT_PX = 64
const MIN_VISIBLE_BAR_PX = 4

const getBarHeight = (distanceKm: number, maxDistanceKm: number): number => {
  if (distanceKm <= 0 || maxDistanceKm <= 0) {
    return 0
  }

  return Math.max(MIN_VISIBLE_BAR_PX, Math.round((distanceKm / maxDistanceKm) * BAR_MAX_HEIGHT_PX))
}

export const WeeklyStatsCard = () => {
  const [activities] = useState(() => loadActivities())
  const { totalDistanceKm, totalDurationMinutes, days } = getLast7DaysStats(activities)

  const maxDistanceKm = Math.max(...days.map((day) => day.distanceKm))
  const rangeLabel = `${RANGE_FORMATTER.format(parseLocalIsoDate(days[0].date))} – ${RANGE_FORMATTER.format(
    parseLocalIsoDate(days[days.length - 1].date),
  )}`

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <p className="text-sm font-semibold text-slate-900">All activities · {rangeLabel}</p>

      <div className="mt-4 flex items-end gap-6">
        <p className="text-3xl font-bold text-slate-900">
          {totalDistanceKm} <span className="text-base font-medium text-slate-500">km</span>
        </p>

        <div>
          <p className="text-lg font-semibold text-slate-900">{formatDuration(totalDurationMinutes)}</p>
          <p className="text-xs text-slate-400">Total time</p>
        </div>
      </div>

      <div className="mt-6 flex justify-between gap-2">
        {days.map((day) => (
          <div key={day.date} className="flex flex-1 flex-col items-center gap-1">
            <div className="flex h-16 items-end">
              <div
                className="w-3 rounded-t bg-emerald-500"
                style={{ height: getBarHeight(day.distanceKm, maxDistanceKm) }}
              />
            </div>
            <span className="text-xs text-slate-400">
              {WEEKDAY_LETTERS[parseLocalIsoDate(day.date).getDay()]}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
