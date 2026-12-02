import { getLast7DaysStats } from './activityStats'
import { toLocalIsoDate } from './dateUtils'
import type { Activity } from '../types/activity'

const makeActivity = (date: string, distanceKm: number, durationSeconds = 1800): Activity => ({
  id: date,
  date,
  distanceKm,
  durationSeconds,
  type: 'run',
})

// Wednesday. The rolling window this covers is 2026-09-03 to 2026-09-09.
const referenceDate = new Date(2026, 8, 9)

describe('getLast7DaysStats', () => {
  it('sums distance and duration across the 7-day window ending on the reference date', () => {
    const activities = [
      makeActivity('2026-09-03', 5, 1800),
      makeActivity('2026-09-06', 3.5, 1200),
      makeActivity('2026-09-09', 2, 900),
    ]

    const stats = getLast7DaysStats(activities, referenceDate)

    expect(stats.totalDistanceKm).toBe(10.5)
    expect(stats.totalDurationSeconds).toBe(3900)
  })

  it('excludes activities from before the 7-day window', () => {
    const activities = [makeActivity('2026-09-02', 5)]

    const stats = getLast7DaysStats(activities, referenceDate)

    expect(stats.totalDistanceKm).toBe(0)
  })

  it('excludes activities from after the reference date', () => {
    const activities = [makeActivity('2026-09-10', 5)]

    const stats = getLast7DaysStats(activities, referenceDate)

    expect(stats.totalDistanceKm).toBe(0)
  })

  it('returns a 7-entry, oldest-first per-day breakdown ending on the reference date', () => {
    const stats = getLast7DaysStats([], referenceDate)

    expect(stats.days.map((day) => day.date)).toEqual([
      '2026-09-03',
      '2026-09-04',
      '2026-09-05',
      '2026-09-06',
      '2026-09-07',
      '2026-09-08',
      '2026-09-09',
    ])
  })

  it('attributes each activity to its own day in the breakdown', () => {
    const stats = getLast7DaysStats([makeActivity('2026-09-06', 3.5, 1200)], referenceDate)

    const day = stats.days.find((d) => d.date === '2026-09-06')
    expect(day).toEqual({ date: '2026-09-06', distanceKm: 3.5, durationSeconds: 1200 })

    const otherDay = stats.days.find((d) => d.date === '2026-09-03')
    expect(otherDay).toEqual({ date: '2026-09-03', distanceKm: 0, durationSeconds: 0 })
  })

  it('returns zeros for an empty list', () => {
    const stats = getLast7DaysStats([], referenceDate)

    expect(stats.totalDistanceKm).toBe(0)
    expect(stats.totalDurationSeconds).toBe(0)
  })

  it('rounds the total distance to one decimal place', () => {
    const activities = [makeActivity('2026-09-03', 1.11), makeActivity('2026-09-04', 1.12)]

    expect(getLast7DaysStats(activities, referenceDate).totalDistanceKm).toBe(2.2)
  })

  it('defaults to the current date when no reference date is given', () => {
    const today = new Date()
    const isoToday = toLocalIsoDate(today)

    const stats = getLast7DaysStats([makeActivity(isoToday, 4, 2400)])

    expect(stats.totalDistanceKm).toBe(4)
    expect(stats.totalDurationSeconds).toBe(2400)
  })
})
