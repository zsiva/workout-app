import { useState } from 'react'
import { PaceChartCard } from './PaceChartCard'
import { WeeklyStatsCard } from './WeeklyStatsCard'
import { loadActivities } from '../../utils/storage'

// Loads activities once and hands them to every activity-derived Dashboard
// card, so adding another card doesn't add another loadActivities() call site
// (see AGENTS.md: promote to a Context only once that stops being enough).
export const ActivityDashboard = () => {
  const [activities] = useState(() => loadActivities())

  return (
    <>
      <WeeklyStatsCard activities={activities} />
      <PaceChartCard activities={activities} />
    </>
  )
}
