import type { ReactNode } from 'react'
import {
  ACTIVITY_TYPES,
  type Activity,
  formatDate,
  formatDurationSeconds,
  formatPace,
} from '@workout-app/core'
import { ActivityIcon } from './ActivityIcon'
import { ActivityMenu } from './ActivityMenu'
import { DistanceIcon, PaceIcon, TimeIcon } from './ActivityStatIcons'
import { cn } from '../../utils/cn'

interface ActivityItemProps {
  activity: Activity
  onDelete: () => void
}

interface ActivityStatProps {
  icon: ReactNode
  label: string
  valueClassName?: string
  children: ReactNode
}

// The label is visually hidden on narrow screens (the icon carries the
// meaning there) but stays in the DOM for screen readers.
const ActivityStat = ({ icon, label, valueClassName, children }: ActivityStatProps) => (
  <div className="flex items-center justify-center gap-1.5 px-2 sm:px-3">
    {icon}
    <dt className="sr-only text-slate-600 sm:not-sr-only">{label}</dt>
    <dd className={cn('font-medium text-slate-900', valueClassName)}>{children}</dd>
  </div>
)

export const ActivityItem = ({ activity, onDelete }: ActivityItemProps) => {
  const typeLabel = ACTIVITY_TYPES.find((t) => t.value === activity.type)?.label ?? activity.type
  const pace = formatPace(activity.distanceKm, activity.durationSeconds)

  return (
    <li className="relative rounded-2xl border border-slate-200 bg-white py-4 pr-4 pl-6 shadow-sm">
      {/* Clipped in its own layer so the card itself doesn't clip the ⋮ menu. */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
        aria-hidden="true"
      >
        <span className="absolute inset-y-0 left-0 w-2 bg-emerald-600" />
      </div>

      <div className="flex items-center gap-3">
        <ActivityIcon type={activity.type} />

        <div>
          <p className="text-sm font-bold text-slate-900">{typeLabel}</p>
          <p className="text-xs text-slate-500">{formatDate(activity.date)}</p>
        </div>

        <ActivityMenu onDelete={onDelete} />
      </div>

      <dl className="mt-4 grid grid-cols-3 divide-x divide-slate-200 rounded-2xl border border-sky-100 bg-sky-50 py-2 text-xs sm:text-sm">
        <ActivityStat icon={<DistanceIcon />} label="Distance:" valueClassName="text-emerald-700">
          {activity.distanceKm} km
        </ActivityStat>

        <ActivityStat icon={<TimeIcon />} label="Time:">
          {formatDurationSeconds(activity.durationSeconds)}
        </ActivityStat>

        <ActivityStat icon={<PaceIcon />} label="Pace:">
          {pace ? `${pace} /km` : '—'}
        </ActivityStat>
      </dl>
    </li>
  )
}
