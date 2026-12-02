import { ACTIVITY_TYPES, formatDate, type Activity } from '@workout-app/core'
import { Button } from '../ui/Button'

interface ConfirmDeleteActivityProps {
  activity: Activity
  onConfirm: () => void
  onCancel: () => void
}

export const ConfirmDeleteActivity = ({
  activity,
  onConfirm,
  onCancel,
}: ConfirmDeleteActivityProps) => {
  const typeLabel = ACTIVITY_TYPES.find((t) => t.value === activity.type)?.label ?? activity.type

  return (
    <div className="flex flex-col gap-4 rounded-xl bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold text-slate-900">Delete this activity?</h2>
        <p className="text-sm text-slate-600">
          {typeLabel} · {formatDate(activity.date)} · {activity.distanceKm} km
        </p>
        <p className="text-xs text-slate-500">This can’t be undone.</p>
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          Delete
        </Button>
      </div>
    </div>
  )
}
