import type { WorkoutPlan, Activity } from '@workout-app/core'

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

// Activities saved before duration moved from minutes to seconds.
type LegacyActivity = Omit<Activity, 'durationSeconds'> & { durationMinutes: number }

const isLegacyActivity = (stored: Activity | LegacyActivity): stored is LegacyActivity =>
  'durationMinutes' in stored && !('durationSeconds' in stored)

const migrateActivity = (stored: Activity | LegacyActivity): Activity => {
  if (!isLegacyActivity(stored)) {
    return stored
  }

  const { durationMinutes, ...rest } = stored

  return { ...rest, durationSeconds: durationMinutes * 60 }
}

export const loadActivities = (): Activity[] => {
  const raw = localStorage.getItem(ACTIVITIES_STORAGE_KEY)

  if (!raw) {
    return []
  }

  try {
    const parsed: unknown = JSON.parse(raw)

    return Array.isArray(parsed)
      ? (parsed as (Activity | LegacyActivity)[]).map(migrateActivity)
      : []
  } catch {
    return []
  }
}

export const saveActivities = (activities: Activity[]): void => {
  localStorage.setItem(ACTIVITIES_STORAGE_KEY, JSON.stringify(activities))
}
