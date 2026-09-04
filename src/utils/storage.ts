import type { WorkoutPlan } from '../types/workout'
import type { Activity } from '../types/activity'

const STORAGE_KEY = 'workout-app:plan'
const ACTIVITIES_STORAGE_KEY = 'workout-app:activities'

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

export const loadActivities = (): Activity[] => {
  const raw = localStorage.getItem(ACTIVITIES_STORAGE_KEY)

  if (!raw) {
    return []
  }

  try {
    return JSON.parse(raw) as Activity[]
  } catch {
    return []
  }
}

export const saveActivities = (activities: Activity[]): void => {
  localStorage.setItem(ACTIVITIES_STORAGE_KEY, JSON.stringify(activities))
}
