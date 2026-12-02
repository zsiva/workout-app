import type { Activity } from '../types/activity'
import { calculatePaceSecondsPerKm } from './formatPace'

export interface PacePoint {
  date: string
  paceSecondsPerKm: number
}

export interface PaceAxis {
  min: number
  max: number
  ticks: number[]
}

const FINE_STEP_SECONDS = 30
const COARSE_STEP_SECONDS = 60
// Above this spread, 30 s gridlines get too dense to read.
const COARSE_STEP_THRESHOLD_SECONDS = 240

// Only runs: pace per km isn't comparable across types (a bike ride at
// 2:30/km would flatten every run into the top of the chart).
// Oldest first; multiple runs on one day each get their own point.
export const getRunningPaceSeries = (activities: Activity[], year: number): PacePoint[] =>
  activities
    .filter((activity) => activity.type === 'run' && activity.date.startsWith(`${year}-`))
    .sort((a, b) => a.date.localeCompare(b.date))
    .flatMap((activity) => {
      const paceSecondsPerKm = calculatePaceSecondsPerKm(
        activity.distanceKm,
        activity.durationSeconds,
      )

      return paceSecondsPerKm === null ? [] : [{ date: activity.date, paceSecondsPerKm }]
    })

// A y-axis (in seconds per km) that snaps to round gridlines around the data.
export const getPaceAxis = (paces: number[]): PaceAxis => {
  if (paces.length === 0) {
    return { min: 300, max: 360, ticks: [300, 330, 360] }
  }

  const lowest = Math.min(...paces)
  const highest = Math.max(...paces)
  const step =
    highest - lowest > COARSE_STEP_THRESHOLD_SECONDS ? COARSE_STEP_SECONDS : FINE_STEP_SECONDS

  let min = Math.floor(lowest / step) * step
  let max = Math.ceil(highest / step) * step

  // Every pace identical and on a gridline: open the range up so it isn't zero-height.
  if (min === max) {
    min -= step
    max += step
  }

  const ticks: number[] = []

  for (let tick = min; tick <= max; tick += step) {
    ticks.push(tick)
  }

  return { min, max, ticks }
}
