export type ActivityType = 'run' | 'bike' | 'swim' | 'strength' | 'walk' | 'other'

export interface Activity {
  id: string
  date: string
  distanceKm: number
  durationSeconds: number
  type: ActivityType
}

export type ActivityInput = Omit<Activity, 'id'>

export const ACTIVITY_TYPES: { value: ActivityType; label: string; icon: string }[] = [
  { value: 'run', label: 'Running', icon: '🏃' },
  { value: 'bike', label: 'Cycling', icon: '🚴' },
  { value: 'swim', label: 'Swimming', icon: '🏊' },
  { value: 'walk', label: 'Walking', icon: '🚶' },
  { value: 'strength', label: 'Strength', icon: '🏋️' },
  { value: 'other', label: 'Other', icon: '⚡' },
]
