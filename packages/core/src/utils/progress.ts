import type { WorkoutPlan } from '../types/workout'

export const getCompletedCount = (plan: WorkoutPlan): number =>
  plan.workouts.filter((w) => w.completed).length

export const getCompletionPercent = (plan: WorkoutPlan): number => {
  if (plan.workouts.length === 0) {
    return 0
  }

  return Math.round((getCompletedCount(plan) / plan.workouts.length) * 100)
}

export const getCurrentStreak = (plan: WorkoutPlan): number => {
  const ordered = [...plan.workouts].sort((a, b) =>
    a.week === b.week ? a.day - b.day : a.week - b.week,
  )

  let streak = 0
  for (let i = ordered.length - 1; i >= 0 && ordered[i].completed; i--) {
    streak += 1
  }

  return streak
}
