import { type Workout, formatDate } from '@workout-app/core'
import { Checkbox } from '../ui/Checkbox'
import { cn } from '../../utils/cn'

interface WorkoutItemProps {
  workout: Workout
  onToggle: (workoutId: string) => void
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
    {workout.date && <span className="text-xs text-slate-400">{formatDate(workout.date)}</span>}
  </li>
)
