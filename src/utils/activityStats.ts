import type { Activity } from '../types/activity'
import { toLocalIsoDate } from './dateUtils'

export interface DailyStat {
  date: string
  distanceKm: number
  durationMinutes: number
}

export interface Last7DaysStats {
  totalDistanceKm: number
  totalDurationMinutes: number
  days: DailyStat[]
}

const round1 = (value: number): number => Math.round(value * 10) / 10

// Returns a rolling 7-day window ending on `referenceDate` (inclusive),
// oldest day first — not a Monday-Sunday calendar week.
export const getLast7DaysStats = (
  activities: Activity[],
  referenceDate: Date = new Date(),
): Last7DaysStats => {
  const days: DailyStat[] = []

  for (let offset = 6; offset >= 0; offset--) {
    const day = new Date(referenceDate)
    day.setDate(referenceDate.getDate() - offset)
    const iso = toLocalIsoDate(day)

    const dayActivities = activities.filter((activity) => activity.date === iso)

    days.push({
      date: iso,
      distanceKm: round1(dayActivities.reduce((sum, activity) => sum + activity.distanceKm, 0)),
      durationMinutes: dayActivities.reduce((sum, activity) => sum + activity.durationMinutes, 0),
    })
  }

  return {
    totalDistanceKm: round1(days.reduce((sum, day) => sum + day.distanceKm, 0)),
    totalDurationMinutes: days.reduce((sum, day) => sum + day.durationMinutes, 0),
    days,
  }
}
