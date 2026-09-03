import type { WorkoutPlan } from '../../types/workout'
import { ProgressBar } from '../ui/ProgressBar'
import {
  getCompletedCount,
  getCompletionPercent,
  getCurrentStreak,
  getWeeklySummary,
} from '../../utils/progress'

interface ProgressDashboardProps {
  plan: WorkoutPlan
}

export const ProgressDashboard = ({ plan }: ProgressDashboardProps) => {
  const percent = getCompletionPercent(plan)
  const streak = getCurrentStreak(plan)
  const weeklySummary = getWeeklySummary(plan)
  const completedCount = getCompletedCount(plan)

  return (
    <div className="flex flex-col gap-4 rounded-xl bg-white p-6 shadow-sm">
      <ProgressBar percent={percent} label="Overall progress" />

      <div className="flex gap-6 text-sm text-slate-600">
        <span>
          <span className="font-semibold text-slate-900">{streak}</span> workout streak
        </span>
        <span>
          <span className="font-semibold text-slate-900">{completedCount}</span> /{' '}
          {plan.workouts.length} completed
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {weeklySummary.map(({ week, total, completed }) => (
          <div key={week} className="rounded-lg bg-slate-50 p-2 text-center">
            <div className="text-xs text-slate-500">Week {week}</div>
            <div className="text-sm font-semibold text-slate-900">
              {completed}/{total}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
