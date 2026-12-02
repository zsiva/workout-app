import { type Intensity, type Workout, formatDate, formatDuration } from '@workout-app/core'
import { Checkbox } from '../ui/Checkbox'
import { cn } from '../../utils/cn'

interface WorkoutItemProps {
  workout: Workout
  onToggle: (workoutId: string) => void
}

const intensityClasses: Record<Intensity, string> = {
  low: 'bg-sky-100 text-sky-700',
  moderate: 'bg-amber-100 text-amber-700',
  high: 'bg-rose-100 text-rose-700',
}

export const WorkoutItem = ({ workout, onToggle }: WorkoutItemProps) => (
  <li
    className={cn(
      'flex items-center justify-between gap-4 rounded-lg border border-slate-200 px-4 py-3',
      workout.completed && 'bg-slate-50',
    )}
  >
    <Checkbox
      id={workout.id}
      label={workout.name}
      checked={workout.completed}
      onChange={() => onToggle(workout.id)}
      className={cn(workout.completed && 'text-slate-400 line-through')}
    />
    <div className="flex items-center gap-2 text-xs">
      {workout.date && <span className="text-slate-400">{formatDate(workout.date)}</span>}
      {workout.duration !== undefined && (
        <span className="text-slate-500">{formatDuration(workout.duration)}</span>
      )}
      {workout.intensity && (
        <span
          className={cn(
            'rounded-full px-2 py-0.5 font-medium',
            intensityClasses[workout.intensity],
          )}
        >
          {workout.intensity}
        </span>
      )}
    </div>
  </li>
)
