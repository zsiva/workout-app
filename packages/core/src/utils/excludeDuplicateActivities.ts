import type { Activity, ActivityInput } from '../types/activity'

export interface DeduplicatedActivities {
  activities: ActivityInput[]
  duplicateCount: number
}

const toKey = ({ date, distanceKm, durationSeconds, type }: ActivityInput): string =>
  [date, distanceKm, durationSeconds, type].join('|')

// An incoming activity is a duplicate when its date, distance, duration and
// type all match one already logged — or one earlier in the same batch, so
// importing a file that repeats a row doesn't double-count it either.
export const excludeDuplicateActivities = (
  existing: Activity[],
  incoming: ActivityInput[],
): DeduplicatedActivities => {
  const seen = new Set(existing.map(toKey))
  const activities: ActivityInput[] = []

  for (const activity of incoming) {
    const key = toKey(activity)

    if (!seen.has(key)) {
      seen.add(key)
      activities.push(activity)
    }
  }

  return { activities, duplicateCount: incoming.length - activities.length }
}
