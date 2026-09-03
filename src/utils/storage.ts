import type { WorkoutPlan } from '../types/workout'

const STORAGE_KEY = 'workout-app:plan'

export const loadPlan = (): WorkoutPlan | null => {
  const raw = localStorage.getItem(STORAGE_KEY)

  if (!raw) {
    return null
  }

  try {
    return JSON.parse(raw) as WorkoutPlan
  } catch {
    return null
  }
}

export const savePlan = (plan: WorkoutPlan): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(plan))
}

export const clearPlan = (): void => {
  localStorage.removeItem(STORAGE_KEY)
}
