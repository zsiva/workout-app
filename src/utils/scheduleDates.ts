// Weekday indices are Monday-indexed: 0=Mon, 1=Tue, ..., 6=Sun.
const WEEKDAY_PATTERNS: Record<number, number[]> = {
  1: [0],
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 2, 4, 6],
  5: [0, 1, 2, 3, 4],
  6: [0, 1, 2, 3, 4, 5],
  7: [0, 1, 2, 3, 4, 5, 6],
}

const getWeekdayPattern = (workoutsPerWeek: number): number[] => {
  const pattern = WEEKDAY_PATTERNS[workoutsPerWeek]

  if (pattern) {
    return pattern
  }

  return Array.from({ length: workoutsPerWeek }, (_, i) => i % 7)
}

const toMondayIndexedWeekday = (date: Date): number => (date.getDay() + 6) % 7

const toIsoDate = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// Generates `totalWorkouts` ISO dates starting from `startDate` (inclusive),
// landing only on the weekdays that make up the given workoutsPerWeek's
// pattern (e.g. 3/week = Mon/Wed/Fri, 4/week = Mon/Wed/Fri/Sun). If
// `startDate` itself matches the pattern, it becomes the first date.
export const generateScheduleDates = (
  startDate: Date,
  workoutsPerWeek: number,
  totalWorkouts: number,
): string[] => {
  const pattern = new Set(getWeekdayPattern(workoutsPerWeek))
  const dates: string[] = []
  const cursor = new Date(startDate)

  while (dates.length < totalWorkouts) {
    if (pattern.has(toMondayIndexedWeekday(cursor))) {
      dates.push(toIsoDate(cursor))
    }

    cursor.setDate(cursor.getDate() + 1)
  }

  return dates
}
