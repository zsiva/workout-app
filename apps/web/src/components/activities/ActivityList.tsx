import type { Activity } from '@workout-app/core'
import { ActivityItem } from './ActivityItem'

interface ActivityListProps {
  activities: Activity[]
  onDeleteActivity: (activity: Activity) => void
}

export const ActivityList = ({ activities, onDeleteActivity }: ActivityListProps) => {
  if (activities.length === 0) {
    return <p className="text-sm text-slate-500">No activities logged yet.</p>
  }

  return (
    <ul className="flex flex-col gap-2">
      {activities.map((activity) => (
        <ActivityItem
          key={activity.id}
          activity={activity}
          onDelete={() => onDeleteActivity(activity)}
        />
      ))}
    </ul>
  )
}
