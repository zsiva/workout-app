import type { Intensity, PlanFormInput, Workout, WorkoutPlan } from '../types/workout'
import { generateScheduleDates } from './scheduleDates'

// Temporary — good enough for mock/local data. Replace with real
// server-issued IDs once the mock data layer goes away.
const generateId = (): string => `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`

const WORKOUT_NAMES = [
  'Easy run',
  'Interval sprints',
  'Strength circuit',
  'Tempo run',
  'Recovery walk',
  'Long run',
  'Hill repeats',
  'Mobility & stretch',
]

const DURATION_BY_INTENSITY: Record<Intensity, number> = {
  low: 25,
  moderate: 40,
  high: 55,
}

const OFFSET_BY_REMAINDER = [0, 1, -1]

const nextIntensity = (base: Intensity, index: number): Intensity => {
  const order: Intensity[] = ['low', 'moderate', 'high']
  const baseIndex = order.indexOf(base)
  const offset = OFFSET_BY_REMAINDER[index % 3]
  const clamped = Math.min(2, Math.max(0, baseIndex + offset))
  return order[clamped]
}

export const generateMockPlan = (
  input: PlanFormInput,
  startDate: Date = new Date(),
): WorkoutPlan => {
  const { weeks, goal, intensity, workoutsPerWeek } = input
  const dates = generateScheduleDates(startDate, workoutsPerWeek, weeks * workoutsPerWeek)
  const workouts: Workout[] = []

  for (let week = 1; week <= weeks; week++) {
    for (let day = 1; day <= workoutsPerWeek; day++) {
      const index = (week - 1) * workoutsPerWeek + (day - 1)
      const workoutIntensity = nextIntensity(intensity, index)

      workouts.push({
        id: generateId(),
        week,
        day,
        date: dates[index],
        name: WORKOUT_NAMES[index % WORKOUT_NAMES.length],
        duration: DURATION_BY_INTENSITY[workoutIntensity],
        intensity: workoutIntensity,
        completed: false,
      })
    }
  }

  return {
    id: generateId(),
    name: `${weeks}-week ${goal} plan`,
    duration: weeks,
    goal,
    intensity,
    createdAt: new Date().toISOString(),
    workouts,
  }
}
