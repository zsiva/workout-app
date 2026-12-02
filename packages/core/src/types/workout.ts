export interface Workout {
  id: string
  week: number
  day: number
  date?: string
  name: string
  completed: boolean
}

export interface WorkoutPlan {
  id: string
  name: string
  // Number of weeks.
  duration: number
  workouts: Workout[]
  createdAt: string
}
