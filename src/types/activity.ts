export type ActivityType = 'run' | 'bike' | 'swim' | 'strength' | 'walk' | 'other'

export interface Activity {
  id: string
  date: string
  distanceKm: number
  durationMinutes: number
  type: ActivityType
}

export type ActivityInput = Omit<Activity, 'id'>

export const ACTIVITY_TYPES: { value: ActivityType; label: string }[] = [
  { value: 'run', label: 'Run' },
  { value: 'bike', label: 'Bike' },
  { value: 'swim', label: 'Swim' },
  { value: 'strength', label: 'Strength' },
  { value: 'walk', label: 'Walk' },
  { value: 'other', label: 'Other' },
]
