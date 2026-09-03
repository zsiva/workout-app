import { useState } from 'react'
import type { WorkoutPlan } from '../../types/workout'
import { groupWorkoutsByWeek } from '../../utils/workouts'
import { Button } from '../ui/Button'
import { WorkoutItem } from './WorkoutItem'

interface WeeklyBreakdownProps {
  plan: WorkoutPlan
  onToggleWorkout: (workoutId: string) => void
}

const INITIAL_WEEKS_VISIBLE = 2

export const WeeklyBreakdown = ({ plan, onToggleWorkout }: WeeklyBreakdownProps) => {
  const [showAllWeeks, setShowAllWeeks] = useState(false)

  const weekGroups = groupWorkoutsByWeek(plan.workouts)
  const visibleGroups = showAllWeeks ? weekGroups : weekGroups.slice(0, INITIAL_WEEKS_VISIBLE)
  const remainingWeeks = weekGroups.length - INITIAL_WEEKS_VISIBLE

  return (
    <div className="flex flex-col gap-6">
      {visibleGroups.map(({ week, workouts }) => (
        <section key={week}>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Week {week}
          </h3>
          <ul className="flex flex-col gap-2">
            {workouts.map((workout) => (
              <WorkoutItem key={workout.id} workout={workout} onToggle={onToggleWorkout} />
            ))}
          </ul>
        </section>
      ))}

      {!showAllWeeks && remainingWeeks > 0 && (
        <Button variant="secondary" onClick={() => setShowAllWeeks(true)}>
          Show {remainingWeeks} more week{remainingWeeks === 1 ? '' : 's'}
        </Button>
      )}
    </div>
  )
}
