import { ACTIVITY_TYPES, type Activity } from '../../types/activity'
import { ActivityIcon } from './ActivityIcon'
import { formatDate } from '../../utils/formatDate'
import { formatDuration } from '../../utils/formatDuration'

interface ActivityItemProps {
  activity: Activity
}

export const ActivityItem = ({ activity }: ActivityItemProps) => {
  const typeLabel = ACTIVITY_TYPES.find((t) => t.value === activity.type)?.label ?? activity.type

  return (
    <li className="flex items-center gap-3 rounded-lg border border-slate-200 px-4 py-3">
      <ActivityIcon type={activity.type} />

      <div className="flex flex-1 items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900">{typeLabel}</p>
          <p className="text-xs text-slate-500">{formatDate(activity.date)}</p>
        </div>

        <div className="text-right text-sm text-slate-600">
          <div>{activity.distanceKm} km</div>
          <div>{formatDuration(activity.durationMinutes)}</div>
        </div>
      </div>
    </li>
  )
}
