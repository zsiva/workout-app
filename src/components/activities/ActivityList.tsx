import type { Activity } from '../../types/activity'
import { ActivityItem } from './ActivityItem'

interface ActivityListProps {
  activities: Activity[]
}

export const ActivityList = ({ activities }: ActivityListProps) => {
  if (activities.length === 0) {
    return <p className="text-sm text-slate-500">No activities logged yet.</p>
  }

  return (
    <ul className="flex flex-col gap-2">
      {activities.map((activity) => (
        <ActivityItem key={activity.id} activity={activity} />
      ))}
    </ul>
  )
}
