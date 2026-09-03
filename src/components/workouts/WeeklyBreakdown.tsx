import type { WorkoutPlan } from '../../types/workout'
import { groupWorkoutsByWeek } from '../../utils/workouts'
import { WorkoutItem } from './WorkoutItem'

interface WeeklyBreakdownProps {
  plan: WorkoutPlan
  onToggleWorkout: (workoutId: string) => void
}

export const WeeklyBreakdown = ({ plan, onToggleWorkout }: WeeklyBreakdownProps) => (
  <div className="flex flex-col gap-6">
    {groupWorkoutsByWeek(plan.workouts).map(({ week, workouts }) => (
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
  </div>
)
