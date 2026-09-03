import type { Workout } from '../types/workout'

export interface WeekGroup {
  week: number
  workouts: Workout[]
}

export const groupWorkoutsByWeek = (workouts: Workout[]): WeekGroup[] => {
  const weeks = Array.from(new Set(workouts.map((w) => w.week))).sort((a, b) => a - b)

  return weeks.map((week) => ({
    week,
    workouts: workouts.filter((w) => w.week === week).sort((a, b) => a.day - b.day),
  }))
}
