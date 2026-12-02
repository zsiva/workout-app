export type Intensity = 'low' | 'moderate' | 'high'

export interface Workout {
  id: string
  week: number
  day: number
  date?: string
  name: string
  // Minutes. Absent on imported plans, whose CSV only has free-text names.
  duration?: number
  intensity?: Intensity
  completed: boolean
}

export interface WorkoutPlan {
  id: string
  name: string
  duration: number
  goal: string
  intensity?: Intensity
  workouts: Workout[]
  createdAt: string
}

export interface UserProgress {
  planId: string
  workoutId: string
  completedDate: string
  notes?: string
}

export interface PlanFormInput {
  weeks: number
  goal: string
  intensity: Intensity
  workoutsPerWeek: number
}
